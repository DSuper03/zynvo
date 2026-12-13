const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  });
  module._compile(outputText, filename);
};
const {
  decodeInvite,
  appRedirect,
  inviteRedirect,
  assetLinks,
  appleAppSiteAssociation,
} = require(path.join(__dirname, '../src/lib/appInvite.ts'));

const ref = '123e4567-e89b-42d3-a456-426614174000';
const compact = (uuid) =>
  Buffer.from(uuid.replace(/-/g, ''), 'hex').toString('base64url');
const event = 'b7c1e2d4-1111-4222-8333-944455556666';
const token = event + compact(ref);
const listing =
  'https://play.google.com/store/apps/details?id=com.zynvosocial.app';

test('/app goes to the Play listing', () => {
  const response = appRedirect();
  assert.equal(response.status, 302);
  assert.equal(response.headers.get('location'), listing);
});

test('a token decodes to its event and referrer', () => {
  // Fixed value, so a matching mistake in the encoder above cannot hide one.
  assert.equal(compact(ref), 'Ej5FZ-ibQtOkVkJmFBdAAA');
  assert.deepEqual(decodeInvite('evt_1Ej5FZ-ibQtOkVkJmFBdAAA'), {
    event: 'evt_1',
    ref,
  });
  for (const id of ['a', event, 'x'.repeat(128)]) {
    assert.deepEqual(decodeInvite(id + compact(ref)), { event: id, ref });
  }
});

test('Android gets the Play listing with an encoded install referrer', () => {
  const response = inviteRedirect(token, 'Mozilla/5.0 (Linux; Android 14)');
  const location = response.headers.get('location');
  assert.equal(response.status, 302);
  assert.equal(location, `${listing}&referrer=event%3D${event}%26ref%3D${ref}`);
  assert.equal(
    new URL(location).searchParams.get('referrer'),
    new URLSearchParams({ event, ref }).toString()
  );
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.equal(response.headers.get('vary'), 'User-Agent');
});

test('other devices stay on the website', () => {
  for (const agent of ['Mozilla/5.0 (iPhone)', 'Mozilla/5.0 (Windows)', null]) {
    const response = inviteRedirect(token, agent);
    assert.equal(response.status, 302);
    assert.equal(
      response.headers.get('location'),
      `/events/${event}?ref=${ref}`
    );
    assert.equal(response.headers.get('vary'), 'User-Agent');
  }
});

test('bad or hostile tokens are a 404 with no redirect', () => {
  const tail = compact(ref);
  for (const bad of [
    '',
    tail, // no event ID
    'x'.repeat(129) + tail,
    token.slice(0, -1),
    token.slice(0, -1) + 'B', // non-zero padding bits
    `${token}=`,
    `//evil.example${tail}`,
    `..${tail}`,
    `evil.example${tail}`,
    `a/b${tail}`,
    `a?next=x${tail}`,
    `a#b${tail}`,
    `a%2F%2Fb${tail}`,
    `a\r\nLocation: x${tail}`,
    'event' + compact('00000000-0000-0000-0000-000000000000'),
    'event' + compact('123e4567-e89b-12d3-a456-426614174000'), // not v4
  ]) {
    assert.equal(decodeInvite(bad), null, JSON.stringify(bad));
    const response = inviteRedirect(bad, 'Android');
    assert.equal(response.status, 404);
    assert.equal(response.headers.get('location'), null);
  }
});

test('assetlinks.json lists the configured certificates', async () => {
  const first = Array(32).fill('ab').join(':');
  const second = Array(32).fill('CD').join(':');
  const response = assetLinks(`${first}, ${second},`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^application\/json/);
  const [statement] = await response.json();
  assert.equal(statement.target.package_name, 'com.zynvosocial.app');
  assert.deepEqual(statement.target.sha256_cert_fingerprints, [
    first.toUpperCase(),
    second,
  ]);
});

test('apple-app-site-association covers the app and event paths', async () => {
  const response = appleAppSiteAssociation('ABCDE12345');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^application\/json/);
  const [detail] = (await response.json()).applinks.details;
  assert.equal(detail.appID, 'ABCDE12345.com.zynvosocial.app');
  assert.deepEqual(detail.paths, ['/app', '/app/*', '/events/*']);
});

test('unset or malformed settings give a JSON 404', async () => {
  for (const response of [
    assetLinks(undefined),
    assetLinks(''),
    assetLinks('AB:CD'),
    assetLinks(`${Array(32).fill('AB').join(':')},junk`),
    appleAppSiteAssociation(undefined),
    appleAppSiteAssociation('short'),
  ]) {
    assert.equal(response.status, 404);
    assert.match(response.headers.get('content-type'), /^application\/json/);
    assert.ok((await response.json()).error);
  }
});
