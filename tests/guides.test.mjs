import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/data/guides/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort();
const read = (f) => readFileSync(new URL(f, dir), 'utf8');
const meta = readFileSync(new URL('../src/data/guides.js', import.meta.url), 'utf8');

test('fourteen guides, each registered in guides.js', () => {
  assert.equal(files.length, 14);
  for (const f of files) assert.ok(meta.includes("'./guides/" + f + "?raw'"), f + ' is not imported');
  const ids = [...meta.matchAll(/id: '([a-z-]+)', group:/g)].map((m) => m[1]);
  assert.equal(ids.length, 14);
  assert.equal(new Set(ids).size, 14);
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
test('the AI tool vetting guide has its working parts', () => {
  const t = read('14-vetting-ai-tools.md');
  for (const h of ['## Who actually receives the data', '## Hard gates before any scoring', '## Claims versus evidence', '## What may be pasted in', '## Trial it safely', '## Controls and their limits', '## Offer a sanctioned alternative', '## If data has already been pasted', '## Re-review and offboarding']) assert.ok(t.includes(h), h);
  const tables = t.split('\n').filter((l) => /^\|(\s*:?-+:?\s*\|)+\s*$/.test(l));
  assert.ok(tables.length <= 4, 'too many tables');
  for (const row of tables) assert.ok(row.split('|').length - 2 <= 3, 'too many columns');
  assert.ok(!/http/i.test(t), 'no URLs');
  assert.ok(!t.includes('```'), 'no code fences');
  assert.ok(!/verify before publishing/i.test(t), 'no drafting notes');
});
test('roadmap module AM06.06 links to the AI tool vetting guide', () => {
  const rl = readFileSync(new URL('../src/data/roadmapLinks.js', import.meta.url), 'utf8');
  const line = rl.split('\n').find((l) => l.includes('"AM06.06"'));
  assert.ok(line && line.includes('/problem/guides/vetting-ai-tools'));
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

test('heading anchors in links between guides exist', async () => {
  const { slug } = await import('../src/slug.js');
  const src = readFileSync(new URL('../src/data/guides.js', import.meta.url), 'utf8');
  const heads = {};
  for (const f of files) {
    const id = f.replace(/^\d+-|\.md$/g, '');
    if (!src.includes("'" + id + "'")) continue;
    heads[id] = new Set([...readFileSync(new URL(f, dir), 'utf8').matchAll(/^#{2,3} (.+)$/gm)].map((m) => slug(m[1])));
  }
  let checked = 0;
  for (const f of files) {
    for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/\]\(\/problem\/guides\/([\w-]+)#([\w-]+)\)/g)) {
      if (!heads[m[1]]) continue;
      checked++;
      assert.ok(heads[m[1]].has(m[2]), f + ' -> ' + m[1] + '#' + m[2]);
    }
  }
  assert.ok(checked >= 5, 'expected guide anchors to check');
});
