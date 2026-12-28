import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/data/guides/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
const read = (f) => readFileSync(new URL(f, dir), 'utf8');
const meta = readFileSync(new URL('../src/data/guides.js', import.meta.url), 'utf8');

test('twelve guides, each registered in guides.js', () => {
  assert.equal(files.length, 12);
  for (const f of files) assert.ok(meta.includes("'./guides/" + f + "?raw'"), f + ' is not imported');
  const ids = [...meta.matchAll(/id: '([a-z-]+)', group:/g)].map((m) => m[1]);
  assert.equal(ids.length, 12);
  assert.equal(new Set(ids).size, 12);
  for (const f of files) assert.ok(ids.includes(f.replace(/^\d+-|\.md$/g, '')), f + ' has no matching id');
});
test('each guide has the same working parts', () => {
  for (const f of files) {
    const t = read(f);
    assert.match(t, /^# .+/m, f + ' title');
    for (const h of ['## The decision', '## Common mistakes', '## Interview questions', '## Related in this app']) assert.ok(t.includes(h), f + ' lacks ' + h);
    assert.match(t, /Worked example|worked example/, f + ' lacks a worked example');
    assert.ok(t.split(/\s+/).length > 600, f + ' is too short');
  }
});
test('internal links point at the guides, labs, book, kit, patterns or problem pages', () => {
  const ids = new Set(files.map((f) => f.replace(/^\d+-|\.md$/g, '')));
  for (const f of files) for (const [, href] of read(f).matchAll(/\]\((\/[^)]+)\)/g)) {
    assert.match(href, /^\/(lab|book|kit|patterns|problem|masterclass|story)(\/|$)/, f + ' ' + href);
    const g = href.match(/^\/problem\/guides\/([a-z-]+)/);
    if (g) assert.ok(ids.has(g[1]), f + ' links to a missing guide ' + href);
  }
});
test('no personal names, private project names, company names or Devanagari', () => {
  for (const f of files) {
    const t = read(f);
    assert.ok(!/Yagydev|Singh|KisaanMela|chatgpt\.com|\/Users\//i.test(t), f);
    assert.ok(!/[\u0900-\u097F]/.test(t), f + ' has Devanagari');
  }
});
