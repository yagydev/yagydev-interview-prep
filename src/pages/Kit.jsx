import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import KitBody, { countQs } from '../KitBody.jsx';
import AiPictures from './AiPictures.jsx';
import { ChapterDeepButton } from '../FrameworksPanel.jsx';
import { KIT_REFS } from '../data/kitRefs.js';
import { kit, kitGroups } from '../data.js';
import Llm140 from './Llm140.jsx';

const LKEY = 'learned-kit';
const readL = () => { try { return JSON.parse(localStorage.getItem(LKEY) || '[]'); } catch { return []; } };
function useLearnedKit() {
  const [l, setL] = useState(readL);
  useEffect(() => { const f = () => setL(readL()); window.addEventListener('learned-kit', f); return () => window.removeEventListener('learned-kit', f); }, []);
  const toggle = id => { const n = l.includes(id) ? l.filter(x => x !== id) : [...l, id]; try { localStorage.setItem(LKEY, JSON.stringify(n)); } catch {} setL(n); window.dispatchEvent(new Event('learned-kit')); };
  return [l, toggle];
}
const qn = {}; const qCount = k => (qn[k.id] ??= countQs(k.md));
const PIC = { id: 'ai-in-18-pictures', title: 'AI in 18 pictures: zero to agents', summary: 'One-page visual revision: a sketch, a story and a line to say for each step from “what is AI” to multi-agent systems.' };

function Refs({ id }) {
  const r = KIT_REFS[id]; if (!r?.refs?.length) return null;
  return <aside className="refs" aria-label="Further reading"><h4>Further reading</h4><ul>{r.refs.map(x => <li key={x.url}><a href={x.url} target="_blank" rel="noreferrer">{x.title}</a> <small>{x.src}</small></li>)}</ul></aside>;
}

function KitSide() {
  const [f, setF] = useState('');
  const [learned] = useLearnedKit();
  const t = f.toLowerCase();
  return (
    <aside className="side">
      <div className="progress" aria-label={learned.length + ' of ' + kit.length + ' pages done'}><span style={{ width: (100 * learned.length / kit.length) + '%' }} /></div>
      <small className="progress-t">{learned.length} of {kit.length} pages done</small>
      <NavLink to={'/kit/' + PIC.id} className="side-pic">🖼 {PIC.title}</NavLink>
      <input type="search" placeholder="Filter pages" value={f} onChange={e => setF(e.target.value)} aria-label="Filter pages" />
      {kitGroups.map(g => {
        const list = g.items.filter(k => !t || k.title.toLowerCase().includes(t));
        return list.length ? <div key={g.name}><h4>{g.name}</h4>{list.map(k => <NavLink key={k.id} to={'/kit/' + k.id}>{k.title}{learned.includes(k.id) && <i className="tick">✓</i>}</NavLink>)}</div> : null;
      })}
    </aside>
  );
}
function MobilePick({ value }) {
  const nav = useNavigate();
  return <label className="mobilepick"><select value={value || ''} onChange={e => nav('/kit/' + e.target.value)} aria-label="Choose a page">
    <option value="" disabled>Choose a page…</option>
    {kit.map(k => <option key={k.id} value={k.id}>{k.title}</option>)}</select></label>;
}

export function KitIndex() {
  const [learned] = useLearnedKit();
  return (
    <div className="wrap two"><KitSide /><main>
      <h1 className="page">Interview kit</h1>
      <p className="lead">Interview-day material beside the book: the FDE loop and answer frameworks, banking and retail case studies and role plays, your project stories, hands-on builds you can demo, question banks, 20 core .NET, cloud and architecture Q&A sets, and a study plan. Q&A pages have a Read and a Practice mode, a filter, and progress you can tick off.</p>
      <MobilePick />
      <Link to={'/kit/' + PIC.id} className="pic-banner"><b>🖼 {PIC.title}</b><span>{PIC.summary}</span><em>Open the visual revision sheet ⟩</em></Link>
      {kitGroups.map(g => { const done = g.items.filter(k => learned.includes(k.id)).length; return <section key={g.name}>
        <h2 className="sec">{g.name} <small className="kq-c">{done}/{g.items.length} done</small></h2>
        <div className="cards kcards">{g.items.map(k => { const n = qCount(k); return <Link key={k.id} to={'/kit/' + k.id} className={learned.includes(k.id) ? 'done' : ''}>
          <b>{k.title}</b><span>{k.summary}</span>
          <em>{n >= 8 ? n + ' questions' : 'Guide'}{KIT_REFS[k.id]?.deep ? ' · deep dive' : ''}{learned.includes(k.id) ? ' · ✓ done' : ''}</em></Link>; })}</div></section>; })}
    </main></div>
  );
}

export function KitPage() {
  const { id } = useParams(); const [learned, toggle] = useLearnedKit();
  if (id === PIC.id) return (
    <div className="wrap two"><KitSide /><main>
      <div className="crumb"><Link to="/kit">Interview kit</Link> › Visual revision</div>
      <h1 className="page">{PIC.title}</h1>
      <AiPictures />
    </main></div>
  );
  const i = kit.findIndex(k => k.id === id); const k = kit[i];
  if (!k) return <div className="wrap"><h1 className="page">Page not found</h1><Link to="/kit">Interview kit</Link></div>;
  const prev = kit[i - 1], next = kit[i + 1];
  const n = qCount(k); const mins = Math.max(1, Math.round(k.md.split(/\s+/).length / 200)); const isL = learned.includes(k.id);
  const deep = KIT_REFS[k.id]?.deep;
  return (
    <div className="wrap two"><KitSide /><main>
      <div className="crumb"><Link to="/kit">Interview kit</Link> › {k.group}</div>
      <MobilePick value={k.id} />
      <h1 className="page">{k.title}</h1>
      <div className="meta">{n >= 8 ? n + ' questions · ' : ''}{mins} min read
        <button type="button" className={'learn' + (isL ? ' on' : '')} aria-pressed={isL} onClick={() => toggle(k.id)}>{isL ? '✓ Done' : 'Mark as done'}</button></div>
      {k.summary && <p className="oneline" style={{ marginTop: 12 }}>{k.summary}</p>}
      <div className="kit-top">{deep && <ChapterDeepButton id={deep} />}<Refs id={k.id} /></div>
      {k.id === '17-llm-transformer-140-answers' ? <Llm140 k={k} /> : <KitBody k={k} />}
      <nav className="pager">
        {prev ? <Link to={'/kit/' + prev.id}><small>Previous</small>{prev.title}</Link> : <span />}
        {next ? <Link to={'/kit/' + next.id}><small>Next</small>{next.title}</Link> : <span />}
      </nav>
    </main></div>
  );
}
