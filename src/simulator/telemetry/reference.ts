import { simulate } from '../core/engine';
import { defaults } from '../inference/model';
import { build } from '../workflows/build';
import { cases } from '../workflows/cases';

// Only the Vite development middleware imports this module.
export function referencePlan(path: string) {
  const match = /^\/([a-z0-9-]+)\/(success|fault)$/.exec(path);
  if (!match || !Object.hasOwn(cases, match[1])) return null;
  const topic = match[1] as keyof typeof cases;
  const graph = build(topic);
  const scenario = graph.scenarios.find((s) => s.id === match[2])!;
  const events = simulate(graph, defaults, scenario, 'reference');
  return events.map(
    ({ nodeId, edgeId, sequence, start, status, attempt, error, security, metrics }) => ({
      topic,
      nodeId,
      edgeId,
      sequence,
      start,
      status,
      attempt,
      decision: security?.decision,
      error:
        error && status !== 'skipped'
          ? security?.decision === 'deny'
            ? 'denied'
            : 'unavailable'
          : undefined,
      workMs: status === 'skipped' ? 0 : Math.min(900, 240 + metrics.durationMs),
    }),
  );
}
