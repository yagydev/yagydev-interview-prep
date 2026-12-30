import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LEARN } from '../src/data/lessonLearn.js';

test('lesson learn tables are rectangular and carry a tip and a task', () => {
  for (const [id, l] of Object.entries(LEARN)) {
    assert.ok(l.lead && l.tip && l.task, id);
    for (const r of l.rows) assert.equal(r.length, l.head.length, id + ' row ' + r[0]);
  }
  assert.equal(LEARN.a2.rows.length, 3);
});
test('the LLM answers subtopic has a flow and an architect lens', () => {
  const d = JSON.parse(readFileSync(new URL('../src/data/book-topics/t7_8.json', import.meta.url), 'utf8'));
  const en = d['8'].groups[0].items.find((i) => i.id === 'llm-how').en;
  assert.deepEqual(en.flow.length, 5);
  assert.ok(en.lens.points.length >= 3 && en.lens.decision);
});
test('the progress panel offers export and import of the browser backup', () => {
  const t = readFileSync(new URL('../src/ProgressPanel.jsx', import.meta.url), 'utf8');
  assert.match(t, /exportAll/);
  assert.match(t, /importAll/);
  assert.match(t, /Export backup/);
});
