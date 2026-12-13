import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FRAMEWORKS, FW_CATS, FW_MATRIX, FW_VS, FW_PROD, FW_SOURCE } from './data/frameworks.js';

const catName = Object.fromEntries(FW_CATS.map(([k, n]) => [k, n]));
const byName = n => FRAMEWORKS.find(f => f.name === n || f.name.replace('Microsoft', 'MS') === n);

export function usePanel() {
  const loc = useLocation(); const nav = useNavigate();
  const p = new URLSearchParams(loc.search);
  const set = (open, fw) => {
    const q = new URLSearchParams(loc.search);
    if (open) { q.set('panel', 'frameworks'); fw ? q.set('fw', fw) : q.delete('fw'); } else { q.delete('panel'); q.delete('fw'); }
    const s = q.toString(); nav(loc.pathname + (s ? '?' + s : '') + loc.hash, { replace: !open ? false : p.get('panel') === 'frameworks' });
  };
  return [p.get('panel') === 'frameworks', p.get('fw'), set];
}

function Card({ f, open, onToggle }) {
  return (
    <article className={'fw' + (open ? ' open' : '')} id={'fw-' + f.id}>
      <button type="button" className="fw-h" aria-expanded={open} onClick={onToggle}>
        <span className="fw-name">{f.name}</span>
        <span className="fw-tags">{f.cats.map(c => <i key={c} className={'tag ' + c}>{catName[c]}</i>)}</span>
        <span className="fw-one">{f.one}</span>
      </button>
      {open && <div className="fw-b">
        <dl className="fw-facts"><div><dt>Language</dt><dd>{f.lang}</dd></div><div><dt>Licence</dt><dd>{f.lic}</dd></div><div><dt>Learning curve</dt><dd>{f.curve}</dd></div></dl>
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

export default function FrameworksPanel() {
  const [isOpen, fw, set] = usePanel();
  const [tab, setTab] = useState('all');
  const [cat, setCat] = useState('');
  const [openId, setOpenId] = useState(null);
  const closeRef = useRef(null); const bodyRef = useRef(null);

  useEffect(() => { if (fw) { setTab('all'); setCat(''); setOpenId(fw); } }, [fw]);
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.activeElement; closeRef.current?.focus();
    const k = e => { if (e.key === 'Escape') set(false); };
    document.addEventListener('keydown', k); document.body.classList.add('panel-open');
    return () => { document.removeEventListener('keydown', k); document.body.classList.remove('panel-open'); prev?.focus?.(); };
  }, [isOpen]);
  useEffect(() => { if (openId) requestAnimationFrame(() => document.getElementById('fw-' + openId)?.scrollIntoView({ block: 'start' })); }, [openId, tab]);

  const jump = name => { const f = byName(name); if (f) { setTab('all'); setCat(''); setOpenId(f.id); } };
  const list = FRAMEWORKS.filter(f => !cat || f.cats.includes(cat));
  const tabs = [['all', 'Top 10'], ['pick', 'Pick by use case'], ['vs', 'Compare'], ['prod', 'Production']];

  return (
    <>
      <div className={'scrim' + (isOpen ? ' on' : '')} onClick={() => set(false)} aria-hidden="true" />
      <aside className={'rpanel' + (isOpen ? ' on' : '')} role="dialog" aria-modal="true" aria-labelledby="rp-title" aria-hidden={!isOpen} inert={isOpen ? undefined : ''}>
        <header className="rp-h">
          <div><h2 id="rp-title">LLM frameworks</h2><p>The 10 worth knowing for interviews, when to pick each, and how they compare.</p></div>
          <button ref={closeRef} type="button" className="rp-x" onClick={() => set(false)} aria-label="Close panel">✕</button>
        </header>
        <div className="rp-tabs" role="tablist">{tabs.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}</div>
        <div className="rp-b" ref={bodyRef}>
          {tab === 'all' && <>
            <div className="rp-cats">
              <button className={!cat ? 'on' : ''} onClick={() => setCat('')}>All</button>
              {FW_CATS.map(([k, n, d]) => <button key={k} title={d} className={cat === k ? 'on ' + k : k} onClick={() => setCat(cat === k ? '' : k)}>{n}</button>)}
            </div>
            {cat && <p className="rp-note">{FW_CATS.find(c => c[0] === cat)[2]}</p>}
            {list.map(f => <Card key={f.id} f={f} open={openId === f.id} onToggle={() => setOpenId(openId === f.id ? null : f.id)} />)}
            <div className="rp-types"><h4>Five kinds of framework</h4>{FW_CATS.map(([k, n, d]) => <p key={k}><i className={'tag ' + k}>{n}</i> {d}</p>)}</div>
          </>}
          {tab === 'pick' && <>
            <p className="rp-note">Tap a name to open its card. Second choice is the fallback if the first doesn't fit.</p>
            <div className="tbl"><table><thead><tr><th>Need</th><th>First choice</th><th>Runner-up</th></tr></thead>
              <tbody>{FW_MATRIX.map(([n, a, b]) => <tr key={n}><td>{n}</td>{[a, b].map(x => <td key={x}>{byName(x) ? <button className="lnk" onClick={() => jump(x)}>{x}</button> : x}</td>)}</tr>)}</tbody></table></div>
            <blockquote className="fw-say">“A common production stack: LlamaIndex for retrieval, LangGraph for the agent, Vercel AI SDK for the UI, and LangSmith or Langfuse for traces.”</blockquote>
          </>}
          {tab === 'vs' && FW_VS.map(v => <section key={v.title}><h4>{v.title}</h4>
            <div className="tbl"><table><thead><tr><th></th>{v.cols.map(c => <th key={c}>{c}</th>)}</tr></thead>
              <tbody>{v.rows.map(r => <tr key={r[0]}><td><b>{r[0]}</b></td>{r.slice(1).map((x, i) => <td key={i}>{x}</td>)}</tr>)}</tbody></table></div></section>)}
          {tab === 'prod' && <>
            <p className="rp-note">Whichever framework you pick, an interviewer will ask how you run it in production.</p>
            {FW_PROD.map(([t, d]) => <div className="rp-prod" key={t}><b>{t}</b><span>{d}</span></div>)}
          </>}
          <p className="rp-src">Overview based on <a href={FW_SOURCE.url} target="_blank" rel="noreferrer">{FW_SOURCE.title}</a> and the frameworks' own docs. Libraries change fast: check versions before an interview.</p>
        </div>
      </aside>
    </>
  );
}

export function PanelButton() {
  const [isOpen, , set] = usePanel();
  return <button type="button" className="rp-open" aria-haspopup="dialog" aria-expanded={isOpen} onClick={() => set(!isOpen)}>LLM frameworks <span aria-hidden="true">⟩</span></button>;
}
