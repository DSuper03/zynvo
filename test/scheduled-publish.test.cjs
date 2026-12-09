const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

function loadTs(source) {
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
  return loaded.exports;
}


const { creationPublishSchedule, publishInputToIso } = loadTs(path.join(__dirname, '../src/lib/scheduledPublish.ts'));
const now = Date.parse('2030-01-01T10:00:00Z');
const start = now + 3600000;
test('immediate publishing omits stale scheduled input', () => {
  assert.deepEqual(creationPublishSchedule(false, 'invalid', start, now), { payload: {} });
});
test('scheduled payload carries an ISO timestamp', () => {
  assert.deepEqual(creationPublishSchedule(true, '2030-01-01T10:30:00Z', start, now),
    { payload: { publishAt: '2030-01-01T10:30:00.000Z' } });
});
test('strict future and before-start boundaries reject invalid submissions', () => {
  for (const value of ['', 'invalid', '2030-01-01T09:59:00Z', '2030-01-01T10:00:00Z',
    '2030-01-01T11:00:00Z', '2030-01-01T12:00:00Z']) {
    const result = creationPublishSchedule(true, value, start, now);
    assert.ok(result.error, value);
    assert.deepEqual(result.payload, {});
  }
  assert.ok(creationPublishSchedule(true, '2030-01-01T10:30:00Z', null, now).error);
});
test('any future time is valid and expiry is rechecked', () => {
  const value = '2030-01-01T10:01:00Z';
  assert.ok(creationPublishSchedule(true, value, start, now).payload.publishAt);
  assert.ok(creationPublishSchedule(true, value, start, now + 60000).error);
});
test('local input converts using the device time zone', () => {
  const value = '2030-01-01T10:30';
  assert.equal(publishInputToIso(value), new Date(2030, 0, 1, 10, 30).toISOString());
});
