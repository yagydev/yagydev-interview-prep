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
