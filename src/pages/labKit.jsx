// Small building blocks shared by every lab. Kept apart from the big lab pages so opening one lab does not download another.
import { lazy, Suspense, useContext } from 'react';
import Flow from '../Flow.jsx';
import { WalkCtx, FlowWalk } from '../labsI18n.jsx';
const ArchitectBrief = lazy(() => import('./InferenceBrief.jsx').then(m => ({ default: m.ArchitectBrief })));

export const fmt = (n, d = 2) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d });

export function Slider({ label, v, set, min, max, step = 1, unit = '', note }) {
  return <label className="il-sl"><span>{label}: <b>{fmt(v, 3)}{unit}</b></span><input type="range" min={min} max={max} step={step} value={v} onChange={e => set(+e.target.value)} />{note && <small>{note}</small>}</label>;
}
export function Sec({ id, n, title, lead, children }) {
  const lab = useContext(WalkCtx);
  return <section className="il-sec" id={id}><h2 className="sec">{n}. {title}</h2>{lead && <p className="il-lead">{lead}</p>}{lab === 'inference' && <Suspense fallback={null}><ArchitectBrief id={id} /></Suspense>}{lab && <FlowWalk lab={lab} id={id} />}{children}</section>;
}
export const Code = ({ c, lang }) => <pre className="il-code" aria-label={lang + ' example'}><code>{c}</code></pre>;
export const Note = ({ children }) => <p className="il-note">⚠️ {children}</p>;
export const Dia = ({ code, id, cap }) => <figure className="il-fig"><Flow code={code} id={id} />{cap && <figcaption>{cap}</figcaption>}</figure>;
export const Tabs = ({ items, v, set }) => <div className="il-tabs" role="tablist">{items.map((t, i) => <button key={t} type="button" role="tab" aria-selected={i === v} className={i === v ? 'on' : ''} onClick={() => set(i)}>{t}</button>)}</div>;
export const Table = ({ head, rows }) => <div className="il-tbl il-cmp" style={{}}><div className="il-th" style={{ gridTemplateColumns: `repeat(${head.length},1fr)` }}>{head.map(h => <b key={h}>{h}</b>)}</div>{rows.map((r, i) => <div key={i} style={{ gridTemplateColumns: `repeat(${head.length},1fr)` }}>{r.map((c, j) => <span key={j}>{c}</span>)}</div>)}</div>;
