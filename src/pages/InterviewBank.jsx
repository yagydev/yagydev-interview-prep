import { useState, useMemo, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import { ibModules } from '../data.js';
import './interviewBank.css';

const fmt = n => Math.round(n).toLocaleString('en-US');

function Capacity() {
  const [u, setU] = useState(5000), [gap, setGap] = useState(30), [inT, setIn] = useState(2000), [outT, setOut] = useState(500);
  const rps = u / gap;
  const F = ({ l, v, set, min, max, step }) => <label>{l}: <b>{fmt(v)}</b><input type="range" min={min} max={max} step={step} value={v} onChange={e => set(+e.target.value)} /></label>;
  return <section className="ib-calc"><h3>RAG capacity planner</h3>
    <div className="ib-in"><F l="Concurrent active users" v={u} set={setU} min={100} max={20000} step={100} /><F l="Seconds between requests per user" v={gap} set={setGap} min={5} max={120} step={1} /><F l="Input tokens per request" v={inT} set={setIn} min={200} max={8000} step={100} /><F l="Output tokens per request" v={outT} set={setOut} min={50} max={2000} step={50} /></div>
    <dl className="ib-out"><div><dt>Requests / second</dt><dd>{rps.toFixed(1)}</dd></div><div><dt>Requests / minute</dt><dd>{fmt(rps * 60)}</dd></div><div><dt>Input tokens / minute</dt><dd>{fmt(rps * 60 * inT)}</dd></div><div><dt>Output tokens / minute</dt><dd>{fmt(rps * 60 * outT)}</dd></div></dl>
    <p className="ib-note">Illustrative steady state: one model call per request, no cache hits, no retries. Real provisioning needs load testing.</p></section>;
}
function KvCache() {
  const [L, setL] = useState(32), [H, setH] = useState(8), [S, setS] = useState(8192), [B, setB] = useState(32), [bytes, setBytes] = useState(2);
  const per = 2 * L * H * 128 * S * bytes / 2 ** 30;
  const N = ({ l, v, set, opts }) => <label>{l}<select value={v} onChange={e => set(+e.target.value)}>{opts.map(o => <option key={o} value={o}>{fmt(o)}</option>)}</select></label>;
  return <section className="ib-calc"><h3>KV-cache memory calculator</h3>
    <div className="ib-in"><N l="Transformer layers" v={L} set={setL} opts={[16, 24, 32, 40, 60, 80]} /><N l="KV heads" v={H} set={setH} opts={[1, 4, 8, 16, 32, 64]} /><N l="Sequence length" v={S} set={setS} opts={[2048, 4096, 8192, 16384, 32768, 131072]} /><N l="Concurrent sequences" v={B} set={setB} opts={[1, 8, 16, 32, 64, 128]} />
      <label>KV-cache precision<select value={bytes} onChange={e => setBytes(+e.target.value)}><option value={2}>FP16 / BF16</option><option value={1}>8-bit</option></select></label></div>
    <dl className="ib-out"><div><dt>Cache per sequence</dt><dd>{per.toFixed(2)} GiB</dd></div><div><dt>Total KV cache</dt><dd>{(per * B).toFixed(2)} GiB</dd></div></dl>
    <p className="ib-note">Formula: M = 2 × L × H<sub>kv</sub> × D<sub>h</sub> × S × B, with head dimension 128 and equally long sequences. Excludes model weights, activations, allocator overhead and cache sharing.</p></section>;
}
const LOGITS = [['policy', 4.2], ['document', 3.1], ['rule', 2.2], ['procedure', 1.6], ['guideline', 1.1], ['contract', 0.6], ['record', 0.2], ['notice', -0.3]];
function Sampling() {
  const [t, setT] = useState(0.7), [k, setK] = useState(5), [p, setP] = useState(0.9);
  const rows = useMemo(() => {
    const ex = LOGITS.map(([w, l]) => [w, Math.exp(l / t)]); const z = ex.reduce((a, [, e]) => a + e, 0);
    let pr = ex.map(([w, e]) => [w, e / z]).sort((a, b) => b[1] - a[1]).slice(0, k);
    let cum = 0; const kept = []; for (const r of pr) { kept.push(r); cum += r[1]; if (cum >= p) break; }
    const z2 = kept.reduce((a, r) => a + r[1], 0); const m = new Map(kept.map(r => [r[0], r[1] / z2]));
    return LOGITS.map(([w]) => [w, m.get(w) || 0]);
  }, [t, k, p]);
  return <section className="ib-calc"><h3>Sampling simulator</h3>
    <div className="ib-in"><label>Temperature: <b>{t.toFixed(1)}</b><input type="range" min={0.1} max={2} step={0.1} value={t} onChange={e => setT(+e.target.value)} /></label>
      <label>Top-k: <b>{k}</b><input type="range" min={1} max={8} step={1} value={k} onChange={e => setK(+e.target.value)} /></label>
      <label>Top-p: <b>{p.toFixed(2)}</b><input type="range" min={0.1} max={1} step={0.05} value={p} onChange={e => setP(+e.target.value)} /></label></div>
    <ul className="ib-bars">{rows.map(([w, v]) => <li key={w}><span>{w}</span><i style={{ width: v * 100 + '%' }} /><b>{(v * 100).toFixed(1)}%</b></li>)}</ul>
    <p className="ib-note">Illustrative logits, not a live LLM. Probabilities are renormalised after top-k and top-p filtering.</p></section>;
}
const CALC = { m01: <Sampling />, m05: <Capacity />, m11: <KvCache /> };

function Side({ id }) {
  return <nav className="ib-side" aria-label="Interview modules"><Link to="/masterclass/interview" className="ib-all">All 11 modules</Link>
    {ibModules.map(m => <Link key={m.id} to={'/masterclass/interview/' + m.id} className={m.id === id ? 'on' : ''} aria-current={m.id === id ? 'page' : undefined}><b>{m.num}</b>{m.title}</Link>)}</nav>;
}
export function InterviewIndex() {
  const total = ibModules.reduce((a, m) => a + m.sections.reduce((b, s) => b + s.rows.filter(r => !/^Not available/.test(r[1])).length, 0), 0);
  return <div className="ib-layout"><Side /><main>
    <div className="crumb"><Link to="/masterclass">Masterclass</Link> › Interview bank</div>
    <h1 className="page">GenAI and agentic AI architect interview bank</h1>
    <p className="lead">{ibModules.length} modules and {total} questions with answers, taken from real interview rounds for Senior AI Engineer, GenAI Solution Architect and Principal AI Architect roles. Each answer has the short version, then a solution architect answer, a short story and a use case, so you can say the trade-off aloud and back it with an example.</p>
    <p className="ib-note">Questions that ask about your own projects are answered as an approach to follow, not as experience you must claim. Two questions in the RAG bank were unreadable in the source and are marked unavailable instead of invented.</p>
    {ibModules.map(m => <article key={m.id} className="track-card"><Link to={'/masterclass/interview/' + m.id}><strong>{m.num} · {m.title} →</strong><span>{m.blurb}</span></Link></article>)}
  </main></div>;
}
export function InterviewPage() {
  const { id } = useParams(); const i = ibModules.findIndex(m => m.id === id); const m = ibModules[i];
  const [q, setQ] = useState(''); const [open, setOpen] = useState(null);
  useEffect(() => { setQ(''); setOpen(null); window.scrollTo(0, 0); }, [id]);
  if (!m) return <div className="ib-layout"><Side /><main><h1 className="page">Module not found</h1><Link to="/masterclass/interview">Back to the interview bank</Link></main></div>;
  const needle = q.trim().toLowerCase();
  const key = (s, j) => s + ':' + j;
  return <div className="ib-layout"><Side id={id} /><main>
    <div className="crumb"><Link to="/masterclass">Masterclass</Link> › <Link to="/masterclass/interview">Interview bank</Link> › {m.num}</div>
    <h1 className="page">{m.num} · {m.title}</h1><p className="lead">{m.blurb}</p>
    <input className="ib-filter" type="search" placeholder="Filter questions in this module" aria-label="Filter questions" value={q} onChange={e => setQ(e.target.value)} />
    {CALC[m.id]}
    {m.sections.map((s, si) => { const rows = s.rows.map((r, j) => [r, j]).filter(([r]) => !needle || (r[0] + ' ' + r[1] + ' ' + (r.x ? r.x.join(' ') : '')).toLowerCase().includes(needle));
      return rows.length ? <section key={si} className="ib-sec"><h2>{s.h}</h2>
        {rows.map(([r, j]) => { const k = key(si, j); const on = open === k || !!needle; const short = r[1].length < 330 && !r[1].includes('\n');
          return <article key={k} className={'ib-q' + (on ? ' on' : '')}>
            <button aria-expanded={on} onClick={() => setOpen(open === k ? null : k)}><b>{r[3] || j + 1}</b><span>{r[0]}</span><i aria-hidden="true">{on ? '–' : '+'}</i></button>
            {on && <div className="ib-a">{short ? <p>{r[1]}</p> : <Markdown md={r[1]} />}
              {r.x && <div className="ib-x"><div className="ib-arch"><h4>Solution architect answer</h4><p>{r.x[0]}</p></div><div className="ib-story"><h4>Story</h4><p>{r.x[1]}</p></div><div className="ib-use"><h4>Use case</h4><p>{r.x[2]}</p></div></div>}</div>}
          </article>; })}
      </section> : null; })}
    <nav className="ib-pn">{i > 0 ? <Link to={'/masterclass/interview/' + ibModules[i - 1].id}>← {ibModules[i - 1].title}</Link> : <span />}{i < ibModules.length - 1 && <Link to={'/masterclass/interview/' + ibModules[i + 1].id}>{ibModules[i + 1].title} →</Link>}</nav>
  </main></div>;
}
