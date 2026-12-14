import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { DEEP } from './data/deep/index.js';
import { book } from './data.js';
import ChapterBody from './ChapterBody.jsx';

const chapterOf = path => { const m = path.match(/^\/book\/([^/]+)/); return m && DEEP[m[1]] ? m[1] : null; };
const TONES = ['t0', 't1', 't2', 't3', 't4', 't5'];
const tone = s => TONES[[...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % TONES.length];

export function usePanel() {
  const loc = useLocation(); const nav = useNavigate();
  const p = new URLSearchParams(loc.search);
  const key = p.get('panel');
  const set = (k, item) => {
    const q = new URLSearchParams(loc.search);
    if (k) { q.set('panel', k); item ? q.set('item', item) : q.delete('item'); } else { q.delete('panel'); q.delete('item'); }
    const s = q.toString(); nav(loc.pathname + (s ? '?' + s : '') + loc.hash, { replace: !!key && !!k });
  };
  return [key && DEEP[key] ? key : null, p.get('item'), set];
}

function Card({ f, open, onToggle }) {
  const tags = String(f.tag).split(' · ');
  return (
    <article className={'fw' + (open ? ' open' : '')} id={'fw-' + f.id}>
      <button type="button" className="fw-h" aria-expanded={open} onClick={onToggle}>
        <span className="fw-name">{f.name}</span>
        <span className="fw-tags">{tags.map(t => <i key={t} className={'tag ' + tone(t)}>{t}</i>)}</span>
        <span className="fw-one">{f.one}</span>
      </button>
      {open && <div className="fw-b">
        {f.facts && <dl className="fw-facts">{f.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        <p className="fw-best"><b>Best for: </b>{f.best}</p>
        <h5>How it works</h5><ul>{f.how.map(x => <li key={x}>{x}</li>)}</ul>
        <div className="fw-two">
          <div><h5 className="g">Strengths</h5><ul>{f.good.map(x => <li key={x}>{x}</li>)}</ul></div>
          <div><h5 className="r">Limits</h5><ul>{f.limits.map(x => <li key={x}>{x}</li>)}</ul></div>
        </div>
        <p className="fw-story"><b>In Kisaan Mitra: </b>{f.kisaan}</p>
        <blockquote className="fw-say">{f.say}</blockquote>
      </div>}
    </article>
  );
}

export default function DeepPanel() {
  const [key, item, set] = usePanel();
  const [shown, setShown] = useState(key);           // keep content during the close animation
  useEffect(() => { if (key) setShown(key); }, [key]);
  const d = DEEP[shown]; const isOpen = !!key;
  const [tab, setTab] = useState('learn'); const [cat, setCat] = useState(''); const [openId, setOpenId] = useState(null);
  const closeRef = useRef(null);

  useEffect(() => { setTab(book.some(c => c.id === shown) ? 'learn' : 'all'); setCat(''); setOpenId(null); }, [shown]);
  useEffect(() => { if (item) { setTab('all'); setCat(''); setOpenId(item); } }, [item, shown]);
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement; closeRef.current?.focus();
    const k = e => { if (e.key === 'Escape') set(null); };
    document.addEventListener('keydown', k); document.body.classList.add('panel-open');
    return () => { document.removeEventListener('keydown', k); document.body.classList.remove('panel-open'); prev?.focus?.(); };
  }, [isOpen]);
  useEffect(() => { if (openId) requestAnimationFrame(() => document.getElementById('fw-' + openId)?.scrollIntoView({ block: 'start' })); }, [openId, tab]);
  if (!d) return null;

  const byName = n => d.items.find(f => f.name === n);
  const jump = n => { const f = byName(n); if (f) { setTab('all'); setCat(''); setOpenId(f.id); } };
  const tags = [...new Set(d.items.flatMap(f => String(f.tag).split(' · ')))];
  const list = d.items.filter(f => !cat || String(f.tag).split(' · ').includes(cat));
  const vs = Array.isArray(d.vs) ? d.vs : [d.vs];
  const chap = book.find(c => c.id === shown);
  const chapterMd = chap?.md.replace(/^\*\*In one line:\*\*[^\n]*\n*/, '');
  const tabs = [...(chap ? [['learn', 'Learn']] : []), ['all', 'Options (' + d.items.length + ')'], ['pick', 'Pick by need'], ['vs', 'Compare'], ['prod', 'Production']];

  return (
    <>
      <div className={'scrim' + (isOpen ? ' on' : '')} onClick={() => set(null)} aria-hidden="true" />
      <aside className={'rpanel' + (isOpen ? ' on' : '')} role="dialog" aria-modal="true" aria-labelledby="rp-title" aria-hidden={!isOpen} inert={isOpen ? undefined : ''}>
        <header className="rp-h">
          <div>{chap?.num && <small className="rp-k">Chapter {chap.num} · deep dive</small>}<h2 id="rp-title">{d.title}</h2><p>{d.intro}</p></div>
          <button ref={closeRef} type="button" className="rp-x" onClick={() => set(null)} aria-label="Close panel">✕</button>
        </header>
        <div className="rp-tabs" role="tablist">{tabs.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}</div>
        <div className="rp-b">
          {tab === 'learn' && chap && <section className="rp-learn">
            <p className="rp-note">Chapter guide · concepts, examples, architecture decisions, pitfalls, and interview answers. Use the other tabs to compare implementation choices.</p>
            <ChapterBody md={chapterMd} idPrefix={'deep-' + shown + '-'} />
          </section>}
          {tab === 'all' && <>
            {tags.length > 1 && <div className="rp-cats">
              <button className={!cat ? 'on' : ''} onClick={() => setCat('')}>All</button>
              {tags.map(t => <button key={t} className={cat === t ? 'on' : ''} onClick={() => setCat(cat === t ? '' : t)}>{t}</button>)}
            </div>}
            {list.map(f => <Card key={f.id} f={f} open={openId === f.id} onToggle={() => setOpenId(openId === f.id ? null : f.id)} />)}
            {d.types && <div className="rp-types"><h4>Kinds of framework</h4>{d.types.map(([n, x]) => <p key={n}><i className={'tag ' + tone(n)}>{n}</i> {x}</p>)}</div>}
          </>}
          {tab === 'pick' && <>
            <p className="rp-note">Tap a name to open its card. The runner-up is the fallback if the first choice doesn't fit.</p>
            <div className="tbl"><table><thead><tr><th>Need</th><th>First choice</th><th>Runner-up</th></tr></thead>
              <tbody>{d.matrix.map(([n, a, b]) => <tr key={n}><td>{n}</td>{[a, b].map((x, i) => <td key={i}>{byName(x) ? <button className="lnk" onClick={() => jump(x)}>{x}</button> : x}</td>)}</tr>)}</tbody></table></div>
          </>}
          {tab === 'vs' && vs.map(v => <section key={v.title}><h4>{v.title}</h4>
            <div className="tbl"><table><thead><tr><th></th>{v.cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>{v.rows.map(r => <tr key={r[0]}><td><b>{r[0]}</b></td>{r.slice(1).map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table></div></section>)}
          {tab === 'prod' && <>
            <p className="rp-note">Whatever you pick, an interviewer will ask how you run it in production.</p>
            {d.prod.map(([t, x]) => <div className="rp-prod" key={t}><b>{t}</b><span>{x}</span></div>)}
          </>}
          <p className="rp-src">{d.source ? <>Overview based on <a href={d.source.url} target="_blank" rel="noreferrer">{d.source.title}</a> and the frameworks' own docs. </> : null}Products and versions change fast: check current docs before an interview.</p>
        </div>
      </aside>
    </>
  );
}

export function PanelButton() {
  const loc = useLocation(); const [key, , set] = usePanel();
  const ch = chapterOf(loc.pathname); const target = ch || 'frameworks';
  return <button type="button" className="rp-open" aria-haspopup="dialog" aria-expanded={!!key} onClick={() => set(key ? null : target)}>{ch ? 'Deep dive' : 'LLM frameworks'} <span aria-hidden="true">⟩</span></button>;
}

export function EdgeTab() {
  const loc = useLocation(); const [key, , set] = usePanel(); const ch = chapterOf(loc.pathname);
  if (!ch || key) return null;
  return <button type="button" className="edge-tab" onClick={() => set(ch)} aria-label="Open deep dive panel">Deep dive</button>;
}

export function ChapterDeepButton({ id }) {
  const [, , set] = usePanel(); const d = DEEP[id];
  if (!d) return null;
  return <button type="button" className="deep-btn" onClick={() => set(id)}><b>Deep dive ⟩</b><span>Learn the chapter concepts, then explore {d.items.length} options, comparisons, and production guidance · {d.title}</span></button>;
}
