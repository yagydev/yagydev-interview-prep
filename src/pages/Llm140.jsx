import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import { slug } from '../dataCore.js';
import { ARCH_A } from '../data/llm140/archA.js';
import { ARCH_B } from '../data/llm140/archB.js';
import { ARCH_C } from '../data/llm140/archC.js';
import { ARCH_D } from '../data/llm140/archD.js';
const ARCH = { ...ARCH_A, ...ARCH_B, ...ARCH_C, ...ARCH_D };

const extraFiles = import.meta.glob('../data/llm140/*.json', { eager: true, import: 'default' });
const EXTRA = Object.assign({}, ...Object.values(extraFiles));

// Split the markdown into intro blocks and question sections.
export function parseLlm(md) {
  const lines = md.split('\n'); const blocks = []; let cur = null, q = null, fence = false;
  const pushQ = () => { if (q && cur) { q.body = q.body.join('\n').trim(); cur.qs.push(q); } q = null; };
  const pushS = () => { pushQ(); if (cur) blocks.push(cur); cur = null; };
  for (const l of lines) {
    if (l.startsWith('```')) fence = !fence;
    const h = !fence && l.match(/^### (.*)$/);
    const qm = !fence && l.match(/^\*\*(Q\d+)\.\s*(.*?)\*\*\s*$/);
    if (h) { pushS(); cur = { title: h[1].trim(), id: slug(h[1]), md: [], qs: [] }; continue; }
    if (qm) { pushQ(); q = { id: qm[1], text: qm[2].trim(), body: [] }; continue; }
    if (q) q.body.push(l); else if (cur) cur.md.push(l);
  }
  pushS();
  return blocks.map(b => ({ ...b, md: b.md.join('\n').trim() }));
}

export function Flow({ steps }) {
  return <ol className="flow">{steps.map((s, i) => { const [t, d] = s.split('::'); return <li key={i}><b>{t}</b>{d && <span>{d}</span>}</li>; })}</ol>;
}
export function Compare({ d }) {
  return <div className="cmp">
    <div className="a"><h5>{d.a}</h5><ul>{d.ai.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
    <div className="vs">vs</div>
    <div className="b"><h5>{d.b}</h5><ul>{d.bi.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
  </div>;
}
const TABS = [['arch2', 'Architect answer'], ['ans', 'Short answer'], ['why', 'What and why'], ['ex', 'Real example'], ['arch', "Architect's view"], ['dia', 'Diagram']];

function Card({ q, open, toggle, known, setKnown }) {
  const x = EXTRA[q.id] || {}; const L = ARCH[q.id]; const [tab, setTab] = useState(L ? 'arch2' : 'ans');
  return (
    <article className={'qa' + (open ? ' open' : '') + (known ? ' known' : '')} id={q.id}>
      <header>
        <button className="qh" aria-expanded={open} onClick={toggle}><span className="qn">{q.id}</span><span className="qt">{q.text}</span><i aria-hidden="true">{open ? '–' : '+'}</i></button>
        <label className="kn" title="Mark as known"><input type="checkbox" checked={known} onChange={e => setKnown(e.target.checked)} /><span>Know it</span></label>
      </header>
      {open && <div className="qb">
        <div className="tabs" role="tablist">{TABS.filter(([k]) => k !== 'arch2' || L).map(([k, n]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{n}</button>)}</div>
        {tab === 'arch2' && L && <div className="arch2"><Markdown md={L} /><p className="sp-wc">{L.split(/\s+/).length} words · about {Math.round(L.split(/\s+/).length / 2.6)} seconds spoken</p>{q.body.includes('```') && <><h5 className="refc">Reference code</h5><Markdown md={q.body.slice(q.body.indexOf('```'))} /></>}</div>}
        {tab === 'ans' && <Markdown md={q.body} />}
        {tab === 'why' && <div className="pane"><div className="blk w"><h5>What it is</h5><p>{x.w}</p></div><div className="blk y"><h5>Why it is used</h5><p>{x.y}</p></div></div>}
        {tab === 'ex' && <div className="pane"><div className="blk e"><h5>A real example</h5><p>{x.e}</p></div></div>}
        {tab === 'arch' && <div className="pane"><div className="blk a"><h5>Think like an AI architect</h5><p>{x.a}</p></div></div>}
        {tab === 'dia' && <div className="pane">{Array.isArray(x.d) ? <Flow steps={x.d} /> : x.d ? <Compare d={x.d} /> : <p>No diagram.</p>}</div>}
      </div>}
    </article>
  );
}

export default function Llm140({ k }) {
  const blocks = useMemo(() => parseLlm(k.md), [k.md]);
  const sections = blocks.filter(b => b.qs.length), intro = blocks.filter(b => !b.qs.length);
  const lead = intro.filter(b => /how to use|roadmap|senior answer/i.test(b.title)), tail = intro.filter(b => !lead.includes(b));
  const total = sections.reduce((n, s) => n + s.qs.length, 0);
  const [open, setOpen] = useState(() => new Set());
  const [sec, setSec] = useState('all'); const [term, setTerm] = useState('');
  const [onlyTodo, setOnlyTodo] = useState(false);
  const [known, setKnownS] = useState(() => { try { return new Set(JSON.parse(localStorage.getItem('llm140-known') || '[]')); } catch { return new Set(); } });
  useEffect(() => { try { localStorage.setItem('llm140-known', JSON.stringify([...known])); } catch {} }, [known]);
  useEffect(() => { const go = () => { const h = location.hash.slice(1); if (/^Q\d+$/.test(h)) { setSec('all'); setTerm(''); setOnlyTodo(false); setOpen(new Set([h])); setTimeout(() => document.getElementById(h)?.scrollIntoView(), 80); } }; go(); window.addEventListener('hashchange', go); return () => window.removeEventListener('hashchange', go); }, []);
  const t = term.trim().toLowerCase();
  const match = q => (!t || (q.text + ' ' + q.body + ' ' + (ARCH[q.id] || '') + ' ' + Object.values(EXTRA[q.id] || {}).filter(v => typeof v === 'string').join(' ')).toLowerCase().includes(t)) && (!onlyTodo || !known.has(q.id));
  const shown = sections.filter(s => sec === 'all' || s.id === sec).map(s => ({ ...s, qs: s.qs.filter(match) })).filter(s => s.qs.length);
  const ids = shown.flatMap(s => s.qs.map(q => q.id));
  const toggle = id => setOpen(o => { const n = new Set(o); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const setKnown = (id, v) => setKnownS(o => { const n = new Set(o); v ? n.add(id) : n.delete(id); return n; });
  const pct = Math.round(known.size / total * 100);
  return (
    <div className="llm">
      {lead.map(b => <section key={b.id}><h3 id={b.id}>{b.title}</h3><Markdown md={b.md} /></section>)}
      <div className="how"><b>How each card works.</b> Open a question and use the tabs: <em>Architect answer</em> (a 1–1.5 minute spoken answer: mechanism, numbers, production trade-offs and a real decision), <em>Short answer</em> (the quick definition), <em>What and why</em>, <em>Real example</em>, <em>Architect's view</em> (trade-offs, metrics, decisions) and <em>Diagram</em> (a flow or comparison). Tick <em>Know it</em> as you master a question; your progress stays in this browser.</div>
      <div className="bar">
        <input type="search" placeholder={`Search ${total} questions, answers and examples`} value={term} onChange={e => setTerm(e.target.value)} aria-label="Search questions" />
        <button onClick={() => setOpen(new Set(ids))}>Expand all ({ids.length})</button>
        <button onClick={() => setOpen(new Set())}>Collapse all</button>
        <label className="todo"><input type="checkbox" checked={onlyTodo} onChange={e => setOnlyTodo(e.target.checked)} /> Hide the ones I know</label>
        <div className="prog" role="progressbar" aria-valuenow={known.size} aria-valuemax={total} aria-label="Questions known"><i style={{ width: pct + '%' }} /><span>{known.size} / {total} known</span></div>
      </div>
      <div className="secchips">
        <button className={sec === 'all' ? 'on' : ''} onClick={() => setSec('all')}>All sections</button>
        {sections.map(s => <button key={s.id} className={sec === s.id ? 'on' : ''} onClick={() => setSec(s.id)}>{s.title} <small>{s.qs.length}</small></button>)}
      </div>
      {shown.length === 0 && <p className="lead">No question matches. Clear the search or the filters.</p>}
      {shown.map(s => <section key={s.id}><h3 id={s.id}>{s.title}</h3>{s.qs.map(q => <Card key={q.id} q={q} open={open.has(q.id)} toggle={() => toggle(q.id)} known={known.has(q.id)} setKnown={v => setKnown(q.id, v)} />)}</section>)}
      {sec === 'all' && !t && tail.map(b => <section key={b.id}><h3 id={b.id}>{b.title}</h3><Markdown md={b.md} /></section>)}
    </div>
  );
}
