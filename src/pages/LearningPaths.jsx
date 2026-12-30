import { Link } from 'react-router-dom';
import { LEARNING_PATHS, learningPathFor } from '../data/learningPaths.js';
import { DOMAINS } from '../data/competencies.js';

function RouteLinks({ items }) {
  return <ul>{items.map(item => <li key={item.href}><Link to={item.href}>{item.title}</Link></li>)}</ul>;
}

export function LearningPathsPage() {
  return (
    <main className="wrap learning-paths">
      <h1 className="page">Learn by topic</h1>
      <p className="lead">Each topic has one canonical starting page. Use the deeper links for reference, practice with the interview questions or build, and follow the story to remember the decisions in context. The supporting pages add another learning format; they do not replace the canonical explanation.</p>
      <section className="learning-route"><header><h2><Link to="/ai-architect">AI Architect · Interactive course →</Link></h2><p>Explore 17 lessons, test architecture decisions and rehearse 40 interview answers.</p></header></section>
      <section className="learning-route"><header><h2><Link to="/problem/roadmap">12-week AI architect roadmap →</Link></h2><p>Follow weekly modules and assignments from business discovery to a principal architect mock interview, with progress saved in this browser.</p></header></section>
      <section className="learning-route"><header><h2><Link to="/paths/role-map">AI Solution Architect role map →</Link></h2><p>Start from a phrase in a job description: where to learn, practise and answer each skill.</p></header></section>
      {LEARNING_PATHS.map(path => <section className="learning-route" key={path.id}>
        <header>
          <h2>{path.title}</h2><p>{path.intro}</p>
          {DOMAINS.filter(d => d.id === path.id).map(d => <p key={d.id} className="comp-entry"><Link to={d.path}>{d.title} competencies in order →</Link></p>)}
        </header>
        <div className="learning-steps">
          <article className="canonical-step"><small>Learn this first · canonical page</small><Link to={path.canonical.href}>{path.canonical.title}</Link></article>
          <article><small>Go deeper</small><RouteLinks items={path.deeper} /></article>
          <article><small>Practice</small><RouteLinks items={path.practice} /></article>
          {path.story && <article><small>Remember it through the story</small><RouteLinks items={[path.story]} /></article>}
        </div>
      </section>)}
      <p className="learning-note">For consistent hashing specifically, start with <Link to="/patterns/8">Sharding (partitioning)</Link>. The system-design chapter and load-balancing pattern link back to it as supporting material.</p>
    </main>
  );
}

export function LearningPathsLink({ children = 'Choose a topic path: canonical page → deeper reference → practice.' }) {
  return <p className="paths-link"><Link to="/paths">{children}</Link></p>;
}

export function PathwayHint({ href }) {
  const path = learningPathFor(href);
  if (!path) return null;
  const canonical = path.canonical.href === href;
  return <aside className="path-hint">
    <div><b>{path.title} learning path</b><span>{canonical ? 'This is the canonical starting page.' : 'This is a supporting reference or practice page.'} Canonical: <Link to={path.canonical.href}>{path.canonical.title}</Link></span></div>
    <Link className="path-hint-go" to="/paths">See learn · deepen · practice →</Link>
  </aside>;
}
