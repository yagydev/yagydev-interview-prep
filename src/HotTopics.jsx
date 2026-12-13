import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { HOT } from './data/hotTopics.js';
import Flow from './Flow.jsx';
import { HOT_MIN } from './data/hotMinute.js';

const MKEY = 'hot-mastered';
const readM = () => { try { return JSON.parse(localStorage.getItem(MKEY) || '[]'); } catch { return []; } };
export function useMastered() {
  const [m, setM] = useState(readM);
  useEffect(() => { const f = () => setM(readM()); window.addEventListener('hot', f); return () => window.removeEventListener('hot', f); }, []);
  const toggle = id => { const n = m.includes(id) ? m.filter(x => x !== id) : [...m, id]; try { localStorage.setItem(MKEY, JSON.stringify(n)); } catch {} setM(n); window.dispatchEvent(new Event('hot')); };
  return [m, toggle];
}
export function useHot() {
  const loc = useLocation(); const nav = useNavigate();
  const id = new URLSearchParams(loc.search).get('topic');
  const open = t => { const q = new URLSearchParams(loc.search); t ? q.set('topic', t) : q.delete('topic'); const s = q.toString(); nav(loc.pathname + (s ? '?' + s : '') + loc.hash, { replace: !!id && !!t }); };
  return [HOT.find(h => h.id === id) || null, open];
}

export function HotChips({ compact }) {
  const [, open] = useHot(); const [m] = useMastered();
  const list = compact ? HOT : HOT;
  return (
    <div className={'hot-chips' + (compact ? ' compact' : '')}>
      {list.map(h => <button key={h.id} type="button" className={'hot-chip' + (m.includes(h.id) ? ' done' : '')} style={{ '--hc': h.color }} onClick={() => open(h.id)} title={h.why}>
        <span aria-hidden="true">{h.icon}</span>{h.name}{!compact && <em>{h.tier}</em>}{m.includes(h.id) && <i aria-label="mastered">✓</i>}</button>)}
    </div>
  );
}

function Timer() {
  const [t, setT] = useState(0); const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const h = setInterval(() => setT(x => { if (x <= 1) { setRun(false); return 0; } return x - 1; }), 1000); return () => clearInterval(h); }, [run]);
  return <button type="button" className={'sp-timer' + (run ? ' on' : '')} onClick={() => { if (run) { setRun(false); setT(0); } else { setT(60); setRun(true); } }}>{run ? `⏱ ${t}s · stop` : '🎙 Practise: 60 s'}</button>;
}

export function HotDialog() {
  const [h, open] = useHot(); const [m, toggle] = useMastered();
  const [tab, setTab] = useState('say'); const [shown, setShown] = useState(false);
  const [lang, setLangS] = useState(() => { try { return localStorage.getItem('ans-lang') || 'en'; } catch { return 'en'; } });
  const setLang = l => { setLangS(l); try { localStorage.setItem('ans-lang', l); } catch {} };
  const ref = useRef(null);
  useEffect(() => { setTab('say'); setShown(false); ref.current?.scrollTo?.(0, 0); }, [h?.id]);
  useEffect(() => {
    if (!h) return; const prev = document.activeElement; ref.current?.focus();
    const k = e => { if (e.key === 'Escape') open(null); };
    document.addEventListener('keydown', k); document.body.classList.add('panel-open');
    return () => { document.removeEventListener('keydown', k); document.body.classList.remove('panel-open'); prev?.focus?.(); };
  }, [!!h]);
  if (!h) return null;
  const i = HOT.indexOf(h); const prev = HOT[i - 1], next = HOT[i + 1];
  const tabs = [['say', '🗣 1-min answer'], ['decide', '🧭 Decide'], ['flow', '🗺 Diagram'], ['table', '⚖️ Trade-offs'], ['traps', '🚩 Pitfalls'], ['follow', '❓ Follow-ups']];
  const text = HOT_MIN[h.id]?.[lang] || h.say; const words = text.split(/\s+/).length;
  return (
    <div className="hot-wrap" role="presentation">
      <div className="hot-scrim" onClick={() => open(null)} aria-hidden="true" />
      <div className="hot-dlg" role="dialog" aria-modal="true" aria-labelledby="hot-title" tabIndex={-1} ref={ref} style={{ '--hc': h.color }}>
        <div className="hot-top"><header className="hot-h">
          <span className="hot-ic" aria-hidden="true">{h.icon}</span>
          <div><small>{h.tier} · AI Architect topic {i + 1} of {HOT.length}</small><h2 id="hot-title">{h.name}</h2><p className="hot-why"><b>Why they ask:</b> {h.why}</p></div>
          <button type="button" className="rp-x" onClick={() => open(null)} aria-label="Close">✕</button>
        </header>
        <div className="hot-tabs" role="tablist">{tabs.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}</div></div>
        <div className="hot-b">
          {tab === 'say' && <>
            <div className="hot-row"><Timer /><div className="seg" role="group" aria-label="Answer language"><button type="button" className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>English</button><button type="button" className={lang === 'hi' ? 'on' : ''} onClick={() => setLang('hi')}>Hinglish</button></div><span className="rp-note">Answer out loud first, then reveal.</span></div>
            {shown ? <><blockquote className="hot-say" lang={lang === 'hi' ? 'hi-Latn' : 'en'}>“{text}”</blockquote><p className="sp-wc">{words} words · about one minute spoken{lang === 'hi' ? ' · interview mein English version bolo, Hinglish samajhne ke liye hai' : ''}</p></>
              : <button type="button" className="sp-reveal" onClick={() => setShown(true)}>Reveal the architect’s 1-minute answer</button>}
            <h4>Numbers worth quoting</h4><ul className="hot-nums">{h.numbers.map(x => <li key={x}>{x}</li>)}</ul>
          </>}
          {tab === 'decide' && <><p className="rp-note">The decision framework: “if this, then that”. Say the condition before the choice.</p>
            <div className="hot-dec">{h.decide.map(([c, d]) => <div key={c}><span>If</span><b>{c}</b><i aria-hidden="true">⟶</i><strong>{d}</strong></div>)}</div></>}
          {tab === 'flow' && <><p className="rp-note">Draw this on the whiteboard while you talk.</p><Flow code={h.flow} id={'h' + i} /></>}
          {tab === 'table' && <div className="tbl md"><table><thead><tr>{h.table.cols.map(c => <th key={c}>{c}</th>)}</tr></thead><tbody>{h.table.rows.map(r => <tr key={r[0]}>{r.map((x, j) => <td key={j}>{j ? x : <b>{x}</b>}</td>)}</tr>)}</tbody></table></div>}
          {tab === 'traps' && <><h4>Red flags interviewers listen for</h4><ul className="hot-traps">{h.pitfalls.map(x => <li key={x}>{x}</li>)}</ul></>}
          {tab === 'follow' && <div className="hot-fu">{h.follow.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>}
          <div className="hot-links"><b>Go deeper:</b>{h.links.map(([to, t]) => <Link key={to} to={to} onClick={() => open(null)}>{t}</Link>)}</div>
        </div>
        <footer className="hot-f">
          {prev ? <button type="button" className="ghost" onClick={() => open(prev.id)}>⟵ {prev.name}</button> : <span />}
          <button type="button" className={'learn' + (m.includes(h.id) ? ' on' : '')} aria-pressed={m.includes(h.id)} onClick={() => toggle(h.id)}>{m.includes(h.id) ? '✓ Mastered' : 'Mark as mastered'}</button>
          {next ? <button type="button" className="ghost" onClick={() => open(next.id)}>{next.name} ⟶</button> : <span />}
        </footer>
      </div>
    </div>
  );
}
