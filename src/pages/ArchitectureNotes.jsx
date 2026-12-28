import { Link, Navigate, useParams } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import Markdown from '../Markdown.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { archNotes, notesPath } from '../data/archNotes.js';
import './problem.css';

export default function ArchitectureNotes() {
  const { id } = useParams();
  const note = id && archNotes.find((n) => n.id === id);
  if (id && !note) return <Navigate to={notesPath} replace />;
  const at = note ? archNotes.indexOf(note) : -1;
  return (
    <SectionLayout groups={navigation.en} storageKey="problem-side" title="Problem" picker="Choose a chapter" sectionPicker="Choose a section">
      <div className="wrap il an" style={{ overflowWrap: 'anywhere' }}>
        <Breadcrumb>
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> ›{' '}
          {note ? <><Link to={notesPath}>Architecture notes</Link> › {note.title}</> : 'Architecture notes'}
        </Breadcrumb>
        {!note ? (
          <>
            <header className="il-hero">
              <small>Principal Architect · Study notes</small>
              <h1 className="page">Architecture notes: security, resiliency and GenAI decisions</h1>
              <p className="lead">
                Five notes on the same material, from a five-minute cheat sheet to the full master notes. Each answers
                when to use a pattern, what problem it solves, when not to use it and how to prove it works.
              </p>
              <p className="il-mute">
                Reference learning notes, not a certified production design. Examples and numbers are hypothetical.
              </p>
            </header>
            <ol className="an-list">
              {archNotes.map((n, i) => (
                <li key={n.id}>
                  <Link to={notesPath + '/' + n.id}>
                    <span className="an-n">{i + 1}</span>
                    <span>
                      <b>{n.title}</b>
                      <small>{n.level} · {n.time} · {n.use}</small>
                      <em>{n.summary}</em>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
            <p className="il-mute">
              New to the topic? Read them in order. Short on time: the cheat sheet, then the failure playbook. These notes
              extend the <Link to="/problem/evolution">V3 to V5.06 view</Link>.
            </p>
          </>
        ) : (
          <article>
            <header className="il-hero">
              <small>{note.level} · {note.time}</small>
              <h1 className="page">{note.title}</h1>
              <p className="lead">{note.summary}</p>
            </header>
            <details className="an-toc" open={note.toc.length < 20}>
              <summary>Contents ({note.toc.length})</summary>
              <ol>
                {note.toc.map((t) => (
                  <li key={t.id}><a href={'#' + t.id} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.title}</a></li>
                ))}
              </ol>
            </details>
            <Markdown md={note.md.replace(/^# .+\n/, '').replace(/^# (?=PART )/gm, '## ')} mermaid h2ids />
            <nav className="an-step" aria-label="Notes">
              {at > 0 ? <Link to={notesPath + '/' + archNotes[at - 1].id}>← {archNotes[at - 1].title}</Link> : <span />}
              {at < archNotes.length - 1 && <Link to={notesPath + '/' + archNotes[at + 1].id}>{archNotes[at + 1].title} →</Link>}
            </nav>
          </article>
        )}
      </div>
    </SectionLayout>
  );
}
