import { Link } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import Markdown from '../Markdown.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import { navigation } from './Problem.jsx';
import { storyParts as parts } from '../data/platformStory.js';
import './problem.css';

export default function PlatformStory() {
  return (
    <SectionLayout
      groups={navigation.en}
      storageKey="problem-side"
      title="Problem"
      picker="Choose a chapter"
      sectionPicker="Choose a section"
    >
      <div className="wrap il" style={{ overflowWrap: 'anywhere' }}>
        <Breadcrumb>
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> › The complete story
        </Breadcrumb>
        <header className="il-hero">
          <small>
            <Link to="/problem/overview">Enterprise AI Platform V3</Link> · V5.02 to V5.06 · Principal Architect
          </small>
          <h1 className="page">The complete story: one bank, five departments, one governed AI platform</h1>
          <p className="lead">
            Six layers of design told as one narrative: the control plane, execution cells, the gateway and router,
            federated RAG and knowledge ingestion, with every concept explained where it first matters.
          </p>
          <p className="il-mute">
            A reading summary of the pages in this section. Numbers, SLOs and costs are illustrative, and every decision
            is still a proposal.
          </p>
          <nav className="il-toc" aria-label="Chapters">
            {parts.map(({ id, label }) => (
              <button type="button" key={id} onClick={() => document.getElementById(id)?.scrollIntoView()}>
                {label}
              </button>
            ))}
          </nav>
        </header>
        {parts.map(({ id, title, body }) => (
          <section key={id} id={id}>
            <h2>{title}</h2>
            <Markdown md={body} mermaid idPrefix={id + '-'} />
          </section>
        ))}
        <p>
          Continue with <Link to="/problem/overview">V3 overview</Link>, <Link to="/problem/control-plane">V5.02</Link>,{' '}
          <Link to="/problem/cell-execution">V5.03</Link>, <Link to="/problem/gateway-routing">V5.04</Link>,{' '}
          <Link to="/problem/federated-rag">V5.05</Link> and <Link to="/problem/knowledge-ingestion">V5.06</Link>.
        </p>
      </div>
    </SectionLayout>
  );
}
