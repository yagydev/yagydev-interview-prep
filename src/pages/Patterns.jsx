import { Review, Practice } from './DesignReview.jsx';
import { reviews } from '../data/designReviews.js';
import { useEffect, useState } from 'react';
import DesignPatterns, { OO_SECS } from './DesignPatterns.jsx';
import ResiliencePatterns, { RES_SECS } from './ResiliencePatterns.jsx';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { parts, patterns, byN, glossary, trail, termId, IMG } from '../data.js';
import { LearningPathsLink, PathwayHint } from './LearningPaths.jsx';
import PatternLab from './PatternLab.jsx';
import { DEEP } from '../data/patternDeep.js';
import { useLang } from '../useLang.js';

const rd = (key, d) => { try { return JSON.parse(localStorage.getItem(key)) ?? d; } catch { return d; } };
const wr = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } };

function Side({ k }) {
  const [hidden, setHidden] = useState(() => rd('pat-side-hidden', false));
  const [open, setOpen] = useState(() => rd('pat-side-open', {}));
  const isOpen = i => open[i] ?? (k === undefined || k === i);
  const OO = 9, RES = 10, allOpen = [...parts.keys(), OO, RES].every(i => isOpen(i));
  const toggle = i => setOpen(o => { const n = { ...o, [i]: !isOpen(i) }; wr('pat-side-open', n); return n; });
  const setAll = v => { const n = Object.fromEntries([...parts.keys(), OO, RES].map(i => [i, v])); wr('pat-side-open', n); setOpen(n); };
  const hide = () => setHidden(h => { wr('pat-side-hidden', !h); return !h; });
  // the part you are reading is always expanded
  useEffect(() => { if (k !== undefined) setOpen(o => o[k] === false ? { ...o, [k]: true } : o); }, [k]);
  useEffect(() => { const w = document.querySelector('.wrap.two'); if (w) w.classList.toggle('side-hidden', hidden); return () => w && w.classList.remove('side-hidden'); }, [hidden]);
  return (
    <aside className="side labs-side-like" aria-label="Patterns">
      <div className="labs-bar">
        {!hidden && <strong>Patterns</strong>}
        {!hidden && <button type="button" className="labs-all" onClick={() => setAll(!allOpen)}>{allOpen ? 'Collapse all' : 'Expand all'}</button>}
        <button type="button" className="labs-hide" aria-expanded={!hidden} aria-label={hidden ? 'Expand the patterns sidebar' : 'Collapse the patterns sidebar'} title={hidden ? 'Expand sidebar' : 'Collapse sidebar'} onClick={hide}>{hidden ? '\u00bb' : '\u00ab'}</button>
      </div>
      {!hidden && <>
        <NavLink to="/patterns" end>All parts</NavLink>
        <NavLink to="/trail">Story trail</NavLink>
        {parts.map((g, i) => <section key={g.name} className="labs-grp">
          <div className="labs-gh">
            <button type="button" className="labs-chev" aria-expanded={isOpen(i)} aria-label={(isOpen(i) ? 'Collapse ' : 'Expand ') + g.name} onClick={() => toggle(i)}>{isOpen(i) ? '\u25be' : '\u25b8'}</button>
            <Link to={'/patterns/part/' + (i + 1)}><span>{i + 1}</span>{g.name}</Link><small>{g.pats.length}</small>
          </div>
          {isOpen(i) && <ul className="labs-secs">{g.pats.map(p => <li key={p.n}><NavLink to={'/patterns/' + p.n}><span>{p.n}</span>{p.name}</NavLink></li>)}</ul>}
        </section>)}
        <section className="labs-grp">
          <div className={'labs-gh' + (k === OO ? ' on' : '')}>
            <button type="button" className="labs-chev" aria-expanded={isOpen(OO)} aria-label={(isOpen(OO) ? 'Collapse ' : 'Expand ') + 'Object-oriented design patterns'} onClick={() => toggle(OO)}>{isOpen(OO) ? '\u25be' : '\u25b8'}</button>
            <Link to="/patterns/oo"><span>10</span>Object-oriented design patterns</Link><small>{OO_SECS.length}</small>
          </div>
          {isOpen(OO) && <ul className="labs-secs">{OO_SECS.map(([id, t]) => <li key={id}><Link to={'/patterns/oo#' + id} onClick={e => { if (k === OO) { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }}>{t}</Link></li>)}</ul>}
        </section>
        <section className="labs-grp">
          <div className={'labs-gh' + (k === RES ? ' on' : '')}>
            <button type="button" className="labs-chev" aria-expanded={isOpen(RES)} aria-label={(isOpen(RES) ? 'Collapse ' : 'Expand ') + 'Payment resilience patterns'} onClick={() => toggle(RES)}>{isOpen(RES) ? '\u25be' : '\u25b8'}</button>
            <Link to="/patterns/resilience"><span>11</span>Payment resilience patterns</Link><small>{RES_SECS.length}</small>
          </div>
          {isOpen(RES) && <ul className="labs-secs">{RES_SECS.map(([id, t]) => <li key={id}><Link to={'/patterns/resilience#' + id} onClick={e => { if (k === RES) { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }}>{t}</Link></li>)}</ul>}
        </section>
      </>}
    </aside>
  );
}
const chip = n => <Link key={n} to={'/patterns/' + n}>{n}. {byN(n).name}</Link>;

const DL = {
  en: { h: 'Principal architect deep dive', n: 'about a two-minute read', decide: 'When it earns its place', design: 'Design decisions that matter', fails: 'What goes wrong', measure: 'What to measure', say: 'Say it in an interview' },
  hi: { h: 'Principal architect deep dive', n: 'lagbhag do minute ka padhna', decide: 'Kab yeh sahi baithta hai', design: 'Zaroori design faisle', fails: 'Kya galat hota hai', measure: 'Kya naapna hai', say: 'Interview mein aise kaho' },
};
const PL = {
  en: { what: 'What it is: ', simple: 'In simple words: ', like: 'Think of it like: ', story: 'Remember it: ', prob: 'Problem', when: 'Use when', how: 'How it works', trade: 'Trade-offs', ex: 'Example', real: 'Real problem', scene: 'What happened', wrong: 'Why it went wrong', fix: 'The fix with this pattern', result: 'Result', note: 'An illustrative scenario, not a specific company\'s incident.' },
  hi: { what: 'Yeh kya hai: ', simple: 'Saadi bhasha mein: ', like: 'Aise samjhiye: ', story: 'Yaad rakhne ki kahani: ', prob: 'Problem', when: 'Kab use karein', how: 'Kaise kaam karta hai', trade: 'Trade-offs', ex: 'Example', real: 'Asli problem', scene: 'Kya hua', wrong: 'Galat kyun hua', fix: 'Is pattern se fix', result: 'Nateeja', note: 'Ek illustrative scenario, kisi khaas company ka incident nahi.' }
};
export function Card({ p, single }) {
  const H = single ? 'h1' : 'h2';
  const [lang, setLang] = useLang(); const x = p.x; const hi = !!x && lang === 'hi'; const L = PL[hi ? 'hi' : 'en'];
  const t = k => (hi && x.hi[k]) || p[k]; const real = x && (hi ? x.rhi : x.real);
  return (
    <article className="pat" id={'p' + p.n}>
      <H className={single ? 'page' : ''}><small>{p.n}</small>{p.name}</H>
      {x && <div className="langtog" role="group" aria-label="Language"><button type="button" className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button><button type="button" className={lang === 'hi' ? 'on' : ''} aria-pressed={lang === 'hi'} onClick={() => setLang('hi')}>Hinglish</button></div>}
      <p className="what"><b>{L.what}</b>{t('what')}</p>
      <p className="simple"><b>{L.simple}</b>{t('simple')}</p>
      <p className="like"><b>{L.like}</b>{t('like')}</p>
      <div className="story"><em>KisaanMela story · {p.ch}</em><b>{L.story}</b>{t('story')}</div>
      <figure><img src={p.img} alt={'Flowchart: ' + p.name} loading="lazy" /></figure>
      {x && <PatternLab key={p.n} n={p.n} hi={hi} lab={x.lab} />}
      {real && <section className="real"><h3>{L.real} <small>{L.note}</small></h3><h4>{real.title}</h4>
        <dl><div><dt>{L.scene}</dt><dd>{real.scene}</dd></div><div><dt>{L.wrong}</dt><dd>{real.wrong}</dd></div><div><dt>{L.fix}</dt><dd>{real.fix}</dd></div><div><dt>{L.result}</dt><dd>{real.result}</dd></div></dl></section>}
      {DEEP[p.n] && (() => { const d = DEEP[p.n][hi ? 'hi' : 'en'], D = DL[hi ? 'hi' : 'en']; return <section className="real deep" lang={hi ? 'hi-Latn' : 'en'}><h3>{D.h} <small>{D.n}</small></h3>
        <dl><div><dt>{D.decide}</dt><dd>{d.decide}</dd></div>
        <div><dt>{D.design}</dt><dd><ul>{d.design.map((x, i) => <li key={i}>{x}</li>)}</ul></dd></div>
        <div><dt>{D.fails}</dt><dd><ul>{d.fails.map((x, i) => <li key={i}>{x}</li>)}</ul></dd></div>
        <div><dt>{D.measure}</dt><dd>{d.measure}</dd></div>
        <div><dt>{D.say}</dt><dd><em>{d.say}</em></dd></div></dl></section>; })()}
      <Review n={p.n} hi={hi} />
      <dl className="kv">
        <div className="k-prob"><dt>{L.prob}</dt><dd>{t('prob')}</dd></div>
        <div className="k-when"><dt>{L.when}</dt><dd>{t('when')}</dd></div>
        <div className="k-how"><dt>{L.how}</dt><dd>{t('how')}</dd></div>
        <div className="k-trade"><dt>{L.trade}</dt><dd>{t('trade')}</dd></div>
        <div className="k-ex"><dt>{L.ex}</dt><dd>{p.ex}</dd></div>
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

export function PatternsOO() {
  const { hash } = useLocation();
  useEffect(() => { if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 100); }, [hash]);
  return <div className="wrap two"><Side k={9} /><main><DesignPatterns /></main></div>;
}

export function PatternsResilience() {
  const { hash } = useLocation();
  useEffect(() => { if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 100); }, [hash]);
  return <div className="wrap two"><Side k={10} /><main><ResiliencePatterns /></main></div>;
}

export function PatternsHome() {
  const [q, setQ] = useState(''); const needle = q.trim().toLowerCase();
  const found = needle ? patterns.filter(p => [p.name,p.story,...reviews[p.n].en,...reviews[p.n].hi].join(' ').toLowerCase().includes(needle)) : [];
  return (
    <div className="wrap two"><Side /><main>
      <h1 className="page">System design patterns</h1>
      <p className="lead">{patterns.length} patterns in {parts.length} parts. Each one: what it is, in simple words, an everyday analogy, a story to remember it, a flowchart, the architect-level detail, and the terms explained. New here? Start with the <Link to="/trail">story trail</Link>.</p>
      <LearningPathsLink>See the recommended route from a canonical concept page to practice.</LearningPathsLink>
      <div className="idx-bar"><input className="idx-filter" type="search" placeholder="Search patterns or cases, e.g. replay or latency" aria-label="Find a pattern" value={q} onChange={e => setQ(e.target.value)} /></div>
      {needle ? (found.length ? <div className="cards">{found.map(p => <Link key={p.n} to={'/patterns/' + p.n}><b>{p.n}. {p.name}</b><span>Part {p.gi + 1} · {parts[p.gi].name}</span></Link>)}</div> : <p className="lead">No pattern matches "{q}".</p>) : <>
      <Practice />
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
