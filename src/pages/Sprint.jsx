import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SPRINT } from '../data/sprint.js';
import { MINUTE } from '../data/sprintMinute.js';

/* ---------- progress store (this browser only) ---------- */
const KEY = 'sprint-v1';
const today = () => new Date().toISOString().slice(0, 10);
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { days: {}, active: [] }; } catch { return { days: {}, active: [] }; } };
function useSprint() {
  const [s, setS] = useState(load);
  useEffect(() => { const f = () => setS(load()); window.addEventListener('sprint', f); return () => window.removeEventListener('sprint', f); }, []);
  const update = fn => { const n = structuredClone(load()); fn(n); if (!n.active.includes(today())) n.active.push(today()); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} setS(n); window.dispatchEvent(new Event('sprint')); };
  return [s, update];
}
const dayOf = (s, n) => s.days[n] || { seen: [], quiz: {}, mission: false, done: false };
const xpOf = s => Object.entries(s.days).reduce((t, [n, d]) => { const day = SPRINT[n - 1]; const ok = Object.entries(d.quiz || {}).filter(([qi, a]) => day && day.quiz[qi]?.a === a).length; return t + (d.seen?.length || 0) * 5 + ok * 10 + (d.mission ? 20 : 0) + (d.done ? 30 : 0); }, 0);
const streakOf = s => { const set = new Set(s.active); let n = 0; const d = new Date(); if (!set.has(today())) d.setDate(d.getDate() - 1); while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); } return n; };
const doneCount = s => SPRINT.filter(d => dayOf(s, d.n).done).length;
const BADGES = [
  ['🌱', 'First step', s => doneCount(s) >= 1],
  ['📚', 'Retriever', s => dayOf(s, 5).done],
  ['🤖', 'Agent builder', s => dayOf(s, 8).done && dayOf(s, 9).done],
  ['⛰️', 'Halfway', s => doneCount(s) >= 8],
  ['🔥', '3-day streak', s => streakOf(s) >= 3],
  ['🎯', 'Sharpshooter', s => SPRINT.some(d => d.quiz.every((q, i) => dayOf(s, d.n).quiz[i] === q.a))],
  ['🏛️', 'AI Architect', s => doneCount(s) === 15],
];
const MAXXP = SPRINT.reduce((t, d) => t + d.qs.length * 5 + d.quiz.length * 10 + 50, 0);
const level = xp => xp >= MAXXP * .8 ? 'Architect' : xp >= MAXXP * .5 ? 'Senior' : xp >= MAXXP * .2 ? 'Builder' : 'Explorer';

/* ---------- Mermaid flowchart ---------- */
let mm;
function Flow({ code, id }) {
  const ref = useRef(null); const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        if (!mm) { mm = (await import('mermaid')).default; mm.initialize({ startOnLoad: false, theme: 'base', securityLevel: 'strict', flowchart: { curve: 'basis', htmlLabels: true }, themeVariables: { fontFamily: 'Hanken Grotesk, system-ui, sans-serif', fontSize: '14px', primaryColor: '#1d1c19', primaryTextColor: '#f1efe8', primaryBorderColor: '#ffd60a', lineColor: '#4cc9f0', secondaryColor: '#2a2300', tertiaryColor: '#161614', clusterBkg: '#121210', clusterBorder: '#555', edgeLabelBackground: '#161614' } }); }
        const { svg } = await mm.render('mm' + id + Math.random().toString(36).slice(2, 7), code);
        if (live && ref.current) ref.current.innerHTML = svg;
      } catch (e) { if (live) setErr('Diagram could not be drawn.'); }
    })();
    return () => { live = false; };
  }, [code, id]);
  return <div className="flow-box"><div ref={ref} className="mm" role="img" aria-label="Flowchart" />{err && <p className="rp-note">{err}</p>}</div>;
}

/* ---------- pieces ---------- */
function Ring({ v, max, label }) {
  const p = max ? v / max : 0, r = 34, c = 2 * Math.PI * r;
  return <svg viewBox="0 0 84 84" className="ring" role="img" aria-label={label}><circle cx="42" cy="42" r={r} fill="none" stroke="#2e2d28" strokeWidth="9" /><circle cx="42" cy="42" r={r} fill="none" stroke="#80ed99" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform="rotate(-90 42 42)" /><text x="42" y="40" textAnchor="middle" fill="#f1efe8" fontSize="18" fontWeight="800">{v}</text><text x="42" y="56" textAnchor="middle" fill="#a7a59c" fontSize="10">of {max}</text></svg>;
}

function Stats({ s }) {
  const xp = xpOf(s);
  return (
    <div className="sp-stats">
      <div className="sp-stat"><Ring v={doneCount(s)} max={15} label="days done" /><span>days done</span></div>
      <div className="sp-stat"><b>{xp}</b><span>XP · {level(xp)}</span><div className="sp-bar"><i style={{ width: Math.min(100, 100 * xp / MAXXP) + '%' }} /></div></div>
      <div className="sp-stat"><b>🔥 {streakOf(s)}</b><span>day streak</span></div>
      <div className="sp-badges" aria-label="Badges">{BADGES.map(([e, n, f]) => <span key={n} className={f(s) ? 'on' : ''} title={n + (f(s) ? ' (earned)' : ' (locked)')}>{e}<small>{n}</small></span>)}</div>
    </div>
  );
}

function Timer() {
  const [t, setT] = useState(0); const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const h = setInterval(() => setT(x => { if (x <= 1) { setRun(false); return 0; } return x - 1; }), 1000); return () => clearInterval(h); }, [run]);
  return <button type="button" className={'sp-timer' + (run ? ' on' : '')} onClick={() => { if (run) { setRun(false); setT(0); } else { setT(60); setRun(true); } }}>{run ? `⏱ ${t}s · stop` : '🎙 Speak it: 60 s'}</button>;
}

function Answer({ q, i, seen, onSeen, day }) {
  const [open, setOpen] = useState(seen); const [tab, setTab] = useState('min');
  const min = MINUTE[day + '-' + i]; const words = min ? min.split(/\s+/).length : 0;
  const tabs = [...(min ? [['min', '1-minute answer']] : []), ['say', 'Short version'], ['how', 'How it works'], ['trade', 'Trade-offs'], ['ex', 'Real example']];
  return (
    <article className={'sp-q' + (open ? ' open' : '')}>
      <header><span className="sp-qn">Q{i + 1}</span><h3>{q.q}</h3><Timer /></header>
      {!open ? <button type="button" className="sp-reveal" onClick={() => { setOpen(true); onSeen(); }}>Try answering out loud first, then reveal the 1-minute architect answer <b>+5 XP</b></button> : <>
        <div className="sp-tabs" role="tablist">{tabs.map(([k, t]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{t}</button>)}</div>
        <div className="sp-tab">
          {tab === 'min' && min && <><blockquote className="sp-min">“{min}”</blockquote><p className="sp-wc">{words} words · about {Math.round(words / 2.5)} seconds at a calm pace · structure: definition → how it works → architect decision → safeguards → example</p></>}
          {(tab === 'say' || (tab === 'min' && !min)) && <blockquote>“{q.say}”</blockquote>}
          {tab === 'how' && <ol className="sp-how">{q.how.map(x => <li key={x}>{x}</li>)}</ol>}
          {tab === 'trade' && <ul className="sp-trade">{q.trade.map(x => <li key={x}>{x}</li>)}</ul>}
          {tab === 'ex' && <p className="sp-ex">💡 {q.ex}</p>}
        </div>
      </>}
    </article>
  );
}

function Quiz({ day, picks, onPick }) {
  const score = day.quiz.filter((q, i) => picks[i] === q.a).length; const answered = Object.keys(picks).length;
  return (
    <div className="sp-quiz">
      {day.quiz.map((q, i) => { const p = picks[i]; const done = p !== undefined; return (
        <div key={i} className="sp-mcq">
          <p><b>{i + 1}.</b> {q.q}</p>
          <div className="sp-opts">{q.opts.map((o, oi) => <button key={oi} type="button" disabled={done} onClick={() => onPick(i, oi)} className={done ? (oi === q.a ? 'right' : oi === p ? 'wrong' : '') : ''}>{o}</button>)}</div>
          {done && <p className={'sp-why ' + (p === q.a ? 'ok' : 'no')}>{p === q.a ? '✓ Correct, +10 XP. ' : '✗ Not quite. '}{q.why}</p>}
        </div>); })}
      {answered === day.quiz.length && <p className="sp-score">Score: {score}/{day.quiz.length} {score === day.quiz.length ? '🎯 Perfect!' : score >= 3 ? '👍 Good' : '🔁 Revise the answers above and try tomorrow'}</p>}
    </div>
  );
}

/* ---------- pages ---------- */
export function SprintHome() {
  const [s] = useSprint();
  const next = SPRINT.find(d => !dayOf(s, d.n).done) || SPRINT[14];
  return (
    <div className="wrap sprint">
      <div className="sp-hero">
        <div><h1 className="page">15-day AI Architect sprint</h1>
          <p className="lead">One theme a day, about 90 minutes: a flowchart, three architect-level answers to say out loud, a quick check, and a hands-on mission. Earn XP, keep your streak, unlock badges.</p>
          <Link to={'/sprint/' + next.n} className="sp-cta">{doneCount(s) ? 'Continue: Day ' + next.n : 'Start Day 1'} · {next.theme} ⟶</Link></div>
        <Stats s={s} />
      </div>
      <div className="sp-routine"><b>Daily routine</b><span>① Flowchart 10 min</span><span>② 3 answers, speak each 60 s · 40 min</span><span>③ Quick check 10 min</span><span>④ Mission 30 min</span></div>
      <ol className="sp-path">{SPRINT.map(d => { const st = dayOf(s, d.n); const started = st.seen.length || Object.keys(st.quiz).length || st.mission; return (
        <li key={d.n}><Link to={'/sprint/' + d.n} className={'sp-day' + (st.done ? ' done' : started ? ' wip' : '') + (d.n === next.n && !st.done ? ' next' : '')} style={{ '--dc': d.color }}>
          <span className="sp-dn">Day {d.n}</span><span className="sp-de" aria-hidden="true">{st.done ? '✅' : d.emoji}</span><b>{d.theme}</b><small>{d.goal}</small>
          <em>{st.done ? 'Done' : started ? 'In progress' : d.n === next.n ? 'Up next' : ''}</em></Link></li>); })}</ol>
    </div>
  );
}

export function SprintDay() {
  const { n } = useParams(); const day = SPRINT[+n - 1]; const [s, update] = useSprint();
  if (!day) return <div className="wrap"><h1 className="page">Day not found</h1><Link to="/sprint">All days</Link></div>;
  const st = dayOf(s, day.n);
  const set = fn => update(x => { x.days[day.n] = { ...dayOf(x, day.n) }; fn(x.days[day.n]); });
  const prev = SPRINT[day.n - 2], next = SPRINT[day.n];
  return (
    <div className="wrap sprint">
      <div className="crumb"><Link to="/sprint">15-day sprint</Link> › Day {day.n}</div>
      <div className="sp-dh" style={{ '--dc': day.color }}>
        <span className="sp-big">{day.emoji}</span>
        <div><small>Day {day.n} of 15</small><h1 className="page">{day.theme}</h1><p><b>Goal:</b> {day.goal}</p><p className="sp-lens">🏛️ <b>Architect lens:</b> {day.lens}</p></div>
        <div className="sp-mini"><div className="sp-steps">{[['Flow', true], ['Answers', st.seen.length === day.qs.length], ['Check', Object.keys(st.quiz).length === day.quiz.length], ['Mission', st.mission]].map(([t, ok]) => <span key={t} className={ok ? 'ok' : ''}>{ok ? '✓' : '○'} {t}</span>)}</div></div>
      </div>

      <section className="sp-sec"><h2 className="sec">① The big picture</h2><Flow code={day.flow} id={day.n} /></section>

      <section className="sp-sec"><h2 className="sec">② Answer like an architect</h2>
        <p className="rp-note">Press 🎙 to give yourself 60 seconds, answer out loud, then reveal and compare. Pattern: definition → how it works → trade-offs → example.</p>
        {day.qs.map((q, i) => <Answer key={day.n + '-' + i} day={day.n} q={q} i={i} seen={st.seen.includes(i)} onSeen={() => set(d => { if (!d.seen.includes(i)) d.seen = [...d.seen, i]; })} />)}
      </section>

      <section className="sp-sec"><h2 className="sec">③ Quick check</h2><Quiz day={day} picks={st.quiz} onPick={(qi, oi) => set(d => { d.quiz = { ...d.quiz, [qi]: oi }; })} /></section>

      <section className="sp-sec"><h2 className="sec">④ Today’s mission</h2>
        <label className={'sp-mission' + (st.mission ? ' on' : '')}><input type="checkbox" checked={st.mission} onChange={e => set(d => { d.mission = e.target.checked; })} /><span>{day.mission}</span><b>+20 XP</b></label>
        <div className="sp-links"><b>Go deeper:</b>{day.links.map(([to, t]) => <Link key={to} to={to}>{t}</Link>)}</div>
      </section>

      <div className="sp-finish">
        {st.done ? <p>✅ Day {day.n} complete. {next ? <Link to={'/sprint/' + next.n}>On to Day {next.n}: {next.theme} ⟶</Link> : <Link to="/sprint">See your badges</Link>}</p>
          : <button type="button" className="sp-cta" onClick={() => set(d => { d.done = true; })}>Mark Day {day.n} complete · +30 XP</button>}
      </div>
      <nav className="pager">
        {prev ? <Link to={'/sprint/' + prev.n}><small>Previous</small>Day {prev.n} · {prev.theme}</Link> : <span />}
        {next ? <Link to={'/sprint/' + next.n}><small>Next</small>Day {next.n} · {next.theme}</Link> : <span />}
      </nav>
    </div>
  );
}
