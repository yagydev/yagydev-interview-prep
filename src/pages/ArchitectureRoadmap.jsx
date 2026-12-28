import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { roadmapPath, phases, weeks, rhythm, timeSplit, levels, capstones, capstoneChecklist, interviewScore, protocol } from '../data/roadmap.js';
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
  return (
    <Shell>
      <header className="il-hero">
        <small>12 weeks · 120 modules · 60 to 90 minutes a day</small>
        <h1 className="page">Study roadmap: from senior engineer to principal AI solution architect</h1>
        <p className="lead">
          Twelve weeks, one page each. Every module ends in something you can show: a diagram, a table, a decision record or a
          number. Finishing a module is not the same as mastering it, so each week ends with an assignment you defend aloud.
        </p>
        <p className="il-mute">A proposed schedule, not a promise of mastery. Adapt it to your real week.</p>
      </header>

      <div className="rm-progress" role="group" aria-label="Your progress">
        <div className="rm-bar"><i style={{ width: (total / 1.2) + '%' }} /></div>
        <p><b>{total}</b> of 120 modules marked done · saved in this browser only
          {total > 0 && <button type="button" className="rm-link" onClick={() => { if (window.confirm('Clear all progress?')) reset(); }}>Clear</button>}
        </p>
      </div>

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
                      <small>Week {n} · {count(w, done)} of 10 modules done</small>
                      <em>{w.objective}</em>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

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
  return (
    <Shell crumb={'Week ' + n}>
      <header className="il-hero">
        <small>Week {n} of 12 · {phases.find((p) => p.weeks.includes(n)).name}</small>
        <h1 className="page">{w.title}</h1>
        <p className="lead"><b>Objective.</b> {w.objective}</p>
      </header>

      <section id="rm-modules">
        <h2>Ten modules <small>{c} of 10 done</small></h2>
        <p>Tick a module only when you have produced its artifact.</p>
        <div className="tbl"><table className="rm-mods">
          <thead><tr><th>Done</th><th>Module</th><th>Topic</th><th>Artifact that proves it</th></tr></thead>
          <tbody>
            {w.modules.map((m) => (
              <tr key={m.id} className={done.has(m.id) ? 'on' : ''}>
                <td><input type="checkbox" checked={done.has(m.id)} onChange={() => toggle(m.id)} aria-label={'Mark ' + m.id + ' ' + m.topic + ' as done'} /></td>
                <td>{m.id}</td><td>{m.topic}</td><td>{m.deliverable}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section id="rm-assignment">
        <h2>The weekly assignment</h2>
        <p>{w.assignment}</p>
        <p><b>What to hand in for review.</b> {w.review}</p>
      </section>

      <section id="rm-challenge">
        <h2>Questions to defend aloud</h2>
        <p>Answer each in two minutes, in English, without notes. Then check your answer against the evidence you recorded.</p>
        <ol>{w.challenge.map((q) => <li key={q}>{q}</li>)}</ol>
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

      <section id="rm-read">
        <h2>Read next on this site</h2>
        <ul>{w.read.map(([label, to]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul>
        <h3>Weekly retrospective</h3>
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
