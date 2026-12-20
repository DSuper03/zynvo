const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function setup(browser = true) {
  const calls = [];
  const listeners = {};
  let interceptor;
  let now = 0;
  let load = async () => ({ status: 200, data: { user: { id: 'user' } } });
  const axios = {
    get: (...args) => { calls.push(args); return load(...args); },
    isAxiosError: (error) => error?.isAxiosError === true,
    interceptors: { response: { use: (fn) => { interceptor = fn; } } },
  };
  const source = fs.readFileSync(path.join(__dirname, '../src/lib/profileSummary.ts'), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const module = { exports: {} };
  new Function('require', 'module', 'exports', 'window', 'Date', compiled)(
    () => axios, module, module.exports,
    browser ? { addEventListener: (event, fn) => { listeners[event] = fn; } } : undefined,
    { now: () => now },
  );
  return { ...module.exports, calls, listeners, write: (url = '/api/v1/user/updateAvatar') => interceptor({ config: { method: 'post', url } }),
    advance: () => { now += 30_001; }, setLoad: (fn) => { load = fn; } };
}

test('coalesces parallel component loads and reuses a completed summary', async () => {
  const s = setup();
  const [a, b] = await Promise.all([s.fetchProfileSummary('token'), s.fetchProfileSummary('token')]);
  assert.equal(a, b);
  await s.fetchProfileSummary('token');
  assert.equal(s.calls.length, 1);
  assert.equal(s.calls[0][0], '/api/v1/user/getProfileSummary');
});

test('never caches profiles across server-side requests', async () => {
  const s = setup(false);
  await s.fetchProfileSummary('a');
  await s.fetchProfileSummary('a');
  assert.equal(s.calls.length, 2);
});

test('expires summaries and invalidates after writes, focus and session changes', async () => {
  const s = setup();
  await s.fetchProfileSummary('a');
  s.advance(); await s.fetchProfileSummary('a');
  s.write(); await s.fetchProfileSummary('a');
  s.listeners.focus(); await s.fetchProfileSummary('a');
  s.listeners.storage(); await s.fetchProfileSummary('a');
  await s.fetchProfileSummary('b');
  assert.equal(s.calls.length, 6);
  assert.equal(s.calls[5][1].headers.authorization, 'Bearer b');
});

test('unrelated writes do not discard a useful profile summary', async () => {
  const s = setup();
  await s.fetchProfileSummary('a');
  s.write('/api/v1/notifications/read');
  await s.fetchProfileSummary('a');
  assert.equal(s.calls.length, 1);
});

test('a late response from another account cannot replace the current cache', async () => {
  const s = setup();
  let finish;
  s.setLoad((_url, config) => config.headers.authorization === 'Bearer old'
    ? new Promise((resolve) => { finish = resolve; })
    : Promise.resolve({ status: 200, data: { user: { id: 'new' } } }));
  const old = s.fetchProfileSummary('old');
  await s.fetchProfileSummary('new');
  finish({ status: 200, data: { user: { id: 'old' } } });
  await old;
  assert.equal((await s.fetchProfileSummary('new')).data.user.id, 'new');
  assert.equal(s.calls.length, 2);
});

test('does not retain a response that overlaps a successful write', async () => {
  const s = setup();
  let finish;
  s.setLoad(() => new Promise((resolve) => { finish = resolve; }));
  const pending = s.fetchProfileSummary('a');
  s.write();
  finish({ status: 200, data: { user: { id: 'a' } } });
  await pending;
  s.setLoad(async () => ({ status: 200, data: { user: { id: 'a' } } }));
  await s.fetchProfileSummary('a');
  assert.equal(s.calls.length, 2);
});

test('retries a failed read and never falls back for auth or server errors', async () => {
  const s = setup();
  for (const status of [401, 500]) {
    s.setLoad(async () => { throw { isAxiosError: true, response: { status } }; });
    await assert.rejects(s.fetchProfileSummary('a'));
  }
  s.setLoad(async () => ({ status: 200, data: { user: { id: 'a' } } }));
  await s.fetchProfileSummary('a');
  assert.equal(s.calls.length, 3);
});

test('falls back during rollout and discards full-profile relations', async () => {
  const s = setup();
  s.setLoad(async (url) => {
    if (url.endsWith('getProfileSummary')) throw { isAxiosError: true, response: { status: 404 } };
    return { status: 200, data: { user: { id: 'a', name: 'Name', eventAttended: ['private-pass'], CreatePost: ['post'] } } };
  });
  const result = await s.fetchProfileSummary('a');
  assert.equal(result.data.user.id, 'a');
  assert.equal('eventAttended' in result.data.user, false);
  assert.equal('CreatePost' in result.data.user, false);
  assert.equal(s.calls.length, 2);
});
