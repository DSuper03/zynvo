const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
function loadTs(name) {
  const source = path.join(__dirname, '../src/lib', name + '.ts');
  const compiled = ts.transpileModule(fs.readFileSync(source, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const loaded = new Module(source, module);
  loaded.filename = source;
  loaded.paths = Module._nodeModulePaths(path.dirname(source));
  const originalRequire = loaded.require.bind(loaded);
  loaded.require = id => id === './eventTime' ? loadTs('eventTime').exports : originalRequire(id);
  loaded._compile(compiled.outputText, source);
  return loaded;
}
const loaded = loadTs('eventRegistration');
const { getEventRegistrationState: state, eventRegistrationLabel: label } =
  loaded.exports;

test('referral links preserve the event and newest invite through sign-in', () => {
  const { captureEventReferral, eventReferralCodes, eventReferralReturnPath } =
    loadTs('eventReferrals').exports;
  const { buildAuthHref, consumePostAuthRedirect } = loadTs('authReturnTo').exports;
  const first = '00000000-0000-4000-8000-000000000001';
  const newest = '00000000-0000-4000-8000-000000000002';
  const storage = new Map();
  global.sessionStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  };
  global.window = { location: { search: '' } };
  try {
    captureEventReferral('event-one', first);
    const returnPath = eventReferralReturnPath('/events/event-one', newest);
    const authUrl = new URL(buildAuthHref('/auth/signin', returnPath), 'https://zynvo.example');
    const postAuth = consumePostAuthRedirect(authUrl.searchParams);
    assert.equal(postAuth, returnPath);
    window.location.search = new URL(postAuth, 'https://zynvo.example').search;
    assert.deepEqual(eventReferralCodes('event-one'), [newest, first]);
    window.location.search = '?ref=invalid';
    assert.deepEqual(eventReferralCodes('event-one'), [newest, first]);
    assert.deepEqual(eventReferralCodes('event-two'), []);
  } finally {
    delete global.sessionStorage;
    delete global.window;
  }
});

test('date-only events stay open through the final day, with no extra grace day', () => {
  const event = { endDate: '2026-11-30', applicationStatus: 'open' };
  assert.equal(
    state(event, Date.parse('2026-11-30T23:59:59.999+05:30')),
    'open'
  );
  assert.equal(state(event, Date.parse('2026-12-01T00:00:00.000+05:30')), 'ended');
  assert.equal(state(event, Date.parse('2026-12-01T12:00:00.000+05:30')), 'ended');
});
test('explicit timestamps preserve their precise cutoff and timezone', () => {
  const end = '2026-11-30T15:00:00+05:30';
  assert.equal(state({ endDate: end }, Date.parse(end) - 1), 'open');
  assert.equal(state({ endDate: end }, Date.parse(end)), 'ended');
});
test('registration can close before the event ends', () => {
  const event = { endDate: '2026-12-05', applicationEndDate: '2026-11-30' };
  assert.equal(state(event, Date.parse('2026-11-30T23:59:00.000+05:30')), 'open');
  assert.equal(state(event, Date.parse('2026-12-01T00:00:00.000+05:30')), 'closed');
});
test('future registration windows and manually closed applications do not invite RSVP', () => {
  assert.equal(
    state(
      { applicationStartDate: '2026-12-02' },
      Date.parse('2026-12-01T00:00:00.000+05:30')
    ),
    'not-open'
  );
  assert.equal(
    state(
      { applicationStatus: ' CLOSED ', endDate: '2026-12-05' },
      Date.parse('2026-12-01T00:00:00.000+05:30')
    ),
    'closed'
  );
});
test('ended state takes priority over registration status and stale application windows', () => {
  assert.equal(
    state(
      {
        endDate: '2026-11-29',
        applicationStatus: 'closed',
        applicationStartDate: '2026-12-02',
      },
      Date.parse('2026-11-30T00:00:00.000+05:30')
    ),
    'ended'
  );
});
test('missing or invalid dates do not invent an open registration window', () => {
  assert.equal(state({}), 'unknown');
  assert.equal(
    state({ endDate: 'invalid', applicationEndDate: '2026-02-30' }),
    'unknown'
  );
  assert.equal(state({ endDate: null, applicationStatus: 'open' }), 'open');
  assert.equal(label('ended'), 'Event ended');
  assert.equal(label('closed'), 'Registration closed');
  assert.equal(label('not-open'), 'Registration opens soon');
});

const { getEventPhase } = loaded.exports;
test('ticket phase and registration state are independent', () => {
  const event = {
    startDate: '2026-11-30',
    endDate: '2026-12-01',
    applicationStatus: 'closed',
  };
  const now = Date.parse('2026-11-30T12:00:00.000+05:30');
  assert.equal(state(event, now), 'closed');
  assert.equal(getEventPhase(event, now), 'active');
});
test('tickets change from upcoming to active to past without a grace day', () => {
  const event = { startDate: '2026-11-30', endDate: '2026-11-30' };
  assert.equal(
    getEventPhase(event, Date.parse('2026-11-29T23:00:00.000+05:30')),
    'upcoming'
  );
  assert.equal(
    getEventPhase(event, Date.parse('2026-11-30T00:00:00.000+05:30')),
    'active'
  );
  assert.equal(
    getEventPhase(event, Date.parse('2026-11-30T23:59:00.000+05:30')),
    'active'
  );
  assert.equal(getEventPhase(event, Date.parse('2026-12-01T00:00:00.000+05:30')), 'past');
});
test('unknown ticket dates never imply upcoming or indefinite active status', () => {
  assert.equal(getEventPhase({}), 'unknown');
  assert.equal(
    getEventPhase({ startDate: 'invalid', endDate: 'invalid' }),
    'unknown'
  );
  assert.equal(
    getEventPhase(
      { startDate: '2026-11-29' },
      Date.parse('2026-11-30T00:00:00.000+05:30')
    ),
    'unknown'
  );
});
