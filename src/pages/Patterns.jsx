import { useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { parts, patterns, byN, glossary, trail, termId, IMG } from '../data.js';
import { LearningPathsLink, PathwayHint } from './LearningPaths.jsx';

function Side({ k }) {
  return (
    <aside className="side">
      <NavLink to="/patterns" end>All parts</NavLink>
      <NavLink to="/trail">Story trail</NavLink>
      {parts.map((g, i) => <div key={g.name}><h4><Link to={'/patterns/part/' + (i + 1)} style={{ color: 'inherit' }}>Part {i + 1} · {g.name}</Link></h4>
        {(k === undefined || k === i) && g.pats.map(p => <NavLink key={p.n} to={'/patterns/' + p.n}><span>{p.n}</span>{p.name}</NavLink>)}</div>)}
    </aside>
  );
}
const chip = n => <Link key={n} to={'/patterns/' + n}>{n}. {byN(n).name}</Link>;

export function Card({ p, single }) {
  const H = single ? 'h1' : 'h2';
  return (
    <article className="pat" id={'p' + p.n}>
      <H className={single ? 'page' : ''}><small>{p.n}</small>{p.name}</H>
      <p className="what"><b>What it is: </b>{p.what}</p>
      <p className="simple"><b>In simple words: </b>{p.simple}</p>
      <p className="like"><b>Think of it like: </b>{p.like}</p>
      <div className="story"><em>KisaanMela story · {p.ch}</em><b>Remember it: </b>{p.story}</div>
      <figure><img src={p.img} alt={'Flowchart: ' + p.name} loading="lazy" /></figure>
      <dl className="kv">
        <div className="k-prob"><dt>Problem</dt><dd>{p.prob}</dd></div>
        <div className="k-when"><dt>Use when</dt><dd>{p.when}</dd></div>
        <div className="k-how"><dt>How it works</dt><dd>{p.how}</dd></div>
        <div className="k-trade"><dt>Trade-offs</dt><dd>{p.trade}</dd></div>
        <div className="k-ex"><dt>Example</dt><dd>{p.ex}</dd></div>
      </dl>
      <div className="links">
        {p.from.length ? <><span>Came from:</span>{p.from.map(chip)}</> : <span>Starting point of the story</span>}
        {p.to.length > 0 && <><span>Leads to:</span>{p.to.map(chip)}</>}
      </div>
      {p.terms.length > 0 && <details className="terms" open><summary>Terms explained ({p.terms.length})</summary>
        {p.terms.map(i => <div key={i}><b>{glossary[i][0]}</b> <span>— {glossary[i][1]}</span></div>)}</details>}
      <div className="tools"><Link to="/trail">See it in the story trail</Link><Link to={'/patterns/part/' + (p.gi + 1)}>Part {p.gi + 1} · {parts[p.gi].name}</Link><Link to="/patterns">All parts</Link></div>
    </article>
  );
}

export function PatternsHome() {
  const [q, setQ] = useState(''); const needle = q.trim().toLowerCase();
  const found = needle ? patterns.filter(p => (p.name + ' ' + (p.story || '')).toLowerCase().includes(needle)) : [];
  return (
    <div className="wrap two"><Side /><main>
      <h1 className="page">System design patterns</h1>
      <p className="lead">{patterns.length} patterns in {parts.length} parts. Each one: what it is, in simple words, an everyday analogy, a story to remember it, a flowchart, the architect-level detail, and the terms explained. New here? Start with the <Link to="/trail">story trail</Link>.</p>
      <LearningPathsLink>See the recommended route from a canonical concept page to practice.</LearningPathsLink>
      <div className="idx-bar"><input className="idx-filter" type="search" placeholder="Find a pattern by name, e.g. cache or saga" aria-label="Find a pattern" value={q} onChange={e => setQ(e.target.value)} /></div>
      {needle ? (found.length ? <div className="cards">{found.map(p => <Link key={p.n} to={'/patterns/' + p.n}><b>{p.n}. {p.name}</b><span>Part {p.gi + 1} · {parts[p.gi].name}</span></Link>)}</div> : <p className="lead">No pattern matches "{q}".</p>) : <>
      <figure><img src={IMG + 'overview.webp'} alt="Where the patterns sit in a typical system" /></figure>
      <div className="cards">{parts.map((g, i) => <Link key={g.name} to={'/patterns/part/' + (i + 1)}><b>Part {i + 1} · {g.name}</b><span>{g.pats.map(p => p.name).join(' · ')}</span></Link>)}</div></>}
    </main></div>
  );
}
export function PatternsPart() {
  const k = +useParams().k - 1; const g = parts[k];
  if (!g) return <div className="wrap"><h1 className="page">Part not found</h1><Link to="/patterns">All parts</Link></div>;
  return (
    <div className="wrap two"><Side k={k} /><main>
      <div className="crumb"><Link to="/patterns">Patterns</Link> › Part {k + 1}</div>
      <h1 className="page">Part {k + 1} · {g.name}</h1>
      <LearningPathsLink />
      <p className="lead">{g.pats.length} patterns. Jump to one:</p>
      <div className="chips">{g.pats.map(p => <a key={p.n} href={'#p' + p.n} onClick={e => { e.preventDefault(); document.getElementById('p' + p.n)?.scrollIntoView(); }}>{p.n}. {p.name}</a>)}</div>
      {g.pats.map(p => <Card key={p.n} p={p} />)}
    </main></div>
  );
}
export function PatternPage() {
  const n = +useParams().n; const p = byN(n);
  if (!p) return <div className="wrap"><h1 className="page">Pattern not found</h1><Link to="/patterns">All patterns</Link></div>;
  const prev = byN(n - 1), next = byN(n + 1);
  return (
    <div className="wrap two"><Side k={p.gi} /><main>
      <div className="crumb"><Link to="/patterns">Patterns</Link> › <Link to={'/patterns/part/' + (p.gi + 1)}>Part {p.gi + 1}</Link> › {p.name}</div>
      <PathwayHint href={'/patterns/' + n} />
      <Card p={p} single />
      <nav className="pager">
        {prev ? <Link to={'/patterns/' + prev.n}><small>Previous</small>{prev.n}. {prev.name}</Link> : <span />}
        {next ? <Link to={'/patterns/' + next.n}><small>Next</small>{next.n}. {next.name}</Link> : <span />}
      </nav>
    </main></div>
  );
}
export function Trail() {
  let i = 0;
  return (
    <div className="wrap two">
      <aside className="side"><h4>Chapters</h4>{trail.map(([ch, , ns], k) => <a key={ch} href={'#trail-' + k}>{ch} <span>({ns.length})</span></a>)}</aside>
      <main className="trail">
        <h1 className="page">Story trail</h1>
        <p className="lead">All {patterns.length} patterns as one journey: KisaanMela, a farmer marketplace, grows from one server to a national AI platform. Each pattern appears because the one before it caused a new problem. Read it top to bottom, then retell it from memory.</p>
        {trail.map(([ch, line, ns], k) => <section key={ch}><h3 id={'trail-' + k}>{ch}</h3><p className="lead">{line}</p>
          {ns.map(n => { i++; const p = byN(n); return <div className="step" key={n}><div className="num">{i}</div><div><Link to={'/patterns/' + n}>{p.name}</Link><p>{p.story}</p></div></div>; })}</section>)}
      </main>
    </div>
  );
}
export { termId };
