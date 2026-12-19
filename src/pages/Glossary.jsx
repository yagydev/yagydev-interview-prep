import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useHinglish } from '../useLang.js';
import { jargonModules, jargonCount } from '../data/jargon.js';
import { JARGON_STORIES } from '../data/jargonStories.js';
import { glossary, patterns, termId } from '../data.js';

const items = glossary.map(([t, d], i) => ({ t, d, used: patterns.filter(p => p.terms.includes(i)) })).sort((a, b) => a.t.localeCompare(b.t));

// highlight the module's own terms inside its story so the word and the situation stick together
function lit(text, terms) {
  const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const list = [...new Set(terms.map((t) => t.replace(/\s*\(.*\)$/, '')))].filter(Boolean).sort((a, b) => b.length - a.length);
  const parts = [];
  const re = new RegExp('(^|[^A-Za-z0-9])(' + list.map(esc).join('|') + ')(?![A-Za-z0-9])', 'gi');
  let last = 0, m;
  while ((m = re.exec(text))) {
    const term = m[2];
    // short terms (CAP, Index, Pod) match case-sensitively so ordinary words are not marked
    const exact = list.includes(term);
    if (!exact && term.length <= 5) { re.lastIndex = m.index + m[1].length + term.length; continue; }
    const start = m.index + m[1].length;
    parts.push(text.slice(last, start), <mark key={start} className="gl-hit">{term}</mark>);
    last = start + term.length;
  }
  parts.push(text.slice(last));
  return parts;
}

const THEMES = [
  [1, 4, 'Foundations', 'Buniyaad'],
  [5, 9, 'Data and messaging', 'Data aur messaging'],
  [10, 12, 'APIs and security', 'API aur security'],
  [13, 17, 'Cloud and delivery', 'Cloud aur delivery'],
  [18, 22, 'Java, Spring and web', 'Java, Spring aur web'],
  [23, 31, 'LLMs, RAG and agents', 'LLM, RAG aur agents'],
  [32, 40, 'AI platform and leadership', 'AI platform aur leadership'],
];
const KEY = 'jargon-known-v1';
const readKnown = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch { return new Set(); } };
const kid = (n, term) => n + ':' + term;

function TermCard({ r, n, hi, known, toggle, test }) {
  const [shown, setShown] = useState(false);
  const hidden = test && !shown;
  return (
    <article className={'tj-card' + (known ? ' is-known' : '') + (hidden ? ' is-hidden' : '')}>
      <header>
        <h3>{r.term}</h3>
        <button type="button" className="tj-got" aria-pressed={known} onClick={() => toggle(kid(n, r.term))} title={hi ? 'Mujhe aa gaya' : 'Mark as learned'}>
          {known ? '✓' : '○'}<span>{hi ? ' Aa gaya' : ' Got it'}</span>
        </button>
      </header>
      <div className="tj-body" onClick={() => test && setShown(true)} role={hidden ? 'button' : undefined} tabIndex={hidden ? 0 : undefined}
        onKeyDown={(e) => { if (hidden && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setShown(true); } }}>
        {hi && <p className="tj-hi">{r.hi}</p>}
        <p className="tj-en">{r.en}</p>
        <p className="tj-ex"><span>{hi ? 'Example' : 'Example'}</span>{r.ex}</p>
        {hidden && <em className="tj-tap">{hi ? 'Pehle khud batao, phir tap karo' : 'Say it first, then tap to reveal'}</em>}
      </div>
    </article>
  );
}

function Jargon({ f, hi }) {
  const q = f.trim().toLowerCase();
  const { hash } = useLocation();
  const [known, setKnown] = useState(readKnown);
  const [test, setTest] = useState(false);
  const [open, setOpen] = useState({});
  const toggle = (id) => setKnown((k) => {
    const n = new Set(k); n.has(id) ? n.delete(id) : n.add(id);
    try { localStorage.setItem(KEY, JSON.stringify([...n])); } catch { /* storage may be off */ }
    return n;
  });
  const mods = jargonModules
    .map((m) => ({ ...m, rows: m.rows.filter((r) => !q || (r.term + ' ' + r.hi + ' ' + r.en + ' ' + r.ex + ' ' + m.title).toLowerCase().includes(q)) }))
    .filter((m) => m.rows.length);
  const doneIn = (m) => m.rows.filter((r) => known.has(kid(m.n, r.term))).length;
  const total = [...known].filter((k) => jargonModules.some((m) => k.startsWith(m.n + ':'))).length;
  const isOpen = (m) => !!q || !!open[m.id];
  // a link like #tj-7 (sidebar, overview card, next problem) opens that module
  useEffect(() => {
    const id = decodeURIComponent((hash || '').slice(1));
    if (/^tj-\d+$/.test(id)) { setOpen((o) => ({ ...o, [id]: true })); setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60); }
  }, [hash]);
  const go = (id) => (e) => { e.preventDefault(); setOpen((o) => ({ ...o, [id]: true })); history.replaceState(null, '', '#' + id); setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); };
  const allOpen = jargonModules.every((m) => open[m.id]);
  const pct = Math.round((100 * total) / jargonCount);
  return (
    <>
      <p className="lead">
        {hi
          ? `${jargonModules.length} modules aur ${jargonCount} jargon terms. Har term mein Hinglish matlab, professional English definition aur ek chhota example hai. Examples illustrative hain, kisi asli bank ka implementation nahi.`
          : `${jargonModules.length} modules and ${jargonCount} jargon terms, each with a Hinglish meaning, a professional English definition and a small example. Examples are illustrative, not an actual bank implementation.`}
      </p>
      <div className="tj-bar" role="group" aria-label={hi ? 'Progress aur tools' : 'Progress and tools'}>
        <div className="tj-prog" aria-live="polite">
          <b>{total} / {jargonCount}</b> {hi ? 'terms aa gaye' : 'terms learned'}
          <i style={{ '--p': pct + '%' }} aria-hidden="true" />
        </div>
        <button type="button" aria-pressed={test} onClick={() => setTest((t) => !t)}>{hi ? 'Khud ko test karo' : 'Test yourself'}</button>
        <button type="button" onClick={() => setOpen(allOpen ? {} : Object.fromEntries(jargonModules.map((m) => [m.id, true])))}>{allOpen ? (hi ? 'Sab band karo' : 'Collapse all') : (hi ? 'Sab kholo' : 'Expand all')}</button>
        {total > 0 && <button type="button" onClick={() => { setKnown(new Set()); try { localStorage.removeItem(KEY); } catch { /* ignore */ } }}>{hi ? 'Progress reset' : 'Reset progress'}</button>}
      </div>
      {!q && (
        <>
          <div className="gl-real">
            <b>{hi ? 'Ek hi kahani, 40 chapter' : 'One story across all 40 modules'}</b>
            <p>{hi
              ? 'Asha ek bank ka Banking Copilot banati hai. Har module ek asli masle se shuru hota hai, aur uska hal agle masle tak le jaata hai. Kahani padho, highlight kiye terms pehchano, aur "Agla masla" par chalte jao.'
              : 'Asha builds a Banking Copilot for a bank. Each module starts from a real problem, and its fix leads into the next one. Read the story, spot the highlighted terms, and keep following “Next problem”.'}</p>
          </div>
          {THEMES.map(([a, b, en, h]) => (
            <section key={en} className="tj-theme">
              <h2>{hi ? h : en} <small>TJ{String(a).padStart(2, '0')}–TJ{String(b).padStart(2, '0')}</small></h2>
              <div className="tj-grid">
                {jargonModules.filter((m) => m.n >= a && m.n <= b).map((m) => (
                  <a key={m.id} href={'#' + m.id} className={'tj-tile' + (doneIn(m) === m.rows.length ? ' is-done' : '')} onClick={go(m.id)}>
                    <span>TJ{String(m.n).padStart(2, '0')}</span>
                    <b>{m.title}</b>
                    <small>{doneIn(m)} / {m.rows.length} {hi ? 'aa gaye' : 'learned'}</small>
                    <i style={{ '--p': (100 * doneIn(m)) / m.rows.length + '%' }} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
      {mods.map((m) => (
        <section key={m.id} id={m.id} className="gl-mod tj-mod">
          <h2 className="sec">
            <button type="button" className="tj-head" aria-expanded={isOpen(m)} aria-controls={m.id + '-body'} onClick={() => setOpen((o) => ({ ...o, [m.id]: !o[m.id] }))}>
              <span className="tj-chev" aria-hidden="true">{isOpen(m) ? '▾' : '▸'}</span>
              <span>TJ{String(m.n).padStart(2, '0')} · {m.title}</span>
              <small>{doneIn(m)} / {m.rows.length}</small>
            </button>
          </h2>
          {isOpen(m) && (
            <div id={m.id + '-body'}>
              <p className="gl-story"><b>{hi ? 'Kahani: ' : 'Story: '}</b>{hi ? m.storyHi : m.storyEn}</p>
              {JARGON_STORIES[m.n] && !q && (
                <div className="gl-real">
                  <b>{hi ? 'Asha ki kahani' : 'Asha’s story'}</b>
                  <p>{lit(JARGON_STORIES[m.n][hi ? 'hi' : 'en'], m.rows.map((r) => r.term))}</p>
                  <p className="gl-rem"><b>{hi ? 'Yaad rakho: ' : 'Remember: '}</b>{JARGON_STORIES[m.n].rem}</p>
                </div>
              )}
              <div className="tj-cards">
                {m.rows.map((r) => <TermCard key={r.term} r={r} n={m.n} hi={hi} known={known.has(kid(m.n, r.term))} toggle={toggle} test={test} />)}
              </div>
              <p className="gl-next">
                {m.n > 1 ? <a href={'#tj-' + (m.n - 1)} onClick={go('tj-' + (m.n - 1))}>← {hi ? 'Pichhla' : 'Previous'}: {jargonModules[m.n - 2].title}</a> : <span />}
                {m.n < jargonModules.length && <a href={'#tj-' + (m.n + 1)} onClick={go('tj-' + (m.n + 1))}>{hi ? 'Agla masla' : 'Next problem'}: {jargonModules[m.n].title} →</a>}
              </p>
            </div>
          )}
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
