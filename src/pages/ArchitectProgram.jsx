import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { LINKS, PHASES } from '../data/architectProgram.js';

function Module({ item }) {
  return <li>
    <div><small>{item.code}</small> <b>{item.title}</b>{item.note && <em>{item.note}</em>}</div>
    <div className="program-links">
      {item.links.length
        ? item.links.map(key => <Link key={key} to={LINKS[key][0]}>{LINKS[key][1]}</Link>)
        : <span>No lesson in the app yet</span>}
    </div>
  </li>;
}

export default function ArchitectProgram() {
  return (
    <main className="wrap learning-paths program">
      <Breadcrumb><Link to="/">Home</Link> › <Link to="/paths">Learning paths</Link> › 12-week AI architect program</Breadcrumb>
      <h1 className="page">12-week AI architect program</h1>
      <p className="lead">Four phases, from business discovery to a principal architect mock interview. Links open the closest existing lesson, which may cover only part of a module.</p>
      <p className="learning-note">At five study days a week this is about two modules a day plus the weekly assignment. With less than two hours a day, plan on 16 to 18 weeks.</p>
      {PHASES.map(phase => <section key={phase.title}>
        <h2>{phase.title}</h2>
        {phase.weeks.map(week => <details className="learning-route" key={week.n} open={week.n === 1}>
          <summary><b>Week {week.n} · {week.title}</b><span>{week.modules.length} modules</span></summary>
          <p>{week.goal}</p>
          <ul>{week.modules.map(item => <Module key={item.code} item={item} />)}</ul>
          <div className="program-task">
            <b>{week.n === 12 ? 'Final assignment' : 'Practical assignment'}</b>
            <p>{week.assignment}</p>
            {week.tighten && <p><b>Before you start:</b> {week.tighten}</p>}
          </div>
        </details>)}
      </section>)}
    </main>
  );
}
