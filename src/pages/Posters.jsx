import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { book, bookGroups, POSTER, posterFile } from '../dataCore.js';

const KEY = 'learned-chapters';
const readLearned = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
function useLearned() {
  const [l, setL] = useState(readLearned);
  useEffect(() => { const f = () => setL(readLearned()); window.addEventListener('learned', f); return () => window.removeEventListener('learned', f); }, []);
  const toggle = id => { const n = l.includes(id) ? l.filter(x => x !== id) : [...l, id]; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} setL(n); window.dispatchEvent(new Event('learned')); };
  return [l, toggle];
}

const GROUPS = bookGroups.filter(g => g.name !== 'Start here');
const ICON = { 'Cloud, RAG and AI foundations': '☁️', 'Engineering and architecture': '🏗️', 'GenAI engineering and agents': '🤖' };
const SHORT = { 'Cloud, RAG and AI foundations': 'Cloud, RAG & AI', 'Engineering and architecture': 'Engineering', 'GenAI engineering and agents': 'GenAI & agents' };
const COLOR = { 'Cloud, RAG and AI foundations': '#5ec8f2', 'Engineering and architecture': '#7ee2a8', 'GenAI engineering and agents': '#c9a7ff' };
const groupOf = id => GROUPS.find(g => g.ids.includes(id))?.name;

function Viewer({ list, idx, onClose, setIdx, learned, toggle }) {
  const c = list[idx]; const [zoom, setZoom] = useState(false);
  useEffect(() => {
    const k = e => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') setIdx(Math.min(list.length - 1, idx + 1)); if (e.key === 'ArrowLeft') setIdx(Math.max(0, idx - 1)); };
    window.addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [idx, list.length]);
  useEffect(() => setZoom(false), [idx]);
  if (!c) return null;
  const g = groupOf(c.id); const isL = learned.includes(c.id);
  return (
    <div className="pv" role="dialog" aria-modal="true" aria-label={'Poster ' + c.num + ': ' + c.title} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="pv-bar">
        <div className="pv-t"><span className="pv-n" style={{ '--gc': COLOR[g] }}>{c.num}</span><div><b>{c.title}</b><small>{ICON[g]} {g} · {idx + 1} of {list.length}</small></div></div>
        <div className="pv-act">
          <button type="button" className={'learn' + (isL ? ' on' : '')} aria-pressed={isL} onClick={() => toggle(c.id)}>{isL ? '✓ Learned' : 'Mark learned'}</button>
          <button type="button" className="ghost" onClick={() => setZoom(z => !z)}>{zoom ? '⤡ Fit screen' : '⤢ Zoom to width'}</button>
          <Link className="ghost" to={'/book/' + c.id}>Read chapter →</Link>
          <a className="ghost" href={POSTER + posterFile(c.num)} target="_blank" rel="noreferrer">Full size ↗</a>
          <button type="button" className="pv-x" aria-label="Close" onClick={onClose}>✕</button>
        </div>
      </div>
      {c.summary && <p className="pv-sum"><b>In one line:</b> {c.summary}</p>}
      <div className={'pv-stage' + (zoom ? ' zoom' : '')}>
        <button type="button" className="pv-nav prev" disabled={idx === 0} aria-label="Previous poster" onClick={() => setIdx(idx - 1)}>‹</button>
        <img key={c.id} src={POSTER + posterFile(c.num)} alt={'Poster ' + c.num + ': ' + c.title} onClick={() => setZoom(z => !z)} />
        <button type="button" className="pv-nav next" disabled={idx === list.length - 1} aria-label="Next poster" onClick={() => setIdx(idx + 1)}>›</button>
      </div>
      <p className="pv-hint">← → to move · Esc to close · click the poster to zoom</p>
    </div>
  );
}

export default function Posters() {
  const [learned, toggle] = useLearned();
  const [sp, setSp] = useSearchParams();
  const [q, setQ] = useState(''); const [grp, setGrp] = useState('all'); const [todo, setTodo] = useState(false); const [view, setView] = useState('grid');
  const all = book.filter(c => c.num && +c.num <= 42); // chapter 43 has no poster
  const t = q.trim().toLowerCase();
  const list = useMemo(() => all.filter(c => (grp === 'all' || groupOf(c.id) === grp) && (!todo || !learned.includes(c.id)) && (!t || (c.num + ' ' + c.title + ' ' + (c.summary || '')).toLowerCase().includes(t))), [grp, todo, t, learned]);
  const open = sp.get('poster'); const idx = list.findIndex(c => c.num === open);
  const setIdx = i => { const n = new URLSearchParams(sp); n.set('poster', list[i].num); setSp(n, { replace: true }); };
  const close = () => { const n = new URLSearchParams(sp); n.delete('poster'); setSp(n, { replace: true }); };
  const show = c => { const n = new URLSearchParams(sp); n.set('poster', c.num); setSp(n); };
  const done = all.filter(c => learned.includes(c.id)).length;
  const next = all.find(c => !learned.includes(c.id));

  return (
    <div className="wrap"><main className="pst">
      <header className="pst-hero">
        <div>
          <h1 className="page">The posters</h1>
          <p className="lead">{all.length} one-page cheat sheets, one per chapter. Scan the poster to see the whole topic on a page, then open its chapter for the full explanation.</p>
        </div>
        <div className="pst-prog" aria-label={`${done} of ${all.length} learned`}>
          <div className="pst-ring" style={{ '--p': done / all.length }}><b>{done}</b><small>/ {all.length}</small></div>
          <div><b>learned</b>{next && <button type="button" className="ghost" onClick={() => { setGrp('all'); setTodo(false); setQ(''); const n = new URLSearchParams(); n.set('poster', next.num); setSp(n); }}>Continue: #{next.num} {next.title} →</button>}</div>
        </div>
      </header>

      <div className="pst-tools">
        <input type="search" placeholder="Find a poster, e.g. Kafka, RAG, OAuth" value={q} onChange={e => setQ(e.target.value)} aria-label="Find a poster" />
        <div className="pst-chips" role="group" aria-label="Filter by track">
          <button type="button" className={grp === 'all' ? 'on' : ''} onClick={() => setGrp('all')}>All <i>{all.length}</i></button>
          {GROUPS.map(g => <button key={g.name} type="button" className={grp === g.name ? 'on' : ''} style={{ '--gc': COLOR[g.name] }} onClick={() => setGrp(g.name)}>{ICON[g.name]} {SHORT[g.name]} <i>{g.ids.filter(id => all.some(c => c.id === id)).length}</i></button>)}
          <button type="button" className={todo ? 'on' : ''} aria-pressed={todo} onClick={() => setTodo(v => !v)}>◯ Not learned yet</button>
        </div>
        <div className="seg" role="group" aria-label="Layout"><button type="button" className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}>▦ Grid</button><button type="button" className={view === 'list' ? 'on' : ''} onClick={() => setView('list')}>☰ List</button></div>
      </div>

      {!list.length && <p className="lead">No posters match. <button type="button" className="ghost" onClick={() => { setQ(''); setGrp('all'); setTodo(false); }}>Clear filters</button></p>}

      {GROUPS.map(g => {
        const items = list.filter(c => groupOf(c.id) === g.name); if (!items.length) return null;
        const gd = items.filter(c => learned.includes(c.id)).length;
        return (
          <section key={g.name} className="pst-sec" style={{ '--gc': COLOR[g.name] }}>
            <h2><span aria-hidden="true">{ICON[g.name]}</span> {g.name} <small>#{items[0].num}–{items[items.length - 1].num} · {gd}/{items.length} learned</small></h2>
            <div className={view === 'grid' ? 'pst-grid' : 'pst-list'}>{items.map(c => {
              const isL = learned.includes(c.id);
              return (
                <article key={c.id} className={'pst-card' + (isL ? ' done' : '')}>
                  <button type="button" className="pst-th" onClick={() => show(c)} aria-label={'View poster ' + c.num + ': ' + c.title}>
                    <img src={POSTER + 'thumb/' + posterFile(c.num)} alt="" loading="lazy" />
                    <span className="pst-num">{c.num}</span>{isL && <span className="pst-ok">✓</span>}
                    <span className="pst-eye">🔍 View</span>
                  </button>
                  <div className="pst-body">
                    <h3>{c.title}</h3>
                    {c.summary && <p>{c.summary}</p>}
                    <div className="pst-row"><button type="button" className="ghost" onClick={() => show(c)}>View poster</button><Link to={'/book/' + c.id}>Read chapter →</Link><button type="button" className={'pst-l' + (isL ? ' on' : '')} aria-pressed={isL} title={isL ? 'Learned' : 'Mark learned'} onClick={() => toggle(c.id)}>{isL ? '✓' : '◯'}</button></div>
                  </div>
                </article>);
            })}</div>
          </section>);
      })}

      {idx >= 0 && <Viewer list={list} idx={idx} setIdx={setIdx} onClose={close} learned={learned} toggle={toggle} />}
    </main></div>
  );
}
