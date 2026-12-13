import { Link, NavLink, useParams } from 'react-router-dom';
import Markdown from '../Markdown.jsx';
import { story } from '../data.js';

const label = c => (c.num ? 'Chapter ' + c.num + ' · ' : '') + c.title;
function Side() {
  return <aside className="side"><h4>The KisaanMela story</h4>{story.map(c => <NavLink key={c.id} to={'/story/' + c.id}>{c.num && <span>{c.num}</span>}{c.title}</NavLink>)}</aside>;
}
export function StoryIndex() {
  return (
    <div className="wrap two"><Side /><main>
      <h1 className="page">The KisaanMela story</h1>
      <p className="lead">Every interview topic as one journey: a farmer marketplace grows from one server to a national AI platform. Each concept appears only when a real problem forces it, told as crisis, fix and cost.</p>
      <div className="cards">{story.map(c => <Link key={c.id} to={'/story/' + c.id}><b>{label(c)}</b><span>{(c.md.match(/### The story\s+([^\n]+)/) || [, c.md.slice(0, 200)])[1].replace(/[*_`]/g, '').slice(0, 180)}…</span></Link>)}</div>
    </main></div>
  );
}
export function StoryChapter() {
  const { id } = useParams(); const i = story.findIndex(c => c.id === id); const c = story[i];
  if (!c) return <div className="wrap"><h1 className="page">Chapter not found</h1><Link to="/story">All chapters</Link></div>;
  const prev = story[i - 1], next = story[i + 1];
  return (
    <div className="wrap two"><Side /><main>
      <div className="crumb"><Link to="/story">KisaanMela story</Link> › {c.num ? 'Chapter ' + c.num : c.title}</div>
      <h1 className="page">{c.title}</h1>
      <Markdown md={c.md} />
      <nav className="pager">
        {prev ? <Link to={'/story/' + prev.id}><small>Previous</small>{label(prev)}</Link> : <span />}
        {next ? <Link to={'/story/' + next.id}><small>Next</small>{label(next)}</Link> : <span />}
      </nav>
    </main></div>
  );
}
