const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
function setup() {
  const calls = [];
  const response = { data: { user: { id: 'me', eventAttended: [{ event: { id: 'e1' }, uniquePassId: 'pass', approvalStatus: 'approved', paymentStatus: 'CONFIRMED' }] } } };
  const module = { exports: {} };
  const compiled = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/lib/registrationProfile.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  });
  new Function('require', 'module', 'exports', compiled.outputText)(() => ({ get: async (...args) => { calls.push(args); return response; } }), module, module.exports);
  return { ...module.exports, calls, response };
}
test('event lists request registration IDs instead of full profile relations', async () => {
  const s = setup(); await s.fetchRegistrationProfile('token');
  assert.deepEqual(s.calls[0][1].params, { view: 'registrations' });
  assert.equal(s.calls[0][1].headers.authorization, 'Bearer token');
});
test('event detail requests preserve pass/status data and cancellation', async () => {
  const s = setup(); const controller = new AbortController();
  const result = await s.fetchRegistrationProfile('token', 'e1', controller.signal);
  assert.equal(result, s.response);
  assert.deepEqual(s.calls[0][1].params, { view: 'registrations', eventId: 'e1' });
  assert.equal(s.calls[0][1].signal, controller.signal);
});
test('post-registration refreshes always refetch; blank inputs never call the API', async () => {
  const s = setup();
  await s.fetchRegistrationProfile('token', 'e1'); await s.fetchRegistrationProfile('token', 'e1');
  assert.equal(s.calls.length, 2);
  await assert.rejects(s.fetchRegistrationProfile(''));
  await assert.rejects(s.fetchRegistrationProfile('token', ' '));
  assert.equal(s.calls.length, 2);
});
test('both event pages use the registration helper and detail keeps refresh dependencies', () => {
  const root = path.join(__dirname, '../src/app/events');
  const list = fs.readFileSync(path.join(root, 'EventsPageClient.tsx'), 'utf8');
  const detail = fs.readFileSync(path.join(root, '[id]/EventPageClient.tsx'), 'utf8');
  assert.match(list, /await fetchRegistrationProfile\(token/);
  assert.match(detail, /await fetchRegistrationProfile\(session.token, session.id, controller.signal\)/);
  assert.match(detail, /\[id, token, userRefreshNonce\]/);
});
