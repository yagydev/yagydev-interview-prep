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

import { referencePlan } from '../src/simulator/telemetry/reference.ts';
import { normalize } from '../src/simulator/telemetry/stream.ts';
import { referenceStream } from '../scripts/simulator-stream.mjs';
import { createServer } from 'node:http';

test('reference plans cover only registered workflows and scenarios', () => {
  for (const topic of Object.keys(cases)) {
    for (const scenario of ['fault', 'success']) {
      const plan = referencePlan('/' + topic + '/' + scenario);
      assert.ok(plan.length);
      assert.ok(plan.every((step) => step.topic === topic));
      assert.equal(
        plan.some((step) => step.error),
        scenario === 'fault',
      );
    }
  }
  assert.equal(referencePlan('/constructor/success'), null);
  assert.equal(referencePlan('/rag/unknown'), null);
  assert.equal(referencePlan('/rag/fault?token=1'), null);
  const plan = referencePlan('/rag/success');
  assert.equal(plan[1].start, plan[2].start);
});
test('workflow SSE preserves retries, rejects cross-topic frames and excludes example payloads', async (t) => {
  const plan = referencePlan('/kafka/fault');
  const server = createServer((req, res) => referenceStream(req, res, plan));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const response = await fetch('http://127.0.0.1:' + server.address().port);
  const body = await response.text();
  assert.match(body, /event: complete/);
  assert.doesNotMatch(body, /"request"|"response"|"workMs"/);
  const frames = body
    .split('\n')
    .filter((l) => l.startsWith('data: {"'))
    .map((l) => l.slice(6));
  const graph = build('kafka');
  const events = frames.map((frame) => normalize(frame, graph, 'reference'));
  assert.deepEqual(
    events.filter((e) => e.error).map((e) => e.attempt),
    [1, 2, 3],
  );
  assert.equal(events.at(-1).nodeId, plan.at(-1).nodeId);
  assert.equal(new Set(events.map((e) => e.traceId)).size, 1);
  assert.throws(() => normalize(frames[0], build('rag'), 'live'));
  assert.throws(() =>
    normalize(JSON.stringify({ ...JSON.parse(frames[0]), topic: undefined }), graph, 'live'),
  );
});
