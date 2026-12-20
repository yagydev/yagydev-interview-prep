import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LABS } from '../TopNav.jsx';
import { LAB_NAV } from '../data/labsNav.js';
import { useHinglish } from '../useLang.js';
import { readLast, readSeen, resetSeen } from '../labProgress.js';

// Suggested reading order, in four tracks. Any lab not listed here still appears under "More".
const TRACKS = [
  { en: 'Foundations: how LLM systems work', hi: 'Buniyaad: LLM systems kaise kaam karte hain',
    note: { en: 'Start here. Tokens, serving, gateways, retrieval and trustworthy answers.', hi: 'Yahin se shuru karo. Tokens, serving, gateways, retrieval aur bharosemand jawab.' },
    labs: ['/lab/inference', '/lab/gateway', '/lab/bedrock', '/lab/rag', '/lab/hallucination'] },
  { en: 'Agents and tools', hi: 'Agents aur tools',
    note: { en: 'MCP, multi-agent orchestration, delegation, tool choice and memory.', hi: 'MCP, multi-agent orchestration, delegation, tool selection aur memory.' },
    labs: ['/lab/mcp', '/lab/mcp-platform', '/lab/multi-agent', '/lab/a2a', '/lab/tool-selection', '/lab/memory'] },
  { en: 'Safety, control and operations', hi: 'Safety, control aur operations',
    note: { en: 'Approvals, guardrails, observability, and payments that survive failure.', hi: 'Approvals, guardrails, observability, aur wo payments jo failure mein bhi tikein.' },
    labs: ['/lab/approvals', '/lab/guardrails', '/lab/observability', '/lab/payments', '/lab/transactions'] },
  { en: 'Engineering stack', hi: 'Engineering stack',
    note: { en: 'Python orchestration and the frontend side of AI products.', hi: 'Python orchestration aur AI products ka frontend.' },
    labs: ['/lab/python', '/lab/frontend'] },
];

const clean = d => { const t = String(d || '').replace(/^(?:(?:Chapter \d+|[A-Z][A-Z0-9.–-]*)\s·\s)+/, '').replace(/^[^:]{0,60}:\s*/, ''); return t.charAt(0).toUpperCase() + t.slice(1); };

export default function LabsIndex() {
  const hi = useHinglish();
  const [seen, setSeen] = useState(readSeen);
  const last = readLast();
  const nav = Object.fromEntries(LAB_NAV.map(l => [l.to, l]));
  const meta = Object.fromEntries(LABS.map(([to, name, desc]) => [to, { name, desc }]));
  const listed = new Set(TRACKS.flatMap(t => t.labs));
  const tracks = [...TRACKS, { en: 'More', hi: 'Aur labs', note: null, labs: LAB_NAV.map(l => l.to).filter(to => !listed.has(to)) }].filter(t => t.labs.some(to => nav[to]));
  const total = LAB_NAV.reduce((n, l) => n + l.secs.length, 0);
  const done = LAB_NAV.reduce((n, l) => n + (seen[l.to] || []).filter(id => l.secs.some(x => x[0] === id)).length, 0);
  const lastLab = last && nav[last.to];
  const lastSec = lastLab && last.id ? lastLab.secs.find(x => x[0] === last.id) : null;

  return (
    <div className="wrap labs-index">
      <h1 className="page">{hi ? 'Interactive labs' : 'Interactive labs'}</h1>
      <p className="lead">{hi
        ? `${LAB_NAV.length} labs, ${total} sections. Har lab ek banking problem se shuru hota hai, phir design, simulation, failure aur interview answers tak jaata hai. Neeche suggested order mein chalo.`
        : `${LAB_NAV.length} labs and ${total} sections. Each lab starts from a banking problem and goes through design, a simulator, failure cases and interview answers. Follow the suggested order below, or jump to any lab.`}</p>

      {lastLab && (
        <Link className="lx-resume" to={lastLab.to + (lastSec ? '#' + lastSec[0] : '')}>
          <small>{hi ? 'Wahin se jaari rakho' : 'Continue where you left off'}</small>
          <b>{lastLab.tag} · {lastLab.name}</b>
          <span>{lastSec ? (hi ? 'Section: ' : 'Section: ') + lastSec[1] : (hi ? 'Lab ki shuruaat se' : 'From the start of the lab')} →</span>
        </Link>
      )}

      <div className="lx-total" aria-live="polite">
        <span>{hi ? `${done} / ${total} sections dekhe` : `${done} of ${total} sections viewed`}</span>
        <i style={{ '--p': (100 * done) / total + '%' }} aria-hidden="true" />
        {done > 0 && <button type="button" onClick={() => { resetSeen(); setSeen({}); }}>{hi ? 'Progress reset' : 'Reset progress'}</button>}
      </div>

      {tracks.map((t, ti) => (
        <section key={t.en} className="lx-track">
          <h2><span>{ti + 1}</span>{hi ? t.hi : t.en}</h2>
          {t.note && <p className="lx-note">{hi ? t.note.hi : t.note.en}</p>}
          <div className="lx-grid">
            {t.labs.filter(to => nav[to]).map(to => {
              const l = nav[to]; const m = meta[to] || {};
              const n = (seen[to] || []).filter(id => l.secs.some(x => x[0] === id)).length;
              return (
                <Link key={to} to={to} className={'lx-card' + (n >= l.secs.length ? ' is-done' : '')}>
                  <span className="lx-tag">{l.tag}</span>
                  <b>{l.name}</b>
                  <p>{clean(m.desc)}</p>
                  <small>{l.secs.length} {hi ? 'sections' : 'sections'}{n > 0 ? ' · ' + n + (hi ? ' dekhe' : ' viewed') : ''}</small>
                  <i style={{ '--p': (100 * n) / l.secs.length + '%' }} aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
