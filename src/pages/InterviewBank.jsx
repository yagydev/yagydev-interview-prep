import { Breadcrumb } from '../Breadcrumb.jsx';
import { useLang } from '../useLang.js';
import { useState, useMemo, useEffect, useRef } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import { ibModules } from '../dataInterview.js';
import { readDone, doneIn, doneTotal, toggleDone, clearDone, readLast, setLast } from '../interviewStore.js';
import './listing.css';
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
const live = r => !/^Not available/.test(r[1] || '');
const qOf = m => m.sections.reduce((n, sec) => n + sec.rows.filter(live).length, 0);
function useIb() { const [, bump] = useState(0); useEffect(() => { const f = () => bump(n => n + 1); window.addEventListener('ib-change', f); window.addEventListener('storage', f); return () => { window.removeEventListener('ib-change', f); window.removeEventListener('storage', f); }; }, []); }

const rdS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wrS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };
// Which modules the reader expanded (the current one is always open) and whether the sidebar is hidden.
function useSideState() {
  const [open, setOpen] = useState(() => rdS('ib-side-open', {}));
  const [collapsed, setCollapsed] = useState(() => rdS('ib-side-collapsed', false));
  const toggle = k => setOpen(o => { const n = { ...o, [k]: !o[k] }; wrS('ib-side-open', n); return n; });
  const setAll = v => { const n = Object.fromEntries(ibModules.map(m => [m.id, v])); wrS('ib-side-open', n); setOpen(n); };
  const hide = () => setCollapsed(c => { wrS('ib-side-collapsed', !c); return !c; });
  return { open, collapsed, toggle, setAll, hide };
}
function SideLinks({ id, lang, sub, close, st, menu }) {
  const done = readDone();
  const { open, toggle, setAll, hide, collapsed } = st;
  const allOpen = ibModules.every(m => open[m.id] || m.id === id);
  return <>
    <div className="labs-bar">
      <strong>Interview bank</strong>
      <button type="button" className="labs-all" onClick={() => setAll(!allOpen)}>{allOpen ? 'Collapse all' : 'Expand all'}</button>
      {!menu && <button type="button" className="labs-hide" aria-expanded={!collapsed} aria-label="Collapse the Interview bank sidebar" title="Collapse sidebar" onClick={hide}>«</button>}
    </div>
    <Link to="/masterclass/interview" onClick={close} className={'ib-all' + (!id ? ' on' : '')} aria-current={!id ? 'page' : undefined}>{LB[lang].all}</Link>
    <h2 className="ib-sh">Question banks</h2>
    {ibModules.map(m => { const n = qOf(m), d = doneIn(m.id, done), on = m.id === id, isOpen = on || !!open[m.id];
      return <div key={m.id} className={'ib-mod' + (on ? ' on' : '')}>
        <div className="ib-mh">
          <button type="button" className="labs-chev" aria-expanded={isOpen} aria-label={(isOpen ? 'Collapse ' : 'Expand ') + mt(m, lang)} disabled={on} onClick={() => toggle(m.id)}>{isOpen ? '▾' : '▸'}</button>
          <Link to={'/masterclass/interview/' + m.id} onClick={close} aria-current={on ? 'page' : undefined}>
            <b>{m.num}</b><span>{mt(m, lang)}</span><small>{d}/{n}</small><i style={{ '--p': (100 * d) / n + '%' }} aria-hidden="true" />
          </Link>
        </div>
        {isOpen && <ul className="ib-secnav" aria-label="Sections of this module">{m.sections.map((sec, si) => <li key={si}><Link to={'/masterclass/interview/' + m.id + '#s-' + si} onClick={close}>{lang === 'hi' && sec.hh ? sec.hh : sec.h}<small>{sec.rows.filter(live).length}</small></Link></li>)}</ul>}
      </div>; })}
    <h2 className="ib-sh">Guides</h2>
    <Link to="/masterclass/interview/principal-guide" onClick={close} className={'ib-guide' + (id === 'principal-guide' ? ' on' : '')} aria-current={id === 'principal-guide' ? 'page' : undefined}><b>★</b><span>Principal Engineer guide</span></Link>
    {sub}
  </>;
}
export function Side({ id, lang = 'en', sub }) {
  useIb();
  const st = useSideState();
  const cur = ibModules.find(m => m.id === id);
  const label = cur ? cur.num + ' · ' + mt(cur, lang) : id === 'principal-guide' ? 'Principal Engineer guide' : 'All modules';
  const mref = useRef(null); const close = () => { if (mref.current) mref.current.open = false; };
  return <>
    {st.collapsed
      ? <nav className="ib-side is-min" aria-label="Interview modules"><button type="button" className="labs-hide" aria-expanded="false" aria-label="Expand the Interview bank sidebar" title="Expand sidebar" onClick={st.hide}>»</button></nav>
      : <nav className="ib-side" aria-label="Interview modules"><SideLinks id={id} lang={lang} sub={sub} st={st} /></nav>}
    <details className="ib-mnav" ref={mref}><summary><span>Modules</span><b>{label}</b></summary><nav aria-label="Interview modules (menu)"><SideLinks id={id} lang={lang} sub={sub} close={close} st={st} menu /></nav></details>
  </>;
}

const hay = m => m.sections.flatMap((sec, si) => sec.rows.map((r, j) => ({ m, si, j, r, q: r[0], a: r[1] || '', low: (r[0] + ' ' + (r[1] || '') + ' ' + (sec.h || '')).toLowerCase() }))).filter(x => live(x.r));
let ALL = null;
export function InterviewIndex() {
  const [lang] = useLang(); const L = LB[lang]; useIb();
  const [q, setQ] = useState('');
  const total = ibModules.reduce((a, m) => a + qOf(m), 0), done = doneTotal(), last = readLast();
  const lm = last && ibModules.find(m => m.id === last.m);
  const needle = q.trim().toLowerCase();
  const hits = useMemo(() => { if (needle.length < 2) return []; if (!ALL) ALL = ibModules.flatMap(hay); const w = needle.split(/\s+/); return ALL.filter(x => w.every(t => x.low.includes(t))).slice(0, 40); }, [needle]);
  return <div className="ib-layout"><Side lang={lang} /><main className="ibx">
    <Breadcrumb><Link to="/masterclass">{L.mc}</Link> › {L.crumb}</Breadcrumb>
    <h1 className="page">{L.idxT}</h1>
    <p className="lead">{lang === 'en'
      ? `${total} answered questions in ${ibModules.length} modules, each with a mock round to say out loud. Pick a module, or search every question below.`
      : `${ibModules.length} modules mein ${total} sawaal-jawaab, har module ke saath bolkar practice karne ka mock round. Module chuniye ya neeche saare sawaalon mein search kijiye.`}</p>
    <div className="ibx-top">
      <input className="ib-filter" type="search" placeholder="Search all questions and answers…" aria-label="Search all interview questions" value={q} onChange={e => setQ(e.target.value)} />
      <span className="ibx-stat"><b>{done}</b> / {total} studied</span>
      {done > 0 && <button type="button" className="ibx-reset" onClick={() => { if (window.confirm('Clear your studied marks for the interview bank?')) clearDone(); }}>Reset</button>}
    </div>
    {needle.length >= 2 ? <section aria-live="polite">
      <p className="ib-count">{hits.length ? hits.length + (hits.length === 40 ? '+' : '') + ' matching questions' : 'No question matches “' + q + '”.'}</p>
      <ul className="ibx-hits">{hits.map(x => <li key={x.m.id + x.si + ':' + x.j}><Link to={'/masterclass/interview/' + x.m.id + '#q-' + x.si + '-' + x.j}><b>{x.q}</b><small>{x.m.num} · {x.m.sections[x.si].h}</small></Link></li>)}</ul>
    </section> : <>
      {lm && <Link className="ibx-resume" to={'/masterclass/interview/' + lm.id + (last.key ? '#q-' + last.key.replace(':', '-') : '')}><small>Continue where you left off</small><b>{lm.num} · {mt(lm, lang)}</b><span>Open →</span></Link>}
      <div className="ibx-grid">
        {ibModules.map(m => { const n = qOf(m), d = doneIn(m.id); return <article key={m.id} className="ibx-card">
          <Link to={'/masterclass/interview/' + m.id}>
            <span className="ibx-num">{m.num}</span>
            <strong>{mt(m, lang)}</strong>
            <p>{mb(m, lang)}</p>
            <span className="ibx-meta">{n} question{n === 1 ? '' : 's'} · {m.sections.length} section{m.sections.length === 1 ? '' : 's'}{d ? ' · ' + d + ' studied' : ''}</span>
            <em>Mock round: {m.round[lang].question}</em>
            <i style={{ '--p': (100 * d) / n + '%' }} aria-hidden="true" />
          </Link></article>; })}
        <article className="ibx-card ibx-guide"><Link to="/masterclass/interview/principal-guide"><span className="ibx-num">★</span><strong>Principal Engineer / GenAI Architect guide</strong><p>18 questions, each with a short English answer and a Hinglish deep dive, plus 18 diagrams, Python and SQL code, a glossary, extra practice and a seven-day plan.</p><span className="ibx-meta">Guide · 21 sections</span></Link></article>
      </div>
      <p className="ib-note">{lang === 'en' ? 'The cases and capacity figures are illustrative. Use your own project experience in interviews. Two unreadable source questions in the RAG bank remain marked unavailable.' : 'Cases aur capacity numbers examples hain. Interview mein apne project ka experience batayein. RAG bank mein do unreadable source questions unavailable mark kiye hain.'}</p>
    </>}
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
  const [lang] = useLang(); const L = LB[lang]; useIb();
  const [q, setQ] = useState(''); const [open, setOpen] = useState(null); const [all, setAll] = useState(false); const [todo, setTodo] = useState(false);
  const { hash } = useLocation();
  useEffect(() => { setQ(''); setOpen(null); setAll(false); setTodo(false); if (!/^#q-/.test(window.location.hash)) window.scrollTo(0, 0); }, [id]);
  // a link like #q-2-5 opens that question and scrolls to it
  useEffect(() => {
    const sm = /^#s-(\d+)$/.exec(hash); if (sm && m) { const t = setTimeout(() => document.getElementById('s-' + sm[1])?.scrollIntoView({ block: 'start' }), 120); return () => clearTimeout(t); }
    const mm = /^#q-(\d+)-(\d+)$/.exec(hash); if (!mm || !m) return;
    setOpen(mm[1] + ':' + mm[2]); setAll(false);
    const t = setTimeout(() => { const el = document.getElementById('q-' + mm[1] + '-' + mm[2]); if (el) el.scrollIntoView({ block: 'center' }); }, 120);
    return () => clearTimeout(t);
  }, [hash, id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <div className="ib-layout"><Side lang={lang} /><main><h1 className="page">{L.nf}</h1><Link to="/masterclass/interview">{L.back}</Link></main></div>;
  const needle = q.trim().toLowerCase();
  const key = (s, j) => s + ':' + j;
  const hi = lang === 'hi';
  const txt = r => (hi && r.hi ? r.hi : [r[0], r[1]]);
  const xs = r => (hi && r.hx ? r.hx : r.x);
  const done = readDone()[m.id] || []; const n = qOf(m);
  const flat = m.sections.flatMap((sec, si) => sec.rows.map((r, j) => [si, j, r])).filter(([, , r]) => live(r));
  const openQ = (k) => { setOpen(k); setLast(m.id, k); };
  const next = k => { const at = flat.findIndex(([si, j]) => key(si, j) === k); const nx = flat[at + 1]; if (!nx) return; const nk = key(nx[0], nx[1]); openQ(nk); setTimeout(() => { const el = document.getElementById('q-' + nx[0] + '-' + nx[1]); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); };
  return <div className="ib-layout"><Side id={id} lang={lang} /><main className="ibx">
    <Breadcrumb><Link to="/masterclass">{L.mc}</Link> › <Link to="/masterclass/interview">{L.crumb}</Link> › {m.num}</Breadcrumb>
    <h1 className="page">{m.num} · {mt(m, lang)}</h1>

    <p className="lead">{mb(m, lang)}</p>
    <ArchitectRound key={id} round={m.round[lang]} hi={hi} />
    <div className="ibx-progress" role="status"><span><b>{done.length}</b> of {n} studied</span><i style={{ '--p': (100 * done.length) / n + '%' }} aria-hidden="true" /></div>
    <div className="ib-bar ibx-bar">
      <input className="ib-filter" type="search" placeholder={L.filter} aria-label={L.filter} value={q} onChange={e => setQ(e.target.value)} />
      <button type="button" className="ib-expand" aria-pressed={all} onClick={() => { setAll(!all); setOpen(null); }}>{all ? L.collapse : L.expand}</button>
      <button type="button" className="ib-expand" aria-pressed={todo} onClick={() => setTodo(!todo)}>Not studied yet</button>
      <span className="ib-count">{n} {L.qs}</span>
    </div>
    <nav className="ibx-chips" aria-label="Jump to a section">{m.sections.map((sec, si) => <a key={si} href={'#s-' + si}>{hi && sec.hh ? sec.hh : sec.h}<small>{sec.rows.filter(live).length}</small></a>)}</nav>
    {CALC[m.id]}
    {m.sections.map((s, si) => { const rows = s.rows.map((r, j) => [r, j]).filter(([r, j]) => (!needle || (txt(r).join(' ') + ' ' + (xs(r) ? xs(r).join(' ') : '')).toLowerCase().includes(needle)) && (!todo || !done.includes(key(si, j))));
      return rows.length ? <section key={si} id={'s-' + si} className="ib-sec"><h2>{hi && s.hh ? s.hh : s.h}</h2>
        {rows.map(([r, j]) => { const k = key(si, j); const on = open === k || !!needle || all; const t = txt(r); const x = xs(r); const ok = done.includes(k);
          const body = hi && r.hi ? t[1] + (refBlocks(r[1]) ? '\n\n' + refBlocks(r[1]) : '') : t[1];
          const short = body.length < 330 && !body.includes('\n');
          return <article key={k} id={'q-' + si + '-' + j} className={'ib-q' + (on ? ' on' : '') + (ok ? ' done' : '')}>
            <button aria-expanded={on} onClick={() => { if (open === k) setOpen(null); else openQ(k); }}><b>{r[3] || j + 1}</b><span>{t[0]}</span>{ok && <em className="ibx-tick" aria-label="Studied">✓</em>}<i aria-hidden="true">{on ? '–' : '+'}</i></button>
            {on && <div className="ib-a">{short ? <p>{body}</p> : <Markdown md={body} />}
              {x && <div className="ib-x"><div className="ib-arch"><h4>{L.arch}</h4><p>{x[0]}</p></div><div className="ib-story"><h4>{L.story}</h4><p>{x[1]}</p></div><div className="ib-use"><h4>{L.use}</h4><p>{x[2]}</p></div></div>}
              <div className="ibx-actions"><button type="button" aria-pressed={ok} onClick={() => toggleDone(m.id, k)}>{ok ? '✓ Studied' : 'Mark as studied'}</button>{!all && !needle && flat.findIndex(([a, b]) => key(a, b) === k) < flat.length - 1 && <button type="button" onClick={() => { if (!ok) toggleDone(m.id, k); next(k); }}>Next question →</button>}</div></div>}
          </article>; })}
      </section> : null; })}
    {todo && !m.sections.some((s, si) => s.rows.some((r, j) => live(r) && !done.includes(key(si, j)))) && <p className="ib-note">Every question in this module is marked as studied.</p>}
    <nav className="ib-pn">{i > 0 ? <Link to={'/masterclass/interview/' + ibModules[i - 1].id}>← {mt(ibModules[i - 1], lang)}</Link> : <span />}{i < ibModules.length - 1 && <Link to={'/masterclass/interview/' + ibModules[i + 1].id}>{mt(ibModules[i + 1], lang)} →</Link>}</nav>
  </main></div>;
}
