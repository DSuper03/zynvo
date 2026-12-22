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

const { videoId } = loadTs(path.join(__dirname, '../src/lib/youtubeVideo.ts'));
test('accepts YouTube watch, live, embed and share URLs', () => {
  for (const link of ['www.youtube.com/watch?v=abc_DEF-123&t=4','youtube.com/live/abc_DEF-123?si=test','youtu.be/abc_DEF-123','www.youtube.com/embed/abc_DEF-123']) {
    assert.equal(videoId('https://' + link), 'abc_DEF-123');
  }
});
test('rejects other hosts, channels and invalid IDs', () => {
  for (const link of ['https://www.youtube.com.example.org/watch?v=abc_DEF-123','https://youtube.com/@channel','http://youtu.be/abc_DEF-123','https://youtu.be/too-short','']) {
    assert.equal(videoId(link), null);
  }
});
