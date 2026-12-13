import { useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import { kit, kitGroups } from '../data.js';
import Llm140 from './Llm140.jsx';

function KitSide() {
  const [f, setF] = useState('');
  const t = f.toLowerCase();
  return (
    <aside className="side">
      <input type="search" placeholder="Filter pages" value={f} onChange={e => setF(e.target.value)} aria-label="Filter pages" />
      {kitGroups.map(g => {
        const list = g.items.filter(k => !t || k.title.toLowerCase().includes(t));
        return list.length ? <div key={g.name}><h4>{g.name}</h4>{list.map(k => <NavLink key={k.id} to={'/kit/' + k.id}>{k.title}</NavLink>)}</div> : null;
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
  return (
    <div className="wrap two"><KitSide /><main>
      <h1 className="page">Interview kit</h1>
      <p className="lead">Interview-day material beside the book: the FDE loop and answer frameworks, banking and retail case studies and role plays, your project stories, hands-on builds you can demo, a question bank drawn from interview reports, the LLM and Transformer question banks, 20 core .NET, cloud and architecture Q&A sets, and a study plan.</p>
      <MobilePick />
      {kitGroups.map(g => <section key={g.name}><h2 className="sec">{g.name}</h2>
        <div className="cards">{g.items.map(k => <Link key={k.id} to={'/kit/' + k.id}><b>{k.title}</b><span>{k.summary}</span></Link>)}</div></section>)}
    </main></div>
  );
}

export function KitPage() {
  const { id } = useParams(); const i = kit.findIndex(k => k.id === id); const k = kit[i];
  if (!k) return <div className="wrap"><h1 className="page">Page not found</h1><Link to="/kit">Interview kit</Link></div>;
  const prev = kit[i - 1], next = kit[i + 1];
  return (
    <div className="wrap two"><KitSide /><main>
      <div className="crumb"><Link to="/kit">Interview kit</Link> › {k.group}</div>
      <MobilePick value={k.id} />
      <h1 className="page">{k.title}</h1>
      {k.summary && <p className="oneline">{k.summary}</p>}
      {k.id === '17-llm-transformer-140-answers' ? <Llm140 k={k} /> : <Markdown md={k.md} />}
      <nav className="pager">
        {prev ? <Link to={'/kit/' + prev.id}><small>Previous</small>{prev.title}</Link> : <span />}
        {next ? <Link to={'/kit/' + next.id}><small>Next</small>{next.title}</Link> : <span />}
      </nav>
    </main></div>
  );
}
