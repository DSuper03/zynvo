const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const file = path.resolve(__dirname, '../src/lib/server/upload-policy.ts');
const loaded = new Module(file, module);
loaded.paths = module.paths;
loaded.require = (name) =>
  name === './backend-origin'
    ? { getBackendBaseUrl: () => 'https://worker.example.test' }
    : require(name);
loaded._compile(
  ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText,
  file
);
const { authorizeUpload, parseImageUpload, readUploadBody } = loaded.exports;
const url = 'https://web.example.test/api/upload/image';
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aX8AAAAASUVORK5CYII=',
  'base64'
);

function upload(bytes = png, type = 'image/png', folder = '/posts') {
  const body = new FormData();
  body.set('image', new Blob([bytes], { type }), 'picked-by-user.png');
  body.set('folder', folder);
  return new Request(url, { method: 'POST', body });
}

test('upload authorization requires explicit Worker approval and forwards only the bearer token', async (t) => {
  let status = 204;
  const upstream = t.mock.method(global, 'fetch', async (target, init) => {
    assert.equal(
      target,
      'https://worker.example.test/api/v1/user/upload-access'
    );
    assert.deepEqual(init.headers, { authorization: 'Bearer fixture' });
    assert.equal(init.redirect, 'error');
    assert.equal(init.cache, 'no-store');
    return new Response(null, { status });
  });
  await assert.rejects(authorizeUpload(upload()), { status: 401 });
  assert.equal(upstream.mock.callCount(), 0);
  const signedIn = new Request(url, {
    headers: { authorization: 'Bearer fixture', cookie: 'private' },
  });
  await authorizeUpload(signedIn);
  for (status of [401, 403, 429, 200, 500]) {
    await assert.rejects(authorizeUpload(signedIn), {
      status: [401, 403, 429].includes(status) ? status : 503,
    });
  }
});

test('only valid destinations and supported image headers are accepted', async () => {
  const image = await parseImageUpload(
    upload(png, 'image/png', '/events/event-a/speakers')
  );
  assert.equal(image.folder, '/events/event-a/speakers');
  assert.deepEqual(image.file, png);
  assert.match(image.fileName, /^[0-9a-f-]{36}\.png$/);
  await assert.rejects(parseImageUpload(upload(png, 'image/jpeg')), {
    status: 415,
  });
  await assert.rejects(parseImageUpload(upload(Buffer.from('text'))), {
    status: 415,
  });
  await assert.rejects(parseImageUpload(upload(png, 'image/png', '/unknown')), {
    status: 400,
  });
  const oversized = Buffer.from(png);
  oversized.writeUInt32BE(9000, 16);
  await assert.rejects(parseImageUpload(upload(oversized)), { status: 413 });
});

test('size caps cover multipart files and streams without content-length', async () => {
  const request = upload(Buffer.alloc(2 * 1024 * 1024 + 1));
  assert.equal(request.headers.get('content-length'), null);
  await assert.rejects(parseImageUpload(request), { status: 413 });
  let cancelled = false;
  const stream = new ReadableStream({
    pull(controller) {
      controller.enqueue(new Uint8Array(20));
    },
    cancel() {
      cancelled = true;
    },
  });
  const streamed = new Request(url, {
    method: 'POST',
    body: stream,
    duplex: 'half',
  });
  await assert.rejects(readUploadBody(streamed, 32), { status: 413 });
  assert.equal(cancelled, true);
});
