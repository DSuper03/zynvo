const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const source = path.join(__dirname, '../src/lib/ticketAccess.ts');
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
const { ticketLock } = loaded.exports;

test('unapproved and rejected registrations do not expose a usable ticket', () => {
  assert.equal(ticketLock('pending', 'CONFIRMED').tone, 'pending');
  assert.equal(ticketLock('rejected', 'CONFIRMED').tone, 'rejected');
  assert.equal(ticketLock(null, null).tone, 'pending');
});
test('approved registrations still wait for payment confirmation', () => {
  assert.equal(ticketLock('approved', 'PENDING').tone, 'pending');
  assert.equal(ticketLock('approved', 'REJECTED').tone, 'rejected');
  assert.equal(ticketLock('approved', 'CONFIRMED'), null);
  assert.equal(ticketLock('approved', null), null);
});
