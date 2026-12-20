import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  chunks,
  fusion,
  capacity,
  storage,
  cost,
} from '../src/data/federatedMath.js';
import { lessonParts } from '../src/data/lessonParts.js';
test('V5.05 calculators reproduce the worked examples', () => {
  assert.deepEqual(chunks([5000, 500, 100]), [13, 6200]);
  assert.deepEqual(chunks([500, 500, 100]), [1, 500]);
  assert.deepEqual(
    fusion([60]).map((x) => x.toFixed(5)),
    ['0.03227', '0.03227', '0.01613', '0.01613'],
  );
  assert.deepEqual(
    capacity([100000, 70, 1.5, 1.4, 20]).map((x) => x.toFixed(2)),
    ['41.67', '43.75', '122.50', '875.00'],
  );
  assert.deepEqual(storage([1000000, 5, 768, 2, 2]), [5000000, 15.36, 61.44]);
  assert.equal(
    cost([4620000, 1.5, 1.4, 0.001, 0.00002])[3].toFixed(2),
    '12487.86',
  );
});
test('V5.05 has bilingual introductions for every numbered section', () => {
  const read = (file) =>
    readFileSync(new URL('../src/data/' + file, import.meta.url), 'utf8');
  const topics = lessonParts(
    read('federatedRag.md'),
    JSON.parse(read('federatedStories.json')),
    'fr',
  ).flatMap((p) => p.topics);
  assert.equal(topics.length, 51);
  topics.forEach(({ n, story, body }, i) => {
    assert.equal(n, i + 1);
    assert.ok(story[0] && story[1] && body);
  });
});
