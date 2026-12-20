import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { credits, pods, savings, route } from '../src/data/gatewayMath.js';
import { lessonParts } from '../src/data/lessonParts.js';

test('V5.04 examples reproduce the worked numbers', () => {
  assert.deepEqual(credits([20, 5, 0, 2, 15]), [10, 10, 5, 0]);
  assert.deepEqual(credits([20, 5, 18, 1, 30]), [20, 20, 10, 0]);
  assert.deepEqual(pods([42, 10, 200, 70]), [420, 3, 6, 4]);
  assert.deepEqual(pods([500, 30, 500, 70]), [15000, 43, 66, 44]);
  assert.deepEqual(savings([6600000, 20, 2]), [1320000, 26400]);
});
test('routing checks authorisation before capacity', () => {
  ['A / S02', 'A / S03', 'B / S04', 'C / S01', 'C / S05'].forEach((result, i) =>
    assert.equal(route(i, i, true, true)[0], result),
  );
  assert.equal(route(2, 2, false, false)[0], 'Deny');
  assert.equal(route(3, 2, true, true)[0], 'Deny');
  assert.equal(route(1, 1, true, false)[0], 'Defer');
  assert.match(route(4, 4, true, false)[1], /Queue/);
});
test('cell and gateway lesson sections match their bilingual introductions', () => {
  const read = (file) =>
    readFileSync(new URL('../src/data/' + file, import.meta.url), 'utf8');
  for (const [module, name, total] of [
    ['cellExecution', 'cell', 45],
    ['gatewayRouting', 'gateway', 37],
  ]) {
    const topics = lessonParts(
      read(module + '.md'),
      JSON.parse(read(name + 'Stories.json')),
      name,
    ).flatMap((p) => p.topics);
    assert.equal(topics.length, total);
    topics.forEach(({ n, story, body }, i) => {
      assert.equal(n, i + 1);
      assert.ok(story[0] && story[1] && body);
    });
  }
});
