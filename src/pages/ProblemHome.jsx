import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { evolutionPath, versions, topics, explorer, essentials, routes } from '../data/problemEvolution.js';
import { essenceGroups } from '../data/essenceIndex.js';
import './problemHome.css';

const topic = Object.fromEntries(topics.map((t) => [t.t, t]));
const block = Object.fromEntries(explorer.map((b) => [b.id, b]));
const sectionCount = essenceGroups.reduce((n, g) => n + g.rows.length, 0);

function Block({ id, on, set, className = '', children }) {
  return (
    <button type="button" className={'pn-b ' + className + (on === id ? ' on' : '')} aria-pressed={on === id} onClick={() => set(id)}>
      {children}
    </button>
  );
}

export default function ProblemHome() {
  const [on, setOn] = useState('control');
  const panel = useRef(null);
  const pick = (id) => {
    setOn(id);
    if (window.matchMedia('(max-width: 1280px)').matches) panel.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const b = block[on];
  const [showAll, setShowAll] = useState(false);
  return (
    <SectionLayout groups={navigation.en} storageKey="problem-side" title="Problem" picker="Choose a chapter" sectionPicker="Choose a section">
      <div className="wrap pn" style={{ overflowWrap: 'anywhere' }}>
        <Breadcrumb><Link to="/">Home</Link> › Problem</Breadcrumb>

        <header className="pn-hero">
          <div>
            <p className="pn-kicker">Enterprise AI Platform · Principal Architect</p>
            <h1 className="page">Five departments, one assistant, each with its own rules</h1>
            <p className="pn-lead">
              How do five bank teams share one AI assistant while each keeps control of its own data, permissions and
              approvals? Six layers of design answer it. Pick a part of the system below to see the topics that matter.
            </p>
          </div>
          <aside className="pn-formula" aria-label="The design in one line">
            <b>Centralize governance</b>
            <b>Distribute execution</b>
            <b>Isolate failures</b>
            <b>Never let convenience weaken security</b>
          </aside>
          <ul className="pn-stats" aria-label="What is in this section">
            <li><b>6</b> versions</li>
            <li><b>{sectionCount}</b> sections</li>
            <li><b>{topics.length}</b> core topics</li>
            <li><b>35</b> decisions</li>
          </ul>
        </header>

        <section aria-labelledby="pn-map-h" className="pn-explore">
          <h2 id="pn-map-h">Explore the system</h2>
          <div className="pn-grid">
            <div className="pn-map" role="group" aria-label="System map. Choose a part.">
              <Block id="experience" on={on} set={pick} className="pn-wide"><span>Experience</span><small>React copilot · SSE</small></Block>
              <Block id="entry" on={on} set={pick} className="pn-wide"><span>Entry and routing</span><small>Gateway · BFF · router</small></Block>
              <Block id="cells" on={on} set={pick} className="pn-wide pn-cells">
                <span>Execution cells</span>
                <i><em>A</em> Risk and Compliance</i><i><em>B</em> Protection</i><i><em>C</em> Support and Feedback</i>
              </Block>
              <div className="pn-trio">
                <Block id="rag" on={on} set={pick}><span>G02 RAG</span><small>Knowledge</small></Block>
                <Block id="mcp" on={on} set={pick}><span>G03 MCP</span><small>Tools</small></Block>
                <Block id="llm" on={on} set={pick}><span>G04 LLM</span><small>Models</small></Block>
              </div>
              <Block id="ingest" on={on} set={pick} className="pn-wide"><span>Ingestion</span><small>Connectors · events · versions · deletion</small></Block>
              <Block id="cross" on={on} set={pick} className="pn-wide pn-cross"><span>Across everything</span><small>Evaluation · observability · recovery · trade-offs</small></Block>
              <Block id="control" on={on} set={pick} className="pn-control"><span>Control plane</span><small>Rules, config and quota. Not on the request path.</small></Block>
            </div>

            <div className="pn-panel" ref={panel} tabIndex={-1} aria-live="polite">
              <p className="pn-ver">{b.ver}</p>
              <h3>{b.name}</h3>
              <p>{b.what}</p>
              <ul className="pn-topics">
                {b.topics.map((name) => {
                  const t = topic[name];
                  return (
                    <li key={name}>
                      <h4>{t.t}</h4>
                      <p>{t.a}</p>
                      <p className="pn-links">{t.l.map(([label, to]) => <Link key={to} to={to}>{label} →</Link>)}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="pn-ess-h">
          <h2 id="pn-ess-h">Learn these first</h2>
          <ol className="pn-ess">
            {essentials.map(([name, say]) => (
              <li key={name}>
                <b>{name}</b>
                <span>{say}</span>
              </li>
            ))}
          </ol>
          <button type="button" className="pn-more" aria-expanded={showAll} onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Hide the full list' : 'See all ' + topics.length + ' core topics'}
          </button>
          {showAll && (
            <ul className="pn-all">
              {topics.map((t) => (
                <li key={t.t}><b>{t.t}</b> <span>{t.a}</span> {t.l.map(([label, to]) => <Link key={to} to={to}>{label}</Link>)}</li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="pn-route-h">
          <h2 id="pn-route-h">Pick a study route</h2>
          <div className="pn-routes">
            {routes.map((r) => (
              <div key={r.name} className="pn-route">
                <h3>{r.name} <small>{r.for}</small></h3>
                <ol>{r.steps.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ol>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="pn-ver-h">
          <h2 id="pn-ver-h">How the design grew</h2>
          <ol className="pn-time">
            {versions.map((v) => (
              <li key={v.tag}>
                <Link to={v.to}>
                  <b>{v.tag}</b>
                  <span>{v.question}</span>
                </Link>
              </li>
            ))}
          </ol>
          <p className="pn-note">
            <Link to={evolutionPath}>See every version side by side →</Link> All decisions are proposals and all numbers
            are illustrative. Examples use an invented bank.
          </p>
        </section>
      </div>
    </SectionLayout>
  );
}
