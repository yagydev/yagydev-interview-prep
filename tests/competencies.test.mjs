import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DOMAINS } from '../src/data/competencies.js';
import { resolve } from '../src/data/competencyResolve.js';
import { evidenceReader } from '../src/competencyProgress.js';
import { weeks, roadmapPath } from '../src/data/roadmap.js';
import { rolePaths } from '../src/data/rolePaths.js';
import { SPRINT } from '../src/data/sprint.js';
import { slug } from '../src/slug.js';

const text = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const json = (p) => JSON.parse(text(p));
const bankById = Object.fromEntries(['m1', 'm2', 'm3'].flatMap((f) => json('src/data/interview-bank/' + f + '.json')).map((m) => [m.id, m]));
const app = text('src/App.jsx');
const all = DOMAINS.flatMap((d) => d.competencies);
const headings = (md, marks) => [...md.matchAll(new RegExp('^' + marks + ' (.+)$', 'gm'))].map((m) => slug(m[1].trim()));

// Does this link, including its anchor, exist in the content? An unknown URL shape is false.
function exists(href) {
  const [path, anchor] = href.split('#');
  let m;
  if ((m = path.match(/^\/book\/([^/]+)$/))) {
    const c = json('src/data/book.json').find((x) => x.id === m[1]);
    return !!c && (!anchor || headings(c.md, '###').includes(anchor));
  }
  if ((m = path.match(/^\/sprint\/(\d+)$/))) return !anchor && +m[1] >= 1 && +m[1] <= SPRINT.length;
  if ((m = path.match(/^\/kit\/([^/]+)$/))) {
    const file = readdirSync(new URL('../src/data/kit/', import.meta.url)).find((f) => f === m[1] + '.md');
    return !!file && (!anchor || headings(text('src/data/kit/' + file), '#{2,3}').includes(anchor));
  }
  if ((m = path.match(/^\/problem\/guides\/([^/]+)$/))) {
    const file = readdirSync(new URL('../src/data/guides/', import.meta.url)).find((f) => f.replace(/^\d+-|\.md$/g, '') === m[1]);
    return !!file && (!anchor || headings(text('src/data/guides/' + file), '##').includes(anchor));
  }
  const design = { '/problem/federated-rag': ['fr', 'federatedRag.md'], '/problem/knowledge-ingestion': ['ing', 'knowledgeIngestion.md'] }[path];
  if (design) {
    if (!anchor) return true;
    const n = anchor.match(new RegExp('^' + design[0] + '-(\\d+)$'))?.[1];
    return !!n && new RegExp('^## ' + n + '\\. ', 'm').test(text('src/data/' + design[1]));
  }
  if (path.startsWith('/lab/')) {
    const page = app.match(new RegExp('<Route path="' + path + '" element=\\{<(\\w+) />\\}'))?.[1];
    if (!page) return false;
    if (!anchor) return true;
    // the lab shows one section at a time, so the sidebar list must know the id as well as the page
    const nav = text('src/data/labsNav.js').split('"to": "' + path + '"')[1]?.split('"to":')[0] ?? '';
    return nav.includes('"' + anchor + '",') && text('src/pages/' + page + '.jsx').includes('<Sec id="' + anchor + '"');
  }
  return false;
}

test('the link checker rejects things that do not exist', () => {
  for (const href of ['/nowhere', '/book/no-such-chapter', '/sprint/99', '/kit/28-rag-build-concepts#no-such-heading',
    '/problem/guides/data-architecture#no-such-heading', '/problem/federated-rag#fr-999', '/problem/knowledge-ingestion#fr-1', '/lab/rag#no-such-section']) {
    assert.equal(exists(href), false, href);
  }
});
test('ids are unique and safe as anchors, and each domain is a readable size', () => {
  assert.equal(new Set(DOMAINS.map((d) => d.id)).size, DOMAINS.length);
  assert.equal(new Set(all.map((c) => c.id)).size, all.length);
  for (const d of DOMAINS) {
    assert.ok(d.competencies.length >= 8 && d.competencies.length <= 12, d.id);
    for (const c of d.competencies) {
      assert.match(c.id, /^[a-z][a-z0-9-]*$/);
      assert.ok(c.title && c.outcomes.length >= 2 && c.outcomes.length <= 3, c.id + ' outcomes');
    }
  }
});
test('every prerequisite comes earlier in the list, so there are no cycles', () => {
  for (const d of DOMAINS) {
    const earlier = new Set();
    for (const c of d.competencies) {
      for (const id of c.before) assert.ok(earlier.has(id), c.id + ' needs ' + id + ' first');
      earlier.add(c.id);
    }
  }
});
test('each competency has a short list of distinct resources', () => {
  for (const d of DOMAINS) for (const m of d.more) assert.ok(m.label && exists(m.href), m.href);
  for (const c of all) {
    assert.ok(c.resources.length >= 1 && c.resources.length <= 6, c.id);
    assert.equal(new Set(c.resources.map((r) => JSON.stringify(r))).size, c.resources.length, c.id + ' duplicate');
    for (const r of c.resources) assert.ok(c.resources.filter((x) => x.type === r.type).length <= 2, c.id + ' too many ' + r.type);
  }
});
test('every module, lesson and interview reference resolves to a title and a link', () => {
  const modules = new Set(weeks.flatMap((w) => w.modules.map((m) => m.id)));
  const lessons = new Set(Object.values(rolePaths).flatMap((r) => r.lessons.map((l) => l.id)));
  for (const c of all) for (const r of c.resources) {
    if (r.type === 'module') assert.ok(modules.has(r.id), c.id + ' ' + r.id);
    if (r.type === 'lesson') assert.ok(lessons.has(r.id), c.id + ' ' + r.id);
    const link = resolve(r, bankById);
    assert.ok(link?.title && link.href, c.id + ' ' + JSON.stringify(r));
  }
});
test('a module link uses the week that holds the module', () => {
  for (const c of all) for (const r of c.resources.filter((x) => x.type === 'module')) {
    const [path, id] = resolve(r, bankById).href.split('#');
    assert.ok(weeks[+path.slice(roadmapPath.length + 1) - 1].modules.some((m) => m.id === id), r.id);
  }
});
test('every lesson, lab and reading link exists, with its anchor', () => {
  for (const c of all) for (const r of c.resources.filter((x) => ['lesson', 'lab', 'read'].includes(x.type))) {
    const { href } = resolve(r, bankById);
    assert.ok(exists(href), c.id + ' ' + href);
  }
});
test('each interview link still points at the pinned question', () => {
  for (const c of all) for (const r of c.resources.filter((x) => x.type === 'interview')) {
    const q = bankById[r.module]?.sections[r.s]?.rows[r.j]?.[0];
    assert.ok(q && r.pin && q.includes(r.pin), c.id + ' ' + r.module + ' ' + r.s + ':' + r.j + ' is now: ' + q);
  }
});
test('each domain has a route', () => {
  for (const d of DOMAINS) assert.ok(app.includes('path="' + d.path + '"'), d.path);
});
test('no personal names, private links, local paths or Devanagari', () => {
  const t = JSON.stringify(DOMAINS);
  assert.ok(!/Yagydev|Singh|KisaanMela|chatgpt\.com|\/Users\//i.test(t));
  assert.ok(!/[\u0900-\u097F]/.test(t));
});
test('the registry stays import-free, progress stays read-only and the stored keys still exist', () => {
  assert.ok(!/^\s*import\b/m.test(text('src/data/competencies.js')));
  assert.ok(!/setItem|removeItem/.test(text('src/competencyProgress.js')));
  assert.ok(text('src/pages/Home.jsx').includes("'home-path-v1'"));
  assert.ok(text('src/pages/ArchitectureRoadmap.jsx').includes("'roadmap-done'"));
  assert.ok(!text('src/TopNav.jsx').includes('competencies'));
});

const one = (type) => {
  const r = all.flatMap((c) => c.resources).find((x) => x.type === type);
  return [r, resolve(r, bankById)];
};
const withStorage = (values, run) => {
  globalThis.localStorage = { getItem: (k) => (k in values ? values[k] : null) };
  try { return run(); } finally { delete globalThis.localStorage; }
};
test('progress labels come from what the browser stored', () => {
  const [lesson, lessonLink] = one('lesson');
  const [mod, modLink] = one('module');
  const [lab, labLink] = one('lab');
  const [iv, ivLink] = one('interview');
  const [path, section] = labLink.href.split('#');
  withStorage({
    'home-path-v1': JSON.stringify({ architect: { done: [lesson.id] } }),
    'roadmap-done': JSON.stringify([mod.id]),
    'labs-seen-v1': JSON.stringify({ [path]: [section] }),
    'ib-done-v1': JSON.stringify({ [iv.module]: [iv.s + ':' + iv.j] }),
  }, () => {
    const label = evidenceReader();
    assert.equal(label(lesson, lessonLink), 'lesson completed');
    assert.equal(label(mod, modLink), 'module ticked');
    assert.equal(label(lab, labLink), 'section viewed');
    assert.equal(label(iv, ivLink), 'question studied');
  });
  withStorage({ 'progress-v1': JSON.stringify({ [lessonLink.href]: 1 }) }, () => {
    assert.equal(evidenceReader()(lesson, lessonLink), 'visited');
  });
});
test('missing, malformed or wrongly shaped storage gives no label and no crash', () => {
  const keys = ['home-path-v1', 'roadmap-done', 'labs-seen-v1', 'ib-done-v1', 'progress-v1'];
  const bad = ['{', 'null', '5', '"text"', '[]', '{}', JSON.stringify({ architect: { done: 5 }, engineer: null, '/lab/rag': 5, m07: {} })];
  const check = () => {
    const label = evidenceReader();
    for (const c of all) for (const r of c.resources) assert.equal(label(r, resolve(r, bankById)), null);
  };
  check(); // no localStorage at all
  for (const v of bad) withStorage(Object.fromEntries(keys.map((k) => [k, v])), check);
});
test('a lesson id that differs between the two courses must name its course', () => {
  const [a, e] = [rolePaths.architect, rolePaths.engineer].map((r) => new Map(r.lessons.map((l) => [l.id, l.title])));
  for (const c of all) for (const r of c.resources) {
    if (r.type === 'lesson' && !r.role && a.has(r.id) && e.has(r.id)) assert.equal(a.get(r.id), e.get(r.id), c.id + ' ' + r.id);
  }
  const p5 = { type: 'lesson', id: 'p5', role: 'architect' };
  assert.equal(resolve(p5, bankById).title, a.get('p5'));
  const label = (role) => withStorage({ 'home-path-v1': JSON.stringify({ [role]: { done: ['p5', 'b2'] } }) }, () => {
    const read = evidenceReader();
    return [read(p5, resolve(p5, bankById)), read({ type: 'lesson', id: 'b2' }, { href: '/book/x' })];
  });
  assert.deepEqual(label('architect'), ['lesson completed', 'lesson completed']);
  assert.deepEqual(label('engineer'), [null, 'lesson completed']);
});
test('only pages that record visits can show visited, and interview links have the exact address', () => {
  const kit = { type: 'read', href: '/kit/28-rag-build-concepts#the-grounded-prompt' };
  const guide = { type: 'read', href: '/problem/guides/data-architecture#x' };
  withStorage({ 'progress-v1': JSON.stringify({ '/kit/28-rag-build-concepts': 1, '/problem/guides/data-architecture': 1 }) }, () => {
    const read = evidenceReader();
    assert.equal(read(kit, kit), 'visited');
    assert.equal(read(guide, guide), null);
  });
  assert.equal(resolve({ type: 'interview', module: 'm06', s: 2, j: 3 }, bankById).href, '/masterclass/interview/m06#q-2-3');
});
