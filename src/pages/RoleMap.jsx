import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { DEPTHS, ROLE_MAP, filterAreas } from '../data/roleMap.js';
import { resolve } from '../data/competencyResolve.js';
import m1 from '../data/interview-bank/m1.json';
import m2 from '../data/interview-bank/m2.json';
import m3 from '../data/interview-bank/m3.json';
import './roleMap.css';

const bankById = Object.fromEntries([...m1, ...m2, ...m3].map((m) => [m.id, m]));
const { areas } = ROLE_MAP;
const ids = areas.map((a) => a.id);
// the area an anchor belongs to: the area itself or one of its rows
const areaOf = (hash) => areas.find((a) => a.id === hash || a.rows.some((r) => r.id === hash))?.id;
const COLUMNS = [['learn', 'Learn'], ['practise', 'Practise', 'No exercise here'], ['interview', 'Interview', 'No question here']];

// Leave the row's anchor on this page's history entry, so Back returns to it with its area open.
const remember = (id) => window.history.replaceState(window.history.state, '', '#' + id);

const RELATED = [
  ['/paths', 'All learning paths'],
  ['/problem/roadmap', 'Study roadmap: the order to study in'],
  ['/paths/rag', 'RAG skills in order'],
  ['/masterclass/interview', 'Interview question bank'],
  ['/problem/guides', 'Decision guides'],
  ['/lab', 'Interactive labs'],
  ['/glossary', 'Glossary'],
];

function Row({ row }) {
  return (
    <li id={row.id} className="rm-row">
      <div className="rm-skill">
        <h3>{row.skills.join(', ')}</h3>
        <span className={'rm-depth ' + row.depth}>{DEPTHS[row.depth].label}</span>
        {row.note && <p>{row.note}</p>}
      </div>
      {COLUMNS.map(([key, name, missing]) => {
        const link = row[key] && resolve(row[key], bankById);
        return (
          <div key={key} className="rm-cell">
            <span className="rm-k">{name}: </span>
            {link ? <Link to={link.href} onClick={() => remember(row.id)}>{link.title}</Link> : <span className="rm-none">{missing}</span>}
          </div>
        );
      })}
    </li>
  );
}

export default function RoleMap() {
  const { hash, key } = useLocation();
  const wanted = areaOf(hash.slice(1));
  const [query, setQuery] = useState('');
  // Decided once: wide screens start with every area open, phones with only the one in the address.
  const [open, setOpen] = useState(() => new Set(window.matchMedia('(max-width:760px)').matches ? (wanted ? [wanted] : []) : ids));
  // While filtering, matches are open unless the reader closes them; `open` is left alone, so clearing restores it.
  const [shut, setShut] = useState(() => new Set());

  const filtering = query.trim() !== '';
  const shown = new Map(filterAreas(areas, query).map((a) => [a.id, a]));
  const count = [...shown.values()].reduce((n, a) => n + a.rows.length, 0);

  const search = (value) => { setQuery(value); setShut(new Set()); };
  const reveal = (id) => { search(''); setOpen((s) => new Set(s).add(id)); };
  useEffect(() => { if (wanted) reveal(wanted); }, [hash, key]);
  const toggle = (id, isOpen) => {
    const [set, wantIn] = filtering ? [setShut, !isOpen] : [setOpen, isOpen];
    set((s) => {
      if (s.has(id) === wantIn) return s;
      const next = new Set(s);
      if (wantIn) next.add(id); else next.delete(id);
      return next;
    });
  };
  const setAll = (isOpen) => (filtering ? setShut(new Set(isOpen ? [] : ids)) : setOpen(new Set(isOpen ? ids : [])));

  return (
    <main className="wrap learning-paths role-map">
      <Breadcrumb><Link to="/">Home</Link> › <Link to="/paths">Learning paths</Link> › Role map</Breadcrumb>
      <h1 className="page">{ROLE_MAP.title}</h1>
      <p className="lead">{ROLE_MAP.description}</p>

      <ul className="rm-legend" aria-label="Depth labels">
        {Object.entries(DEPTHS).map(([id, d]) => <li key={id}><span className={'rm-depth ' + id}>{d.label}</span> {d.means}</li>)}
      </ul>
      <p className="rm-small">Depth is about what this site holds, not about your skill.</p>
      <p className="rm-small"><b>Limits:</b> Azure and serverless are thinner than Bedrock and Kubernetes. Design pages are proposals with illustrative numbers, and some mix Hinglish. First-person answers are model answers. Product names and features change, so check current vendor docs.</p>

      <div className="rm-tools">
        <label htmlFor="rm-find">Find a skill from a job description</label>
        <input id="rm-find" type="search" value={query} onChange={(e) => search(e.target.value)} placeholder="For example: mTLS, HITL, Kafka" autoComplete="off" />
        <button type="button" onClick={() => setAll(true)}>Expand all</button>
        <button type="button" onClick={() => setAll(false)}>Collapse all</button>
      </div>
      <p className="rm-small" role="status" aria-live="polite">
        {!filtering ? '' : count ? count + (count === 1 ? ' match in ' : ' matches in ') + shown.size + (shown.size === 1 ? ' area' : ' areas') : 'No matches'}
      </p>
      {filtering && !count && <p className="rm-empty">Not on this list. <Link to={'/search?q=' + encodeURIComponent(query.trim())}>Search everything for “{query.trim()}”</Link></p>}

      {!filtering && <nav className="chips" aria-label="Areas">
        {areas.map((a, i) => <a key={a.id} href={'#' + a.id} onClick={(e) => { if (!(e.metaKey || e.ctrlKey || e.shiftKey)) flushSync(() => reveal(a.id)); }}>{i + 1}. {a.title}</a>)}
      </nav>}

      {areas.map((a, i) => {
        const match = shown.get(a.id);
        return (
          <section key={a.id} id={a.id} className="rm-area" hidden={!match}>
            <details open={filtering && match ? !shut.has(a.id) : open.has(a.id)} onToggle={(e) => { if (match) toggle(a.id, e.currentTarget.open); }}>
              <summary>
                <h2>{i + 1}. {a.title}</h2>
                <span className="rm-expertise">{a.expertise}</span>
              </summary>
              {a.more && <p className="rm-more"><Link to={a.more.href}>{a.more.label}</Link></p>}
              <div className="rm-head" aria-hidden="true"><span>Skill</span>{COLUMNS.map(([k, name]) => <span key={k}>{name}</span>)}</div>
              <ul className="rm-rows">{(match || a).rows.map((r) => <Row key={r.id} row={r} />)}</ul>
            </details>
          </section>
        );
      })}

      <h2>Related</h2>
      <ul className="rm-related">{RELATED.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
    </main>
  );
}
