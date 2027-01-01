import { z } from 'zod';
import type { ExecutionEvent, ArchitectureNode, ArchitectureEdge } from '../core/types';
const number = z.number().finite().nonnegative();
const id = z.string().regex(/^(?!0+$)[a-f0-9]{16}$/);
const frame = z.object({
  topic: z.string().optional(),
  traceId: z.string().regex(/^(?!0+$)[a-f0-9]{32}$/),
  spanId: id,
  parentSpanId: id.optional(),
  sequence: number.int(),
  nodeId: z.string(),
  edgeId: z.string().optional(),
  start: number,
  durationMs: number,
  status: z.enum(['success', 'failed', 'retrying', 'skipped', 'processing']),
  attempt: number.int().positive().default(1),
  input: number.int().optional(),
  generated: number.int().optional(),
  delivered: number.int().optional(),
  approved: number.int().optional(),
  decision: z.enum(['allow', 'deny', 'review']).optional(),
  error: z.enum(['timeout', 'denied', 'capacity', 'unavailable']).optional(),
});
// Only keep explicitly allowed attributes. Never pass arbitrary OTLP attributes to the UI.
export function normalize(
  raw: string,
  graph: { topic?: string; nodes: ArchitectureNode[]; edges: ArchitectureEdge[] },
  source: 'live' | 'reference',
): ExecutionEvent {
  if (raw.length > 16384) throw Error('Oversize event');
  const { topic, durationMs, input, generated, delivered, approved, decision, ...span } = frame.parse(
    JSON.parse(raw),
  );
  if (
    (graph.topic ? topic !== graph.topic : topic !== undefined && topic !== 'llm-inference') ||
    !graph.nodes.some((n) => n.id === span.nodeId) ||
    (span.edgeId && !graph.edges.some((e) => e.id === span.edgeId && e.target === span.nodeId))
  )
    throw Error('Unknown stage');
  return {
    ...span,
    runId: span.traceId,
    source,
    metrics: { durationMs, input, generated, approved, delivered },
    request: { redacted: true },
    response: { redacted: true },
    security: decision ? { decision, rule: 'Gateway policy' } : undefined,
  };
}

export function subscribe(
  url: string,
  graph: Parameters<typeof normalize>[1],
  source: 'live' | 'reference',
  append: (e: ExecutionEvent) => void,
  status: (message: string, closed: boolean) => void,
) {
  if (!/^\/[a-zA-Z0-9_/-]+$/.test(url) || url.startsWith('//')) throw Error('Use a same-origin path');
  const stream = new EventSource(url);
  let trace = '',
    last = -1,
    retries = 0;
  function close(message: string) {
    stream.close();
    status(message, true);
  }
  stream.onopen = () => status('Connected', false);
  stream.onmessage = (message) => {
    try {
      const e = normalize(message.data, graph, source);
      if (trace && trace !== e.traceId) return close('Trace changed · reconnect explicitly');
      if (e.sequence <= last) return;
      if (e.sequence !== last + 1) return close('Incomplete trace · sequence gap');
      trace = e.traceId;
      last = e.sequence;
      append(e);
    } catch {
      close('Rejected malformed trace event');
    }
  };
  stream.addEventListener('complete', () => close('Stream complete'));
  stream.onerror = () => {
    if (stream.readyState === EventSource.CLOSED || ++retries > 3) close('Stream unavailable');
    else status('Reconnecting · ' + retries + '/3', false);
  };
  return () => stream.close();
}
