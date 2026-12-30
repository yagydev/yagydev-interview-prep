import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { DOMAINS } from '../data/competencies.js';
import { resolve } from '../data/competencyResolve.js';
import { evidenceReader } from '../competencyProgress.js';
import { roadmapPath } from '../data/roadmap.js';
import m1 from '../data/interview-bank/m1.json';
import m2 from '../data/interview-bank/m2.json';
import m3 from '../data/interview-bank/m3.json';
import './competencies.css';

const domain = DOMAINS.find((d) => d.id === 'rag');
const bankById = Object.fromEntries([...m1, ...m2, ...m3].map((m) => [m.id, m]));
const byId = new Map(domain.competencies.map((c) => [c.id, c]));
const KINDS = [['lesson', 'Lesson'], ['module', 'Roadmap module'], ['read', 'Read'], ['lab', 'Lab'], ['interview', 'Interview']];
const cards = domain.competencies.map((c) => ({ ...c, links: c.resources.map((r) => ({ r, ...resolve(r, bankById) })) }));

const openCard = (id) => { const d = document.getElementById(id)?.querySelector('details'); if (d) d.open = true; };
// A plain anchor, so the browser scrolls even when the same link is clicked again.
const Jump = ({ to, children }) => <a href={'#' + to} onClick={() => openCard(to)}>{children}</a>;

// Leave the card's anchor on this page's history entry, so Back returns to it with its list open.
const remember = (id) => window.history.replaceState(window.history.state, '', '#' + id);

export default function Competencies() {
  const { hash, key } = useLocation();
  const wanted = hash.slice(1);
  // Decided once: after that the reader opens and closes the lists.
  const [firstOpen] = useState(() => (byId.has(wanted) ? wanted : cards[0].id));
  useEffect(() => { if (byId.has(wanted)) openCard(wanted); }, [wanted, key]);
  const evidence = evidenceReader();
  const labels = new Map(cards.flatMap((c) => c.links.map((l) => [l, evidence(l.r, l)])));
  const nothingYet = ![...labels.values()].some(Boolean);

  return (
    <main className="wrap learning-paths competencies">
      <Breadcrumb><Link to="/">Home</Link> › <Link to="/paths">Learning paths</Link> › {domain.title}</Breadcrumb>
      <h1 className="page">{domain.title} competencies</h1>
      <p className="lead">What should you be able to do with {domain.title} in an AI Solution Architect interview? Study these {cards.length} skills in order, or jump to the first one you could not explain. In each, start with the lesson or reading, try the lab, then answer the interview question aloud.</p>
      <p className="learning-note">Labels such as visited or question studied show what this browser recorded, not proof that you can do the skill. Guides and design pages record nothing.</p>
      {nothingYet && <p className="comp-start">Nothing recorded in this browser yet. <Jump to={cards[0].id}>Start with 1. {cards[0].title}</Jump></p>}

      <h2 id="comp-order">In order</h2>
      <nav aria-label="Competencies in order">
        <ol className="comp-order">{cards.map((c) => <li key={c.id}><Jump to={c.id}>{c.title}</Jump></li>)}</ol>
      </nav>

      <h2>Competencies</h2>
      <ol className="comp-cards">
        {cards.map((c, i) => (
          <li key={c.id} id={c.id} className="learning-route">
            <h3>{i + 1}. {c.title}</h3>
            {c.before.length > 0 && (
              <div className="comp-before">
                <span>Before this:</span>
                <ul>{c.before.map((id) => <li key={id}><Jump to={id}>{byId.get(id).title}</Jump></li>)}</ul>
              </div>
            )}
            <p>You should be able to:</p>
            <ul className="comp-outcomes">{c.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
            <details open={c.id === firstOpen}>
              <summary>Resources ({c.links.length})<span className="sr-only"> for {c.title}</span></summary>
              <div className="learning-steps">
                {KINDS.map(([type, name]) => {
                  const xs = c.links.filter((l) => l.type === type);
                  return xs.length > 0 && (
                    <article key={type}>
                      <small>{name}</small>
                      <ul>{xs.map((l) => (
                        <li key={l.href}>
                          <Link to={l.href} onClick={() => remember(c.id)}>{l.title}</Link>
                          {labels.get(l) && <span className="comp-seen">{labels.get(l)}</span>}
                        </li>
                      ))}</ul>
                    </article>
                  );
                })}
              </div>
            </details>
            {c.gap && <p className="comp-gap"><b>Gap to know about:</b> {c.gap}</p>}
          </li>
        ))}
      </ol>

      <h2>Elsewhere</h2>
      <ul className="comp-more">
        <li><Link to={roadmapPath + '/' + domain.week}>Study roadmap week {domain.week}: the full module list, with tick boxes</Link></li>
        <li><Link to="/paths">All learning paths</Link></li>
        <li><Link to="/paths/role-map">AI Solution Architect role map</Link></li>
        {domain.more.map((m) => <li key={m.href}><Link to={m.href}>{m.label}</Link></li>)}
        <li><Link to="/masterclass/interview">Interview question bank</Link></li>
      </ul>
    </main>
  );
}
