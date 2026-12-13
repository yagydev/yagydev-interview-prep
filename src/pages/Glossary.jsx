import { useState } from 'react';
import { Link } from 'react-router-dom';
import { glossary, patterns, termId } from '../data.js';

const items = glossary.map(([t, d], i) => ({ t, d, used: patterns.filter(p => p.terms.includes(i)) })).sort((a, b) => a.t.localeCompare(b.t));

export default function Glossary() {
  const [f, setF] = useState('');
  const q = f.toLowerCase();
  const list = items.filter(x => !q || x.t.toLowerCase().includes(q) || x.d.toLowerCase().includes(q));
  const letters = [...new Set(items.map(x => x.t[0].toUpperCase()))];
  return (
    <div className="wrap two">
      <aside className="side"><h4>Jump to letter</h4>{letters.map(l => <a key={l} href={'#' + termId(items.find(x => x.t[0].toUpperCase() === l).t)}>{l}</a>)}</aside>
      <main>
        <h1 className="page">Glossary</h1>
        <p className="lead">{items.length} technical terms in plain words. Each one links to the patterns where it is used.</p>
        <input className="search" style={{ width: '100%', maxWidth: 420, marginBottom: 16 }} type="search" placeholder="Filter terms, e.g. TTL" value={f} onChange={e => setF(e.target.value)} aria-label="Filter terms" />
        <div className="gl">{list.map(x => <div key={x.t} id={termId(x.t)}><b>{x.t}</b><p>{x.d}</p>
          {x.used.length > 0 && <div className="used">Used in: {x.used.map(p => <Link key={p.n} to={'/patterns/' + p.n}>{p.name}</Link>)}</div>}</div>)}</div>
        {list.length === 0 && <p className="lead">No term matches “{f}”. Try the main search at the top.</p>}
      </main>
    </div>
  );
}
