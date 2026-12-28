import test from 'node:test';
import assert from 'node:assert/strict';
import { weeks, phases } from '../src/data/roadmap.js';

test('twelve weeks, each with ten uniquely numbered modules (120 in all)', () => {
  assert.equal(weeks.length, 12);
  const ids = weeks.flatMap((w) => w.modules.map((m) => m.id));
  assert.equal(ids.length, 120);
  assert.equal(new Set(ids).size, 120);
  for (const w of weeks) {
    assert.equal(w.modules.length, 10);
    assert.ok(w.modules.every((m) => m.topic && m.deliverable));
    assert.ok(w.assignment && w.review && w.challenge.length >= 3 && w.read.length >= 2);
  }
});
test('phases cover every week exactly once', () => {
  assert.deepEqual(phases.flatMap((p) => p.weeks).sort((a, b) => a - b), weeks.map((w) => w.n));
});
test('reading links point inside the Problem section', () => {
  for (const w of weeks) for (const [, to] of w.read) assert.ok(to.startsWith('/problem/'), to);
});
test('no personal names, private project names or Devanagari', () => {
  const t = JSON.stringify(weeks);
  assert.ok(!/Yagydev|Singh|KisaanMela|chatgpt\.com/i.test(t));
  assert.ok(!/[\u0900-\u097F]/.test(t));
});
