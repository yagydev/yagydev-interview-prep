import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import ChapterBody, { heads } from '../ChapterBody.jsx';
import { ChapterDeepButton } from '../FrameworksPanel.jsx';
import { OVERVIEW } from '../data/overview.js';
import { book, bookGroups, POSTER, posterFile, useCase, slug } from '../data.js';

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

function BookSide() {
  const [f, setF] = useState('');
  const [learned] = useLearned();
  const t = f.toLowerCase();
  const total = book.filter(c => c.num).length, done = learned.filter(id => byId(id)?.num).length;
  return (
    <aside className="side">
      <div className="progress" aria-label={done + ' of ' + total + ' chapters learned'}><span style={{ width: (100 * done / total) + '%' }} /></div>
      <small className="progress-t">{done} of {total} chapters learned</small>
      <input type="search" placeholder="Filter chapters" value={f} onChange={e => setF(e.target.value)} aria-label="Filter chapters" />
      {bookGroups.map(g => {
        const list = g.ids.map(byId).filter(c => !t || label(c).toLowerCase().includes(t));
        return list.length ? <div key={g.name}><h4>{g.name}</h4>{list.map(c => <NavLink key={c.id} to={'/book/' + c.id}>{c.num && <span>{c.num}</span>}{c.title}{learned.includes(c.id) && <i className="tick" aria-label="learned">✓</i>}</NavLink>)}</div> : null;
      })}
    </aside>
  );
}
function MobilePick({ value }) {
  const nav = useNavigate();
  return <label className="mobilepick"><select value={value || ''} onChange={e => nav('/book/' + e.target.value)} aria-label="Choose a chapter">
    <option value="" disabled>Choose a chapter…</option>
    {book.map(c => <option key={c.id} value={c.id}>{label(c)}</option>)}</select></label>;
}

export function BookIndex() {
  return (
    <div className="wrap two"><BookSide /><main>
      <h1 className="page">The Complete Poster Book</h1>
      <p className="lead">Every topic in depth, one chapter per poster. Each chapter: in one line, concepts in depth, real example, architect's view, watch out, and interview answers.</p>
      <MobilePick />
      {bookGroups.map(g => <section key={g.name}><h2 className="sec">{g.name}</h2>
        <div className="cards">{g.ids.map(byId).map(c => <Link key={c.id} to={'/book/' + c.id}><b>{label(c)}</b><span>{c.summary || 'How the book is organised and how to read it.'}</span></Link>)}</div></section>)}
    </main></div>
  );
}

export function BookChapter() {
  const { id } = useParams(); const i = book.findIndex(c => c.id === id); const c = book[i];
  if (!c) return <div className="wrap"><h1 className="page">Chapter not found</h1><Link to="/book">All chapters</Link></div>;
  const prev = book[i - 1], next = book[i + 1];
  const uc = useCase(c.id);
  const md = c.md.replace(/^\*\*In one line:\*\*[^\n]*\n*/, '');
  const hs = heads(md); const mins = Math.max(1, Math.round(md.split(/\s+/).length / 200));
  const [learned, toggle] = useLearned(); const isL = learned.includes(c.id);
  return (
    <div className="wrap two"><BookSide /><main>
      <div className="crumb"><Link to="/book">Book</Link> › {c.num ? 'Chapter ' + c.num : c.title}</div>
      <MobilePick value={c.id} />
      <div className="chead">
        {c.num && <span className="cnum">{c.num}</span>}
        <div><h1 className="page">{c.title}</h1>
          <div className="meta">{mins} min read · {hs.length} sections
            <button type="button" className={'learn' + (isL ? ' on' : '')} aria-pressed={isL} onClick={() => toggle(c.id)}>{isL ? '✓ Learned' : 'Mark as learned'}</button></div></div>
      </div>
      {c.summary && <section className="oneline" aria-label="Topic summary">
        <p className="ol-1"><b>In one line: </b>{c.summary}</p>
        {OVERVIEW[c.id] && <>
          <p className="ol-more"><b>In more detail: </b>{OVERVIEW[c.id].more}</p>
          <div className="ol-grid">
            <div><h4>Why it matters</h4><p>{OVERVIEW[c.id].why}</p></div>
            <div><h4>Interviewers check</h4><ul>{OVERVIEW[c.id].check.map(x => <li key={x}>{x}</li>)}</ul></div>
          </div>
          <p className="ol-hook"><span aria-hidden="true">💡</span> <b>Remember:</b> {OVERVIEW[c.id].hook}</p>
        </>}
      </section>}
      <ChapterDeepButton id={c.id} />
      {hs.length > 1 && <nav className="onpage" aria-label="On this page">{hs.map(h => <a key={h} href={'#' + slug(h)}>{h}</a>)}</nav>}
      <div className={'chapter' + (c.num ? ' has-poster' : '')}>
        {c.num && <figure className="poster">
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
        </div>
      </div>
      <nav className="pager">
        {prev ? <Link to={'/book/' + prev.id}><small>Previous</small>{label(prev)}</Link> : <span />}
        {next ? <Link to={'/book/' + next.id}><small>Next</small>{label(next)}</Link> : <span />}
      </nav>
    </main></div>
  );
}
