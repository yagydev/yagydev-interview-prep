import { ProblemReview, CapacityReview } from './ProblemReview.jsx';
import { SectionLayout } from './LabsLayout.jsx';
import PlatformSimulation from './PlatformSimulation.jsx';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { useHinglish } from '../useLang.js';
import sections from '../data/platformV3.json';
import walks from '../data/platformWalks.json';
import { ingestionTopics, ingestionPath } from '../data/knowledgeIngestion.js';
import { federatedTopics, federatedPath } from '../data/federatedRag.js';
import { gatewayTopics, gatewayPath } from '../data/gatewayRouting.js';
import { cellTopics, cellPath } from '../data/cellExecution.js';
import { controlPlaneTopics } from '../data/controlPlaneLab.js';
import { storyParts, storyPath } from '../data/platformStory.js';
import { evolutionPath, sections as evolutionSections } from '../data/problemEvolution.js';
import { roadmapPath, weeks, moduleCount } from '../data/roadmap.js';
import { mindsetPath, mindsetToc } from '../data/mindsetPage.js';
import { archNotes, notesPath } from '../data/archNotes.js';
import { guides, guidesPath } from '../data/guides.js';
import './problem.css';

const url = (i) => (i ? '/problem/' + i : '/problem/overview');
const figures = sections.flatMap((section, chapter) =>
  section.blocks
    .filter((b) => b.figure)
    .map(({ figure }) => ({ figure, chapter })),
);

// Link to the same blocks shown in the reader, including diagrams and individual decisions.
const tableTitles = {
  Domain: 'Domain responsibilities',
  Component: 'Platform inventory',
  Layer: 'Layers and responsibilities',
  'MCP group': 'Tool groups',
  Boundary: 'Threats and controls',
  Signal: 'Signals and responses',
  Failure: 'Failure scenarios',
  Activity: 'Ownership matrix',
  Phase: 'Roadmap phases',
  'Gateway deployment': 'Gateway deployment',
  'Design item': 'Ingestion design',
};
function chapterGroups(lang) {
  const v3 = {
    tag: 'V3',
    heading: 'Enterprise AI Platform V3',
    name: lang === 'hi' ? 'Ek nazar mein' : 'Overview',
    to: '/problem/overview',
    secs: sections
      .map(({ title }, i) => [
        'chapter-' + i,
        title.replace(/^\d+\s+/, ''),
        url(i),
      ])
      .slice(1),
  };
  const cp = {
    tag: 'V5.02',
    heading: 'V5.02 · Centralized AI control plane',
    name: lang === 'hi' ? 'Saare sections' : 'All sections',
    to: '/problem/control-plane',
    secs: controlPlaneTopics.map(({ id, title }) => [id, title]),
  };
  const story = {
    tag: 'Story',
    heading: 'The complete story · V3 to V5.06',
    name: lang === 'hi' ? 'Poori kahani' : 'Read the story',
    to: storyPath,
    secs: storyParts.map(({ id, label }, i) => [id, label]),
  };
  const evolution = {
    tag: 'V3 to V5.06',
    heading: 'The combined view',
    name: lang === 'hi' ? 'Sab versions ek jagah' : 'All versions in one view',
    to: evolutionPath,
    secs: evolutionSections,
  };
  const home = {
    tag: 'Start',
    heading: 'Start here',
    name: lang === 'hi' ? 'Sabse zaroori topics' : 'The most-asked topics',
    to: '/problem',
    secs: [],
  };
  const mindset = {
    tag: 'Mindset',
    heading: 'Architecture mindset',
    name: 'How an architect thinks',
    to: mindsetPath,
    secs: mindsetToc.map(({ id, title }) => [id, title, mindsetPath + '#' + id]),
  };
  const roadmap = {
    tag: 'Roadmap',
    heading: 'Study roadmap',
    name: '12 weeks, ' + moduleCount + ' modules',
    to: roadmapPath,
    secs: weeks.map((w) => ['w' + w.n, 'Week ' + w.n + ' · ' + w.title, roadmapPath + '/' + w.n]),
  };
  const guidesGroup = {
    tag: 'Guides',
    heading: 'Decision guides',
    name: guides.length + ' guides beyond the build',
    to: guidesPath,
    secs: guides.map(({ id, title }) => [id, title, guidesPath + '/' + id]),
  };
  const notes = {
    tag: 'Notes',
    heading: 'Architecture notes',
    name: lang === 'hi' ? 'Architecture notes' : 'Security, resiliency and GenAI',
    to: notesPath,
    secs: archNotes.map(({ id, title }) => [id, title, notesPath + '/' + id]),
  };
  return [home, mindset, roadmap, guidesGroup, evolution, notes, v3, story, cp, {
    tag: 'V5.03',
    heading: 'V5.03 · Enterprise cell-based execution',
    name: lang === 'hi' ? 'Saare sections' : 'All sections',
    to: cellPath,
    secs: cellTopics.map(({ id, title }) => [id, title]),
  }, {
    tag: 'V5.04',
    heading: 'V5.04 · API gateway, BFF and intelligent routing',
    name: lang === 'hi' ? 'Saare sections' : 'All sections',
    to: gatewayPath,
    secs: gatewayTopics.map(({ id, title }) => [id, title]),
  }, {
    tag: 'V5.05',
    heading: 'V5.05 · Enterprise federated RAG',
    name: lang === 'hi' ? 'Saare sections' : 'All sections',
    to: federatedPath,
    secs: federatedTopics.map(({ id, title }) => [id, title]),
  }, {
    tag: 'V5.06',
    heading: 'V5.06 · Knowledge ingestion and document lifecycle',
    name: lang === 'hi' ? 'Saare sections' : 'All sections',
    to: ingestionPath,
    secs: ingestionTopics.map(({ id, title }) => [id, title]),
  }];
}
export const navigation = { en: chapterGroups('en'), hi: chapterGroups('hi') };

function DiagramIndex({ hi }) {
  const lang = hi ? 'hi' : 'en';
  return (
    <section id="diagrams">
      <h2>{hi ? 'Diagram aur unki kahaniyan' : 'Diagram walkthroughs'}</h2>
      <p>
        {hi
          ? 'Banking ke in examples mein dekho ki har component kyun chahiye aur failure par design kaise test karein.'
          : 'Explore each component’s role and test the design against a failure in these illustrative banking cases.'}
      </p>
      <div className="pw-index">
        {figures.map(({ figure, chapter }) => (
          <Link key={figure} to={url(chapter) + '#figure-' + figure}>
            <b>{String(figure).padStart(2, '0')}</b>
            {walks[figure].title[lang]}
          </Link>
        ))}
      </div>
    </section>
  );
}

function DiagramWalk({ figure, caption, hi }) {
  const lang = hi ? 'hi' : 'en';
  const guide = walks[figure];
  const src = '/platform-figures/v3/' + figure + '.png';
  return (
    <section
      id={'figure-' + figure}
      className="pw-guide"
      lang={hi ? 'hi-Latn' : 'en'}
    >
      <h2>
        {figure} · {guide.title[lang]}
      </h2>
      <p className="problem-summary">
        <strong>
          {hi
            ? 'Bank mein dikkat kya hai?'
            : 'What problem does the bank face?'}
        </strong>
        {guide.story[lang]}
      </p>
      <p className="ps-hint">
        {hi
          ? 'Simulation · Highlight follow karne ke liye Chalao dabao, ya kisi box ya arrow ko chuno.'
          : 'Simulation · Press Play to follow the highlight, or select a component or message in the diagram.'}
      </p>
      <PlatformSimulation
        figure={figure}
        guide={guide}
        src={src}
        caption={caption}
        hi={hi}
      />
      <h3>
        {hi
          ? 'Flow samjho · Har component kya karta hai aur kyun'
          : 'Follow the flow · What each component does and why'}
      </h3>
      <ol id={'steps-' + figure}>
        {guide.steps.map((step, i) => (
          <li key={i}>
            <strong>{step.component}</strong>
            {step[lang]}
          </li>
        ))}
      </ol>
      <p className="pw-check">
        <strong>
          {hi
            ? 'Architect ka test · Agar kuch fail ho jaaye?'
            : 'Architect’s test · What happens when something fails?'}
        </strong>
        {guide.check[lang]}
      </p>
      <div className="pw-actions">
        <Link to={'#figure-' + figure}>
          ↑ {hi ? 'Diagram par lautain' : 'Back to diagram'}
        </Link>
        <Link to="/problem/overview#diagrams">
          {hi ? 'Saare diagrams' : 'All diagrams'} →
        </Link>
      </div>
    </section>
  );
}

function Block({ block, hi, id, decisions }) {
  const { heading, level, items, code, table, figure, caption, text } = block;
  if (heading)
    return level === 2 ? (
      <h2 id={id}>{heading}</h2>
    ) : (
      <h3 id={id}>{heading}</h3>
    );
  if (items)
    return (
      <ul>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  if (code)
    return (
      <pre tabIndex={0}>
        <code>{code}</code>
      </pre>
    );
  if (table)
    return (
      <div
        id={id}
        className="problem-table"
        role="region"
        aria-label={table[0].join(', ')}
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              {table[0].map((x, i) => (
                <th scope="col" key={i}>
                  {x}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.slice(1).map(([first, ...cells], i) => (
              <tr id={decisions ? 'adr-' + (i + 1) : undefined} key={i}>
                <th scope="row">{first}</th>
                {cells.map((x, j) => (
                  <td key={j}>{x}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  if (figure) return <DiagramWalk figure={figure} caption={caption} hi={hi} />;
  const line = hi && block.hi ? block.hi : text;
  return (
    <p className={block.hi ? 'problem-summary' : ''}>
      {line.split(/(https:\/\/[^\s]+)/g).map((part, i) =>
        part.startsWith('https://') ? (
          <a key={i} href={part}>
            {part}
          </a>
        ) : (
          part
        ),
      )}
    </p>
  );
}

export default function Problem({ overview = false }) {
  const { chapter: param } = useParams();
  const chapter = overview ? undefined : param;
  const hi = useHinglish();

  const n = Number(chapter || 0);
  if (
    (n === 0 && chapter) ||
    !sections[n] ||
    (chapter && String(n) !== chapter)
  )
    return <Navigate to="/problem/overview" replace />;
  const title = (i) => (i === 0 && hi ? 'Ek nazar mein' : sections[i].title);
  const label = hi ? 'Chapter chunein' : 'Choose a chapter';
  return (
    <SectionLayout
      groups={navigation[hi ? 'hi' : 'en']}
      storageKey="problem-side"
      title="Problem"
      picker={label}
      sectionPicker={hi ? 'Section chunein' : 'Choose a section'}
    >
      <div className="wrap">
        <Breadcrumb>
          <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> ›{' '}
          Enterprise AI Platform V3{n > 0 ? ' · ' + n : ''}
        </Breadcrumb>
        <div className="problem-reader">
          <main key={n}>
            <small>
              Banking Copilot · V3.0 · 19 Dec 2026 ·{' '}
              {hi ? 'Approval baaki hai' : 'Proposed for review'}
            </small>
            <h1 className="page">
              {n ? title(n) : 'Enterprise AI Platform V3'}
            </h1>
            <ProblemReview id={'v3-' + n} hi={hi} />
            {!n && (
              <>
                <p className="lead">
                  {hi
                    ? 'Bank ki paanch teams ek hi AI assistant kaise use karein jab har team ki files, permissions aur approvals alag hain?'
                    : 'How can five banking teams share one AI assistant while keeping control of their own data, permissions and approvals?'}
                </p>
                <div className="problem-links">
                  <Link to={evolutionPath}>
                    V3 to V5.06 in one view: what changed and why →
                  </Link>
                  <Link to="/problem/1">
                    {hi ? 'Master diagram dekhein' : 'Master architecture'} →
                  </Link>
                  <Link to="/problem/4">
                    {hi ? 'Chaar gateways' : 'Four gateways'} →
                  </Link>
                  <Link to="/problem/13">
                    {hi ? 'Request ka safar' : 'End-to-end workflows'} →
                  </Link>
                  <Link to="/problem/17">
                    {hi ? '35 faisle' : '35 decision records'} →
                  </Link>
                  <Link to="/problem/control-plane">
                    V5.02 Centralized control plane →
                  </Link>
                  <Link to={cellPath}>
                    V5.03 Enterprise cell-based execution →
                  </Link>
                  <Link to={gatewayPath}>
                    V5.04 API gateway, BFF and intelligent routing →
                  </Link>
                  <Link to={federatedPath}>
                    V5.05 Enterprise federated RAG →
                  </Link>
                  <Link to={ingestionPath}>
                    V5.06 Knowledge ingestion and document lifecycle →
                  </Link>
                </div>
                <CapacityReview hi={hi} />
                <DiagramIndex hi={hi} />
              </>
            )}
            {sections[n].blocks.map((block, i) => (
              <Block
                key={i}
                id={'part-' + i}
                decisions={n === 17}
                block={block}
                hi={hi}
              />
            ))}
            <div className="problem-links">
              {n > 0 && <Link to={url(n - 1)}>← {title(n - 1)}</Link>}
              {n + 1 < sections.length && (
                <Link to={url(n + 1)}>{title(n + 1)} →</Link>
              )}
            </div>
          </main>
        </div>
      </div>
    </SectionLayout>
  );
}
