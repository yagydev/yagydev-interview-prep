import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/data/guides/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
const read = (f) => readFileSync(new URL(f, dir), 'utf8');
const meta = readFileSync(new URL('../src/data/guides.js', import.meta.url), 'utf8');

test('thirteen guides, each registered in guides.js', () => {
  assert.equal(files.length, 13);
  for (const f of files) assert.ok(meta.includes("'./guides/" + f + "?raw'"), f + ' is not imported');
  const ids = [...meta.matchAll(/id: '([a-z-]+)', group:/g)].map((m) => m[1]);
  assert.equal(ids.length, 13);
  assert.equal(new Set(ids).size, 13);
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
test('the prompt injection guide has its working parts and no payload material', () => {
  const f = '13-prompt-injection-and-red-teaming.md';
  const t = read(f);
  for (const h of ['## Exfiltration channels', '## Excessive agency', '## Red-team programme', '## Controls that look strong but are weak', '## Incident response']) assert.ok(t.includes(h), h);
  assert.match(t, /Worked example/);
  assert.match(t, /check the current edition/i);
  assert.match(t, /illustrative/i);
  assert.ok(!t.includes('```'), 'no code fences');
  assert.ok(!/http/i.test(t), 'no URLs');
});
test('roadmap module AM06.05 links to the prompt injection guide', () => {
  const rl = readFileSync(new URL('../src/data/roadmapLinks.js', import.meta.url), 'utf8');
  const line = rl.split('\n').find((l) => l.includes('"AM06.05"'));
  assert.ok(line && line.includes('/problem/guides/prompt-injection-and-red-teaming'));
});
test('glossary entries are [term, definition] pairs with unique terms', () => {
  const gl = JSON.parse(readFileSync(new URL('../src/data/glossary.json', import.meta.url), 'utf8'));
  const seen = new Set();
  for (const e of gl) {
    assert.ok(Array.isArray(e) && e.length === 2 && typeof e[0] === 'string' && typeof e[1] === 'string');
    assert.ok(!seen.has(e[0].toLowerCase()), 'duplicate ' + e[0]);
    seen.add(e[0].toLowerCase());
  }
});
