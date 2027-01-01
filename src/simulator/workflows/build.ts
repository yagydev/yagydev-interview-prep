import type { Architecture, ArchitectureEdge } from '../core/types';
import type { Settings } from '../inference/model';
import { cases } from './cases';

export function build(topic: keyof typeof cases): Architecture<Settings> {
  const c = cases[topic],
    size = c.stages.length;
  const all = [...c.stages, ...(c.recovery ?? [])];
  const [fault, error, recovery] = c.fault;
  const id = (i: number) => 's' + i;
  const edges: ArchitectureEdge[] = [];
  function link(a: number, b: number, key = id(a) + '-' + id(b)) {
    const protocol = all[b][1];
    edges.push({
      id: key,
      source: id(a),
      target: id(b),
      protocol,
      mode: protocol === 'Kafka' ? 'async' : protocol === 'SSE' ? 'stream' : 'sync',
      loop: key === 'repeat',
    });
  }
  for (let i = 1; i < all.length; i++) {
    if (i === size) link(fault, i, 'recover');
    else if (c.parallel && i === c.parallel + 1) link(i - 2, i);
    else {
      link(i - 1, i);
      if (c.parallel && i === c.parallel + 2) link(i - 2, i);
    }
  }
  if (c.repeat) link(...c.repeat, 'repeat');
  return {
    topic,
    nodes: all.map(([label, protocol, , output, logic], i) => ({
      id: id(i),
      label,
      group: i >= size ? 'Recovery' : i === 0 ? 'Request' : i === size - 1 ? 'Result' : 'Execution',
      responsibility: logic,
      rationale: c.trade,
      logic: protocol + ' → ' + output,
      code: JSON.stringify({ stage: label, protocol, exampleResult: output }, null, 2),
      security: c.boundary,
      recovery,
      tradeoff: c.trade,
      question: 'How would you handle this failure? ' + error,
      answer: recovery,
    })),
    edges,
    start: id(0),
    maxEvents: 40,
    joins: c.parallel ? [id(c.parallel + 2)] : [],
    scenarios: [
      { id: 'success', name: 'Success' },
      {
        id: 'fault',
        name: error,
        failure: {
          target: id(fault),
          error,
          recovery: c.recovery ? 'fallback' : 'stop',
          fallback: c.recovery ? 'recover' : undefined,
          retries: topic === 'kafka' ? 2 : 0,
          delay: topic === 'kafka' ? 100 : 0,
        },
      },
    ],
    execute(node, input, _, visit) {
      const i = Number(node.slice(1));
      const [, , durationMs, output] = all[i];
      const again = c.repeat?.[0] === i && visit === 1;
      const result =
        c.repeat && visit > 1
          ? i === c.repeat[1]
            ? 'R4 §6 · locked accounts excluded'
            : 'Exception supported'
          : output;
      return {
        durationMs,
        request: i === 0 ? { request: c.request } : input,
        response: { result },
        security:
          i === fault && ['security', 'rag', 'mcp', 'guardrails'].includes(topic)
            ? { decision: 'allow', rule: c.boundary }
            : undefined,
        next: again
          ? ['repeat']
          : edges.filter((e) => e.source === node && !e.loop && e.id !== 'recover').map((e) => e.id),
      };
    },
  };
}
