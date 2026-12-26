import test from 'node:test';
import assert from 'node:assert/strict';
import { versions, layers, topics, sections } from '../src/data/problemEvolution.js';

const tags = versions.map((v) => v.tag);
test('combined view covers V3 and V5.02 to V5.06 in order', () => {
  assert.deepEqual(tags, ['V3', 'V5.02', 'V5.03', 'V5.04', 'V5.05', 'V5.06']);
});
test('every layer and topic refers to a known version', () => {
  for (const l of layers) l.by.forEach((v) => assert.ok(tags.includes(v), l.id + ' ' + v));
  for (const t of topics) t.v.forEach((v) => assert.ok(tags.includes(v), t.t + ' ' + v));
});
test('topic links point to real Problem routes and section ids', () => {
  for (const t of topics) for (const [, to] of t.l) assert.match(to, /^\/problem(\/\d+|\/(control-plane|cell-execution|gateway-routing|federated-rag|knowledge-ingestion)(#[a-z]+-\d+)?)$/);
});
test('section ids are unique', () => {
  assert.equal(new Set(sections.map((s) => s[0])).size, sections.length);
});
import { themes } from '../src/data/problemEvolution.js';
test('landing themes place every most-asked topic exactly once', () => {
  const placed = themes.flatMap((t) => t.topics).sort();
  assert.deepEqual(placed, topics.map((t) => t.t).sort());
});
