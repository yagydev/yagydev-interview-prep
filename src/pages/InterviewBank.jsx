import { Breadcrumb } from '../Breadcrumb.jsx';
import { useLang } from '../useLang.js';
import { useState, useMemo, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import { ibModules } from '../dataInterview.js';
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

const LB = {
  en: { all: 'All 11 modules', crumb: 'Interview bank', filter: 'Filter the question bank below', arch: 'Solution architect answer', story: 'Story', use: 'Use case', nf: 'Module not found', back: 'Back to the interview bank', idxT: 'AI solution architect interview masterclass', mc: 'Masterclass', expand: 'Expand all', collapse: 'Collapse all', qs: 'questions' },
  hi: { all: 'Saare 11 modules', crumb: 'Interview bank', filter: 'Neeche ke sawal filter kijiye', arch: 'Solution architect ka jawab', story: 'Kahani', use: 'Use case', nf: 'Module nahi mila', back: 'Interview bank par wapas', idxT: 'AI solution architect interview ki taiyaari', mc: 'Masterclass', expand: 'Sab kholiye', collapse: 'Sab band kijiye', qs: 'sawal' }
};
const mt = (m, lang) => (lang === 'hi' && m.hi ? m.hi.t : m.title);
const mb = (m, lang) => (lang === 'hi' && m.hi ? m.hi.b : m.blurb);
// tables and code fences stay from the English answer, so the Hinglish prose is followed by the same reference blocks
function refBlocks(en) {
  const lines = en.split('\n'), out = []; let i = 0;
  while (i < lines.length) {
    if (lines[i].startsWith('```')) { let j = i + 1; while (j < lines.length && !lines[j].startsWith('```')) j++; out.push(lines.slice(i, j + 1).join('\n')); i = j + 1; }
    else if (lines[i].startsWith('|')) { let j = i; while (j < lines.length && lines[j].startsWith('|')) j++; out.push(lines.slice(i, j).join('\n')); i = j; }
    else i++;
  }
  return out.join('\n\n');
}
export function Side({ id, lang, sub }) {
  return <nav className="ib-side" aria-label="Interview modules"><Link to="/masterclass/interview" className="ib-all">{LB[lang].all}</Link>
    {ibModules.map(m => <Link key={m.id} to={'/masterclass/interview/' + m.id} className={m.id === id ? 'on' : ''} aria-current={m.id === id ? 'page' : undefined}><b>{m.num}</b>{mt(m, lang)}</Link>)}
    <Link to="/masterclass/interview/principal-guide" className={id === 'principal-guide' ? 'on' : ''} aria-current={id === 'principal-guide' ? 'page' : undefined}><b>★</b>Principal Engineer guide</Link>{sub}</nav>;
}
export function InterviewIndex() {
  const [lang] = useLang(); const L = LB[lang];
  const total = ibModules.reduce((a, m) => a + m.sections.reduce((b, s) => b + s.rows.filter(r => !/^Not available/.test(r[1])).length, 0), 0);
  return <div className="ib-layout"><Side lang={lang} /><main>
    <Breadcrumb><Link to="/masterclass">{L.mc}</Link> › {L.crumb}</Breadcrumb>
    <h1 className="page">{L.idxT}</h1>

    <p className="lead">{lang === 'en'
      ? `Practise ${ibModules.length} AI solution architect mock rounds alongside ${total} answered questions. Start with the client problem on each card. Ask one clarifying question, sketch the flow and defend your design when the interviewer changes a constraint.`
      : `${ibModules.length} AI solution architect mock rounds aur ${total} sawaal-jawaab se practice karein. Har card ki client problem se shuru karein. Ek sawaal poochkar requirement clear karein, flow banayein aur constraint badalne par apna decision samjhaayein.`}</p>
    <p className="ib-note">{lang === 'en'
      ? 'The cases and capacity figures are illustrative. Use your own project experience in interviews. Two unreadable source questions in the RAG bank remain marked unavailable.'
      : 'Cases aur capacity numbers examples hain. Interview mein apne project ka experience batayein. RAG bank mein do unreadable source questions unavailable mark kiye hain.'}</p>
    <article className="track-card pg-card"><Link to="/masterclass/interview/principal-guide"><strong>New · Principal Engineer / GenAI Architect guide →</strong><span>18 questions with an English answer and a Hinglish deep dive each, 18 diagrams, Python and SQL code, a glossary, extra practice and a seven-day plan.</span></Link></article>
    {ibModules.map(m => <article key={m.id} className="track-card"><Link to={'/masterclass/interview/' + m.id}><strong>{m.num} · {mt(m, lang)} →</strong><span>{mb(m, lang)}</span><span className="ib-prompt">{m.round[lang].question}</span></Link></article>)}
  </main></div>;
}
function ArchitectRound({ round, hi }) {
  return <section className="ib-round" lang={hi ? 'hi-Latn' : 'en'}>
    <strong>{hi ? 'AI solution architect · Mock interview' : 'AI solution architect · Mock round'}</strong>
    <h2>{round.question}</h2>
    <details>
      <summary>{hi ? 'Whiteboard flow aur jawab dekhein' : 'Show whiteboard flow and model answer'}</summary>
      <p className="ib-path">{round.flow}</p>
      <p>{round.answer}</p>
    </details>
    <details>
      <summary>{hi ? 'Agla sawaal' : 'Interviewer follow-up'}</summary>
      <p><b>{round.probe}</b></p>
      <details>
        <summary>{hi ? 'Jawab dekhein' : 'Reveal response'}</summary>
        <p>{round.reply}</p>
      </details>
    </details>
  </section>;
}

export function InterviewPage() {
  const { id } = useParams(); const i = ibModules.findIndex(m => m.id === id); const m = ibModules[i];
  const [lang] = useLang(); const L = LB[lang];
  const [q, setQ] = useState(''); const [open, setOpen] = useState(null); const [all, setAll] = useState(false);
  useEffect(() => { setQ(''); setOpen(null); setAll(false); window.scrollTo(0, 0); }, [id]);
  if (!m) return <div className="ib-layout"><Side lang={lang} /><main><h1 className="page">{L.nf}</h1><Link to="/masterclass/interview">{L.back}</Link></main></div>;
  const needle = q.trim().toLowerCase();
  const key = (s, j) => s + ':' + j;
  const hi = lang === 'hi';
  const txt = r => (hi && r.hi ? r.hi : [r[0], r[1]]);
  const xs = r => (hi && r.hx ? r.hx : r.x);
  return <div className="ib-layout"><Side id={id} lang={lang} /><main>
    <Breadcrumb><Link to="/masterclass">{L.mc}</Link> › <Link to="/masterclass/interview">{L.crumb}</Link> › {m.num}</Breadcrumb>
    <h1 className="page">{m.num} · {mt(m, lang)}</h1>

    <p className="lead">{mb(m, lang)}</p>
    <ArchitectRound key={id} round={m.round[lang]} hi={hi} />
    <div className="ib-bar">
      <input className="ib-filter" type="search" placeholder={L.filter} aria-label={L.filter} value={q} onChange={e => setQ(e.target.value)} />
      <button type="button" className="ib-expand" aria-pressed={all} onClick={() => { setAll(!all); setOpen(null); }}>{all ? L.collapse : L.expand}</button>
      <span className="ib-count">{m.sections.reduce((n, sec) => n + sec.rows.filter(r => !/^Not available/.test(r[1] || '')).length, 0)} {L.qs}</span>
    </div>
    {CALC[m.id]}
    {m.sections.map((s, si) => { const rows = s.rows.map((r, j) => [r, j]).filter(([r]) => !needle || (txt(r).join(' ') + ' ' + (xs(r) ? xs(r).join(' ') : '')).toLowerCase().includes(needle));
      return rows.length ? <section key={si} className="ib-sec"><h2>{hi && s.hh ? s.hh : s.h}</h2>
        {rows.map(([r, j]) => { const k = key(si, j); const on = open === k || !!needle || all; const t = txt(r); const x = xs(r);
          const body = hi && r.hi ? t[1] + (refBlocks(r[1]) ? '\n\n' + refBlocks(r[1]) : '') : t[1];
          const short = body.length < 330 && !body.includes('\n');
          return <article key={k} className={'ib-q' + (on ? ' on' : '')}>
            <button aria-expanded={on} onClick={() => setOpen(open === k ? null : k)}><b>{r[3] || j + 1}</b><span>{t[0]}</span><i aria-hidden="true">{on ? '–' : '+'}</i></button>
            {on && <div className="ib-a">{short ? <p>{body}</p> : <Markdown md={body} />}
              {x && <div className="ib-x"><div className="ib-arch"><h4>{L.arch}</h4><p>{x[0]}</p></div><div className="ib-story"><h4>{L.story}</h4><p>{x[1]}</p></div><div className="ib-use"><h4>{L.use}</h4><p>{x[2]}</p></div></div>}</div>}
          </article>; })}
      </section> : null; })}
    <nav className="ib-pn">{i > 0 ? <Link to={'/masterclass/interview/' + ibModules[i - 1].id}>← {mt(ibModules[i - 1], lang)}</Link> : <span />}{i < ibModules.length - 1 && <Link to={'/masterclass/interview/' + ibModules[i + 1].id}>{mt(ibModules[i + 1], lang)} →</Link>}</nav>
  </main></div>;
}
