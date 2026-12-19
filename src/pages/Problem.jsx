import PlatformSimulation from './PlatformSimulation.jsx';
import {
  Link,
  Navigate,
  NavLink,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { Breadcrumb } from '../Breadcrumb.jsx';
import { useHinglish } from '../useLang.js';
import sections from '../data/platformV3.json';
import walks from '../data/platformWalks.json';
import './problem.css';

const url = (i) => (i ? '/problem/' + i : '/problem');
const figures = sections.flatMap((section, chapter) =>
  section.blocks
    .filter((b) => b.figure)
    .map(({ figure }) => ({ figure, chapter })),
);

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
        <Link to="/problem#diagrams">
          {hi ? 'Saare diagrams' : 'All diagrams'} →
        </Link>
      </div>
    </section>
  );
}

function Block({ block, hi }) {
  const { heading, level, items, code, table, figure, caption, text } = block;
  if (heading) return level === 2 ? <h2>{heading}</h2> : <h3>{heading}</h3>;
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
              <tr key={i}>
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

export default function Problem() {
  const { chapter } = useParams();
  const hi = useHinglish();
  const navigate = useNavigate();
  const n = Number(chapter || 0);
  if (!sections[n] || (chapter && String(n) !== chapter))
    return <Navigate to="/problem" replace />;
  const title = (i) => (i === 0 && hi ? 'Ek nazar mein' : sections[i].title);
  const label = hi ? 'Chapter chunein' : 'Choose a chapter';
  return (
    <div className="wrap">
      <Breadcrumb>
        <Link to="/">Home</Link> › <Link to="/problem">Problem</Link> ›
        Enterprise AI Platform V3{n > 0 ? ' · ' + n : ''}
      </Breadcrumb>
      <div className="problem-reader">
        <nav aria-label={label}>
          {sections.map((s, i) => (
            <NavLink key={i} end to={url(i)}>
              {title(i)}
            </NavLink>
          ))}
        </nav>
        <main key={n}>
          <label className="problem-select">
            {label}
            <select
              value={n}
              onChange={(e) => navigate(url(Number(e.target.value)))}
            >
              {sections.map((s, i) => (
                <option key={i} value={i}>
                  {title(i)}
                </option>
              ))}
            </select>
          </label>
          <small>
            Banking Copilot · V3.0 · 19 Dec 2026 ·{' '}
            {hi ? 'Approval baaki hai' : 'Proposed for review'}
          </small>
          <h1 className="page">{n ? title(n) : 'Enterprise AI Platform V3'}</h1>
          {!n && (
            <>
              <p className="lead">
                {hi
                  ? 'Bank ki paanch teams ek hi AI assistant kaise use karein jab har team ki files, permissions aur approvals alag hain?'
                  : 'How can five banking teams share one AI assistant while keeping control of their own data, permissions and approvals?'}
              </p>
              <div className="problem-links">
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
              </div>
              <DiagramIndex hi={hi} />
            </>
          )}
          {sections[n].blocks.map((block, i) => (
            <Block key={i} block={block} hi={hi} />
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
  );
}
