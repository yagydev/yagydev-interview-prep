import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useHinglish } from '../useLang.js';
import { jargonModules, jargonCount } from '../data/jargon.js';
import { glossary, patterns, termId } from '../data.js';

const items = glossary.map(([t, d], i) => ({ t, d, used: patterns.filter(p => p.terms.includes(i)) })).sort((a, b) => a.t.localeCompare(b.t));

function Jargon({ f, hi }) {
  const q = f.trim().toLowerCase();
  const mods = jargonModules
    .map((m) => ({ ...m, rows: m.rows.filter((r) => !q || (r.term + ' ' + r.hi + ' ' + r.en + ' ' + r.ex + ' ' + m.title).toLowerCase().includes(q)) }))
    .filter((m) => m.rows.length);
  return (
    <>
      <p className="lead">
        {hi
          ? `${jargonModules.length} modules aur ${jargonCount} jargon terms: har term ka Hinglish matlab, professional English definition aur ek chhota practical example. Sab examples illustrative hain, kisi asli bank ka implementation nahi.`
          : `${jargonModules.length} modules and ${jargonCount} jargon terms, each with a Hinglish meaning, a professional English definition and a small practical example. All examples are illustrative, not actual bank implementations.`}
      </p>
      {mods.map((m) => (
        <section key={m.id} id={m.id} className="gl-mod">
          <h2 className="sec">TJ{String(m.n).padStart(2, '0')} · {m.title}</h2>
          <p className="gl-story"><b>{hi ? 'Kahani: ' : 'Story: '}</b>{hi ? m.storyHi : m.storyEn}</p>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>{hi ? 'Jargon' : 'Term'}</th>{hi && <th>Hinglish matlab</th>}<th>{hi ? 'Professional English meaning' : 'Meaning'}</th><th>{hi ? 'Chhota example' : 'Example'}</th></tr></thead>
              <tbody>{m.rows.map((r) => <tr key={r.term}><td><b>{r.term}</b></td>{hi && <td>{r.hi}</td>}<td>{r.en}</td><td>{r.ex}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      ))}
      {mods.length === 0 && <p className="lead">{hi ? `“${f}” se koi term match nahi hua.` : `No jargon term matches “${f}”.`}</p>}
      <section className="gl-mod">
        <h2 className="sec">{hi ? 'Interview mein kaise batayein' : 'Interview approach'}</h2>
        <p>{hi
          ? 'Pehle business problem batao, phir definition, design choice, ek practical example, failure handling aur trade-off. Jargon bina uski relevance samjhaye mat bolo.'
          : 'Explain the business problem, definition, design choice, practical example, failure handling and trade-off. Avoid using jargon without explaining its relevance.'}</p>
      </section>
    </>
  );
}

export default function Glossary() {
  const [params, setParams] = useSearchParams();
  const hi = useHinglish();
  const view = params.get('view') === 'jargon' ? 'jargon' : 'terms';
  const pick = (v) => setParams(v === 'jargon' ? { view: 'jargon' } : {}, { replace: true });
  const [f, setF] = useState('');
  const q = f.toLowerCase();
  const list = items.filter(x => !q || x.t.toLowerCase().includes(q) || x.d.toLowerCase().includes(q));
  const letters = [...new Set(items.map(x => x.t[0].toUpperCase()))];
  return (
    <div className="wrap two">
      <aside className="side">{view === 'jargon'
        ? <><h4>{hi ? 'Modules' : 'Modules'}</h4>{jargonModules.map(m => <a key={m.id} href={'#' + m.id}>TJ{String(m.n).padStart(2, '0')} {m.title}</a>)}</>
        : <><h4>Jump to letter</h4>{letters.map(l => <a key={l} href={'#' + termId(items.find(x => x.t[0].toUpperCase() === l).t)}>{l}</a>)}</>}</aside>
      <main>
        <h1 className="page">Glossary</h1>
        <div className="gl-tabs" role="tablist" aria-label="Glossary views">
          <button type="button" role="tab" aria-selected={view === 'terms'} onClick={() => pick('terms')}>{hi ? 'Plain-word terms' : 'Plain-word terms'} · {items.length}</button>
          <button type="button" role="tab" aria-selected={view === 'jargon'} onClick={() => pick('jargon')}>{hi ? 'Jargon masterclass' : 'Jargon masterclass'} · {jargonCount}</button>
        </div>
        {view === 'terms' && <p className="lead">{items.length} technical terms in plain words. Each one links to the patterns where it is used.</p>}
        <input className="search" style={{ width: '100%', maxWidth: 420, marginBottom: 16 }} type="search" placeholder={view === 'jargon' ? 'Filter jargon, e.g. saga' : 'Filter terms, e.g. TTL'} value={f} onChange={e => setF(e.target.value)} aria-label="Filter terms" />
        {view === 'jargon' ? <Jargon f={f} hi={hi} /> : <>
        <div className="gl">{list.map(x => <div key={x.t} id={termId(x.t)}><b>{x.t}</b><p>{x.d}</p>
          {x.used.length > 0 && <div className="used">Used in: {x.used.map(p => <Link key={p.n} to={'/patterns/' + p.n}>{p.name}</Link>)}</div>}</div>)}</div>
        {list.length === 0 && <p className="lead">No term matches “{f}”. Try the main search at the top.</p>}
        </>}
      </main>
    </div>
  );
}
