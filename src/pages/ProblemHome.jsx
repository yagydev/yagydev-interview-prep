import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { storyPath } from '../data/platformStory.js';
import { evolutionPath, versions, topics, themes } from '../data/problemEvolution.js';
import './problem.css';

const byTitle = Object.fromEntries(topics.map((t) => [t.t, t]));

export default function ProblemHome() {
  const [theme, setTheme] = useState('all');
  const shown = themes.filter((t) => theme === 'all' || t.id === theme);
  return (
    <SectionLayout groups={navigation.en} storageKey="problem-side" title="Problem" picker="Choose a chapter" sectionPicker="Choose a section">
      <div className="wrap il ev ph" style={{ overflowWrap: 'anywhere' }}>
        <Breadcrumb><Link to="/">Home</Link> › Problem</Breadcrumb>
        <header className="il-hero">
          <small>Enterprise AI Platform · Principal Architect</small>
          <h1 className="page">One assistant for five bank departments, each with its own rules</h1>
          <p className="lead">
            How do five teams share one AI assistant while each keeps control of its own data, permissions and approvals?
            This section answers it in six layers, and this page starts with the topics interviewers ask about most.
          </p>
          <p className="problem-summary">
            <strong>The answer in one line.</strong> Centralize governance, distribute execution, isolate failures, and
            never let convenience weaken security.
          </p>
        </header>

        <section aria-labelledby="ph-start">
          <h2 id="ph-start">Start here</h2>
          <div className="ph-paths">
            <Link to={evolutionPath}><b>See it all in one view</b><span>Architecture map, what changed in each version and why, and a one-line essence of all 248 sections.</span></Link>
            <Link to={storyPath}><b>Read it as a story</b><span>One bank, five departments, six layers told as a single narrative.</span></Link>
            <Link to="/problem/overview"><b>Open the V3 design</b><span>The full baseline: 19 chapters, diagrams and 35 decision records.</span></Link>
          </div>
        </section>

        <section aria-labelledby="ph-topics">
          <h2 id="ph-topics">The most-asked topics</h2>
          <p>Twenty-two topics, grouped by the question behind them. Each has the short answer and where to read more.</p>
          <div className="ev-filter" role="group" aria-label="Choose a question">
            <button type="button" aria-pressed={theme === 'all'} onClick={() => setTheme('all')}>All questions</button>
            {themes.map((t) => (
              <button type="button" key={t.id} aria-pressed={theme === t.id} onClick={() => setTheme(theme === t.id ? 'all' : t.id)}>{t.name}</button>
            ))}
          </div>
          {shown.map((th) => (
            <div key={th.id} className="ph-theme">
              <h3>{th.name} <small>{th.blurb}</small></h3>
              <div className="ph-cards">
                {th.topics.map((name) => {
                  const t = byTitle[name];
                  return (
                    <article key={name} className="ev-card">
                      <h4>{t.t}</h4>
                      <p>{t.a}</p>
                      <p>{t.v.map((v) => <span className="ev-tag" key={v}>{v}</span>)}</p>
                      <p className="ph-read">{t.l.map(([label, to]) => <Link key={to} to={to}>{label} →</Link>)}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        <section aria-labelledby="ph-versions">
          <h2 id="ph-versions">Six versions, one question each</h2>
          <ol className="ev-ladder">
            {versions.map((v) => (
              <li key={v.tag}>
                <span className="ev-tag">{v.tag}</span>
                <span>{v.question}</span>
                <Link to={v.to === '/problem' ? '/problem/overview' : v.to}>{v.name} →</Link>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="ph-practice">
          <h2 id="ph-practice">Then practise</h2>
          <div className="problem-links">
            <Link to={evolutionPath + '#ev-drill'}>Interview drill: 12 questions →</Link>
            <Link to={evolutionPath + '#ev-request'}>One request, end to end →</Link>
            <Link to={evolutionPath + '#ev-failures'}>When things go wrong →</Link>
            <Link to="/problem/overview#diagrams">Diagram walkthroughs →</Link>
          </div>
          <p className="il-mute">All decisions are proposals and all numbers are illustrative. Examples use an invented bank.</p>
        </section>
      </div>
    </SectionLayout>
  );
}
