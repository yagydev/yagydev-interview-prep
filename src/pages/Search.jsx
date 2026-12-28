import { Link, useLocation } from 'react-router-dom';
import { search } from '../dataSearch.js';

function hl(s, q) {
  const w = q.trim().split(/\s+/).filter(Boolean).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!w.length) return s;
  const re = new RegExp('(' + w.join('|') + ')', 'ig');
  return s.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function Search() {
  const q = new URLSearchParams(useLocation().search).get('q') || '';
  const hits = search(q);
  return (
    <div className="wrap">
      <h1 className="page">Search: {q}</h1>
      <p className="lead">{hits.length ? `${hits.length}${hits.length === 60 ? '+' : ''} results across the labs, book, interview kit, Problem pages, patterns, story and glossary.` : 'No results. Try a shorter word, such as "cache", "saga" or "token".'}</p>
      <div className="hits">{hits.map((h, i) => <Link className="hit" key={i} to={h.href}><small>{h.kind}</small><b>{hl(h.title, q)}</b><p>{hl(h.snip, q)}</p></Link>)}</div>
    </div>
  );
}
