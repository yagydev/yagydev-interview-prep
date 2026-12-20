import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { daily, backfill, spend } from '../src/data/ingestionMath.js';
import { lessonParts } from '../src/data/lessonParts.js';
test('V5.06 daily changes and monthly variable costs match the lesson', () => {
  assert.deepEqual(
    daily([1000000, 2, 2000, 10]),
    [20000, 100000, 48000000, 80000],
  );
  assert.equal(daily([1000000, 2, 5000, 10])[3], 206667);
  assert.deepEqual(spend([440000, 10, 5, 0.01, 0.02]), [2200, 21.12, 2221.12]);
  assert.deepEqual(spend([1000000, 0, 5, 0.01, 0.02]), [0, 48, 48]);
});
test('V5.06 backfill includes the last partial window', () => {
  const [rate, hours, days, windows] = backfill([2400, 200000, 70, 10]);
  assert.equal(rate, 140000);
  assert.equal(hours.toFixed(1), '285.7');
  assert.equal(days.toFixed(1), '11.9');
  assert.equal(windows, 29);
});
test('V5.06 has 53 sections with both introductions', () => {
  const read = (file) =>
    readFileSync(new URL('../src/data/' + file, import.meta.url), 'utf8');
  const topics = lessonParts(
    read('knowledgeIngestion.md'),
    JSON.parse(read('ingestionStories.json')),
    'ing',
  ).flatMap((p) => p.topics);
  assert.equal(topics.length, 53);
  topics.forEach(({ n, story, body }, i) => {
    assert.equal(n, i + 1);
    assert.ok(story[0] && story[1] && body);
  });
});
