import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { roadmapPath, phases, weeks, moduleCount, weekResources, rhythm, timeSplit, levels, capstones, capstoneChecklist, interviewScore, protocol } from '../data/roadmap.js';
import { DOMAINS } from '../data/competencies.js';
import './problem.css';

const KEY = 'roadmap-done';
function useDone() {
  const [done, setDone] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); }
  });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch { /* private mode */ } }, [done]);
  const toggle = (id) => setDone((d) => { const n = new Set(d); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return [done, toggle, () => setDone(new Set())];
}
const count = (w, done) => w.modules.filter((m) => done.has(m.id)).length;
const KIND = { read: 'Learn', lab: 'Practise', ask: 'Interview' };
const nextWeek = (done) => weeks.find((w) => count(w, done) < w.modules.length) || null;
const nextModule = (w, done) => w.modules.find((m) => !done.has(m.id));
function Links({ links }) {
  if (!links.length) return <p className="il-mute">No dedicated lesson for this yet. Use the week's resources above.</p>;
  return (
    <div className="rm-res">
      {['lab', 'read', 'ask'].map((k) => {
        const xs = links.filter((l) => l.kind === k);
        return xs.length ? (
          <div key={k}>
            <h4>{KIND[k]}</h4>
            <ul>{xs.map((l) => <li key={l.href}><Link to={l.href}>{l.label}</Link> <span className="rm-src">{l.src}</span></li>)}</ul>
          </div>
        ) : null;
      })}
    </div>
  );
}

function Shell({ children, crumb }) {
  return (
    <SectionLayout groups={navigation.en} storageKey="problem-side" title="Problem" picker="Choose a chapter" sectionPicker="Choose a section">
      <div className="wrap il an rm" style={{ overflowWrap: 'anywhere' }}>
        <Breadcrumb>
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> ›{' '}
          {crumb ? <><Link to={roadmapPath}>Study roadmap</Link> › {crumb}</> : 'Study roadmap'}
        </Breadcrumb>
        {children}
      </div>
    </SectionLayout>
  );
}

function Index() {
  const [done, , reset] = useDone();
  const total = weeks.reduce((a, w) => a + count(w, done), 0);
  const thin = weeks.flatMap((w) => w.modules.filter((m) => m.links.length <= 1).map((m) => ({ ...m, week: w.n })));
  return (
    <Shell>
      <header className="il-hero">
        <small>12 weeks · {moduleCount} modules · 60 to 90 minutes a day</small>
        <h1 className="page">Study roadmap: from senior engineer to principal AI solution architect</h1>
        <p className="lead">
          Twelve weeks, one page each. Every module ends in something you can show: a diagram, a table, a decision record or a
          number. Finishing a module is not the same as mastering it, so each week ends with an assignment you defend aloud.
        </p>
        <p className="il-mute">A proposed schedule, not a promise of mastery. Adapt it to your real week. At 60 to 90 minutes a day, allow 16 to 18 weeks; Week 4 is the heaviest.</p>
      </header>

      <div className="rm-progress" role="group" aria-label="Your progress">
        <div className="rm-bar"><i style={{ width: (total / moduleCount * 100) + '%' }} /></div>
        <p><b>{total}</b> of {moduleCount} modules marked done · saved in this browser only
          {total > 0 && <button type="button" className="rm-link" onClick={() => { if (window.confirm('Clear all progress?')) reset(); }}>Clear</button>}
        </p>
      </div>

      {(() => {
        const w = nextWeek(done); if (!w) return <p className="core"><b>All {moduleCount} modules marked done.</b> Go back to the weeks you marked done fastest and retest them on a new scenario.</p>;
        const m = nextModule(w, done);
        return (
          <div className="rm-next">
            <small>{total === 0 ? 'Start here' : 'Continue where you left off'}</small>
            <b>Week {w.n} · {m.id} {m.topic}</b>
            <Link to={roadmapPath + '/' + w.n + '#' + m.id}>Open the module →</Link>
          </div>
        );
      })()}

      {phases.map((p, pi) => (
        <section key={p.name} aria-labelledby={'rm-ph' + pi}>
          <h2 id={'rm-ph' + pi}>Phase {pi + 1} · {p.name}</h2>
          <p>{p.line}</p>
          <ol className="an-list">
            {p.weeks.map((n) => {
              const w = weeks[n - 1];
              return (
                <li key={n}>
                  <Link to={roadmapPath + '/' + n}>
                    <span className="an-n">{n}</span>
                    <span>
                      <b>{w.title}</b>
                      <small>Week {n} · {count(w, done)} of {w.modules.length} done · {(() => { const r = weekResources(w); return r.lab.length + ' labs · ' + r.read.length + ' lessons · ' + r.ask.length + ' Q&A pages'; })()}</small>
                      <em>{w.objective}</em>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <section id="rm-thin">
        <h2>Where this app is thin</h2>
        <p>
          Every module links to what the app already teaches. These {thin.length} have one link or fewer, so they lean on the week's
          resources and on your own artifact. They are the best places to add content next.
        </p>
        <ul className="rm-thin">{thin.map((m) => <li key={m.id}><Link to={roadmapPath + '/' + m.week + '#' + m.id}>{m.id}</Link> {m.topic}</li>)}</ul>
      </section>

      <section id="rm-method">
        <h2>How to study each week</h2>
        <p>
          Study by solving problems, not by reading definitions. For every technology ask what it solves, when to avoid it, what the
          alternatives are, how it fails and how you would test it.
        </p>
        <div className="tbl"><table>
          <thead><tr><th>Day</th><th>What you do</th></tr></thead>
          <tbody>{rhythm.map(([d, t]) => <tr key={d}><td>{d}</td><td>{t}</td></tr>)}</tbody>
        </table></div>
        <div className="tbl"><table>
          <thead><tr><th>Activity</th><th>Share</th><th>60 min</th><th>90 min</th><th>120 min</th></tr></thead>
          <tbody>{timeSplit.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
        </table></div>
        <p className="il-mute">Six study days at 60 to 90 minutes is 72 to 108 hours over the twelve weeks; at 120 minutes it is 144.</p>
      </section>

      <section id="rm-levels">
        <h2>How to score yourself</h2>
        <p>Use one 0 to 3 scale for each of the fifteen thinking habits on the <Link to="/problem/mindset">mindset page</Link>. Do not mark a level you only reached with coaching.</p>
        <div className="tbl"><table>
          <thead><tr><th>Level</th><th>Name</th><th>Evidence</th></tr></thead>
          <tbody>{levels.map(([n, name, ev]) => <tr key={n}><td>{n}</td><td>{name}</td><td>{ev}</td></tr>)}</tbody>
        </table></div>
        <p>A reasonable finish line: level 2 in every habit and level 3 in your weakest areas, shown by the capstones and by scenarios you have not seen. It is a personal benchmark, not a credential.</p>
      </section>

      <section id="rm-capstones">
        <h2>Three capstones</h2>
        <p>Design exercises on paper, not instructions to build or deploy anything.</p>
        {capstones.map((c) => (
          <details key={c.name} className="rm-cap">
            <summary><b>{c.name}</b> <span>{c.goal}</span></summary>
            <ul>{c.outputs.map((o) => <li key={o}>{o}</li>)}</ul>
          </details>
        ))}
        <h3>Every capstone must show</h3>
        <ul className="rm-check">{capstoneChecklist.map((c) => <li key={c}>{c}</li>)}</ul>
      </section>

      <section id="rm-interview">
        <h2>Practising with a mock interviewer</h2>
        <ol>{protocol.map((p) => <li key={p}>{p}</li>)}</ol>
        <div className="tbl"><table>
          <thead><tr><th>Scored dimension</th><th>Max</th><th>What the answer should show</th></tr></thead>
          <tbody>{interviewScore.map(([d, e]) => <tr key={d}><td>{d}</td><td>2</td><td>{e}</td></tr>)}</tbody>
        </table></div>
        <p>For a narrow question, score only the dimensions that apply and scale to 10. One interview score does not tell you a level for each habit.</p>
        <p>Start with the <Link to={roadmapPath + '/1#rm-scenario'}>first scenario in Week 1</Link>.</p>
      </section>

      <p className="core">
        <b>The core idea.</b> A senior engineer knows how to build components. A solution architect combines them to solve a business
        problem. A principal architect knows which components should and should not exist, why each decision was made, what happens when
        the system fails, and how the design can change over the next three to five years.
      </p>
    </Shell>
  );
}

function Week({ n }) {
  const w = weeks[n - 1];
  const [done, toggle] = useDone();
  const c = count(w, done);
  // A link to #AM04.07 opens that module. It only sets `open`, so ticking and manual open or close work as before.
  const { hash, key } = useLocation();
  useEffect(() => {
    const id = hash.slice(1);
    if (!w.modules.some((m) => m.id === id)) return;
    const el = document.getElementById(id);
    if (el) el.open = true;
  }, [w, hash, key]);
  return (
    <Shell crumb={'Week ' + n}>
      <header className="il-hero">
        <small>Week {n} of 12 · {phases.find((p) => p.weeks.includes(n)).name}</small>
        <h1 className="page">{w.title}</h1>
        <p className="lead"><b>Objective.</b> {w.objective}</p>
      </header>
      {DOMAINS.filter((d) => d.week === n).map((d) => <p key={d.id} className="paths-link comp-entry"><Link to={d.path}>{d.title} competencies in order →</Link></p>)}

      <section id="rm-resources">
        <h2>This week at a glance</h2>
        {(() => {
          const r = weekResources(w);
          return (
            <div className="rm-glance">
              <div><b>{r.lab.length}</b><span>interactive labs</span></div>
              <div><b>{r.read.length}</b><span>lessons and references</span></div>
              <div><b>{r.ask.length}</b><span>interview Q&A pages</span></div>
            </div>
          );
        })()}
        {weekResources(w).ask.length > 0 && (
          <details className="rm-bank">
            <summary>Interview practice for this week ({weekResources(w).ask.length})</summary>
            <ul>{weekResources(w).ask.map((l) => <li key={l.href}><Link to={l.href}>{l.label}</Link> <span className="rm-src">{l.src}</span></li>)}</ul>
          </details>
        )}
        {weekResources(w).lab.length > 0 && (
          <p className="rm-labs">Start with the {weekResources(w).lab.map((l, i) => <span key={l.href}>{i > 0 && ', '}<Link to={l.href}>{l.label}</Link></span>)}.</p>
        )}
      </section>

      <section id="rm-modules">
        <h2>Modules <small>{c} of {w.modules.length} done</small></h2>
        <p>Open a module to see what to study in this app. Tick it only when you have produced its artifact.</p>
        {w.modules.map((m) => (
          <details key={m.id} id={m.id} className={'rm-mod' + (done.has(m.id) ? ' on' : '')} open={!done.has(m.id) && m === nextModule(w, done)}>
            <summary>
              <input type="checkbox" checked={done.has(m.id)} onClick={(e) => e.stopPropagation()} onChange={() => toggle(m.id)} aria-label={'Mark ' + m.id + ' ' + m.topic + ' as done'} />
              <span className="rm-id">{m.id}</span>
              <b>{m.topic}</b>
              {m.note && <em className="rm-note">{m.note}</em>}
              <span className="rm-chips">{['lab', 'read', 'ask'].map((k) => { const n = m.links.filter((l) => l.kind === k).length; return n ? <i key={k} className={'k-' + k}>{n} {KIND[k].toLowerCase()}</i> : null; })}</span>
            </summary>
            <p className="rm-art"><b>Produce:</b> {m.deliverable}</p>
            <Links links={m.links} />
          </details>
        ))}
      </section>

      <section id="rm-assignment">
        <h2>The weekly assignment</h2>
        <p>{w.assignment}</p>
        {w.before && <p><b>Before you start.</b> {w.before}</p>}
        <p><b>What to hand in for review.</b> {w.review}</p>
      </section>

      {w.scenario && (
        <section id="rm-scenario">
          <h2>Diagnostic scenario</h2>
          <p>{w.scenario.setup}</p>
          <p><b>Your question.</b> {w.scenario.ask}</p>
          <details>
            <summary>Follow-ups an interviewer might ask, one at a time</summary>
            <ol>{w.scenario.followups.map((q) => <li key={q}>{q}</li>)}</ol>
          </details>
          <details>
            <summary>Model answer: open it after you have tried</summary>
            {w.scenario.model.split('\n\n').map((p) => <p key={p}>{p}</p>)}
            <p className="il-mute">Habit to remember: find the user's real pain first. Is search slow, is the policy unclear, or are people using the wrong policy? Each needs a different solution. Name the model last.</p>
          </details>
        </section>
      )}

      <section id="rm-retro">
        <h2>Weekly retrospective</h2>
        <ul>
          <li>What business problem did I solve?</li>
          <li>Which decision changed after evidence or a challenge?</li>
          <li>Which assumptions are still open?</li>
          <li>Which failure or security test found a real issue?</li>
          <li>What improvement can I show with a number?</li>
          <li>What will I do differently next week?</li>
        </ul>
      </section>

      <nav className="an-step" aria-label="Weeks">
        {n > 1 ? <Link to={roadmapPath + '/' + (n - 1)}>← Week {n - 1}: {weeks[n - 2].title}</Link> : <Link to={roadmapPath}>← All weeks</Link>}
        {n < 12 ? <Link to={roadmapPath + '/' + (n + 1)}>Week {n + 1}: {weeks[n].title} →</Link> : <Link to={roadmapPath}>All weeks →</Link>}
      </nav>
    </Shell>
  );
}

export default function ArchitectureRoadmap() {
  const { n } = useParams();
  if (!n) return <Index />;
  const num = Number(n);
  if (!Number.isInteger(num) || num < 1 || num > 12) return <Navigate to={roadmapPath} replace />;
  return <Week n={num} />;
}
