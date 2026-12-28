import { Link, Navigate, useParams } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import Markdown from '../Markdown.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { guides, guideGroups, guidesPath } from '../data/guides.js';
import './problem.css';

export default function ArchitectureGuides() {
  const { id } = useParams();
  const guide = id && guides.find((g) => g.id === id);
  if (id && !guide) return <Navigate to={guidesPath} replace />;
  const at = guide ? guides.indexOf(guide) : -1;
  return (
    <SectionLayout groups={navigation.en} storageKey="problem-side" title="Problem" picker="Choose a chapter" sectionPicker="Choose a section">
      <div className="wrap il an" style={{ overflowWrap: 'anywhere' }}>
        <Breadcrumb>
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> ›{' '}
          {guide ? <><Link to={guidesPath}>Decision guides</Link> › {guide.title}</> : 'Decision guides'}
        </Breadcrumb>
        {!guide ? (
          <>
            <header className="il-hero">
              <small>Principal Architect · Decision guides</small>
              <h1 className="page">Decision guides: the questions beyond the build</h1>
              <p className="lead">
                Twelve short guides on what architects are asked once the design is drawn: is it worth it, which model and vendor,
                who runs it, how do we prove it, and how do we keep it safe and cheap. Each has a method, a worked example with
                invented numbers, common mistakes and interview questions.
              </p>
              <p className="il-mute">Reference learning notes, not legal or financial advice. Examples are hypothetical.</p>
            </header>
            {guideGroups.map((grp) => (
              <section key={grp.id} className="gd-group">
                <h2>{grp.name} <small>{grp.line}</small></h2>
                <ol className="an-list">
                  {guides.filter((g) => g.group === grp.id).map((g) => (
                    <li key={g.id}>
                      <Link to={guidesPath + '/' + g.id}>
                        <span className="an-n">{guides.indexOf(g) + 1}</span>
                        <span><b>{g.title}</b><small>{g.minutes} minute read</small><em>{g.summary}</em></span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
            <p className="il-mute">
              Pair them with the <Link to="/problem/roadmap">study roadmap</Link>, the <Link to="/problem/mindset">architecture mindset</Link>{' '}
              and the <Link to="/problem/notes">architecture notes</Link>.
            </p>
          </>
        ) : (
          <article>
            <header className="il-hero">
              <small>{guideGroups.find((x) => x.id === guide.group).name} · {guide.minutes} minute read</small>
              <h1 className="page">{guide.title}</h1>
              <p className="lead">{guide.summary}</p>
            </header>
            <details className="an-toc" open>
              <summary>Contents ({guide.toc.length})</summary>
              <ol>
                {guide.toc.map((t) => (
                  <li key={t.id}><a href={'#' + t.id} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.title}</a></li>
                ))}
              </ol>
            </details>
            <Markdown md={guide.md.replace(/^# .+\n/, '')} h2ids />
            <nav className="an-step" aria-label="Guides">
              {at > 0 ? <Link to={guidesPath + '/' + guides[at - 1].id}>← {guides[at - 1].title}</Link> : <span />}
              {at < guides.length - 1 && <Link to={guidesPath + '/' + guides[at + 1].id}>{guides[at + 1].title} →</Link>}
            </nav>
          </article>
        )}
      </div>
    </SectionLayout>
  );
}
