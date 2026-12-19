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
import './problem.css';

const url = (i) => (i ? '/problem/' + i : '/problem');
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
  if (figure) {
    const src = '/platform-figures/v3/' + figure + '.png';
    return (
      <figure>
        <a href={src} target="_blank" rel="noreferrer">
          <img src={src} alt={caption} />
          {hi ? 'Poora diagram kholo' : 'Open full-size diagram'} ↗
        </a>
        <figcaption>{caption}</figcaption>
      </figure>
    );
  }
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
