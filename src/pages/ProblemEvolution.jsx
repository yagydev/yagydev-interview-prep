import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { storyPath } from '../data/platformStory.js';
import { lens, habits, habitLink } from '../data/topicLens.js';
import { versions, layers, topics, stack, requestPath, documentPath, failures, numbers, drill, sections } from '../data/problemEvolution.js';
import { essenceGroups } from '../data/essenceIndex.js';
import './problem.css';

const tags = versions.map((v) => v.tag);

function Tag({ v, on }) {
  return <span className={'ev-tag' + (on ? ' on' : '')}>{v}</span>;
}

function EssenceIndex({ sel }) {
  const [q, setQ] = useState('');
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const match = (r) => words.every((w) => (r.title + ' ' + r.essence).toLowerCase().includes(w));
  const groups = essenceGroups.filter((g) => sel === 'all' || g.tag === sel).map((g) => ({ ...g, hits: g.rows.filter(match) })).filter((g) => !q || g.hits.length);
  const total = groups.reduce((n, g) => n + g.hits.length, 0);
  return (
    <>
      <label className="ev-search">
        <span>Filter sections</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try: outbox, quota, pre-filter, fencing" />
      </label>
      <p className="il-mute" role="status">{total} sections{q ? ' match' : ''}. Each line is the one thing to remember; open the title for the full section.</p>
      {groups.map((g) => (
        <details key={g.tag} className="ev-grp" open={Boolean(q) || sel === g.tag}>
          <summary><Tag v={g.tag} on={sel === g.tag} /> {g.name} <small>({g.hits.length})</small></summary>
          <ul className="ev-ess">
            {g.hits.map((r) => (
              <li key={r.id}>
                <Link to={r.to}><b>{g.tag === 'V3' ? (r.n ? r.n : '·') : r.n}</b> {r.title}</Link>
                <span>{r.essence}</span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </>
  );
}

function Steps({ rows, sel }) {
  return (
    <ol className="ev-steps">
      {rows.map(([v, name, text], i) => (
        <li key={i} className={sel !== 'all' && sel !== v ? 'dim' : ''}>
          <Tag v={v} on={sel === v} />
          <b>{name}</b>
          <span>{text}</span>
        </li>
      ))}
    </ol>
  );
}

export default function ProblemEvolution() {
  const [sel, setSel] = useState('all');
  const hit = (list) => sel === 'all' || list.includes(sel);
  return (
    <SectionLayout groups={navigation.en} storageKey="problem-side" title="Problem" picker="Choose a chapter" sectionPicker="Choose a section">
      <div className="wrap il ev" style={{ overflowWrap: 'anywhere' }}>
        <Breadcrumb>
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> › V3 to V5.06 in one view
        </Breadcrumb>
        <header className="il-hero">
          <small>Enterprise AI Platform · V3 to V5.06 · Principal Architect</small>
          <h1 className="page">One platform, six versions: what changed and why</h1>
          <p className="lead">
            A single map of the whole design. Each version answers one question the previous one left open, and every
            interview topic is tied to the version that explains it.
          </p>
          <p className="il-mute">
            There is no separate V4 page: V5.01 is the baseline master design that V5.02 to V5.06 refine. All decisions
            are proposals and all numbers are illustrative.
          </p>
          <div className="ev-filter" role="group" aria-label="Highlight a version">
            <button type="button" aria-pressed={sel === 'all'} onClick={() => setSel('all')}>All versions</button>
            {tags.map((t) => (
              <button type="button" key={t} aria-pressed={sel === t} onClick={() => setSel(sel === t ? 'all' : t)}>{t}</button>
            ))}
          </div>
        </header>

        <section id="ev-glance">
          <h2>The whole thing at a glance</h2>
          <p className="problem-summary">
            <strong>The formula.</strong> Centralize governance, distribute execution, isolate failures, and never let
            convenience weaken security. Fail closed on security, degrade on convenience, reconcile whatever is uncertain.
          </p>
          <ol className="ev-ladder">
            {versions.map((v) => (
              <li key={v.tag} className={hit([v.tag]) ? '' : 'dim'}>
                <Tag v={v.tag} on={sel === v.tag} />
                <span>{v.question}</span>
                <Link to={v.to}>{v.name} →</Link>
              </li>
            ))}
          </ol>
        </section>

        <section id="ev-map">
          <h2>Architecture map</h2>
          <p>
            Read top to bottom as a request travels. The control plane sits beside the path, not on it. Pick a version
            above to see which layers it introduces or deepens.
          </p>
          <div className="ev-map">
            {layers.map((l) => (
              <div key={l.id} className={'ev-layer ev-' + l.id + (hit(l.by) ? '' : ' dim')}>
                <div className="ev-layer-h">
                  <h3>{l.title}</h3>
                  <span>{l.by.map((v) => <Tag key={v} v={v} on={sel === v} />)}</span>
                </div>
                <ul>{l.items.map((x) => <li key={x}>{x}</li>)}</ul>
                <p>{l.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="ev-versions">
          <h2>What changed in each version</h2>
          <div className="ev-cards">
            {versions.map((v) => (
              <article key={v.tag} className={'ev-card' + (hit([v.tag]) ? '' : ' dim')}>
                <header>
                  <Tag v={v.tag} on={sel === v.tag} />
                  <h3>{v.name}</h3>
                  <small>{v.pages}</small>
                </header>
                <p className="ev-q">{v.question}</p>
                <h4>What changed</h4>
                <ul>{v.changed.map((x) => <li key={x}>{x}</li>)}</ul>
                <h4>Why</h4>
                <p>{v.why}</p>
                <h4>Concepts to know</h4>
                <ul className="ev-chips">{v.concepts.map((x) => <li key={x}>{x}</li>)}</ul>
                <p className="ev-say"><b>Say it:</b> {v.line}</p>
                <Link to={v.to}>Open {v.tag} →</Link>
              </article>
            ))}
          </div>
        </section>

        <section id="ev-topics">
          <h2>Most-asked topics</h2>
          <p>Twenty-two topics that come up again and again, with a one-line answer and where to read more.</p>
          <div className="problem-table" role="region" aria-label="Interview topics" tabIndex={0}>
            <table>
              <thead>
                <tr><th scope="col">Topic</th><th scope="col">Versions</th><th scope="col">The short answer</th><th scope="col">Read</th></tr>
              </thead>
              <tbody>
                {topics.filter((t) => hit(t.v)).map((t) => (
                  <tr key={t.t}>
                    <th scope="row">{t.t}</th>
                    <td>{t.v.map((v) => <Tag key={v} v={v} on={sel === v} />)}</td>
                    <td>{t.a}</td>
                    <td>{t.l.map(([name, to]) => <Link key={to} to={to}>{name}</Link>)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="ev-lens">
          <h2>The same topics through an architect's lens</h2>
          <p>
            For each topic: the question to ask first, the trap that catches people, and the evidence that proves the design.
            The habit column links to the <Link to="/problem/mindset">mindset page</Link>.
          </p>
          <div className="problem-table" role="region" aria-label="Topics through the architect's lens" tabIndex={0}>
            <table>
              <thead>
                <tr><th scope="col">Topic</th><th scope="col">Ask first</th><th scope="col">The trap</th><th scope="col">Evidence</th><th scope="col">Habit</th></tr>
              </thead>
              <tbody>
                {topics.filter((t) => hit(t.v)).map((t) => {
                  const x = lens[t.t];
                  return (
                    <tr key={t.t}>
                      <th scope="row">{t.t}</th>
                      <td>{x.ask}</td>
                      <td>{x.trap}</td>
                      <td>{x.ev}</td>
                      <td><Link to={habitLink(x.h)}>{x.h}. {habits[x.h - 1]}</Link><br /><span className="il-mute">{x.p}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section id="ev-request">
          <h2>One request, end to end</h2>
          <p>An analyst asks about a counterparty's exposure and the methodology behind it. Each step shows the version that designs it.</p>
          <Steps rows={requestPath} sel={sel} />
          <p className="il-mute">A write, such as unblocking an account, adds approval bound to identity, resource, payload hash and deadline, a fresh authorization check, an idempotent call and reconciliation.</p>
        </section>

        <section id="ev-document">
          <h2>One document, end to end</h2>
          <p>A policy document is updated in a source system and later has its access revoked and is finally deleted.</p>
          <Steps rows={documentPath} sel={sel} />
        </section>

        <section id="ev-stack">
          <h2>What is used in the system</h2>
          <p>The technologies named across the versions, what each does and where it first matters. Choices are proposals, not a certified build.</p>
          <div className="problem-table" role="region" aria-label="Technology used" tabIndex={0}>
            <table>
              <thead>
                <tr><th scope="col">Technology</th><th scope="col">Role</th><th scope="col">Versions</th><th scope="col">Design note</th></tr>
              </thead>
              <tbody>
                {stack.map(([name, role, v, note]) => (
                  <tr key={name}><th scope="row">{name}</th><td>{role}</td><td>{v}</td><td>{note}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="ev-failures">
          <h2>When things go wrong</h2>
          <div className="problem-table" role="region" aria-label="Failures and responses" tabIndex={0}>
            <table>
              <thead>
                <tr><th scope="col">What fails</th><th scope="col">What should happen</th><th scope="col">Version</th></tr>
              </thead>
              <tbody>
                {failures.map(([a, b, v]) => (
                  <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{v}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="ev-numbers">
          <h2>Numbers worth remembering</h2>
          <p>Teaching figures used across the pages, not measurements.</p>
          <dl className="ev-nums">
            {numbers.map(([n, d]) => (
              <div key={n}><dt>{n}</dt><dd>{d}</dd></div>
            ))}
          </dl>
        </section>

        <section id="ev-drill">
          <h2>Interview drill</h2>
          <p>Try answering aloud first, then open the answer.</p>
          {drill.map(([q, a]) => (
            <details key={q} className="ev-qa">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>

        <section id="ev-index">
          <h2>Section essence index</h2>
          <p>Every section of every version in one line each: {essenceGroups.reduce((n, g) => n + g.rows.length, 0)} sections. Pick a version above to narrow it, or filter by a word.</p>
          <EssenceIndex sel={sel} />
        </section>

        <section id="ev-pages">
          <h2>Go deeper: version pages</h2>
          <div className="problem-links">
            {versions.map((v) => <Link key={v.tag} to={v.to}>{v.tag} · {v.name} →</Link>)}
            <Link to={storyPath}>The complete story, as a narrative →</Link>
            <Link to="/problem/notes">Architecture notes: security, resiliency and GenAI →</Link>
          </div>
        </section>
      </div>
    </SectionLayout>
  );
}
