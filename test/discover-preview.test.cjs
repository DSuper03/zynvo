const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

test('homepage asks for six summaries and supports both API versions', async () => {
  const source = fs.readFileSync(path.join(__dirname, '../src/app/discover/discoverImages.ts'), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  });
  const api = {};
  const get = async url => {
    assert.equal(url, '/api/v1/post/all?page=1&view=preview&limit=6');
    return { data: { posts: [
      { id: 'summary', _count: { upvotes: 4, comments: 3 } },
      { id: 'old', upvotes: [{}] },
    ] } };
  };
  new Function('require', 'exports', outputText)(() => ({ get }), api);
  const cards = await api.fetchDiscoverPostPreviews(6);
  assert.deepEqual(cards.map(({ likes, comments }) => [likes, comments]), [[4, 3], [1, 0]]);
});
