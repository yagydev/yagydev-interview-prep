import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import ChapterBody, { heads } from '../ChapterBody.jsx';
import { ChapterDeepButton } from '../FrameworksPanel.jsx';
import { OVERVIEW } from '../data/overview.js';
import { ARCH_LENS } from '../data/archLens.js';
import { CHECK_ANS } from '../data/checkAnswers.js';
import { HotChips, useHot, useMastered } from '../HotTopics.jsx';
import { HOT } from '../data/hotTopics.js';
import TopicBadges from '../TopicBadges.jsx';
import { book, bookGroups, bookX, bookTopics, POSTER, posterFile, useCase, slug } from '../data.js';
import Markdown from '../Markdown.jsx';
import { useLang } from '../useLang.js';
import { LearningPathsLink, PathwayHint } from './LearningPaths.jsx';

const KEY = 'learned-chapters';
const readLearned = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
function useLearned() {
  const [l, setL] = useState(readLearned);
  useEffect(() => { const f = () => setL(readLearned()); window.addEventListener('learned', f); return () => window.removeEventListener('learned', f); }, []);
  const toggle = id => { const n = l.includes(id) ? l.filter(x => x !== id) : [...l, id]; try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} setL(n); window.dispatchEvent(new Event('learned')); };
  return [l, toggle];
}
const byId = id => book.find(c => c.id === id);
const label = c => (c.num ? c.num + ' · ' : '') + c.title;

const GI = { 'Start here': '🧭', 'Cloud, RAG and AI foundations': '☁️', 'Engineering and architecture': '🏗️', 'GenAI engineering and agents': '🤖' };
const OKEY = 'book-side-open';
const readOpen = () => { try { return JSON.parse(localStorage.getItem(OKEY) || 'null'); } catch { return null; } };
function Hl({ s, t }) { if (!t) return s; const i = s.toLowerCase().indexOf(t); if (i < 0) return s; return <>{s.slice(0, i)}<mark>{s.slice(i, i + t.length)}</mark>{s.slice(i + t.length)}</>; }

function BookSide() {
  const { id } = useParams();
  const [f, setF] = useState('');
  const [learned] = useLearned(); const [mastered] = useMastered(); const [, openHot] = useHot();
  const [mob, setMob] = useState(false);
  const [hotOpen, setHotOpen] = useState(!id);
  const cur = book.find(c => c.id === id); const curG = bookGroups.find(g => g.ids.includes(id))?.name;
  const [open, setOpen] = useState(() => readOpen() || (curG ? [curG] : bookGroups.map(g => g.name)));
  useEffect(() => { setMob(false); if (curG && !open.includes(curG)) setOpen(o => [...o, curG]); }, [id]);
  useEffect(() => { try { localStorage.setItem(OKEY, JSON.stringify(open)); } catch {} }, [open]);
  useEffect(() => { document.body.classList.toggle('panel-open', mob); return () => document.body.classList.remove('panel-open'); }, [mob]);
  useEffect(() => { requestAnimationFrame(() => document.querySelector('.bside a.active')?.scrollIntoView({ block: 'nearest' })); }, [id]);
  const t = f.trim().toLowerCase();
  const total = book.filter(c => c.num).length, done = learned.filter(x => byId(x)?.num).length;
  const groups = bookGroups.map(g => ({ ...g, list: g.ids.map(byId).filter(c => !t || (label(c) + ' ' + (c.summary || '')).toLowerCase().includes(t)) }));
  const hits = groups.reduce((n, g) => n + g.list.length, 0);
  const hotHits = HOT.filter(h => !t || (h.name + ' ' + h.why).toLowerCase().includes(t));
  const all = open.length === bookGroups.length;
  return (<>
    <button type="button" className="ks-mobbtn" onClick={() => setMob(true)} aria-expanded={mob}>☰ <b>Chapters</b><span>{cur ? label(cur) : 'Browse all ' + book.length}</span><em>{done}/{total}</em></button>
    {mob && <div className="ks-scrim" onClick={() => setMob(false)} aria-hidden="true" />}
    <aside className={'side kside bside' + (mob ? ' open' : '')} aria-label="Book chapters">
      {mob && <button type="button" className="ks-close" onClick={() => setMob(false)} aria-label="Close chapters">✕</button>}
      <div className="ks-head">
        <div className="ks-prog"><b>{done}<small>/{total}</small></b><div><div className="progress"><span style={{ width: (100 * done / total) + '%' }} /></div><small>chapters learned · {mastered.length}/{HOT.length} hot topics</small></div></div>
        <div className="ks-search"><input type="search" placeholder="Find a chapter or topic…" value={f} onChange={e => setF(e.target.value)} aria-label="Find a chapter or topic" />{t && <small>{hits + hotHits.length} match{hits + hotHits.length === 1 ? '' : 'es'}</small>}</div>
        {!t && <button type="button" className="ks-all" onClick={() => setOpen(all ? (curG ? [curG] : []) : bookGroups.map(g => g.name))}>{all ? 'Collapse all' : 'Expand all'}</button>}
      </div>
      <nav className="ks-body">
        <NavLink to="/book" end className="ks-home">🏠 Book overview</NavLink>
        {hotHits.length > 0 && <section className="ks-g ks-hot">
          <button type="button" className="ks-gh" aria-expanded={!!t || hotOpen} onClick={() => !t && setHotOpen(v => !v)}>
            <span className="ks-i" aria-hidden="true">🔥</span><span className="ks-gn">Most-asked AI Architect topics</span><span className="ks-gc">{mastered.length}/{HOT.length}</span><span className="ks-car" aria-hidden="true">▸</span></button>
          {(t || hotOpen) && <div className="hot-chips compact">{hotHits.map(h => <button key={h.id} type="button" className={'hot-chip' + (mastered.includes(h.id) ? ' done' : '')} style={{ '--hc': h.color }} onClick={() => { setMob(false); openHot(h.id); }} title={h.why}><span aria-hidden="true">{h.icon}</span><Hl s={h.name} t={t} />{mastered.includes(h.id) && <i>✓</i>}</button>)}</div>}
        </section>}
        {groups.map(g => {
          if (t && !g.list.length) return null;
          const isOpen = !!t || open.includes(g.name); const gd = g.ids.filter(x => learned.includes(x)).length;
          return (
            <section key={g.name} className={'ks-g' + (curG === g.name ? ' here' : '')}>
              <button type="button" className="ks-gh" aria-expanded={isOpen} onClick={() => !t && setOpen(o => o.includes(g.name) ? o.filter(x => x !== g.name) : [...o, g.name])}>
                <span className="ks-i" aria-hidden="true">{GI[g.name] || '📘'}</span><span className="ks-gn">{g.name}</span><span className={'ks-gc' + (gd === g.ids.length ? ' full' : '')}>{gd}/{g.ids.length}</span><span className="ks-car" aria-hidden="true">▸</span></button>
              {isOpen && <ul>{g.list.map(c => { const d = learned.includes(c.id); return (
                <li key={c.id}><NavLink to={'/book/' + c.id} title={c.title}>
                  <span className={'ks-dot' + (d ? ' d' : '')}>{d ? '✓' : ''}</span>
                  <span className="ks-t">{c.num && <span className="ks-num">{c.num}</span>}<Hl s={c.title} t={t} /></span>
                </NavLink></li>); })}</ul>}
            </section>
          );
        })}
        {t && !hits && !hotHits.length && <p className="ks-none">Nothing matches “{f}”. Try the <Link to={'/search?q=' + encodeURIComponent(f)}>full search</Link>.</p>}
      </nav>
    </aside>
  </>);
}
export function BookIndex() {
  const [learned] = useLearned(); const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const total = book.filter(c => c.num).length; const done = book.filter(c => c.num && learned.includes(c.id)).length;
  const hit = c => !needle || (label(c) + ' ' + (c.summary || '')).toLowerCase().includes(needle);
  const groups = bookGroups.map(g => ({ ...g, cs: g.ids.map(byId).filter(c => c && hit(c)) })).filter(g => g.cs.length);
  return (
    <div className="wrap two"><BookSide /><main>
      <h1 className="page">The Complete Poster Book</h1>
      <p className="lead">Every topic in depth, one chapter per poster. Each chapter: in one line, concepts in depth, real example, architect's view, watch out, and interview answers.</p>
      <div className="idx-bar">
        <input className="idx-filter" type="search" placeholder="Filter chapters by topic" aria-label="Filter chapters by topic" value={q} onChange={e => setQ(e.target.value)} />
        <div className="idx-prog" role="status"><span>{done} of {total} chapters marked as learned</span><i style={{ width: (total ? Math.round(100 * done / total) : 0) + '%' }} /></div>
      </div>
      {!needle && <><LearningPathsLink />
      <section className="hot-index"><h2 className="sec">🔥 Most-asked AI Architect topics</h2><p className="lead">Tap a topic for an architect-level deep dive: a 1-minute answer, a decision framework, a whiteboard diagram, trade-offs, red flags and follow-up questions.</p><HotChips /></section></>}
      {groups.map(g => <section key={g.name}><h2 className="sec">{g.name}</h2>
        <div className="cards">{g.cs.map(c => <Link key={c.id} to={'/book/' + c.id} className={learned.includes(c.id) ? 'done' : ''}><b>{label(c)}{learned.includes(c.id) ? ' ✓' : ''}</b><span>{c.summary || 'How the book is organised and how to read it.'}</span></Link>)}</div></section>)}
      {needle && !groups.length && <p className="lead">No chapter matches "{q}". Try a shorter word, or use the search box at the top for the whole site.</p>}
    </main></div>
  );
}

const STOP = new Set('the a an of and or to in on for is what how why when do you your with vs which explain define between from it its this that are be does use would can'.split(' '));
const toks = s => s.toLowerCase().replace(/[^a-z0-9@ ]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !STOP.has(w));
function jumpTo(q) {
  const qt = toks(q); const root = document.querySelector('.cbody'); if (!root) return;
  let best = null, bs = 0;
  root.querySelectorAll('h2,h3,.ccard,tr,li,p,summary').forEach(el => {
    const t = el.textContent.toLowerCase(); if (t.length > 900) return;
    const sc = qt.reduce((a, w) => a + (t.includes(w) ? 1 : w.length > 4 && t.includes(w.slice(0, 5)) ? 0.5 : 0), 0) / (qt.length || 1) - t.length / 20000;
    if (sc > bs) { bs = sc; best = el; }
  });
  const el = best || root; el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2200);
}

export function BookChapter() {
  const { id } = useParams(); const i = book.findIndex(c => c.id === id); const c = book[i];
  if (!c) return <div className="wrap"><h1 className="page">Chapter not found</h1><Link to="/book">All chapters</Link></div>;
  const prev = book[i - 1], next = book[i + 1];
  const uc = useCase(c.id);
  const md = c.md.replace(/^\*\*In one line:\*\*[^\n]*\n*/, '');
  const hs = heads(md); const mins = Math.max(1, Math.round(md.split(/\s+/).length / 200));
  const [learned, toggle] = useLearned(); const isL = learned.includes(c.id);
  const [lang, setLang] = useLang(); const bx = c.num ? bookX[c.num] : null; const hi = !!bx && lang === 'hi';
  return (
    <div className="wrap two"><BookSide /><main>
      <div className="crumb"><Link to="/book">Book</Link> › {c.num ? 'Chapter ' + c.num : c.title}</div>
      <div className="chead">
        {c.num && <span className="cnum">{c.num}</span>}
        <div><h1 className="page">{c.title}</h1>
          <div className="meta">{mins} min read · {hs.length} sections
            <button type="button" className={'learn' + (isL ? ' on' : '')} aria-pressed={isL} onClick={() => toggle(c.id)}>{isL ? '✓ Learned' : 'Mark as learned'}</button></div></div>
      </div>
      {bx && <div className="chap-lang"><div className="langtog" role="group" aria-label="Language"><button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button><button type="button" className={lang === 'hi' ? 'on' : ''} aria-pressed={lang === 'hi'} onClick={() => setLang('hi')}>Hinglish</button></div><a className="deep-jump" href="#architect-deep-dive">{hi ? 'Architect deep dive (Hinglish) ↓' : 'Architect deep dive ↓'}</a></div>}
      {c.id==='5-mcp-model-context-protocol'&&<p><Link to="/masterclass">MCP Masterclass</Link> · <Link to="/masterclass/mcp-01-foundations">01 Foundations</Link> · <Link to="/masterclass/mcp-02-lifecycle">02 Lifecycle and Capability Negotiation</Link></p>}
      {c.summary && <section className="oneline" aria-label="Topic summary">
        <p className="ol-1"><b>{hi ? 'Ek line mein: ' : 'In one line: '}</b>{hi && bx.one_hi ? bx.one_hi : c.summary}</p>
        {OVERVIEW[c.id] && <>
          <p className="ol-more"><b>In more detail: </b>{OVERVIEW[c.id].more}</p>
          <div className="ol-grid">
            <div className="why"><h4>Why it matters</h4>{ARCH_LENS[c.id] ? <>
              <p>{ARCH_LENS[c.id].why}</p>
              <p><b className="wd">Key decision:</b> {ARCH_LENS[c.id].decision}</p>
              <p><b className="wr">If it goes wrong:</b> {ARCH_LENS[c.id].risk}</p>
            </> : <p>{OVERVIEW[c.id].why}</p>}</div>
            <div className="chk"><h4>Interviewers check <small>tap a question for the answer</small></h4>
              {OVERVIEW[c.id].check.map((x, i) => <details key={x} className="chk-q"><summary>{x}</summary>
                {CHECK_ANS[c.id]?.[i] && <p>{CHECK_ANS[c.id][i]}</p>}
                <button type="button" className="ghost chk-go" onClick={() => jumpTo(x)}>Find it in this chapter ↓</button>
              </details>)}
            </div>
          </div>
          <p className="ol-hook"><span aria-hidden="true">💡</span> <b>Remember:</b> {OVERVIEW[c.id].hook}</p>
        </>}
      </section>}
      <PathwayHint href={'/book/' + c.id} />
      <ChapterDeepButton id={c.id} />
      {hs.length > 1 && <nav className="onpage" aria-label="On this page">{hs.map(h => <a key={h} href={'#' + slug(h)}>{h}</a>)}{bx && <a href="#architect-deep-dive">Architect deep dive</a>}</nav>}
      {c.num === '43' && <p><Link className="ghost" to="/lab/python">Open Python AI orchestration lab · 25 simulations →</Link></p>}
      {c.num && bookTopics[c.num] && <TopicBadges data={bookTopics[c.num]} />}
      <div className={'chapter' + (c.num && +c.num <= 42 ? ' has-poster' : '')}>
        {c.num && +c.num <= 42 && <figure className="poster">
          <a href={POSTER + posterFile(c.num)} target="_blank" rel="noreferrer" title="Open the poster full size">
            <img src={POSTER + posterFile(c.num)} alt={'Poster ' + c.num + ': ' + c.title} loading="lazy" />
          </a>
          <figcaption>Poster {c.num} · <a href={POSTER + posterFile(c.num)} target="_blank" rel="noreferrer">open full size</a> · <Link to="/posters">all posters</Link></figcaption>
        </figure>}
        <div className="body">
          {uc && <section className="usecase" aria-label="Story and real-world scenario">
            <div className="story"><b>Story to understand it</b><p>{uc.story}</p></div>
            <div className="scenario"><b>Where you will see it</b><p>{uc.scenario}</p></div>
          </section>}
          <ChapterBody md={md} />
          {bx && <section className="deepdive" id="architect-deep-dive" aria-label={hi ? 'Architect deep dive in Hinglish' : 'Architect deep dive'}>
            <p className="dd-tag">{hi ? 'Hinglish · AI aur Solution Architect level' : 'AI and Solution Architect level'}</p>
            <Markdown md={hi ? bx.hi : bx.deep} idPrefix="dd-" />
          </section>}
        </div>
      </div>
      <nav className="pager">
        {prev ? <Link to={'/book/' + prev.id}><small>Previous</small>{label(prev)}</Link> : <span />}
        {next ? <Link to={'/book/' + next.id}><small>Next</small>{label(next)}</Link> : <span />}
      </nav>
    </main></div>
  );
}
