import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router-dom';
import { slug, story, IMG } from './dataCore.js';
import Flow from './Flow.jsx';

let flowN = 0;

const text = c => (Array.isArray(c) ? c.map(text).join('') : typeof c === 'string' ? c : c?.props ? text(c.props.children) : '');
function H3({ children, idPrefix = '' }) {
  const t = text(children);
  const cls = /watch out/i.test(t) ? 'trap' : /real example/i.test(t) ? 'ex' : /interview|say it/i.test(t) ? 'iv' : '';
  return <h3 id={idPrefix + slug(t)} className={cls}>{children}</h3>;
}
function Journey() {
  return <ol className="journey">{story.filter(c => c.num).map(c => <li key={c.id}><b>{c.num}</b><Link to={'/story/' + c.id}>{c.title}</Link></li>)}</ol>;
}
const components = (idPrefix, mermaid, h2ids) => ({
  ...(mermaid ? { pre: ({ children }) => { const c = Array.isArray(children) ? children[0] : children; const cls = (c && c.props && c.props.className) || ''; return /language-mermaid/.test(cls) ? <Flow code={text(c.props.children).trim()} id={'md' + ++flowN} /> : <pre>{children}</pre>; } } : {}),
  h3: ({ children }) => <H3 idPrefix={idPrefix}>{children}</H3>,
  ...(h2ids ? { h2: ({ children }) => <h2 id={idPrefix + slug(text(children))}>{children}</h2> } : {}),
  img: ({ src, alt }) => <img src={src?.startsWith('/img/') ? IMG + src.slice(5) : src} alt={alt} loading="lazy" decoding="async" />,
  table: ({ children }) => <div className="tbl"><table>{children}</table></div>,
  a: ({ href, children }) => href?.startsWith('/') ? <Link to={href}>{children}</Link> : <a href={href} target="_blank" rel="noreferrer">{children}</a>,
  p: ({ children }) => text(children).trim() === '::journey::' ? <Journey /> : <p>{children}</p>,
});
export default function Markdown({ md, idPrefix = '', mermaid = false, h2ids = false }) {
  return <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]} components={components(idPrefix, mermaid, h2ids)}>{md}</ReactMarkdown></div>;
}
