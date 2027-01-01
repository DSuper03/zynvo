const assert = require('node:assert/strict');
const test = require('node:test');

test('global browser policy applies to every route', async () => {
  const { default: config } = await import('../next.config.mjs');
  const rules = await config.headers();
  const global = rules.find((rule) => rule.source === '/(.*)');
  assert.ok(global);
  const headers = new Map(
    global.headers.map(({ key, value }) => [key.toLowerCase(), value])
  );
  assert.equal(headers.get('x-frame-options'), 'DENY');
  assert.equal(headers.get('x-content-type-options'), 'nosniff');
  assert.equal(
    headers.get('referrer-policy'),
    'strict-origin-when-cross-origin'
  );
  const policy = headers.get('content-security-policy');
  const directives = policy.split(';').map((part) => part.trim());
  for (const expected of [
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
  ]) {
    const name = expected.split(' ')[0];
    assert.equal(
      directives.find((part) => part.split(' ')[0] === name),
      expected
    );
  }
});
