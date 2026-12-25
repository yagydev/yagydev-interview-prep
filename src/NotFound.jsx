import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

const GO = [
  ['/masterclass/interview', 'Interview question bank', '247 questions with architect answers'],
  ['/lab', 'Labs', '18 interactive labs'],
  ['/book', 'The Poster Book', 'Chapters and posters'],
  ['/patterns', 'Design patterns', '47 patterns with diagrams'],
  ['/glossary', 'Glossary', 'Plain-word terms and jargon'],
  ['/sprint', '15-day plan', 'A day-by-day study plan'],
];

export default function NotFound() {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  useEffect(() => { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); return () => m.remove(); }, []);
  return (
    <div className="wrap nf-page">
      <h1 className="page">Page not found</h1>
      <p className="lead">There is nothing at <code>{pathname}</code>. The link may be old or mistyped. Search for what you wanted, or jump to a main section.</p>
      <form role="search" className="nf-search" onSubmit={e => { e.preventDefault(); if (q.trim()) nav('/search?q=' + encodeURIComponent(q.trim())); }}>
        <input className="search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search everything" aria-label="Search everything" />
        <button type="submit">Search</button>
      </form>
      <div className="nf-grid">
        {GO.map(([to, t, d]) => <Link key={to} to={to}><b>{t}</b><span>{d}</span></Link>)}
      </div>
      <p><Link to="/">← Back to the home page</Link></p>
    </div>
  );
}
