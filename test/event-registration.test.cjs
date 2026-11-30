const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const source = path.join(__dirname, '../src/lib/eventRegistration.ts');
const compiled = ts.transpileModule(fs.readFileSync(source, 'utf8'), {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
});
const loaded = new Module(source, module);
loaded.filename = source;
loaded.paths = Module._nodeModulePaths(path.dirname(source));
loaded._compile(compiled.outputText, source);
const { getEventRegistrationState: state, eventRegistrationLabel: label } =
  loaded.exports;

test('date-only events stay open through the final day, with no extra grace day', () => {
  const event = { endDate: '2026-11-30', applicationStatus: 'open' };
  assert.equal(
    state(event, new Date(2026, 10, 30, 23, 59, 59, 999).getTime()),
    'open'
  );
  assert.equal(state(event, new Date(2026, 11, 1, 0, 0).getTime()), 'ended');
  assert.equal(state(event, new Date(2026, 11, 1, 12).getTime()), 'ended');
});
test('explicit timestamps preserve their precise cutoff and timezone', () => {
  const end = '2026-11-30T15:00:00+05:30';
  assert.equal(state({ endDate: end }, Date.parse(end)), 'open');
  assert.equal(state({ endDate: end }, Date.parse(end) + 1), 'ended');
});
test('registration can close before the event ends', () => {
  const event = { endDate: '2026-12-05', applicationEndDate: '2026-11-30' };
  assert.equal(state(event, new Date(2026, 10, 30, 23, 59).getTime()), 'open');
  assert.equal(state(event, new Date(2026, 11, 1).getTime()), 'closed');
});
test('future registration windows and manually closed applications do not invite RSVP', () => {
  assert.equal(
    state(
      { applicationStartDate: '2026-12-02' },
      new Date(2026, 11, 1).getTime()
    ),
    'not-open'
  );
  assert.equal(
    state(
      { applicationStatus: ' CLOSED ', endDate: '2026-12-05' },
      new Date(2026, 11, 1).getTime()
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
      new Date(2026, 10, 30).getTime()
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
  const now = new Date(2026, 10, 30, 12).getTime();
  assert.equal(state(event, now), 'closed');
  assert.equal(getEventPhase(event, now), 'active');
});
test('tickets change from upcoming to active to past without a grace day', () => {
  const event = { startDate: '2026-11-30', endDate: '2026-11-30' };
  assert.equal(
    getEventPhase(event, new Date(2026, 10, 29, 23).getTime()),
    'upcoming'
  );
  assert.equal(
    getEventPhase(event, new Date(2026, 10, 30).getTime()),
    'active'
  );
  assert.equal(
    getEventPhase(event, new Date(2026, 10, 30, 23, 59).getTime()),
    'active'
  );
  assert.equal(getEventPhase(event, new Date(2026, 11, 1).getTime()), 'past');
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
      new Date(2026, 10, 30).getTime()
    ),
    'unknown'
  );
});
