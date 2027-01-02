const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');

// Exercise the actual v1 handler without contacting Clerk or the Worker.
process.env.NODE_ENV = 'production';
const source = path.resolve(__dirname, '../src/app/api/v1/[...path]/route.ts');
const loaded = new Module(source, module);
loaded.require = (id) => {
  if (id === '@/lib/server/proxy') {
    return {
      proxyPublicRequest: (_, route, options) => ({
        public: true,
        route,
        options,
      }),
      proxyAuthenticatedRequest: () => ({ public: false }),
    };
  }
  if (id === '@/lib/server/backend-origin') return {};
  return require(id);
};
const compiled = ts.transpileModule(fs.readFileSync(source, 'utf8'), {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
});
loaded._compile(compiled.outputText, source);

const club = 'clubs/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
function dispatch(method, route) {
  const request = new Request('https://example.test/api/v1/' + route, {
    method,
  });
  return loaded.exports[method](request, {
    params: Promise.resolve({ path: route.split('/') }),
  });
}

test('a signed-out team read uses the public proxy without caching', async () => {
  assert.deepEqual(await dispatch('GET', club + '/team'), {
    public: true,
    route: '/api/v1/' + club + '/team',
    options: { cache: 'no-store' },
  });
});

test('club management and writes still use the authenticated proxy', async () => {
  for (const [method, route] of [
    ['GET', club + '/link-requests'],
    ['GET', club + '/team/members'],
    ['POST', club + '/parent'],
    ['DELETE', club + '/parent'],
    ['POST', club + '/heads'],
    ['PATCH', club + '/heads/head-id'],
    ['DELETE', club + '/heads/head-id'],
    ['POST', club + '/team'],
    ['POST', 'clubs/link-requests/request-id/approve'],
  ]) {
    assert.deepEqual(
      await dispatch(method, route),
      { public: false },
      method + ' ' + route
    );
  }
});
