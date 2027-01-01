import { useState, useEffect, useRef } from 'react';
import type { ArchitectureNode, ExecutionEvent, Status } from '../core/types';
function Visual({ event: e }: { event: ExecutionEvent }) {
  const { response: r, nodeId: id } = e;
  if (e.source !== 'simulation' || e.error) return null;
  if (id === 'tokenize' && Array.isArray(r.tokens))
    return (
      <div className="sim-chips">
        {r.tokens.map((t, i) => (
          <code key={i}>
            {String(t)}
            <br />
            {String((r.ids as number[])[i])}
          </code>
        ))}
      </div>
    );
  if (id === 'embed')
    return (
      <p>
        Shape [{String(r.shape)}] · First vector [{String((r.vectors as number[][])[0])}, …] ·{' '}
        {Number(r.positions) * 8} KiB at FP16
      </p>
    );
  if (id === 'cache')
    return (
      <>
        <div className="sim-chips" aria-hidden="true">
          {Array.from({ length: Math.min(36, Number(r.positions)) }, (_, i) => (
            <i key={i} className={i < Number(r.reused) ? 'old' : ''} />
          ))}
        </div>
        <p>
          {String(r.reused)} reused · {String(r.added)} new · {Number(e.metrics.cacheBytes) / 1024} KiB
          across 24 layers
        </p>
      </>
    );
  if (id === 'sample')
    return (
      <>
        {(r.candidates as string[]).map((c, i) => (
          <div key={c}>
            {c} <progress value={(r.probabilities as number[])[i]} max={1} />{' '}
            {Math.round(100 * (r.probabilities as number[])[i])}% {c === r.piece ? '✓' : ''}
          </div>
        ))}
      </>
    );
  if (id === 'prefill' || id === 'decode')
    return (
      <p>
        {id === 'prefill'
          ? 'Parallel prompt positions · ' + r.positions
          : 'One new position · ' + r.readPositions + ' cached positions'}{' '}
        → attention → MLP → logits
      </p>
    );
  return null;
}
export function Inspector({
  nodes,
  id,
  event,
  status,
  technical,
  select,
}: {
  nodes: ArchitectureNode[];
  id: string;
  event?: ExecutionEvent;
  status: Status;
  technical: boolean;
  select: (id: string) => void;
}) {
  const node = nodes.find((n) => n.id === id)!;
  const [tab, change] = useState('Overview');
  const view = technical ? tab : 'Overview';
  const pane = useRef<HTMLElement>(null);
  useEffect(() => {
    if (pane.current) pane.current.scrollTop = 0;
  }, [id]);
  return (
    <aside ref={pane} className="sim-inspector">
      <label>
        Inspect component
        <select value={id} onChange={(e) => select(e.target.value)}>
          {nodes.map((n, i) => (
            <option key={n.id} value={n.id}>
              {i + 1}. {n.label}
            </option>
          ))}
        </select>
      </label>
      <p className={'sim-status ' + status}>
        {status} · {event ? event.metrics.durationMs.toFixed(1) + ' ms' : 'Awaiting execution'}
      </p>
      {technical && (
        <div className="sim-bar">
          {['Overview', 'JSON', 'Code', 'Risks', 'Interview'].map((t) => (
            <button key={t} aria-pressed={view === t} onClick={() => change(t)}>
              {t}
            </button>
          ))}
        </div>
      )}
      {event && <Visual event={event} />}
      {event?.error && (
        <p role="alert">
          {event.error} · attempt {event.attempt}
        </p>
      )}
      {view === 'Overview' && (
        <>
          <h3>Responsibility</h3>
          {node.responsibility}
          <h3>Why it matters</h3>
          {node.rationale}
          <h3>Processing</h3>
          {node.logic}
        </>
      )}
      {view === 'JSON' &&
        (event ? (
          <>
            <h3>Request</h3>
            <pre>{JSON.stringify(event.request, null, 2)}</pre>
            <h3>Response</h3>
            <pre>{JSON.stringify(event.response, null, 2)}</pre>
            <h3>Span and measurements</h3>
            <pre>{JSON.stringify({ ...event, request: undefined, response: undefined }, null, 2)}</pre>
          </>
        ) : (
          <p>Step through this component to capture a span.</p>
        ))}
      {view === 'Code' && (
        <>
          <h3>Illustrative pseudocode</h3>
          <pre>{node.code}</pre>
          {node.logic}
        </>
      )}
      {view === 'Risks' && (
        <>
          <h3>Security</h3>
          {node.security}
          <h3>Failure and recovery</h3>
          {node.recovery}
          <h3>Trade-off</h3>
          {node.tradeoff}
        </>
      )}
      {view === 'Interview' && (
        <>
          <h3>{node.question}</h3>
          {node.answer}
        </>
      )}
    </aside>
  );
}

export function Timeline({
  processing,
  events,
  index,
  edges,
  nodes,
  seek,
}: {
  processing: Set<string>;
  events: ExecutionEvent[];
  index: number;
  edges: { id: string; protocol: string }[];
  nodes: ArchitectureNode[];
  seek: (i: number) => void;
}) {
  const [tab, set] = useState('Timeline');
  const total = Math.max(1, ...events.map((e) => e.start + e.metrics.durationMs));
  const consoleView = tab === 'Console';
  const rows = consoleView ? events.slice(0, index + 1).reverse() : events;
  const current = events[index];
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const item = box.children[consoleView ? 0 : index] as HTMLElement;
    if (item) box.scrollTop = item.offsetTop - box.clientHeight / 2;
  }, [index, tab, consoleView]);
  return (
    <section className="sim-log">
      <div className="sim-bar">
        {['Timeline', 'Console', 'Waterfall'].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
        <small>Trace {current?.traceId ?? '—'}</small>
      </div>
      {!events.length && <p>Run a request to inspect its spans.</p>}
      <div className="sim-rows" ref={list}>
        {rows.map((e, i) => {
          const n = consoleView ? index - i : i;
          const future = n > index;
          return (
            <button
              key={e.sequence}
              aria-current={n === index ? 'step' : undefined}
              onClick={() => seek(n)}
            >
              <span>{(e.start / 1000).toFixed(3)}s</span>
              <strong>{nodes.find((x) => x.id === e.nodeId)?.label}</strong>
              {tab === 'Waterfall' ? (
                <span className="sim-water">
                  <i
                    style={{
                      marginLeft: (e.start / total) * 100 + '%',
                      width: (e.metrics.durationMs / total) * 100 + '%',
                    }}
                  />
                </span>
              ) : (
                <span>{edges.find((x) => x.id === e.edgeId)?.protocol ?? 'Internal'}</span>
              )}
              <span>
                {future ? 'Upcoming' : e.edgeId && processing.has(e.edgeId) ? 'processing' : e.status}
              </span>
              <span>{e.metrics.durationMs.toFixed(1)} ms</span>
              {consoleView && (
                <small>
                  {e.spanId} · attempt {e.attempt} · {e.error ?? e.security?.rule ?? 'Stage event'}
                </small>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
