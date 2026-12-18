import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sec, Code, Dia } from './InferenceLab.jsx';
import { mcTopics, mcGroups } from '../data.js';
import * as D from '../data/frontendLab.js';
import { ALL as DEEP } from '../data/frontendDeep.js';
import * as A from './FrontendSimsA.jsx';
import * as B from './FrontendSimsB.jsx';

const KEY = 'frontend-lab-v1', LK = 'labs-lang';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const initHi = () => { try { return localStorage.getItem(LK) !== 'en'; } catch { return true; } };
const tr = A.tr;
const SIM = { F01: A.F01, F02: A.F02, F03: A.F03, F04: A.F04, F05: A.F05, F06: A.F06, F07: A.F07, F08: A.F08, F09: A.F09, F10: A.F10, F11: A.F11, F12: A.F12, F13: B.F13, F14: B.F14, F15: B.F15, F16: B.F16, F17: B.F17, F18: B.F18, F19: B.F19, F20: B.F20, F21: B.F21, F22: B.F22, F23: B.F23, F24: B.F24 };

function Topic({ t, hi, st, save }) {
  const L = hi ? t.hi : t.en, b = t.best && (hi ? t.best.hi : t.best.en), Sim = SIM[t.n];
  const [c, setC] = useState(0), [q, setQ] = useState(-1), [k, setK] = useState(0), [tq, setTq] = useState(false);
  const done = st.ck?.[t.n] || [];
  const tog = i => save({ ck: { ...st.ck, [t.n]: done.includes(i) ? done.filter(x => x !== i) : [...done, i] } });
  const code = t.deep?.code || [];
  const dp = DEEP[t.n];
  return <>
    {dp && <div className="il-note" lang={hi ? 'hi-Latn' : 'en'}><b>{tr(hi, 'Architect briefing', 'Architect briefing')} · {tr(hi, '1 min read', '1 minute ka padhna')}</b><p>{hi ? dp[1] : dp[0]}</p></div>}
    <div className="il-story"><b>{tr(hi, 'The story', 'Kahani')}</b><p>{L.story}</p></div>
    {dp && <div className="il-story"><b>{hi ? dp[3] : dp[2]}</b><p>{hi ? dp[5] : dp[4]}</p></div>}
    <Dia code={D.FX[t.n]} id={'fx-' + t.n} />
    <Sim hi={hi} t={t} />
    <div className="il-card"><h3>{tr(hi, 'Key ideas, one tap each', 'Mukhya ideas, ek tap mein')}</h3>
      <A.Chips items={L.concepts.map(x => x[0])} v={c} set={setC} />
      <p>{L.concepts[c][1]}</p></div>
    <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'In an AI product', 'AI product mein')}</h3><p>{L.ai}</p></div>
      <div className="il-card"><h3>{tr(hi, 'A worked example', 'Ek worked example')}</h3><p>{L.ex}</p></div></div>
    {code.length > 0 && <div className="il-card"><h3>{tr(hi, 'Code sketches', 'Code sketches')}</h3><A.Chips items={code.map((_, i) => String(i + 1))} v={Math.min(k, code.length - 1)} set={setK} /><Code c={code[Math.min(k, code.length - 1)]} lang="javascript" /></div>}
    <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Common pitfalls', 'Aam galtiyan')}</h3><ul className="il-ul">{L.pit.map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      <div className="il-card"><h3>{tr(hi, 'Self-check', 'Self-check')}</h3><div className="il-meter"><i style={{ width: 100 * done.length / L.ck.length + '%' }} /></div>
        {L.ck.map((x, i) => <label key={i} className={'il-chk' + (done.includes(i) ? ' on' : '')}><input type="checkbox" checked={done.includes(i)} onChange={() => tog(i)} /><span>{x}</span></label>)}</div></div>
    <div className="il-card" lang={hi ? 'hi-Latn' : 'en'}><h3>{tr(hi, 'Interview questions', 'Interview sawaal')}</h3>
      {b && <><p><b>{tr(hi, '30-second answer', '30 second ka jawab')}:</b> {b.say}</p>
        <button type="button" className="ghost" onClick={() => setTq(!tq)}>{tr(hi, 'A tricky question', 'Ek ulajhane wala sawal')} {tq ? '▾' : '▸'}</button>{tq && <blockquote>{b.tq}<br /><b>{tr(hi, 'Answer', 'Jawab')}:</b> {b.ta}</blockquote>}</>}
      {L.qa.map((x, i) => <div key={i} className={'il-qa' + (q === i ? ' open' : '')}><button type="button" aria-expanded={q === i} onClick={() => setQ(q === i ? -1 : i)}><span>{i + 1}</span>{x[0]}</button>{q === i && <div><blockquote>{x[1]}</blockquote></div>}</div>)}</div></>;
}

const TOC = [['f01', 'JavaScript'], ['f04', 'React'], ['f08', 'State'], ['f09', 'Rendering'], ['f14', 'GenAI'], ['f15', 'Agents'], ['f16', 'Performance'], ['f17', 'Security'], ['f22', 'CI/CD'], ['f24', 'Case studies'], ['all', 'All questions']];

export default function FrontendLab() {
  const [st, setSt] = useState(load); const [hi, setHiS] = useState(initHi); const [fq, setFq] = useState('');
  const setHi = v => { setHiS(v); try { localStorage.setItem(LK, v ? 'hi' : 'en'); } catch {} };
  const save = p => { const n = { ...st, ...p }; setSt(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const T = (en, h) => tr(hi, en, h);
  const total = mcTopics.reduce((a, t) => a + t.en.ck.length, 0), got = mcTopics.reduce((a, t) => a + (st.ck?.[t.n]?.filter(i => i < t.en.ck.length).length || 0), 0);
  const all = mcTopics.flatMap(t => (hi ? t.hi : t.en).qa.map(q => [t.n + ' · ' + t.title, q[0], q[1]])).filter(r => r.join(' ').toLowerCase().includes(fq.toLowerCase()));
  const [oq, setOq] = useState(-1);
  return <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'}>
    <div className="crumb"><Link to="/">Home</Link> › Frontend and AI lab</div>
    <header className="il-hero"><small>{T('Frontend masterclass · 24 topics', 'Frontend masterclass · 24 topics')}</small><h1 className="page">{T('Frontend and AI architecture: Anaya\'s two-second freeze, an interactive lab', 'Frontend aur AI architecture: Anaya ka do second ka freeze, interactive lab')}</h1>
      <div className="il-tabs" role="group" aria-label="Language"><button type="button" aria-pressed={hi} className={hi ? 'on' : ''} onClick={() => setHi(true)}>Hinglish</button><button type="button" aria-pressed={!hi} className={!hi ? 'on' : ''} onClick={() => setHi(false)}>English</button></div>
      <p className="lead">{T('All 24 frontend topics, from JavaScript internals to agentic AI interfaces. Each has a story, a flow diagram, a simulator you can break, key ideas, pitfalls, a self-check and interview questions.', 'Saare 24 frontend topics, JavaScript internals se agentic AI interfaces tak. Har topic mein kahani, flow diagram, simulator jise aap tod sakte ho, mukhya ideas, galtiyan, self-check aur interview sawaal.')}</p>
      <p className="il-mute">{T('Anaya and the bank are an invented story. Timings, sizes and scores in the simulators are illustrative teaching numbers, not benchmarks. Built on the site\'s', 'Anaya aur bank ek banayi hui kahani hain. Simulators ke timings, sizes aur scores illustrative teaching numbers hain, benchmarks nahi. Is site ke')} <Link to="/masterclass/frontend">{T('Frontend masterclass', 'Frontend masterclass')}</Link>.</p>
      <p className="il-mute">{T('Self-check progress', 'Self-check progress')}: {got}/{total}</p><div className="il-meter"><i style={{ width: 100 * got / total + '%' }} /></div>
      <nav className="il-toc" aria-label="Sections">{TOC.map(([id, t]) => <button key={id} type="button" onClick={() => go(id)}>{t}</button>)}</nav></header>
    <div className="il-story"><b>{hi ? D.OPEN[0] : D.OPEN[1]}</b><p>{hi ? D.OPEN[2] : D.OPEN[3]}</p></div>
    {mcGroups.map(g => { const gi = D.GROUP_INTRO[g.name]; return <div key={g.name}>
      {gi && <div className="il-card"><h2>{hi ? gi[0] : gi[1]}</h2><p>{hi ? gi[2] : gi[3]}</p></div>}
      {g.items.map(t => <Sec key={t.n} id={t.n.toLowerCase()} n={String(+t.n.slice(1))} title={t.title} lead={hi ? t.hsum : t.sum}><Topic t={t} hi={hi} st={st} save={save} /></Sec>)}</div>; })}
    <Sec id="all" n="25" title={T('Every interview question in one place', 'Saare interview sawaal ek jagah')} lead={T('Search across all 24 topics.', 'Saare 24 topics mein search karo.')}>
      <div className="il-card"><input className="il-search" value={fq} onChange={e => { setFq(e.target.value); setOq(-1); }} placeholder={T('Search questions…', 'Sawaal search karo…')} aria-label="Search" /><p className="il-mute">{all.length} {T('questions', 'sawaal')}</p>
        {all.map((r, i) => <div key={i} className={'il-qa' + (oq === i ? ' open' : '')}><button type="button" aria-expanded={oq === i} onClick={() => setOq(oq === i ? -1 : i)}><span>{i + 1}</span>{r[1]} <small className="il-mute">· {r[0]}</small></button>{oq === i && <div><blockquote>{r[2]}</blockquote></div>}</div>)}</div>
      <div className="il-refs"><b>{T('References', 'References')}</b><ul>{D.REFS.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></div></Sec>
  </div>;
}
