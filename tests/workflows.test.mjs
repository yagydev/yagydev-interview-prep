import test from 'node:test';
import assert from 'node:assert/strict';
import { cases } from '../src/simulator/workflows/cases.ts';
import { build } from '../src/simulator/workflows/build.ts';
import { interview } from '../src/simulator/workflows/interview.ts';
import { defaults, inference } from '../src/simulator/inference/model.ts';
import { simulate, end } from '../src/simulator/core/engine.ts';

for (const [topic, c] of Object.entries(cases))
  test('Simulator ' + topic, () => {
    const g = build(topic);
    const [good, bad] = g.scenarios.map((s) => simulate(g, defaults, s, 'test'));
    assert.equal(good.at(-1).response.result, c.stages.at(-1)[3]);
    assert.equal(good.length, c.stages.length + (c.repeat ? 2 : 0));
    if (c.parallel) {
      assert.equal(good[1].start, good[2].start);
      assert.equal(good[3].start, Math.max(end(good[1]), end(good[2])));
      assert.equal(Object.keys(good[3].request).length, 2);
    }
    assert.equal(bad.find((e) => e.error).error, c.fault[1]);
    if (c.recovery) assert.equal(bad.at(-1).response.result, c.recovery.at(-1)[3]);
    else assert.ok(bad.some((e) => e.status === 'failed'));
    if (topic === 'kafka')
      assert.deepEqual(
        bad.filter((e) => e.error).map((e) => e.attempt),
        [1, 2, 3],
      );
  });
test('Interview choices include correct trace answers', () => {
  for (const graph of [inference, ...Object.keys(cases).map(build)]) {
    const qs = interview(graph);
    assert.equal(qs.length, 7);
    for (const q of qs.slice(0, 4)) assert.ok(q.choices.includes(q.answer) && q.choices.length > 1);
  }
});
