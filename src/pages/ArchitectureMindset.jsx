import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import Markdown from '../Markdown.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { mindsetMd, mindsetToc } from '../data/mindsetPage.js';
import { notesPath } from '../data/archNotes.js';
import './problem.css';

export default function ArchitectureMindset() {
  return (
    <SectionLayout groups={navigation.en} storageKey="problem-side" title="Problem" picker="Choose a chapter" sectionPicker="Choose a section">
      <div className="wrap il an" style={{ overflowWrap: 'anywhere' }}>
        <Breadcrumb>
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> › Architecture mindset
        </Breadcrumb>
        <article>
          <header className="il-hero">
            <small>Principal AI Solution Architect · Mindset</small>
            <h1 className="page">How an architect thinks: problem first, then decisions, failure, numbers and evidence</h1>
            <p className="lead">
              The thinking behind every other page in this section. Fifteen habits, twelve pillars with the evidence each needs,
              a worked five-department case, and the tools for recording and defending a decision.
            </p>
            <p className="il-mute">Illustrative figures throughout; real targets need measurement and business agreement.</p>
          </header>
          <details className="an-toc" open>
            <summary>Contents ({mindsetToc.length})</summary>
            <ol>
              {mindsetToc.map((t) => (
                <li key={t.id}><a href={'#' + t.id} onClick={(e) => { e.preventDefault(); document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' }); }}>{t.title}</a></li>
              ))}
            </ol>
          </details>
          <Markdown md={mindsetMd} mermaid h2ids />
          <nav className="an-step" aria-label="Next">
            <Link to="/problem/evolution#ev-lens">← The 22 topics through this lens</Link>
            <Link to={notesPath}>Architecture notes: security, resiliency and GenAI →</Link>
          </nav>
        </article>
      </div>
    </SectionLayout>
  );
}
