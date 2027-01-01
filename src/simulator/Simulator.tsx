import { VisualGuides } from './ui/VisualGuides';
import { architectAnswers } from './workflows/architectAnswers';
import { useEffect, useRef, useState } from 'react';
import { build } from './workflows/build';
import { cases } from './workflows/cases';
import { catalog, type Topic } from './workflows/catalog';
import { Interview } from './ui/Interview';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useStore } from 'zustand';
import { motion, useReducedMotion } from 'motion/react';
import { createPlayer, project } from './core/store';
import { simulate } from './core/engine';
import { inference, defaults, summarize, pieces, type Settings } from './inference/model';
import { Canvas } from './ui/Canvas';
import { Inspector, Timeline } from './ui/Inspector';
import { subscribe } from './telemetry/stream';
import './simulator.css';

const config = [
  ['temperature', 'Temperature', 0, 2, 0.1],
  ['k', 'Top K', 1, 3, 1],
  ['p', 'Top P', 0.1, 1, 0.05],
  ['max', 'Max output', 1, 8, 1],
  ['seed', 'Seed', 1, 1000, 1],
  ['inputPrice', 'Input $ / million', 0, 20, 0.5],
  ['outputPrice', 'Output $ / million', 0, 40, 0.5],
] as const;
const workflowBase = import.meta.env.VITE_SIMULATOR_WORKFLOW_PATH;
export default function Simulator() {
  const { topic } = useParams();
  const item = catalog.find((row) => row[0] === topic) ?? catalog[0];
  return <Player key={item[0]} topic={item[0]} />;
}
function Player({ topic }: { topic: Topic }) {
  const endpoint =
    topic === 'llm-inference'
      ? import.meta.env.VITE_SIMULATOR_SSE_PATH
      : workflowBase
        ? workflowBase.replace(/\/$/, '') + '/' + topic
        : undefined;
  const navigate = useNavigate();
  const [, title, related, description] = catalog.find((row) => row[0] === topic)!;
  const answer = architectAnswers[topic];
  const example = topic === 'llm-inference' ? null : cases[topic];
  const [graph] = useState(() => (topic === 'llm-inference' ? inference : build(topic)));
  const { scenarios } = graph;
  const [lab, setLab] = useState(false);
  const [store] = useState(createPlayer);
  const state = useStore(store);
  const { events, index, playing, speed, seek, connected } = state;
  const [mode, modeSet] = useState<'simulation' | 'live' | 'reference'>('simulation');
  const [scenario, pick] = useState(0);
  const [settings, update] = useState(defaults);
  const [technical, toggle] = useState(true);
  const [vertical, rotate] = useState(() => window.innerWidth < 800);
  const [wide, expand] = useState(false);
  const [notice, notify] = useState('');
  const ref = useRef<HTMLElement>(null);
  const stop = useRef<() => void>();
  const run = useRef(0);
  const elapsed = useRef({ key: '', ms: 0 });
  const activeConfig = useRef<Settings>(settings);
  const [fault, setFault] = useState(1);
  const reduced = useReducedMotion();
  const live = mode !== 'simulation';
  const frame = project(events, index, playing || state.suspended);
  const { current, visible, states, completed } = frame;
  const id =
    state.selected ??
    (current?.status === 'skipped'
      ? visible.findLast((e) => e.status === 'failed')?.nodeId
      : current?.nodeId) ??
    graph.start;
  const event = visible.findLast((e) => e.nodeId === id);
  const displayed =
    current?.status === 'skipped' ? visible.findLast((e) => e.status === 'failed') : current;
  const summary = summarize(completed);
  const last = index === events.length - 1;
  const failed = visible.some((e) => e.status === 'failed');
  const status =
    live && !connected && notice && notice !== 'Stream complete'
      ? 'Disconnected'
      : connected
        ? playing
          ? 'Receiving'
          : 'View paused'
        : !events.length
          ? 'Ready'
          : playing
            ? 'Running'
            : last && !state.suspended
              ? failed
                ? 'Failed'
                : 'Finished'
              : 'Paused';
  useEffect(() => {
    if (!playing || connected) return;
    const key = events[0]?.runId + '-' + index;
    if (elapsed.current.key !== key) elapsed.current = { key, ms: 0 };
    const start = performance.now();
    const timer = setTimeout(
      () => {
        elapsed.current = { key: '', ms: 0 };
        state.tick();
      },
      Math.max(0, 1350 - elapsed.current.ms) / speed,
    );
    return () => {
      clearTimeout(timer);
      if (elapsed.current.key === key) elapsed.current.ms += (performance.now() - start) * speed;
    };
  }, [playing, index, speed, connected, state.tick, events]);
  useEffect(() => {
    const sync = () => expand(!!document.fullscreenElement);
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') expand(false);
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('keydown', escape);
    return () => {
      stop.current?.();
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  function reset() {
    elapsed.current = { key: '', ms: 0 };
    stop.current?.();
    state.reset();
    notify('');
  }
  function start() {
    reset();
    if (live) {
      const url =
        mode === 'reference'
          ? '/__simulator/trace' + (example ? '/' + topic + '/' + scenarios[scenario].id : '')
          : endpoint;
      if (!url) return notify('Live gateway is not configured.');
      store.setState({ live: true, playing: true, connected: true });
      try {
        stop.current = subscribe(url, graph, mode, state.append, (message, closed) => {
          notify(message);
          if (closed) store.setState({ connected: false, playing: false });
        });
      } catch {
        state.reset();
        notify('Invalid gateway path');
      }
      return;
    }
    activeConfig.current = settings;
    const chosen =
      !example && pieces(settings).length + settings.max > 512 ? scenarios[3] : scenarios[scenario];
    if (chosen !== scenarios[scenario])
      notify('Context exceeds 512 positions. Showing overflow instead.');
    state.load(simulate(graph, settings, chosen, 'run-' + ++run.current));
  }
  function inject() {
    const target = scenarios[fault].failure!.target;
    const next = events.findIndex((e, i) => i >= index && e.nodeId === target && e.status === 'success');
    if (next < 0 || events.some((e) => e.error))
      return notify('That stage has already passed. Select an earlier step or run a new request.');
    const changed = simulate(graph, activeConfig.current, scenarios[fault], events[0].runId, index - 1);
    state.load(changed, index);
    pick(fault);
    notify('Injected · ' + scenarios[fault].name);
  }
  function select(node: string) {
    state.play(false);
    store.setState({ selected: node });
  }
  const path = graph.edges.find((e) => e.id === displayed?.edgeId);
  const name = (key: string) => graph.nodes.find((n) => n.id === key)?.label;
  const measured = (key: 'generated' | 'input' | 'delivered' | 'approved') =>
    !live || completed.some((e) => e.metrics[key] !== undefined);
  const badges = example
    ? [
        [
          'Elapsed',
          Math.max(0, ...completed.map((e) => e.start + e.metrics.durationMs)).toFixed(1) + ' ms',
        ],
        ['Successful steps', completed.filter((e) => e.status === 'success').length],
        [
          'Faults',
          completed.filter((e) => (e.error || e.status === 'failed') && e.status !== 'skipped').length,
        ],
      ]
    : [
        ['First token', summary.ttft === null ? '—' : summary.ttft.toFixed(0) + ' ms'],
        ['Delivery', summary.tps === null ? '—' : summary.tps.toFixed(1) + ' tok/s'],
        ['Input', !measured('input') ? '—' : summary.input],
        ['Generated', !measured('generated') ? '—' : summary.generated],
        ['Approved', !measured('approved') ? '—' : summary.approved],
        ['Delivered', !measured('delivered') ? '—' : summary.delivered],
        ['Est. cost', live ? '—' : '$' + summary.cost.toFixed(6)],
      ];
  return (
    <main ref={ref} className={'sim' + (wide ? ' sim-wide' : '')}>
      <header className="sim-heading">
        <div>
          <Link to={related}>{example ? 'Related lesson' : 'Inference lab'}</Link> / Architecture
          simulator<h1>{title}</h1>
        </div>
        <div className="sim-bar">
          <select
            aria-label="Architecture"
            value={topic}
            onChange={(e) => navigate('/simulator/' + e.target.value)}
          >
            {catalog.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          {!live && (
            <button
              onClick={() => {
                state.play(false);
                setLab(!lab);
              }}
            >
              {lab ? 'Back to simulator' : 'Interview lab'}
            </button>
          )}
          {!lab && (
            <select
              aria-label="Execution mode"
              value={mode}
              onChange={(e) => {
                reset();
                modeSet(e.target.value as typeof mode);
              }}
            >
              <option value="simulation">Simulation</option>
              {import.meta.env.DEV && <option value="reference">Local SSE demo</option>}
              <option value="live">Live execution</option>
            </select>
          )}
          <button
            onClick={async () => {
              if (document.fullscreenElement) await document.exitFullscreen();
              else if (wide) expand(false);
              else
                try {
                  await ref.current!.requestFullscreen();
                } catch {
                  expand(true);
                }
            }}
          >
            {wide ? 'Exit fullscreen' : 'Fullscreen'}
          </button>
        </div>
      </header>
      {!lab && (
        <section className="sim-answer" aria-label="AI architect answer">
          <p>{answer.definition}</p>
          <details>
            <summary>
              <strong>AI architect answer</strong> {answer.question}
            </summary>
            <div>
              <section>
                <h3>Design choice</h3>
                <p>{answer.design}</p>
              </section>
              <section>
                <h3>Trade-offs and failure handling</h3>
                <p>{answer.risk}</p>
              </section>
              <section>
                <h3>How to verify it</h3>
                <p>{answer.measure}</p>
              </section>
            </div>
          </details>
        </section>
      )}
      {!lab && <VisualGuides />}
      {lab ? (
        <Interview graph={graph} topic={topic} />
      ) : (
        <>
          <p className="sim-note">
            {example && !live
              ? description + ' · Illustrative simulation with synthetic data.'
              : mode === 'reference'
                ? 'Local OpenTelemetry spans · measured synthetic work, no model calls.'
                : live
                  ? 'Live · gateway measurements only. Payloads are redacted. Pausing freezes the viewer, not the server.'
                  : 'Simulated · teaching tokenizer, synthetic logits and illustrative prices. The sample reply is independent of prompt meaning.'}
          </p>
          {!live ? (
            <>
              <div className="sim-request">
                <label>
                  Request
                  <input
                    maxLength={1024}
                    readOnly={!!example}
                    value={example?.request ?? settings.prompt}
                    onChange={(e) => update({ ...settings, prompt: e.target.value })}
                  />
                </label>
                <label>
                  Scenario
                  <select value={scenario} onChange={(e) => pick(+e.target.value)}>
                    {scenarios.map((s, i) => (
                      <option value={i} key={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="sim-primary" disabled={!settings.prompt.trim()} onClick={start}>
                  Run request
                </button>
              </div>
              {!example && (
                <details>
                  <summary>Sampling and pricing · next run</summary>
                  <div className="sim-options">
                    {config.map(([key, label, min, max, step]) => (
                      <label key={key}>
                        {label} · {settings[key]}
                        <input
                          type="range"
                          min={min}
                          max={max}
                          step={step}
                          value={settings[key]}
                          onChange={(e) => update({ ...settings, [key]: +e.target.value })}
                        />
                      </label>
                    ))}
                  </div>
                  <small>
                    512-position window. One illustrative output piece per step, up to eight. Prices
                    apply to logical tokens and exclude retry charges.
                  </small>
                </details>
              )}
            </>
          ) : (
            <div className="sim-bar">
              {mode === 'reference' && example && (
                <select
                  aria-label="Demo scenario"
                  disabled={connected}
                  value={scenario}
                  onChange={(e) => {
                    reset();
                    pick(+e.target.value);
                  }}
                >
                  {scenarios.map((s, i) => (
                    <option key={s.id} value={i}>
                      {s.name}
                    </option>
                  ))}
                </select>
              )}
              {mode === 'live' && !endpoint ? (
                <p>
                  Disconnected · configure{' '}
                  {example ? 'VITE_SIMULATOR_WORKFLOW_PATH' : 'VITE_SIMULATOR_SSE_PATH'} to receive
                  authorized traces.
                </p>
              ) : (
                <button className="sim-primary" onClick={connected ? reset : start}>
                  {connected ? 'Disconnect' : 'Connect stream'}
                </button>
              )}
            </div>
          )}
          <div className="sim-bar sim-toolbar">
            <button disabled={index <= 0} onClick={() => seek(index - 1)}>
              ← Previous
            </button>
            <button
              className="sim-primary"
              disabled={!events.length}
              onClick={() => state.play(!playing)}
            >
              {playing
                ? 'Pause'
                : last && events.length && !connected && !state.suspended
                  ? 'Replay'
                  : 'Play'}
            </button>
            <button disabled={last} onClick={() => seek(index + 1)}>
              Next →
            </button>
            <button onClick={reset}>Reset</button>
            <select
              aria-label="Playback speed"
              disabled={connected}
              value={speed}
              onChange={(e) => store.setState({ speed: +e.target.value })}
            >
              {[0.5, 1, 2, 4].map((x) => (
                <option key={x} value={x}>
                  {x}×
                </option>
              ))}
            </select>
            <button onClick={() => rotate(!vertical)}>{vertical ? 'Vertical' : 'Horizontal'} ⇄</button>
            <button aria-pressed={technical} onClick={() => toggle(!technical)}>
              Technical view
            </button>
            {!live && (
              <>
                <select
                  aria-label="Failure to inject"
                  value={fault}
                  onChange={(e) => setFault(+e.target.value)}
                >
                  {scenarios.slice(1).map((s, i) => (
                    <option value={i + 1} key={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <button
                  disabled={!events.length || last || events.some((e) => e.error)}
                  onClick={inject}
                >
                  Inject failure
                </button>
              </>
            )}
          </div>
          {notice && <p role="status">{notice}</p>}
          {live && events[0]?.sequence > 0 && (
            <p>Showing the latest 500 spans. Metrics cover this window only.</p>
          )}
          {events.length > 0 && (
            <input
              className="sim-scrub"
              aria-label="Execution position"
              type="range"
              min={0}
              max={events.length - 1}
              value={index}
              onChange={(e) => seek(+e.target.value)}
            />
          )}
          <div className="sim-message" aria-live="polite">
            <strong>
              {status} · {index + 1}/{events.length}
            </strong>
            {displayed ? (
              <span>
                {path && name(path.source) + ' → '}
                {name(displayed.nodeId)} · {path?.protocol ?? 'Internal'} ·{' '}
                {displayed.metrics.durationMs.toFixed(1)} ms {displayed.error}
              </span>
            ) : (
              <span>Select a component to explore it.</span>
            )}
          </div>
          <section className="sim-work">
            <Canvas
              graph={graph}
              frame={frame}
              selected={id}
              select={select}
              vertical={vertical}
              speed={speed}
              playing={playing}
            />
            <Inspector
              nodes={graph.nodes}
              id={id}
              event={event}
              status={states.get(id) ?? 'idle'}
              technical={technical}
              select={select}
            />
          </section>
          <div className="sim-metrics">
            {badges.map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <b>{value}</b>
              </div>
            ))}
          </div>
          {example && !live ? (
            <div className="sim-response" aria-live="polite">
              <strong>Latest result </strong>
              {String(completed.at(-1)?.response.result ?? displayed?.error ?? '—')}
            </div>
          ) : (
            !live && (
              <div className="sim-response">
                <strong>Response </strong>
                {completed
                  .filter((e) => e.metrics.delivered)
                  .map((e) => (
                    <motion.span
                      key={e.runId + e.sequence}
                      initial={{ opacity: reduced ? 1 : 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {String(e.response.piece)}
                    </motion.span>
                  ))}
                {!summary.text && '—'}
              </div>
            )
          )}
          {technical && event && (
            <details className="sim-detail">
              <summary>
                Current exchange · {name(id)} · span {event.spanId}
              </summary>
              <div className="sim-payload">
                <pre>{JSON.stringify(event.request, null, 2)}</pre>
                <pre>{JSON.stringify(event.response, null, 2)}</pre>
              </div>
              <p>
                {event.security
                  ? event.security.decision + ' · ' + event.security.rule
                  : 'No policy decision reported'}{' '}
                · attempt {event.attempt} · {event.error ?? 'No error'}
              </p>
            </details>
          )}
          <Timeline
            processing={frame.pending}
            events={events}
            index={index}
            nodes={graph.nodes}
            edges={graph.edges}
            seek={seek}
          />
        </>
      )}
    </main>
  );
}
