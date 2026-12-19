import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useHinglish } from '../useLang.js';
import { jargonModules, jargonCount } from '../data/jargon.js';
import { JARGON_DEEP } from '../data/jargonDeep.js';
import { JARGON_STORIES } from '../data/jargonStories.js';
import { glossary, patterns, termId } from '../dataCore.js';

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

function TermCard({ r, n, hi, known, toggle, test, allDetail }) {
  const [shown, setShown] = useState(false);
  const [more, setMore] = useState(false);
  const d = JARGON_DEEP[kid(n, r.term)];
  const showMore = !!d && (more || allDetail);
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
        {d && !hidden && (
          <button type="button" className="tj-more" aria-expanded={showMore} onClick={(e) => { e.stopPropagation(); setMore((v) => !v); }}>
            {showMore ? (hi ? '▾ Kam dikhao' : '▾ Show less') : (hi ? '▸ Detail mein samjho + asli example' : '▸ Explain in detail + real example')}
          </button>
        )}
        {showMore && !hidden && (
          <div className="tj-deep">
            <h4>{hi ? 'Detail mein' : 'In detail'}</h4>
            {hi && <p className="tj-hi">{d.hi}</p>}
            <p>{d.en}</p>
            <h4>{hi ? 'Asli example' : 'Real example'}</h4>
            {hi && <p className="tj-hi">{d.exHi}</p>}
            <p>{d.exEn}</p>
          </div>
        )}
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
  const [detail, setDetail] = useState(false);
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
        <button type="button" aria-pressed={detail} onClick={() => setDetail((v) => !v)}>{hi ? 'Detailed view' : 'Detailed view'}</button>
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
                {m.rows.map((r) => <TermCard key={r.term} r={r} n={m.n} hi={hi} known={known.has(kid(m.n, r.term))} toggle={toggle} test={test} allDetail={detail} />)}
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

const jargonIndex = new Map();
for (const m of jargonModules) for (const r of m.rows) jargonIndex.set(r.term.toLowerCase().replace(/\s*\(.*\)$/, ''), m);
const letterOf = (t) => (/[A-Za-z]/.test(t[0]) ? t[0].toUpperCase() : '#');
const ALPHA = ['#', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

function mark(text, q) {
  const w = q.trim().split(/\s+/).filter(Boolean).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!w.length) return text;
  return text.split(new RegExp('(' + w.join('|') + ')', 'ig')).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

function Terms({ q, hi }) {
  const t = q.trim().toLowerCase();
  const list = items
    .filter((x) => !t || x.t.toLowerCase().includes(t) || x.d.toLowerCase().includes(t))
    .sort((a, b) => (t ? (b.t.toLowerCase().startsWith(t) - a.t.toLowerCase().startsWith(t)) || (b.t.toLowerCase().includes(t) - a.t.toLowerCase().includes(t)) : 0) || a.t.localeCompare(b.t));
  const groups = t ? [['', list]] : ALPHA.map((l) => [l, list.filter((x) => letterOf(x.t) === l)]).filter(([, g]) => g.length);
  const present = new Set(items.map((x) => letterOf(x.t)));
  const jump = (l) => (e) => { e.preventDefault(); document.getElementById('gl-' + (l === '#' ? 'num' : l))?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  return (
    <>
      {!t && (
        <nav className="gl-az" aria-label={hi ? 'A se Z' : 'A to Z'}>
          {ALPHA.map((l) => present.has(l)
            ? <a key={l} href={'#gl-' + (l === '#' ? 'num' : l)} onClick={jump(l)}>{l}</a>
            : <span key={l} aria-hidden="true">{l}</span>)}
        </nav>
      )}
      {groups.map(([l, g]) => (
        <section key={l || 'all'} id={l ? 'gl-' + (l === '#' ? 'num' : l) : undefined} className="gl-sec">
          {l && <h2 className="gl-letter">{l === '#' ? '0–9' : l}<small>{g.length}</small></h2>}
          <div className="gl-grid">
            {g.map((x) => {
              const jm = jargonIndex.get(x.t.toLowerCase().replace(/\s*\(.*\)$/, ''));
              return (
                <article key={x.t} id={termId(x.t)} className="gl-term">
                  <h3><a href={'#' + termId(x.t)} aria-label={(hi ? 'Is term ka link: ' : 'Link to ') + x.t}>{mark(x.t, t)}</a></h3>
                  <p>{mark(x.d, t)}</p>
                  {(x.used.length > 0 || jm) && (
                    <div className="gl-chips">
                      {x.used.length > 0 && <span className="gl-lab">{hi ? 'Yahan use hua:' : 'Used in:'}</span>}
                      {x.used.map((p) => <Link key={p.n} to={'/patterns/' + p.n}>{p.name}</Link>)}
                      {jm && <Link className="gl-jt" to={'/glossary?view=jargon#' + jm.id}>{hi ? 'Jargon masterclass mein bhi' : 'Also in Jargon masterclass'} · TJ{String(jm.n).padStart(2, '0')} →</Link>}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      ))}
      {list.length === 0 && (
        <div className="gl-empty">
          <b>{hi ? `“${q}” se koi term match nahi hua.` : `No term matches “${q}”.`}</b>
          <p>{hi ? 'Spelling badal kar dekho, ya upar ka main search use karo.' : 'Try a shorter word, or use the main search at the top to look across the whole site.'}</p>
        </div>
      )}
    </>
  );
}

export default function Glossary() {
  const [params, setParams] = useSearchParams();
  const hi = useHinglish();
  const view = params.get('view') === 'jargon' ? 'jargon' : 'terms';
  const pick = (v) => { setF(''); setParams(v === 'jargon' ? { view: 'jargon' } : {}, { replace: true }); };
  const [f, setF] = useState('');
  const t = f.trim().toLowerCase();
  const count = view === 'terms'
    ? items.filter((x) => !t || x.t.toLowerCase().includes(t) || x.d.toLowerCase().includes(t)).length
    : jargonModules.reduce((n, m) => n + m.rows.filter((r) => !t || (r.term + ' ' + r.hi + ' ' + r.en + ' ' + r.ex + ' ' + m.title).toLowerCase().includes(t)).length, 0);
  const total = view === 'terms' ? items.length : jargonCount;
  const letters = [...new Set(items.map((x) => letterOf(x.t)))];
  return (
    <div className="wrap two">
      <aside className="side">{view === 'jargon'
        ? <><h4>{hi ? 'Modules' : 'Modules'}</h4>{jargonModules.map(m => <a key={m.id} href={'#' + m.id}>TJ{String(m.n).padStart(2, '0')} {m.title}</a>)}</>
        : <><h4>{hi ? 'Letter par jao' : 'Jump to letter'}</h4>{letters.sort().map(l => <a key={l} href={'#gl-' + (l === '#' ? 'num' : l)} onClick={(e) => { e.preventDefault(); document.getElementById('gl-' + (l === '#' ? 'num' : l))?.scrollIntoView({ behavior: 'smooth' }); }}>{l === '#' ? '0–9' : l}</a>)}</>}</aside>
      <main className="gl-page">
        <header className="gl-hero">
          <h1 className="page">{hi ? 'Glossary' : 'Glossary'}</h1>
          <p className="lead">{view === 'terms'
            ? (hi ? `${items.length} technical terms simple shabdon mein. Har term us pattern se juda hai jahan wo use hota hai.` : `${items.length} technical terms in plain words. Each one links to the patterns where it is used.`)
            : (hi ? 'Interview ke 40 modules ka jargon, kahaniyon ke saath.' : 'Interview jargon in 40 modules, taught through stories.')}</p>
          <div className="gl-tabs" role="tablist" aria-label="Glossary views">
            <button type="button" role="tab" aria-selected={view === 'terms'} onClick={() => pick('terms')}>{hi ? 'Simple shabd' : 'Plain-word terms'} · {items.length}</button>
            <button type="button" role="tab" aria-selected={view === 'jargon'} onClick={() => pick('jargon')}>{hi ? 'Jargon masterclass' : 'Jargon masterclass'} · {jargonCount}</button>
          </div>
          <div className="gl-find">
            <span className="gl-box">
            <input className="search" type="search" placeholder={view === 'jargon' ? (hi ? 'Jargon dhoondho, jaise saga' : 'Filter jargon, e.g. saga') : (hi ? 'Term dhoondho, jaise TTL' : 'Filter terms, e.g. TTL')}
              value={f} onChange={(e) => setF(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') setF(''); }} aria-label={hi ? 'Terms filter karo' : 'Filter terms'} />
            {f && <button type="button" className="gl-clear" onClick={() => setF('')} aria-label={hi ? 'Filter hatao' : 'Clear filter'}>✕</button>}
            </span>
            <span className="gl-count" aria-live="polite">{t ? (hi ? `${count} / ${total} mile` : `${count} of ${total} match`) : (hi ? `${total} terms` : `${total} terms`)}</span>
          </div>
        </header>
        {view === 'jargon' ? <Jargon f={f} hi={hi} /> : <Terms q={f} hi={hi} />}
      </main>
    </div>
  );
}
