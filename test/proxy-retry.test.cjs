const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const source = path.join(__dirname, '../src/lib/server/backend-fetch.ts');
const compiled = ts.transpileModule(fs.readFileSync(source, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const loaded = new Module(source, module);
loaded._compile(compiled.outputText, source);
const { fetchProxyUpstream } = loaded.exports;

const cloudflare503 = () => new Response('error code: 1102', {
  status: 503,
  headers: { 'cf-ray': 'test-ray' },
});

test('a GET retries an edge 503 once, releasing the first response body', async () => {
  for (const status of [200, 503]) {
    const first = cloudflare503();
    const second = new Response('second response', { status });
    const responses = [first, second];
    const reasons = [];
    const response = await fetchProxyUpstream(
      async () => responses.shift(), 'GET', new AbortController().signal,
      (reason) => reasons.push(reason),
    );

    assert.equal(response, second);
    assert.equal(first.bodyUsed, true);
    assert.deepEqual(reasons, ['Cloudflare 503 (Ray ID test-ray)']);
  }
});

test('writes, JSON errors, non-Cloudflare errors and Retry-After responses pass through', async () => {
  for (const [method, response] of [
    ['POST', cloudflare503()],
    ['GET', new Response('{}', {
      status: 503,
      headers: { 'cf-ray': 'test-ray', 'content-type': 'application/problem+json' },
    })],
    ['GET', new Response('unavailable', { status: 503 })],
    ['GET', new Response('unavailable', {
      status: 503, headers: { 'cf-ray': 'test-ray', 'retry-after': '1' },
    })],
  ]) {
    let calls = 0;
    const actual = await fetchProxyUpstream(async () => {
      calls++;
      return response;
    }, method, new AbortController().signal, assert.fail);
    assert.equal(calls, 1);
    assert.equal(actual, response);
    assert.equal(response.bodyUsed, false);
  }
});

test('a dropped connection uses the sole retry even if the next response is a 503', async () => {
  let calls = 0;
  const response = cloudflare503();
  const actual = await fetchProxyUpstream(async () => {
    if (++calls === 1) throw new TypeError('fetch failed', { cause: new Error('other side closed') });
    return response;
  }, 'GET', new AbortController().signal, () => {});
  assert.equal(calls, 2);
  assert.equal(actual, response);
});

test('the proxy deadline can cancel the retry delay', async () => {
  const controller = new AbortController();
  let calls = 0;
  await assert.rejects(fetchProxyUpstream(async () => {
    calls++;
    return cloudflare503();
  }, 'GET', controller.signal, () => setTimeout(() => controller.abort(), 0)), {
    name: 'AbortError',
  });
  assert.equal(calls, 1);
});
