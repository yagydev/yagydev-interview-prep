import test from 'node:test';
import assert from 'node:assert/strict';
import { catalog } from '../src/simulator/workflows/catalog.ts';
import { architectAnswers } from '../src/simulator/workflows/architectAnswers.ts';

test('each simulator topic has its own complete architect answer', () => {
  const topics = catalog.map(([id]) => id);
  assert.deepEqual(Object.keys(architectAnswers).sort(), topics.sort());
  for (const field of ['definition', 'question', 'design', 'risk', 'measure']) {
    const values = topics.map((id) => architectAnswers[id][field].trim());
    assert.ok(values.every(Boolean), field);
    assert.equal(new Set(values).size, topics.length, field);
  }
});
