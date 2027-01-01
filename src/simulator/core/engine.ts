import type { Architecture, ExecutionEvent, SimulationScenario, RequestPayload } from './types';
type Task = {
  node: string;
  at: number;
  input: RequestPayload;
  edge?: string;
  parent?: string;
  attempt: number;
};
export const hex = (n: number, size = 16) => n.toString(16).padStart(size, '0');
export const end = (e: ExecutionEvent) => e.start + e.metrics.durationMs;

// Schedule logical tasks first. Stable ordering preserves concurrent siblings on replay.
export function simulate<C>(
  graph: Architecture<C>,
  ctx: C,
  scenario: SimulationScenario,
  runId: string,
  after = -1,
) {
  const ids = new Set(graph.nodes.map((n) => n.id));
  if (
    !ids.has(graph.start) ||
    ids.size !== graph.nodes.length ||
    graph.edges.some((e) => !ids.has(e.source) || !ids.has(e.target)) ||
    new Set(graph.edges.map((e) => e.id)).size !== graph.edges.length
  )
    throw Error('Invalid graph');
  if (
    !Number.isSafeInteger(graph.maxEvents) ||
    graph.maxEvents < 1 ||
    !Number.isSafeInteger(scenario.failure?.retries ?? 0) ||
    (scenario.failure && !ids.has(scenario.failure.target))
  )
    throw Error('Invalid execution bounds or failure target');
  const traceId = hex([...runId].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 1) || 1, 32);
  const tasks: Task[] = [{ node: graph.start, at: 0, input: {}, attempt: 1 }];
  const log: ExecutionEvent[] = [];
  const visits = new Map<string, number>();
  const joins = new Map<string, Map<string, RequestPayload>>();
  let fault = scenario.failure;
  while (tasks.length) {
    if (log.length >= graph.maxEvents) throw Error('Execution limit exceeded');
    tasks.sort((a, b) => a.at - b.at);
    const task = tasks.shift()!;
    const { node, at, input, attempt, edge, parent } = task;
    if (graph.joins?.includes(node) && edge && attempt === 1) {
      const waiting = joins.get(node) ?? new Map();
      waiting.set(edge, input);
      joins.set(node, waiting);
      if (waiting.size < graph.edges.filter((e) => e.target === node).length) continue;
      task.input = Object.fromEntries(waiting);
      joins.delete(node);
    }
    const visit = (visits.get(node) ?? 0) + 1;
    visits.set(node, visit);
    const step = graph.execute(node, task.input, ctx, visit);
    if (!Number.isFinite(step.durationMs) || step.durationMs < 0) throw Error('Invalid step duration');
    const fail = fault?.target === node && log.length > after ? fault : undefined;
    const spanId = hex(log.length + 1);
    const event: ExecutionEvent = {
      nodeId: node,
      edgeId: edge,
      parentSpanId: parent,
      spanId,
      traceId,
      runId,
      sequence: log.length,
      source: 'simulation',
      attempt,
      start: at,
      status: fail ? 'failed' : 'success',
      request: step.request ?? task.input,
      response: fail ? { error: fail.error } : step.response,
      metrics: {
        ...(!fail ? step.metrics : {}),
        durationMs: fail?.error === 'Deadline exceeded' ? 500 : step.durationMs,
      },
      security: fail
        ? step.security
          ? { decision: 'deny', rule: fail.error }
          : undefined
        : step.security,
      error: fail?.error,
    };
    log.push(event);
    let next = step.next ?? graph.edges.filter((e) => e.source === node && !e.loop).map((e) => e.id);
    if (fail) {
      if (fail.recovery === 'retry' && attempt <= fail.retries) {
        event.status = 'retrying';
        event.response.delayMs = fail.delay;
        tasks.push({ ...task, at: end(event) + fail.delay, attempt: attempt + 1, parent: spanId });
        continue;
      }
      if (fail.recovery !== 'fallback' || !fail.fallback || log.some((e) => e.metrics.delivered)) {
        for (const n of graph.nodes)
          if (!visits.has(n.id))
            log.push({
              ...event,
              nodeId: n.id,
              sequence: log.length,
              spanId: hex(log.length + 1),
              edgeId: undefined,
              parentSpanId: spanId,
              status: 'skipped',
              start: end(event),
              request: {},
              response: {},
              metrics: { durationMs: 0 },
              security: undefined,
            });
        break;
      }
      fault = undefined;
      next = [fail.fallback];
      event.status = 'retrying';
      event.response.delayMs = fail.delay;
    }
    for (const id of next) {
      const path = graph.edges.find((e) => e.id === id && e.source === node);
      if (!path) throw Error('Missing transition ' + id);
      tasks.push({
        node: path.target,
        edge: id,
        parent: spanId,
        at: end(event) + (fail?.delay ?? 0),
        input: event.response,
        attempt: 1,
      });
    }
  }
  if (joins.size && !log.some((e) => e.status === 'failed')) throw Error('Unresolved parallel join');
  return log;
}
