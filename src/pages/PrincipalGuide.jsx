import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import Markdown from '../Markdown.jsx';
import { parseGuide } from '../data/principalGuide.js';
import { Side } from './InterviewBank.jsx';
import { markPage } from '../progress.js';
import './interviewBank.css';

const FILTERS = [['all', 'Everything'], ['en', 'English answers'], ['hi', 'Hinglish deep dives']];

export default function PrincipalGuide() {
  const { title, blocks } = useMemo(parseGuide, []);
  const [f, setF] = useState('all');
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const shown = blocks.filter(b => !needle || (b.title + ' ' + b.parts.map(p => p.md).join(' ')).toLowerCase().includes(needle));
  // count a question as studied after it has been on screen for a few seconds
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const timers = new Map();
    const io = new IntersectionObserver(es => es.forEach(e => {
      const id = e.target.id;
      if (e.isIntersecting && !timers.has(id)) timers.set(id, setTimeout(() => markPage('/masterclass/interview/principal-guide#' + id), 4000));
      else if (!e.isIntersecting && timers.has(id)) { clearTimeout(timers.get(id)); timers.delete(id); }
    }), { rootMargin: '-20% 0px -50% 0px' });
    document.querySelectorAll('.pg-block[id^=q]').forEach(el => io.observe(el));
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, [needle]);
  const menu = <div className="pg-menu" aria-label="In this guide">{blocks.map(b => <a key={b.id} href={'#' + b.id}><b>{b.q || '·'}</b>{b.q ? b.title.replace(/^Q\d+\s*—\s*/, '') : b.title}</a>)}</div>;
  return (
    <div className="ib-layout"><Side id="principal-guide" lang="en" sub={menu} /><main className="pg">
      <Breadcrumb><Link to="/masterclass">Masterclass</Link> › <Link to="/masterclass/interview">Interview question bank</Link> › Principal Engineer guide</Breadcrumb>
      <h1 className="page">{title}</h1>
      <p className="lead">18 interview questions, each with a short English answer and a Hinglish deep dive, plus diagrams, code, a glossary, extra practice and a seven-day plan. Everything from the source guide is here.</p>
      <div className="ib-bar pg-bar">
        <input className="ib-filter" type="search" placeholder="Search this guide…" aria-label="Search this guide" value={q} onChange={e => setQ(e.target.value)} />
        <div role="group" aria-label="Show" className="pg-filter">{FILTERS.map(([k, t]) => <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)}>{t}</button>)}</div>
        <span className="ib-count">{shown.length} of {blocks.length} sections</span>
      </div>
      {!shown.length && <p className="il-mute">Nothing matches “{q}”.</p>}
      {shown.map(b => (
        <section key={b.id} id={b.id} className="pg-block il-sec">
          <h2 className="sec">{b.title}</h2>
          {b.parts.filter(p => f === 'all' || p.kind === 'other' || p.kind === f).map((p, i) => <div key={i} className={'pg-part pg-' + p.kind}><Markdown md={p.md} idPrefix={b.id + '-' + i + '-'} mermaid /></div>)}
        </section>
      ))}
    </main></div>
  );
}
