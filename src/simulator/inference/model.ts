import { toyTokens } from './tokens.js';
import { nodes } from './learning';
import type { Architecture, ArchitectureEdge, SimulationScenario, ExecutionEvent } from '../core/types';
import { end } from '../core/engine';
export const defaults = {
  prompt: 'Why was my payment declined?',
  temperature: 0.8,
  k: 3,
  p: 0.92,
  seed: 42,
  max: 8,
  inputPrice: 1,
  outputPrice: 3,
};
export type Settings = typeof defaults;
export const pieces = (s: Settings) => toyTokens('Answer briefly. ' + s.prompt);
export const bytes = (tokens: number) => 2 * 24 * 8 * 128 * tokens * 2;
export const scenarios: SimulationScenario[] = [
  { id: 'success', name: 'Success' },
  {
    id: 'timeout',
    name: 'Model timeout',
    failure: {
      target: 'prefill',
      error: 'Deadline exceeded',
      recovery: 'retry',
      retries: 1,
      delay: 100,
    },
  },
  {
    id: 'rate',
    name: 'Rate limit',
    failure: {
      target: 'gateway',
      error: '429 · quota exhausted',
      recovery: 'stop',
      retries: 0,
      delay: 0,
    },
  },
  {
    id: 'overflow',
    name: 'Context overflow',
    failure: {
      target: 'context',
      error: 'Prompt and reserve exceed window',
      recovery: 'stop',
      retries: 0,
      delay: 0,
    },
  },
  {
    id: 'memory',
    name: 'GPU memory exhaustion',
    failure: {
      target: 'admit',
      error: '503 · KV capacity unavailable',
      recovery: 'stop',
      retries: 0,
      delay: 0,
    },
  },
  {
    id: 'fallback',
    name: 'Provider fallback',
    failure: {
      target: 'prefill',
      error: 'Deadline exceeded',
      recovery: 'fallback',
      fallback: 'prefill-route',
      retries: 0,
      delay: 50,
    },
  },
];
const edges: ArchitectureEdge[] = [];
function connect(
  source: string,
  target: string,
  protocol: ArchitectureEdge['protocol'] = 'Internal',
  loop = false,
) {
  edges.push({
    id: source + '-' + target,
    source,
    target,
    protocol,
    loop,
    mode: protocol === 'SSE' ? 'stream' : 'sync',
  });
}
for (let i = 0; i < 10; i++)
  connect(nodes[i].id, nodes[i + 1].id, i === 0 ? 'HTTP' : i === 1 || i === 5 ? 'gRPC' : 'Internal');
connect('cache', 'sample');
edges[edges.length - 1].bypass = true;
connect('sample', 'output');
connect('output', 'stream', 'SSE');
connect('stream', 'decode', 'Internal', true);
connect('decode', 'cache', 'Internal', true);
connect('prefill', 'route', 'gRPC', true);

// A small illustrative vocabulary. The logits are synthetic, independent of user text.
const words = [
  ['Check', 'Review', 'See'],
  [' the', ' your', ' this'],
  [' payment', ' case', ' transfer'],
  [' status', ' record', ' history'],
  [' and', ' then', ' or'],
  [' verify', ' check', ' confirm'],
  [' the', ' applicable', ' current'],
  [' limits.', ' rules.', ' details.'],
];
export function sample(s: Settings, index: number) {
  const weights = [1, 0.62, 0.28].map((v, i) =>
    i >= s.k ? 0 : s.temperature === 0 ? Number(!i) : v ** (1 / s.temperature),
  );
  const sum = weights.reduce((a, b) => a + b, 0);
  let cumulative = 0;
  const kept = weights.map((w) => {
    const take = cumulative < s.p;
    cumulative += w / sum;
    return take ? w : 0;
  });
  const total = kept.reduce((a, b) => a + b, 0);
  const probabilities = kept.map((w) => w / total);
  let x = (s.seed + Math.imul(index + 1, 0x9e3779b9)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
  let roll = ((x ^ (x >>> 15)) >>> 0) / 4294967296;
  const candidates = words[index];
  return {
    candidates,
    probabilities,
    piece: candidates[probabilities.findIndex((p) => (roll -= p) < 0)],
  };
}
export const inference: Architecture<Settings> = {
  nodes,
  edges,
  scenarios,
  start: 'client',
  maxEvents: 120,
  execute(id, input, s, n): import('../core/types').ExecutionStep {
    const tokens = pieces(s),
      count = tokens.length;
    const ids = tokens.map((t) => 100 + tokens.indexOf(t));
    const provider = n > 1 ? 'Backup' : 'Primary';
    const allow = (rule: string) => ({ decision: 'allow' as const, rule });
    switch (id) {
      case 'client':
        return { durationMs: 2, response: { prompt: s.prompt, max: s.max } };
      case 'gateway':
        return {
          durationMs: 9,
          response: { ...input, requestId: 'R17' },
          security: allow('Within quota'),
        };
      case 'identity':
        return {
          durationMs: 13,
          response: { ...input, scope: 'inference' },
          security: allow('Model scope verified'),
        };
      case 'input':
        return {
          durationMs: 17,
          response: { ...input, screened: true },
          security: allow('Illustrative input screen'),
        };
      case 'context':
        return { durationMs: 14, response: { tokens, reserve: s.max, window: 512 } };
      case 'route':
        return {
          durationMs: 8,
          request: { ...input, tokens, reason: n > 1 ? 'Primary timeout' : 'Initial selection' },
          response: { provider, tokens },
          security: allow('Approved region'),
        };
      case 'admit':
        return {
          durationMs: 32,
          response: { ...input, reservedBytes: bytes(count + s.max) },
          metrics: { queueMs: 32 },
        };
      case 'tokenize':
        return {
          durationMs: 4,
          response: { tokens, ids },
          metrics: n === 1 ? { input: count, cost: (count * s.inputPrice) / 1e6 } : {},
        };
      case 'embed':
        return {
          durationMs: 6,
          response: {
            shape: [1, count, 4096],
            positions: count,
            vectors: ids.map((i) => [i % 7, i % 11, i % 13].map((v) => (v - 6) / 10)),
          },
        };
      case 'prefill':
        return {
          durationMs: 60 + count * 2,
          response: { layers: 24, positions: count, logits: [1, 0.62, 0.28].map(Math.log) },
        };
      case 'cache':
        return {
          durationMs: 2,
          response: {
            reused: n === 1 ? 0 : count + n - 2,
            added: n === 1 ? count : 1,
            positions: count + n - 1,
            logits: input.logits,
          },
          metrics: { cacheBytes: bytes(count + n - 1) },
        };
      case 'decode':
        return {
          durationMs: 19,
          response: {
            position: count + n - 1,
            readPositions: count + n - 1,
            logits: [1, 0.62, 0.28].map(Math.log),
          },
          next: ['decode-cache'],
        };
      case 'sample':
        return {
          durationMs: 2,
          response: { ...sample(s, n - 1), index: n },
          metrics: { generated: 1, cost: s.outputPrice / 1e6 },
        };
      case 'output':
        return {
          durationMs: 5,
          response: { piece: input.piece, index: n },
          security: allow('Illustrative prefix check'),
          metrics: { approved: 1 },
        };
      case 'stream':
        return {
          durationMs: 7,
          response: { piece: input.piece, index: n, done: n === s.max },
          metrics: { delivered: 1 },
          next: n < s.max ? ['stream-decode'] : [],
        };
      default:
        throw Error('Unknown inference stage');
    }
  },
};
export function summarize(events: ExecutionEvent[]) {
  const visible = events.filter((e) => e.metrics.delivered);
  const first = visible[0],
    last = visible.at(-1);
  const sum = (key: 'input' | 'generated' | 'approved' | 'delivered' | 'cost') =>
    events.reduce((a, e) => a + (e.metrics[key] ?? 0), 0);
  return {
    input: sum('input'),
    generated: sum('generated'),
    approved: sum('approved'),
    delivered: sum('delivered'),
    cost: sum('cost'),
    ttft: first ? end(first) - events[0].start : null,
    tps:
      first && last && end(last) > end(first)
        ? ((sum('delivered') - 1) * 1000) / (end(last) - end(first))
        : null,
    text: visible.map((e) => e.response.piece).join(''),
  };
}
