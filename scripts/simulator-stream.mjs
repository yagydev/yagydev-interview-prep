// Development-only service. Durations come from measured spans of synthetic work.
import { BasicTracerProvider } from '@opentelemetry/sdk-trace-base';
import { trace, ROOT_CONTEXT } from '@opentelemetry/api';
import { setTimeout as wait } from 'node:timers/promises';
const tracer = new BasicTracerProvider().getTracer('reference-service');
export async function referenceStream(req, res, plan) {
  if (req.headers['last-event-id']) {
    res.writeHead(204);
    res.end();
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
  res.flushHeaders();
  const root = tracer.startSpan('reference');
  const start = performance.now();
  const stages = [
    'client',
    'gateway',
    'identity',
    'input',
    'context',
    'route',
    'admit',
    'tokenize',
    'embed',
    'prefill',
    'cache',
    'sample',
    'output',
    'stream',
    'decode',
    'cache',
    'sample',
    'output',
    'stream',
  ];
  const steps =
    plan ??
    stages.map((nodeId, sequence) => ({
      nodeId,
      sequence,
      start: sequence,
      status: 'success',
      edgeId: sequence ? stages[sequence - 1] + '-' + nodeId : undefined,
      workMs: nodeId === 'prefill' ? 650 : 260,
    }));
  try {
    // Start parallel siblings together and emit their measurements in sequence order.
    for (let i = 0; i < steps.length && !res.destroyed;) {
      const first = i++;
      while (i < steps.length && steps[i].start === steps[first].start) i++;
      const batch = await Promise.all(
        steps.slice(first, i).map(async ({ workMs, start: logicalStart, ...step }) => {
          const span = tracer.startSpan(step.nodeId, {}, trace.setSpan(ROOT_CONTEXT, root));
          const at = performance.now();
          if (workMs) await wait(workMs);
          span.end();
          const { spanId, traceId } = span.spanContext();
          return {
            ...step,
            spanId,
            traceId,
            parentSpanId: root.spanContext().spanId,
            start: at - start,
            durationMs: performance.now() - at,
          };
        }),
      );
      if (res.destroyed) return;
      for (const event of batch) {
        res.write('id: ' + event.sequence + '\ndata: ' + JSON.stringify(event) + '\n\n');
      }
    }
    res.end('event: complete\ndata: {}\n\n');
  } finally {
    root.end();
  }
}
