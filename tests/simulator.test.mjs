import test from 'node:test';
import assert from 'node:assert/strict';
import { simulate, end } from '../src/simulator/core/engine.ts';
import { createPlayer, project } from '../src/simulator/core/store.ts';
import {
  inference,
  defaults,
  scenarios,
  summarize,
  sample,
  bytes,
  pieces,
} from '../src/simulator/inference/model.ts';
import { normalize, subscribe } from '../src/simulator/telemetry/stream.ts';
import { referenceStream } from '../scripts/simulator-stream.mjs';
import { createServer } from 'node:http';

const run = (id = 'success', config = defaults, after = -1) =>
  simulate(
    inference,
    config,
    scenarios.find((s) => s.id === id),
    'test',
    after,
  );
test('one prompt prefill, initial sample before decode, only approved tokens delivered', () => {
  const events = run();
  assert.deepEqual(run(), events);
  assert.equal(new Set(events.map((e) => e.spanId)).size, events.length);
  assert.equal(new Set(events.map((e) => e.nodeId)).size, 15);
  assert.equal(events.filter((e) => e.nodeId === 'decode').length, defaults.max - 1);
  assert.ok(
    events.findIndex((e) => e.nodeId === 'sample') < events.findIndex((e) => e.nodeId === 'decode'),
  );
  assert.equal(events.filter((e) => e.nodeId === 'prefill').length, 1);
  for (const [i, e] of events.entries()) {
    if (e.nodeId === 'stream') assert.equal(events[i - 1].metrics.approved, 1);
    if (i) assert.equal(events[i - 1].spanId, e.parentSpanId);
  }
  const metrics = summarize(events);
  assert.equal(metrics.ttft, end(events.find((e) => e.nodeId === 'stream')));
  assert.equal(metrics.tps, 1000 / 35);
  assert.equal(metrics.delivered, 8);
  assert.equal(metrics.input, pieces(defaults).length);
  assert.ok(Math.abs(metrics.cost - (metrics.input + 24) / 1e6) < 1e-10);
  assert.equal(bytes(1), 98304);
  assert.equal(
    events.filter((e) => e.nodeId === 'cache').at(-1).metrics.cacheBytes,
    bytes(metrics.input + 7),
  );
});
test('sampling is seeded, filtered and normalized even at greedy temperature', () => {
  for (const temperature of [0, 0.1, 1, 2])
    for (const p of [0.1, 0.5, 1])
      for (const k of [1, 2, 3]) {
        const settings = { ...defaults, temperature, p, k };
        const s = sample(settings, 0);
        assert.deepEqual(s, sample(settings, 0));
        assert.ok(Math.abs(s.probabilities.reduce((a, b) => a + b) - 1) < 1e-9);
        assert.ok(s.probabilities.filter(Boolean).length <= k);
        assert.ok(s.probabilities[s.candidates.indexOf(s.piece)] > 0);
      }
  assert.equal(summarize(run('success', { ...defaults, max: 1 })).tps, null);
});
for (const scenario of scenarios.slice(1, 5))
  test(scenario.name + ' terminates without streaming', () => {
    const events = run(scenario.id);
    assert.equal(events.find((e) => e.status === 'failed').nodeId, scenario.failure.target);
    assert.equal(events.at(-1).status, 'skipped');
    assert.equal(summarize(events).delivered, 0);
    assert.equal(summarize(events).ttft, null);
    assert.equal(events.filter((e) => e.status === 'retrying').length, scenario.failure.retries);
  });
test('fallback preserves the execution prefix and reaches a second provider before delivery', () => {
  const events = run('fallback', defaults, 6);
  assert.deepEqual(events.slice(0, 7), run().slice(0, 7));
  assert.deepEqual(
    events.filter((e) => e.nodeId === 'route').map((e) => e.response.provider),
    ['Primary', 'Backup'],
  );
  assert.equal(events.at(-1).status, 'success');
  assert.equal(summarize(events).delivered, 8);
});
test('parallel branches, async delivery, join and bounded loops', () => {
  const graph = {
    start: 'a',
    nodes: ['a', 'b', 'c', 'd'].map((id) => ({ id })),
    edges: ['ab', 'ac', 'bd', 'cd'].map((id) => ({
      id,
      source: id[0],
      target: id[1],
      protocol: 'Kafka',
      mode: 'async',
    })),
    joins: ['d'],
    maxEvents: 10,
    execute: (id) => ({ durationMs: id === 'b' ? 10 : 2, response: { id } }),
  };
  const events = simulate(graph, {}, scenarios[0], 'test');
  assert.deepEqual(
    events.map((e) => e.start),
    [0, 2, 2, 12],
  );
  assert.equal(project(events, 2, true).pending.size, 2);
  assert.deepEqual(events.at(-1).request, { bd: { id: 'b' }, cd: { id: 'c' } });
  assert.throws(
    () =>
      simulate(
        {
          ...graph,
          execute: (id) => ({ durationMs: 1, response: {}, next: id === 'a' ? ['ab'] : undefined }),
        },
        {},
        scenarios[0],
        'test',
      ),
    /join/,
  );
  assert.throws(
    () =>
      simulate({ ...graph, edges: [{ id: 'aa', source: 'a', target: 'a' }] }, {}, scenarios[0], 'test'),
    /limit/,
  );
});
test('store freezes, seeks and replays without changing measurements', () => {
  const store = createPlayer(),
    s = store.getState;
  s().load(run());
  s().tick();
  s().play(false);
  s().tick();
  assert.equal(s().index, 1);
  s().seek(0);
  assert.equal(project(s().events, 0, false).states.size, 1);
  store.setState({ speed: 4 });
  s().play(true);
  while (s().playing) s().tick();
  assert.deepEqual(summarize(s().events), summarize(run()));
  s().play(true);
  assert.equal(s().index, 0);
  s().reset();
  assert.equal(s().index, -1);
});
const span = {
  nodeId: 'client',
  status: 'success',
  traceId: '1'.repeat(32),
  spanId: '2'.repeat(16),
  sequence: 0,
  start: 0,
  durationMs: 20,
};
test('adapter strips sensitive attributes, rejects unknown nodes and malformed span IDs', () => {
  const event = normalize(
    JSON.stringify({ ...span, prompt: 'private', request: { secret: 'private' } }),
    inference,
    'live',
  );
  assert.ok(!JSON.stringify(event).includes('private'));
  for (const override of [
    { nodeId: 'unknown' },
    { spanId: '0'.repeat(16) },
    { durationMs: -1 },
    { edgeId: 'client-gateway' },
  ])
    assert.throws(() => normalize(JSON.stringify({ ...span, ...override }), inference, 'live'));
});
test('SSE deduplicates on resume and stops on a missing event', (t) => {
  const previous = globalThis.EventSource;
  t.after(() => {
    globalThis.EventSource = previous;
  });
  let source;
  globalThis.EventSource = class {
    static CLOSED = 2;
    constructor() {
      source = this;
    }
    addEventListener() {}
    close() {
      this.closed = true;
    }
  };
  const data = [],
    messages = [];
  const start = (url) =>
    subscribe(
      url,
      inference,
      'live',
      (e) => data.push(e),
      (msg) => messages.push(msg),
    );
  assert.throws(() => start('//external'));
  start('/events');
  const emit = (sequence) => source.onmessage({ data: JSON.stringify({ ...span, sequence }) });
  emit(0);
  source.onerror();
  emit(0);
  emit(1);
  emit(3);
  assert.equal(data.length, 2);
  assert.equal(source.closed, true);
  assert.match(messages[0], /Reconnecting/);
});
test('reference service produces a complete valid OpenTelemetry trace over SSE', async (t) => {
  const server = createServer(referenceStream);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const response = await fetch('http://127.0.0.1:' + server.address().port);
  const body = await response.text();
  const events = body
    .split('\n')
    .filter((l) => l.startsWith('data: {"'))
    .map((l) => normalize(l.slice(6), inference, 'reference'));
  assert.equal(events.length, 19);
  assert.equal(new Set(events.map((e) => e.traceId)).size, 1);
  assert.equal(new Set(events.map((e) => e.spanId)).size, 19);
  assert.match(body, /event: complete/);
});

test('no fallback after the first token was released', () => {
  const failure = { ...scenarios[5].failure, target: 'decode' };
  const events = simulate(inference, defaults, { ...scenarios[5], failure }, 'partial');
  assert.equal(summarize(events).delivered, 1);
  assert.equal(events.at(-1).status, 'failed');
  assert.equal(events.filter((e) => e.nodeId === 'route').length, 1);
});
test('paused live viewer keeps receiving bounded history without jumping to the end', () => {
  const player = createPlayer();
  player.setState({ live: true, playing: true, connected: true });
  const event = normalize(JSON.stringify(span), inference, 'live');
  player.getState().append(event);
  player.getState().play(false);
  for (let i = 1; i <= 510; i++) player.getState().append({ ...event, sequence: i });
  assert.equal(player.getState().events.length, 500);
  assert.equal(player.getState().index, 0);
});
