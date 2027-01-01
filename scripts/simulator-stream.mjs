// Development-only service. Durations come from measured spans of synthetic work.
import { BasicTracerProvider } from '@opentelemetry/sdk-trace-base';
import { trace, ROOT_CONTEXT } from '@opentelemetry/api';
import { setTimeout as wait } from 'node:timers/promises';
const tracer = new BasicTracerProvider().getTracer('reference-service');
export async function referenceStream(req, res) {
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
  try {
    for (const [sequence, nodeId] of stages.entries()) {
      if (res.destroyed) break;
      const span = tracer.startSpan(nodeId, {}, trace.setSpan(ROOT_CONTEXT, root));
      const at = performance.now();
      await wait(nodeId === 'prefill' ? 650 : 260);
      span.end();
      const { spanId, traceId } = span.spanContext();
      const event = {
        spanId,
        traceId,
        parentSpanId: root.spanContext().spanId,
        nodeId,
        sequence,
        start: at - start,
        durationMs: performance.now() - at,
        status: 'success',
        edgeId: sequence ? stages[sequence - 1] + '-' + nodeId : undefined,
      };
      res.write('id: ' + sequence + '\ndata: ' + JSON.stringify(event) + '\n\n');
    }
    res.end('event: complete\ndata: {}\n\n');
  } finally {
    root.end();
  }
}
