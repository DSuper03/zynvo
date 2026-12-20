const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
function loadTs(relative) {
  const source = path.join(__dirname, relative);
  const result = ts.transpileModule(fs.readFileSync(source, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
    },
  });
  const loaded = new Module(source, module);
  loaded.filename = source;
  loaded.paths = Module._nodeModulePaths(path.dirname(source));
  // Follow relative imports of sibling TypeScript modules (e.g. './scheduledPublish').
  loaded.require = (id) => {
    const sibling = path.join(path.dirname(source), id + '.ts');
    if (id.startsWith('.') && fs.existsSync(sibling)) {
      return loadTs(path.relative(__dirname, sibling));
    }
    return Module.prototype.require.call(loaded, id);
  };
  loaded._compile(result.outputText, source);
  return loaded.exports;
}
const { publicEvent, publicClub, directorySitemap } = loadTs(
  '../src/lib/publicDirectoryData.ts'
);
const { guides } = loadTs('../src/content/guides.ts');
test('public event records omit private registrations and contact fields', () => {
  const record = publicEvent({
    id: 'event-1',
    EventName: 'Workshop',
    description: 'An organizer description',
    clubId: 'club-1',
    endDate: '2026-12-01',
    attendees: [{ email: 'private@example.com' }],
    contactEmail: 'private@example.com',
    paymentQRCode: 'secret',
  });
  assert.equal(record.name, 'Workshop');
  assert.equal(record.clubId, 'club-1');
  assert.equal(record.attendees, undefined);
  assert.equal(record.contactEmail, undefined);
  assert.equal(record.paymentQRCode, undefined);
});
test('restricted, private, unpublished and malformed listings are excluded', () => {
  for (const extra of [
    { coreTeamOnly: true },
    { published: false },
    { visibility: 'private' },
  ])
    assert.equal(
      publicEvent({ id: 'e', EventName: 'Private', ...extra }),
      null
    );
  assert.equal(publicEvent({ id: '../private', EventName: 'Wrong' }), null);
  assert.equal(publicClub({ id: 'c', name: '' }), null);
  assert.equal(
    publicClub({ id: 'c', name: 'Hidden', visibility: 'private' }),
    null
  );
});
test('club normalization keeps public identity and drops member details', () => {
  const club = publicClub({
    id: 'c',
    name: 'Robotics',
    collegeName: 'College',
    description: 'Build together',
    members: [{ email: 'private@example.com' }],
    founderEmail: 'private@example.com',
    profilePicUrl: 'javascript:alert(1)',
  });
  assert.equal(club.college, 'College');
  assert.equal(club.members, undefined);
  assert.equal(club.founderEmail, undefined);
  assert.equal(club.image, undefined);
});
test('sitemap deduplicates canonical records without inventing modification dates', () => {
  const event = publicEvent({ id: 'e', EventName: 'Event' }),
    club = publicClub({
      id: 'c',
      name: 'Club',
      updatedAt: '2026-11-29T10:00:00Z',
    });
  const entries = directorySitemap([event, event], [club]);
  assert.equal(entries.length, 2);
  assert.equal(entries[0].url, 'https://www.zynvosocial.com/events/e');
  assert.equal(entries[0].lastModified, undefined);
  assert.equal(entries[1].lastModified, '2026-11-29T10:00:00Z');
});
test('all ten guides have distinct routes and substantive, structured content', () => {
  assert.equal(guides.length, 10);
  assert.equal(new Set(guides.map((g) => g.slug)).size, 10);
  for (const guide of guides) {
    assert.match(guide.slug, /^[a-z0-9-]+$/);
    assert.ok(guide.sections.length >= 4);
    const words = guide.sections
      .flatMap((s) => [...s.paragraphs, ...(s.checklist || [])])
      .join(' ')
      .split(/\s+/);
    assert.ok(
      words.length >= 300,
      guide.slug + ' has incomplete guide content'
    );
  }
});
test('ads.txt contains the authorized publisher record', () => {
  assert.equal(
    fs.readFileSync(path.join(__dirname, '../public/ads.txt'), 'utf8').trim(),
    'google.com, pub-6745473381903668, DIRECT, f08c47fec0942fa0'
  );
});

test('signed-out server rendering exposes public content without rendering member controls', () => {
  const React = require('react');
  const { renderToString } = require('react-dom/server');
  const Gate = loadTs('../src/components/PublicContentGate.tsx').default;
  const Private = () => { throw new Error('Member content must not render for a signed-out request'); };
  const html = renderToString(React.createElement(Gate, { publicContent: React.createElement('article', null, 'Public listing'), children: React.createElement(Private) }));
  assert.match(html, /Public listing/);
});

test('crawler assets bypass Clerk while application and API routes retain middleware', () => {
  const vm = require('node:vm');
  for (const relative of ['../proxy.ts','../middleware.ts']) {
    const source=fs.readFileSync(path.join(__dirname,relative),'utf8');
    const output=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
    const exports={};
    vm.runInNewContext(output,{exports,require:(name)=>name.includes('clerk')?{clerkMiddleware:()=>null}:{NextResponse:{}}});
    const matches=pathname=>exports.config.matcher.some(pattern=>new RegExp('^'+pattern+'$').test(pathname));
    for(const asset of ['/ads.txt','/robots.txt','/sitemap.xml']) assert.equal(matches(asset),false,relative+': '+asset);
    for(const app of ['/events/example','/clubs/example','/api/private.xml']) assert.equal(matches(app),true,relative+': '+app);
  }
});

test('tickets refresh quickly near check-in and on unknown dates', () => {
  const { ticketRefreshMs } = loadTs('../src/lib/eventTime.ts');
  const now = Date.parse('2026-12-15T06:30:00Z');
  assert.equal(ticketRefreshMs('2026-12-15T13:01', now), 60000);
  assert.equal(ticketRefreshMs('2026-12-15T13:00', now), 15000);
  assert.equal(ticketRefreshMs('2026-12-15', now), 15000);
  assert.equal(ticketRefreshMs('', now), 15000);
});

test('directory requests only the needed resource and keeps the public view on later pages', async () => {
  const calls = [];
  const dependencies = {
    'server-only': {},
    react: { cache: fn => fn },
    'next/cache': { unstable_cache: fn => fn },
    './server/backend-origin': { getBackendBaseUrl: () => 'https://example.test' },
    './publicDirectoryData': { publicEvent, publicClub },
  };
  const source = fs.readFileSync(path.join(__dirname, '../src/lib/publicDirectory.ts'), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const api = {};
  const fetch = async url => {
    const { pathname, searchParams } = new URL(url);
    calls.push([pathname, searchParams.get('view'), searchParams.get('page')]);
    return { ok: true, json: async () => pathname.endsWith('/all')
      ? { totalPages: 2, response: [{ id: searchParams.get('page'), EventName: 'Event' }] }
      : { totalPages: 1, clubs: [{ id: 'c', name: 'Club' }] } };
  };
  new Function('require', 'exports', 'fetch', outputText)(key => dependencies[key], api, fetch);
  assert.equal((await api.getPublicEvents()).length, 2);
  assert.deepEqual(calls.splice(0), [
    ['/api/v1/events/all', 'directory', '1'],
    ['/api/v1/events/all', 'directory', '2'],
  ]);
  assert.equal((await api.getPublicClub('c')).name, 'Club');
  assert.deepEqual(calls, [['/api/v1/clubs/public', null, '1']]);
});
