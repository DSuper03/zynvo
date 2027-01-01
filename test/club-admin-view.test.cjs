const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

const source = path.join(__dirname, '../src/lib/clubAdminView.ts');
const loaded = new Module(source, module);
loaded._compile(
  ts.transpileModule(fs.readFileSync(source, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText,
  source
);
const { filterMembers, memberLabel, soonestFirst } = loaded.exports;

test('members whose email is hidden are listed instead of crashing the page', () => {
  const members = [{ id: '1', name: 'Riya' }, { id: '2', name: 'Arjun', email: null }, { id: '3' }];
  assert.deepEqual(filterMembers(members, '').map(memberLabel), ['Arjun', 'Riya', 'ZynvoSocial user']);
  assert.deepEqual(filterMembers(members, 'RIY').map((m) => m.id), ['1']);
});

test('managers still see and search emails', () => {
  const members = [{ id: '1', name: 'Zed', email: 'b@x.in' }, { id: '2', name: 'Amy', email: 'c@x.in' }];
  assert.deepEqual(filterMembers(members, '').map(memberLabel), ['b@x.in', 'c@x.in']);
  assert.deepEqual(filterMembers(members, 'amy').map((m) => m.id), ['2']);
});

test('the next event is the soonest one, and undated events go last', () => {
  const events = [{ id: 'undated' }, { id: 'later', startDate: '2030-05-01' }, { id: 'soon', startDate: '2030-01-02T10:00:00Z' }, { id: 'bad', startDate: 'tbd' }];
  assert.deepEqual(soonestFirst(events).map((e) => e.id), ['soon', 'later', 'undated', 'bad']);
});
