import { Breadcrumb } from '../Breadcrumb.jsx';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SPRINT } from '../data/sprint.js';
import { MINUTE } from '../data/sprintMinute.js';
import { DEEP } from '../data/sprintDeep.js';
import Flow from '../Flow.jsx';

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
const dayOf = (s, n) => ({ story: {}, topics: {}, ...(s.days[n] || { seen: [], quiz: {}, mission: false, done: false }) });
const xpOf = s => Object.entries(s.days).reduce((t, [n, d]) => { const day = SPRINT[n - 1]; const ok = Object.entries(d.quiz || {}).filter(([qi, a]) => day && day.quiz[qi]?.a === a).length; const dp = DEEP[n]; const sOk = dp ? Object.entries(d.story || {}).filter(([i, a]) => dp.scenes[i]?.a === a).length : 0; const tOk = Object.values(d.topics || {}).filter(v => v === 'got').length; return t + (d.seen?.length || 0) * 5 + ok * 10 + sOk * 5 + tOk * 3 + (d.mission ? 20 : 0) + (d.done ? 30 : 0); }, 0);
const streakOf = s => { const set = new Set(s.active); let n = 0; const d = new Date(); if (!set.has(today())) d.setDate(d.getDate() - 1); while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); } return n; };
const doneCount = s => SPRINT.filter(d => dayOf(s, d.n).done).length;
const BADGES = [
  ['🌱', 'First step', s => doneCount(s) >= 1],
  ['📚', 'Retriever', s => dayOf(s, 5).done],
  ['🤖', 'Agent builder', s => dayOf(s, 8).done && dayOf(s, 9).done],
  ['⛰️', 'Halfway', s => doneCount(s) >= 8],
  ['🔥', '3-day streak', s => streakOf(s) >= 3],
  ['🎯', 'Sharpshooter', s => SPRINT.some(d => d.quiz.every((q, i) => dayOf(s, d.n).quiz[i] === q.a))],
  ['📖', 'Storyteller', s => SPRINT.some(d => DEEP[d.n] && DEEP[d.n].scenes.every((q, i) => dayOf(s, d.n).story[i] === q.a))],
  ['🗺️', 'Map reader', s => SPRINT.some(d => DEEP[d.n] && DEEP[d.n].topics.every((t, i) => dayOf(s, d.n).topics[i] === 'got'))],
  ['🏛️', 'AI Architect', s => doneCount(s) === 15],
];
const MAXXP = SPRINT.reduce((t, d) => t + d.qs.length * 5 + d.quiz.length * 10 + 50 + (DEEP[d.n] ? DEEP[d.n].scenes.length * 5 + DEEP[d.n].topics.length * 3 : 0), 0);
const level = xp => xp >= MAXXP * .8 ? 'Architect' : xp >= MAXXP * .5 ? 'Senior' : xp >= MAXXP * .2 ? 'Builder' : 'Explorer';

/* ---------- pieces ---------- */
function Ring({ v, max, label }) {
  const p = max ? v / max : 0, r = 34, c = 2 * Math.PI * r;
  return <svg viewBox="0 0 84 84" className="ring" role="img" aria-label={label}><circle cx="42" cy="42" r={r} fill="none" stroke="#34424f" strokeWidth="9" /><circle cx="42" cy="42" r={r} fill="none" stroke="#8fc29a" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} transform="rotate(-90 42 42)" /><text x="42" y="40" textAnchor="middle" fill="#c4cdd6" fontSize="18" fontWeight="800">{v}</text><text x="42" y="56" textAnchor="middle" fill="#93a3b3" fontSize="10">of {max}</text></svg>;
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


function Story({ deep, picks, onPick }) {
  const sc = deep.scenes; const answered = Object.keys(picks).length; const cur = Math.min(answered, sc.length);
  return (
    <div className="sp-story">
      <h3 className="sp-st-title">{deep.title}</h3>
      <p className="sp-st-intro">{deep.intro}</p>
      {sc.slice(0, cur + 1).map((c, i) => { const p = picks[i]; const done = p !== undefined; return (
        <article key={i} className={'sp-scene' + (done ? ' done' : ' now')}>
          <span className="sp-scn">Scene {i + 1} of {sc.length}</span>
          <p className="sp-sct">{c.t}</p>
          <p className="sp-scq"><b>🤔 What would you do?</b> {c.q}</p>
          <div className="sp-opts">{c.opts.map((o, oi) => <button key={oi} type="button" disabled={done} onClick={() => onPick(i, oi)} className={done ? (oi === c.a ? 'right' : oi === p ? 'wrong' : '') : ''}>{o}</button>)}</div>
          {done && <p className={'sp-why ' + (p === c.a ? 'ok' : 'no')}>{p === c.a ? '✓ Architect move, +5 XP. ' : '✗ Tempting, but no. '}{c.why}</p>}
        </article>); })}
      {answered >= sc.length && <p className="sp-moral">📖 <b>The lesson:</b> {deep.moral}</p>}
    </div>
  );
}

function TopicCard({ t, i, mark, onMark }) {
  const [open, setOpen] = useState(false); const [rev, setRev] = useState(false);
  return (
    <article className={'sp-tc' + (open ? ' open' : '') + (mark ? ' ' + mark : '')}>
      <button type="button" className="sp-tc-h" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="sp-tc-n">{i + 1}</span><span><b>{t.name}</b><small>{t.one}</small></span><em>{mark === 'got' ? '✓ got it' : mark === 'rev' ? '↻ revise' : open ? '−' : '+'}</em>
      </button>
      {open && <div className="sp-tc-b">
        <h4>Architect depth</h4><ul>{t.depth.map(x => <li key={x}>{x}</li>)}</ul>
        <p className="sp-trap">⚠️ <b>Common trap:</b> {t.trap}</p>
        <div className="sp-recall"><p><b>Recall:</b> {t.q}</p>
          {!rev ? <button type="button" className="ghost" onClick={() => setRev(true)}>Say it, then reveal</button> : <>
            <blockquote>{t.a}</blockquote>
            <div className="sp-rate"><button type="button" className={mark === 'got' ? 'on' : ''} onClick={() => onMark('got')}>✓ I got it · +3 XP</button><button type="button" className={mark === 'rev' ? 'on' : ''} onClick={() => onMark('rev')}>↻ Revise later</button></div></>}
        </div></div>}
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
          <p className="lead">One theme a day, about two hours: a story where you make the architect decisions, a flowchart, a map of every sub-topic, three answers to say out loud, a quick check and a hands-on mission. Earn XP, keep your streak, unlock badges.</p>
          <Link to={'/sprint/' + next.n} className="sp-cta">{doneCount(s) ? 'Continue: Day ' + next.n : 'Start Day 1'} · {next.theme} ⟶</Link></div>
        <Stats s={s} />
      </div>
      <div className="sp-routine"><b>Daily routine</b><span>① Story 15 min</span><span>② Flowchart 10 min</span><span>③ Topic map 30 min</span><span>④ 3 answers 30 min</span><span>⑤ Check 10 min</span><span>⑥ Mission 30 min</span></div>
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
  const prev = SPRINT[day.n - 2], next = SPRINT[day.n]; const deep = DEEP[day.n];
  return (
    <div className="wrap sprint">
      <Breadcrumb><Link to="/sprint">15-day sprint</Link> › Day {day.n}</Breadcrumb>
      <div className="sp-dh" style={{ '--dc': day.color }}>
        <span className="sp-big">{day.emoji}</span>
        <div><small>Day {day.n} of 15</small><h1 className="page">{day.theme}</h1><p><b>Goal:</b> {day.goal}</p><p className="sp-lens">🏛️ <b>Architect lens:</b> {day.lens}</p></div>
        <div className="sp-mini"><div className="sp-steps">{[...(deep ? [['Story', Object.keys(st.story).length === deep.scenes.length], ['Topics', Object.values(st.topics).filter(v => v === 'got').length === deep.topics.length]] : []), ['Flow', true], ['Answers', st.seen.length === day.qs.length], ['Check', Object.keys(st.quiz).length === day.quiz.length], ['Mission', st.mission]].map(([t, ok]) => <span key={t} className={ok ? 'ok' : ''}>{ok ? '✓' : '○'} {t}</span>)}</div></div>
      </div>

      {deep && <section className="sp-sec"><h2 className="sec">① The story: learn it by deciding</h2>
        <Story deep={deep} picks={st.story} onPick={(i, oi) => set(d => { d.story = { ...(d.story || {}), [i]: oi }; })} /></section>}

      <section className="sp-sec"><h2 className="sec">{deep ? '② ' : '① '}The big picture</h2><Flow code={day.flow} id={day.n} /></section>

      {deep && <section className="sp-sec"><h2 className="sec">③ Topic map: every sub-topic at architect depth</h2>
        <p className="rp-note">{deep.topics.length} sub-topics. Open each, read the depth, say the recall answer out loud, then rate yourself. Goal: all green.</p>
        <div className="sp-tcs">{deep.topics.map((t, i) => <TopicCard key={day.n + '-' + i} t={t} i={i} mark={st.topics[i]} onMark={m => set(d => { d.topics = { ...(d.topics || {}), [i]: m }; })} />)}</div></section>}

      <section className="sp-sec"><h2 className="sec">{deep ? '④ ' : '② '}Answer like an architect</h2>
        <p className="rp-note">Press 🎙 to give yourself 60 seconds, answer out loud, then reveal and compare. Pattern: definition → how it works → trade-offs → example.</p>
        {day.qs.map((q, i) => <Answer key={day.n + '-' + i} day={day.n} q={q} i={i} seen={st.seen.includes(i)} onSeen={() => set(d => { if (!d.seen.includes(i)) d.seen = [...d.seen, i]; })} />)}
      </section>

      <section className="sp-sec"><h2 className="sec">{deep ? '⑤ ' : '③ '}Quick check</h2><Quiz day={day} picks={st.quiz} onPick={(qi, oi) => set(d => { d.quiz = { ...d.quiz, [qi]: oi }; })} /></section>

      <section className="sp-sec"><h2 className="sec">{deep ? '⑥ ' : '④ '}Today’s mission</h2>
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
