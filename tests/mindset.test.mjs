import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const md = readFileSync(new URL('../src/data/mindset.md', import.meta.url), 'utf8');
test('mindset page has all fifteen capabilities and twelve pillars', () => {
  assert.equal([...md.matchAll(/^### (\d+)\. /gm)].length, 15);
  const pillars = md.split('## Twelve pillars')[1].split('\n## ')[0];
  assert.equal([...pillars.matchAll(/^\| (?!Pillar|---)/gm)].length, 12);
});
test('mindset page carries no personal names, private projects or Devanagari', () => {
  assert.ok(!/Yagydev|Singh|KisaanMela|chatgpt\.com|\/Users\//i.test(md));
  assert.ok(!/[\u0900-\u097F]/.test(md));
});

test('every most-asked topic has an architect lens with a real habit and pillar', async () => {
  const { lens, habits, pillars } = await import('../src/data/topicLens.js');
  const src = readFileSync(new URL('../src/data/problemEvolution.js', import.meta.url), 'utf8');
  const names = [...src.matchAll(/\{ t: '([^']+)'/g)].map((m) => m[1]);
  assert.equal(names.length, 22);
  for (const n of names) {
    const x = lens[n];
    assert.ok(x, 'missing lens for ' + n);
    assert.ok(x.h >= 1 && x.h <= habits.length, n + ' habit');
    assert.ok(pillars.includes(x.p), n + ' pillar');
    assert.ok(x.ask && x.trap && x.ev, n + ' text');
  }
  assert.equal(Object.keys(lens).length, 22);
});
