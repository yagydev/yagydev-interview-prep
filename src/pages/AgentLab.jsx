import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Slider, Sec, Code, Note, Dia, fmt } from './InferenceLab.jsx';
import { Tabs, Table } from './GatewayLab.jsx';
import * as D from '../data/agentLab.js';

const KEY = 'agent-lab-v1', LK = 'labs-lang';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const initHi = () => { try { return localStorage.getItem(LK) !== 'en'; } catch { return true; } };
const Chk = ({ v, set, children }) => <label className="il-tog"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} /> {children}</label>;
const tr = (hi, en, h) => hi ? h : en;
const Story = ({ hi, k }) => { const s = D.STORY[k]; return <div className="il-story"><b>{hi ? s[0] : s[1]}</b><p>{hi ? s[2] : s[3]}</p></div>; };
const Chips = ({ items, v, set }) => <div className="il-chips2">{items.map((x, k) => <button key={k} type="button" className={k === v ? 'on' : ''} onClick={() => set(k)}>{x}</button>)}</div>;
const K = ({ items }) => <div className="il-kpis">{items.map((x, i) => <div key={i}><small>{x[0]}</small><b className={x[2] || ''}>{x[1]}</b></div>)}</div>;
const Mute = ({ children }) => <p className="il-mute">{children}</p>;

/* 2 single vs multi */
function Need({ hi }) {
  const [a, setA] = useState({ spec: true, ver: true, par: true, iso: false });
  const n = Object.values(a).filter(Boolean).length; const up = k => v => setA(x => ({ ...x, [k]: v }));
  return <div className="il-card"><h3>{tr(hi, 'Do you really need several agents?', 'Kya sach mein kai agents chahiye?')}</h3>
    <Chk v={a.spec} set={up('spec')}>{tr(hi, 'Needs real domain specialization', 'Asli domain specialization chahiye')}</Chk>
    <Chk v={a.ver} set={up('ver')}>{tr(hi, 'Needs an independent verifier', 'Independent verifier chahiye')}</Chk>
    <Chk v={a.par} set={up('par')}>{tr(hi, 'Has independent parts that can run in parallel', 'Independent parts hain jo parallel chal sakte hain')}</Chk>
    <Chk v={a.iso} set={up('iso')}>{tr(hi, 'Needs isolated security boundaries', 'Alag security boundaries chahiye')}</Chk>
    <p className={n >= 2 ? 'good' : 'warn'}><b>{n === 0 ? tr(hi, 'A deterministic workflow or one RAG pipeline is enough.', 'Deterministic workflow ya ek RAG pipeline kaafi hai.') : n === 1 ? tr(hi, 'One agent with tools is probably enough. Add a second only if this need grows.', 'Shayad ek agent with tools kaafi hai. Need badhe tab doosra jodo.') : tr(hi, 'A bounded multi-agent design is justified.', 'Bounded multi-agent design justified hai.')}</b></p>
    <Mute>{tr(hi, 'Multi-agent can cost more and is harder to predict. The test is whether the extra moving parts buy you something real.', 'Multi-agent zyada mehnga aur kam predictable ho sakta hai. Test yeh hai ki extra hisse asli fayda dete hain ya nahi.')}</Mute></div>;
}

/* 5 patterns */
const PD = ['seq', 'par', 'sup', 'refl'];
function Patterns({ hi }) {
  const [i, setI] = useState(1); const p = D.PATTERNS[i];
  return <div className="il-card"><Tabs items={['Sequential', 'Parallel', 'Supervisor', 'Reflection']} v={i} set={setI} />
    <Dia code={D.FLOWS[PD[i]]} id={'pat-' + i} /><p>{hi ? p[4] : p[1]}</p>
    <p><b>{tr(hi, 'Banking example', 'Banking example')}:</b> {p[2]}</p><p className="il-mute">{p[3]}</p>
    <Mute>{tr(hi, 'Also in use: hierarchical agents, router-based, peer-to-peer and event-driven orchestration. For the Banking Copilot we pick bounded hierarchical supervisor orchestration with parallel execution and independent verification.', 'Aur bhi hain: hierarchical, router-based, peer-to-peer aur event-driven orchestration. Banking Copilot ke liye hum bounded hierarchical supervisor orchestration, parallel execution aur independent verification chunte hain.')}</Mute></div>;
}

/* 10 DAG */
function Dag({ hi }) {
  const [d, setD] = useState([4, 5, 3, 2]); const [dep, setDep] = useState(true); const [par, setPar] = useState(true);
  const names = ['T1 Financial', 'T2 Compliance', 'T3 Risk', 'T4 Verification'];
  const deps = [[], [], dep ? [0] : [], [0, 1, 2]]; const st = [], en = [];
  let seqT = 0;
  for (let i = 0; i < 4; i++) { const s = par ? Math.max(0, ...deps[i].map(j => en[j])) : seqT; st[i] = s; en[i] = s + d[i]; seqT = en[i]; }
  const total = Math.max(...en), seq = d.reduce((a, b) => a + b, 0);
  return <div className="il-card"><h3>{tr(hi, 'Schedule the plan as a DAG', 'Plan ko DAG ki tarah schedule karo')}</h3>
    {names.map((n, i) => <Slider key={n} label={n + ' (s)'} v={d[i]} set={v => setD(x => x.map((y, k) => k === i ? v : y))} min={1} max={10} step={1} />)}
    <Chk v={dep} set={setDep}>{tr(hi, 'Risk needs the Financial result', 'Risk ko Financial result chahiye')}</Chk>
    <Chk v={par} set={setPar}>{tr(hi, 'Run independent tasks in parallel', 'Independent tasks parallel chalao')}</Chk>
    {names.map((n, i) => <div key={n} className="il-bar"><span>{n}</span><i style={{ marginLeft: 100 * st[i] / Math.max(total, 1) + '%', width: 100 * d[i] / Math.max(total, 1) + '%' }} /><b>{st[i]} to {en[i]} s</b></div>)}
    <K items={[[tr(hi, 'Sequential total', 'Sequential total'), seq + ' s'], [tr(hi, 'This schedule', 'Yeh schedule'), total + ' s', total < seq ? 'good' : ''], [tr(hi, 'Saved', 'Bachat'), fmt(100 * (seq - total) / seq, 0) + '%']]} />
    <Mute>{tr(hi, 'Defaults 4, 5, 3, 2 give max(4 + 3, 5) + 2 = 9 s against 14 s. Excludes orchestration, network and queue overhead. The slowest chain is the critical path.', 'Defaults 4, 5, 3, 2 se max(4 + 3, 5) + 2 = 9 s, 14 s ke mukable. Orchestration, network aur queue overhead shamil nahi. Sabse lambi chain critical path hai.')}</Mute></div>;
}

/* 9 plan validator */
const PLANS = [
  ['Valid plan', [['financial-agent', []], ['compliance-agent', []], ['risk-agent', [0]], ['verification-agent', [0, 1, 2]]], []],
  ['Unknown agent', [['financial-agent', []], ['magic-agent', [0]]], ['magic-agent is not in the registry']],
  ['Dependency cycle', [['financial-agent', [1]], ['risk-agent', [0]]], ['T1 and T2 depend on each other: not a DAG']],
  ['Grants a permission', [['risk-agent', []], ['risk-agent + initiate_payment', [0]]], ['A plan cannot grant tools: initiate_payment is not on the risk-agent allowlist']],
  ['Too many calls', Array.from({ length: 18 }, (_, i) => ['financial-agent', i ? [i - 1] : []]), ['18 calls exceed the budget of 15']],
];
function Validate({ hi }) {
  const [i, setI] = useState(0); const p = PLANS[i];
  return <div className="il-card"><h3>{tr(hi, 'The orchestrator validates the plan first', 'Orchestrator pehle plan validate karta hai')}</h3><Chips items={PLANS.map(x => x[0])} v={i} set={setI} />
    <ol className="il-ul">{p[1].slice(0, 6).map((t, k) => <li key={k}>T{k + 1} {t[0]} {t[1].length ? '← ' + t[1].map(x => 'T' + (x + 1)).join(', ') : ''}</li>)}{p[1].length > 6 && <li>… {p[1].length} {tr(hi, 'tasks', 'tasks')}</li>}</ol>
    <p className={p[2].length ? 'warn' : 'good'}><b>{p[2].length ? tr(hi, 'Rejected', 'Reject') + ': ' + p[2][0] : tr(hi, 'Accepted: every agent is registered, dependencies are acyclic, tools are allowed and the budget fits.', 'Accept: har agent registered hai, dependencies acyclic hain, tools allowed hain aur budget fit hai.')}</b></p></div>;
}

/* 11 permissions */
const TOOLSET = ['read_exposure', 'search_policy', 'send_client_email', 'initiate_payment'];
const LAYERS = ['User', 'Agent', 'Tool policy', 'Tenant'];
function Perms({ hi }) {
  const [m, setM] = useState([[1, 1, 1, 1], [1, 1, 0, 0], [1, 1, 1, 1], [1, 1, 1, 0]]); const [claim, setClaim] = useState(false);
  const flip = (l, t) => setM(x => x.map((r, i) => i === l ? r.map((v, j) => j === t ? 1 - v : v) : r));
  const eff = TOOLSET.map((_, t) => m.every(r => r[t]));
  return <div className="il-card"><h3>P(effective) = P(user) ∩ P(agent) ∩ P(tool) ∩ P(tenant)</h3>
    <table className="il-tbl"><thead><tr><th></th>{TOOLSET.map(t => <th key={t}>{t}</th>)}</tr></thead><tbody>{LAYERS.map((l, i) => <tr key={l}><td><b>{l}</b></td>{TOOLSET.map((t, j) => <td key={t}><input type="checkbox" aria-label={l + ' ' + t} checked={!!m[i][j]} onChange={() => flip(i, j)} /></td>)}</tr>)}<tr><td><b>{tr(hi, 'Effective', 'Effective')}</b></td>{eff.map((e, j) => <td key={j} className={e ? 'good' : 'warn'}>{e ? '✓' : '✗'}</td>)}</tr></tbody></table>
    <Chk v={claim} set={setClaim}>{tr(hi, 'The supervisor writes “also allow initiate_payment” into its plan', 'Supervisor plan mein “initiate_payment bhi allow” likhta hai')}</Chk>
    <p className={eff[3] ? 'good' : 'warn'}>{tr(hi, 'initiate_payment is', 'initiate_payment')}: <b>{eff[3] ? tr(hi, 'allowed', 'allowed') : tr(hi, 'denied', 'denied')}</b>{claim && tr(hi, ': the plan text changed nothing.', ': plan likhne se kuch nahi badla.')}</p>
    <Mute>{tr(hi, 'One missing layer is enough to deny. An agent never gets more than the user it acts for.', 'Ek layer ki kami deny ke liye kaafi hai. Agent kabhi us user se zyada nahi paata jiske liye kaam karta hai.')}</Mute></div>;
}

/* 12 checkpoint */
function Checkpoint({ hi }) {
  const [ck, setCk] = useState(true), [key, setKey] = useState(true), [pay, setPay] = useState(false);
  const rerun = ck ? 1 : 3, wasted = ck ? 0 : 4 + 5;
  const dup = pay && !key;
  return <div className="il-card"><h3>{tr(hi, 'Crash during the Risk task', 'Risk task ke dauran crash')}</h3>
    <Chk v={ck} set={setCk}>{tr(hi, 'Checkpoints saved in PostgreSQL', 'PostgreSQL mein checkpoints saved')}</Chk>
    <Chk v={pay} set={setPay}>{tr(hi, 'The Risk task had already sent a payment before crashing', 'Crash se pehle Risk task payment bhej chuka tha')}</Chk>
    {pay && <Chk v={key} set={setKey}>{tr(hi, 'Payment carries an idempotency key enforced by the destination', 'Payment par destination-enforced idempotency key hai')}</Chk>}
    <K items={[[tr(hi, 'Tasks re-run', 'Tasks dobara'), rerun + ' / 3', ck ? 'good' : 'warn'], [tr(hi, 'Finished work thrown away', 'Fenka gaya kaam'), wasted + ' s', wasted ? 'warn' : 'good'], [tr(hi, 'Duplicate payment', 'Duplicate payment'), pay ? (dup ? tr(hi, 'YES', 'HAAN') : tr(hi, 'no', 'nahi')) : '—', dup ? 'warn' : 'good']]} />
    <Mute>{tr(hi, 'Checkpoints recover completed work. They do not give exactly-once side effects: that needs idempotency and reconciliation.', 'Checkpoints completed kaam wapas laate hain. Exactly-once side effects nahi dete: uske liye idempotency aur reconciliation chahiye.')}</Mute></div>;
}

/* workflow state machine */
const WF = { CREATED: ['PLANNING'], PLANNING: ['RUNNING', 'FAILED'], RUNNING: ['VERIFYING', 'WAITING_APPROVAL', 'FAILED', 'CANCELLED'], WAITING_APPROVAL: ['RUNNING', 'CANCELLED'], VERIFYING: ['RUNNING', 'COMPLETED', 'FAILED'], COMPLETED: [], FAILED: [], CANCELLED: [] };
function Machine({ hi }) {
  const [s, setS] = useState('CREATED'); const [h, setH] = useState(['CREATED']);
  const go = n => { setS(n); setH(x => [...x, n]); };
  return <div className="il-card"><h3>{tr(hi, 'Drive a run through its states', 'Run ko states se chalao')}</h3>
    <p>{tr(hi, 'State', 'State')}: <b className={s === 'COMPLETED' ? 'good' : ['FAILED', 'CANCELLED'].includes(s) ? 'warn' : ''}>{s}</b></p>
    <div className="il-chips2">{WF[s].map(n => <button key={n} type="button" onClick={() => go(n)}>→ {n}</button>)}{WF[s].length === 0 && <span className="il-mute">{tr(hi, 'Terminal state: no further moves.', 'Terminal state: aage koi move nahi.')}</span>}<button type="button" className="ghost" onClick={() => { setS('CREATED'); setH(['CREATED']); }}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <p className="il-mute">{h.join(' → ')}</p></div>;
}

/* SSE replay */
function Replay({ hi }) {
  const [cut, setCut] = useState(4), [lei, setLei] = useState(true), [dd, setDd] = useState(true);
  const total = 8; const missed = lei ? 0 : total - cut - 1 > 0 ? total - cut : 0; const dupes = lei ? 0 : 0;
  const got = lei ? total : cut;
  return <div className="il-card"><h3>{tr(hi, 'The browser disconnects mid-run', 'Run ke beech browser disconnect')}</h3>
    <Slider label={tr(hi, 'Connection drops after event number', 'Connection is event ke baad tootta hai')} v={cut} set={setCut} min={1} max={7} step={1} />
    <Chk v={lei} set={setLei}>{tr(hi, 'Events are persisted, IDs sent, server replays from Last-Event-ID', 'Events persisted, IDs bheji, server Last-Event-ID se replay karta hai')}</Chk>
    <div className="il-chips2">{Array.from({ length: total }, (_, i) => i + 1).map(n => <span key={n} className="il-step" style={{ padding: '4px 10px', opacity: n <= cut || lei ? 1 : .3 }}>{n}</span>)}</div>
    <K items={[[tr(hi, 'Events the user sees', 'User ko dikhe events'), got + ' / ' + total, got === total ? 'good' : 'warn'], [tr(hi, 'Missed forever', 'Hamesha ke liye chhoote'), total - got, total - got ? 'warn' : 'good'], [tr(hi, 'Workflow cancelled?', 'Workflow cancel?'), tr(hi, 'no, it keeps running', 'nahi, chalta rehta hai'), 'good']]} />
    <Mute>{tr(hi, 'The backend run does not depend on the browser. After reconnecting, the client dedupes by per-run sequence number so a replayed event never shows twice.', 'Backend run browser par depend nahi karta. Reconnect ke baad client per-run sequence number se dedupe karta hai taaki replayed event do baar na dikhe.')}</Mute></div>;
}

/* Kafka */
function Kafka({ hi }) {
  const [idem, setIdem] = useState(true); const [log, setLog] = useState([]);
  const handled = log.filter(x => x.ok).length; const effects = idem ? new Set(log.map(x => x.id)).size : log.length;
  const send = dup => setLog(l => { const id = dup && l.length ? l[l.length - 1].id : (l.length ? Math.max(...l.map(x => x.id)) + 1 : 1); return [...l, { id, ok: true, dup }]; });
  return <div className="il-card"><h3>{tr(hi, 'At-least-once delivery', 'At-least-once delivery')}</h3>
    <Chk v={idem} set={setIdem}>{tr(hi, 'Worker deduplicates by task ID', 'Worker task ID se dedupe karta hai')}</Chk>
    <div className="il-chips2"><button type="button" onClick={() => send(false)}>{tr(hi, 'Deliver a new task', 'Naya task deliver karo')}</button><button type="button" onClick={() => send(true)}>{tr(hi, 'Redeliver the last one', 'Aakhri dobara deliver karo')}</button><button type="button" className="ghost" onClick={() => setLog([])}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <K items={[[tr(hi, 'Messages delivered', 'Messages delivered'), handled], [tr(hi, 'Side effects executed', 'Side effects execute hue'), effects, effects > new Set(log.map(x => x.id)).size ? 'warn' : 'good']]} />
    <ul className="il-ul">{log.slice(-5).map((x, i) => <li key={i} className={x.dup && !idem ? 'warn' : ''}>task-{x.id} {x.dup ? tr(hi, '(duplicate)', '(duplicate)') : ''}{x.dup && idem ? ' → ' + tr(hi, 'skipped', 'skip') : ''}</li>)}</ul>
    <Mute>{tr(hi, 'Kafka carries events. PostgreSQL or a durable workflow engine owns the truth about each task.', 'Kafka events le jaata hai. Har task ki sachchai PostgreSQL ya durable workflow engine ke paas hai.')}</Mute></div>;
}

/* budgets */
function Budget({ hi }) {
  const [mc, setMc] = useState(15), [mt, setMt] = useState(50000), [md, setMd] = useState(120), [tpc, setTpc] = useState(3000), [spc, setSpc] = useState(4);
  const cpc = (tpc * .8 * 0.5 + tpc * .2 * 2) / 1e6; const mcost = 0.5;
  const lim = [[tr(hi, 'call limit', 'call limit'), mc], [tr(hi, 'token budget', 'token budget'), Math.floor(mt / tpc)], [tr(hi, 'time limit', 'time limit'), Math.floor(md / spc)], [tr(hi, 'cost cap', 'cost cap'), Math.floor(mcost / cpc)]];
  const stop = Math.min(...lim.map(x => x[1])), by = lim.find(x => x[1] === stop)[0];
  return <div className="il-card"><h3>{tr(hi, 'Two agents keep delegating to each other', 'Do agents ek dusre ko delegate karte rehte hain')}</h3>
    <Slider label={tr(hi, 'maxAgentCalls', 'maxAgentCalls')} v={mc} set={setMc} min={3} max={60} step={1} />
    <Slider label={tr(hi, 'maxTotalTokens', 'maxTotalTokens')} v={mt} set={setMt} min={5000} max={200000} step={5000} />
    <Slider label={tr(hi, 'maxDurationSeconds', 'maxDurationSeconds')} v={md} set={setMd} min={10} max={600} step={10} />
    <Slider label={tr(hi, 'Tokens per call', 'Tokens per call')} v={tpc} set={setTpc} min={500} max={8000} step={250} />
    <Slider label={tr(hi, 'Seconds per call', 'Seconds per call')} v={spc} set={setSpc} min={1} max={20} step={1} />
    {lim.map(x => <div key={x[0]} className="il-bar"><span>{x[0]}</span><i style={{ width: Math.min(100, 100 * x[1] / 60) + '%' }} /><b>{x[1]} {tr(hi, 'calls', 'calls')}</b></div>)}
    <K items={[[tr(hi, 'The run stops after', 'Run rukta hai'), stop + ' ' + tr(hi, 'calls', 'calls'), 'good'], [tr(hi, 'Because of the', 'Kyunki'), by], [tr(hi, 'Then', 'Phir'), 'ESCALATE']]} />
    <Mute>{tr(hi, 'Cost uses the note\'s illustrative prices (USD 0.50 and 2.00 per million tokens, 80% input) against a 0.50 USD cap. Whichever budget runs out first stops the run, and the orchestrator enforces it, never the LLM.', 'Cost note ke illustrative prices (USD 0.50 aur 2.00 per million tokens, 80% input) aur 0.50 USD cap se. Jo budget pehle khatam ho wahi run rokta hai, aur use orchestrator enforce karta hai, LLM nahi.')}</Mute></div>;
}

/* cost */
function Cost({ hi }) {
  const [runs, setRuns] = useState(100000), [calls, setCalls] = useState(8), [it, setIt] = useState(2500), [ot, setOt] = useState(500), [ip, setIp] = useState(0.5), [op, setOp] = useState(2);
  const pc = (it * ip + ot * op) / 1e6, pw = calls * pc, day = pw * runs;
  return <div className="il-card"><h3>{tr(hi, 'Multi-agent inference cost', 'Multi-agent inference cost')}</h3>
    <Slider label={tr(hi, 'Workflow runs per day', 'Din ke workflow runs')} v={runs} set={setRuns} min={1000} max={500000} step={1000} />
    <Slider label={tr(hi, 'LLM calls per workflow', 'Har workflow ke LLM calls')} v={calls} set={setCalls} min={1} max={30} step={1} />
    <Slider label={tr(hi, 'Input tokens per call', 'Har call ke input tokens')} v={it} set={setIt} min={500} max={10000} step={250} />
    <Slider label={tr(hi, 'Output tokens per call', 'Har call ke output tokens')} v={ot} set={setOt} min={100} max={4000} step={100} />
    <Slider label={tr(hi, 'USD per million input tokens', 'USD per million input tokens')} v={ip} set={setIp} min={0.1} max={5} step={0.1} />
    <Slider label={tr(hi, 'USD per million output tokens', 'USD per million output tokens')} v={op} set={setOp} min={0.5} max={20} step={0.5} />
    <K items={[[tr(hi, 'Cost per call', 'Cost per call'), '$' + fmt(pc, 5)], [tr(hi, 'Cost per workflow', 'Cost per workflow'), '$' + fmt(pw, 4)], [tr(hi, 'Per day', 'Din'), '$' + fmt(day, 0)], [tr(hi, 'Per month (30 days)', 'Mahina (30 din)'), '$' + fmt(day * 30, 0)], [tr(hi, 'Model calls per day', 'Din ke model calls'), fmt(runs * calls, 0)]]} />
    <Mute>{tr(hi, 'Defaults give $0.00225 per call, $0.0180 per workflow, $1,800 per day and $54,000 per month, from illustrative prices. Excludes infrastructure, embeddings, storage, tool APIs and retries. Cut cost with small models for routing, deterministic code for maths, scoped context and caching.', 'Defaults se $0.00225 per call, $0.0180 per workflow, $1,800 din aur $54,000 mahina, illustrative prices se. Infrastructure, embeddings, storage, tool APIs aur retries shamil nahi. Routing ke liye chhote models, maths ke liye deterministic code, scoped context aur caching se cost kam karo.')}</Mute></div>;
}

/* capacity */
function Cap({ hi }) {
  const [du, setDu] = useState(10000), [rq, setRq] = useState(10), [cl, setCl] = useState(8), [pk, setPk] = useState(10), [sv, setSv] = useState(4);
  const runs = du * rq, calls = runs * cl, avg = calls / 86400, peak = avg * pk, conc = peak * sv;
  return <div className="il-card"><h3>{tr(hi, 'How many model calls at the same moment?', 'Ek hi waqt mein kitne model calls?')}</h3>
    <Slider label={tr(hi, 'Daily active users', 'Daily active users')} v={du} set={setDu} min={1000} max={100000} step={1000} />
    <Slider label={tr(hi, 'Workflow runs per user', 'Har user ke runs')} v={rq} set={setRq} min={1} max={30} step={1} />
    <Slider label={tr(hi, 'Model calls per workflow', 'Har workflow ke model calls')} v={cl} set={setCl} min={1} max={30} step={1} />
    <Slider label={tr(hi, 'Peak multiplier', 'Peak multiplier')} v={pk} set={setPk} min={1} max={20} step={1} />
    <Slider label={tr(hi, 'Seconds per model call', 'Har model call ke seconds')} v={sv} set={setSv} min={1} max={15} step={1} />
    <K items={[[tr(hi, 'Runs per day', 'Din ke runs'), fmt(runs, 0)], [tr(hi, 'Calls per day', 'Din ke calls'), fmt(calls, 0)], [tr(hi, 'Average calls/sec', 'Average calls/sec'), fmt(avg, 2)], [tr(hi, 'Peak calls/sec', 'Peak calls/sec'), fmt(peak, 1)], [tr(hi, 'Concurrent calls (L = λ × W)', 'Concurrent calls (L = λ × W)'), fmt(conc, 0), conc > 300 ? 'warn' : 'good']]} />
    <Mute>{tr(hi, 'Defaults: 100,000 runs, 800,000 calls, 9.26 per second, 92.6 at peak and about 370 concurrent. Check provider quotas, apply per-tenant limits and backpressure, and scale worker pools separately.', 'Defaults: 100,000 runs, 800,000 calls, 9.26 per second, peak par 92.6 aur lagbhag 370 concurrent. Provider quotas dekho, per-tenant limits aur backpressure lagao, aur worker pools alag scale karo.')}</Mute></div>;
}

function Pick({ hi, t, rows, lab }) {
  const [i, setI] = useState(0);
  return <div className="il-card"><h3>{t}</h3><Chips items={rows.map(x => x[0])} v={i} set={setI} /><p className="good"><b>{lab}:</b> {rows[i][1]}</p></div>;
}
function Cases({ hi }) {
  const [q, setQ] = useState('');
  const f = D.EVAL_CASES.filter(c => c.join(' ').toLowerCase().includes(q.toLowerCase()));
  return <div className="il-card"><h3>{tr(hi, 'Evaluation dataset', 'Evaluation dataset')}</h3><input className="il-search" value={q} onChange={e => setQ(e.target.value)} placeholder={tr(hi, 'Filter cases…', 'Cases filter karo…')} aria-label="Filter" /><Table head={[tr(hi, 'Test case', 'Test case'), tr(hi, 'Expected behaviour', 'Expected behaviour')]} rows={f} /></div>;
}
function Story10({ hi }) { const [i, setI] = useState(0); return <div className="il-card"><h3>{tr(hi, 'Ten things to remember', 'Yaad rakhne wali das cheezein')}</h3><div className="il-chips2">{D.TEN.map((x, k) => <button key={x} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)}>{k + 1}. {x}</button>)}</div><p className="il-remember">{D.TEN.join(' → ')}</p></div>; }

function QAList({ hi }) {
  const [o, setO] = useState(-1);
  return <div className="il-card" lang={hi ? 'hi-Latn' : 'en'}>{D.QA.map((x, i) => <div key={i} className={'il-qa' + (o === i ? ' open' : '')}><button type="button" aria-expanded={o === i} onClick={() => setO(o === i ? -1 : i)}><span>{i + 1}</span>{hi ? x[2] : x[0]}</button>{o === i && <div><blockquote>{hi ? x[3] : x[1]}</blockquote></div>}</div>)}</div>;
}
function Quiz({ st, save, hi }) {
  const p = st.quiz || {}; const sc = D.QUIZ.filter((q, i) => p[i] === q[2]).length; const done = Object.keys(p).length === D.QUIZ.length;
  return <div className="il-card">{D.QUIZ.map((q, i) => { const v = p[i]; const d = v !== undefined; return <div key={i} className="sp-mcq"><p><b>{i + 1}.</b> {q[0]}</p><div className="sp-opts">{q[1].map((o, oi) => <button key={oi} type="button" disabled={d} onClick={() => save({ quiz: { ...p, [i]: oi } })} className={d ? (oi === q[2] ? 'right' : oi === v ? 'wrong' : '') : ''}>{o}</button>)}</div>{d && <p className={'sp-why ' + (v === q[2] ? 'ok' : 'no')}>{v === q[2] ? '✓ ' : '✗ '}{hi ? q[4] : q[3]}</p>}</div>; })}{done && <p className="sp-score">Score: {sc}/{D.QUIZ.length} <button type="button" className="ghost" onClick={() => save({ quiz: {} })}>Retry</button></p>}</div>;
}
function Assign({ st, save, hi }) {
  const d = st.assign || []; const t = i => save({ assign: d.includes(i) ? d.filter(x => x !== i) : [...d, i] });
  return <div className="il-card"><div className="il-meter"><i style={{ width: 100 * d.length / D.ASSIGN.length + '%' }} /></div><p className="il-mute">{d.length}/{D.ASSIGN.length} {tr(hi, 'done · saved in this browser', 'done · is browser mein saved')}</p>{D.ASSIGN.map((a, i) => <label key={i} className={'il-chk' + (d.includes(i) ? ' on' : '')}><input type="checkbox" checked={d.includes(i)} onChange={() => t(i)} /><span>{a}</span></label>)}</div>;
}

const TOC = [['story', 'Story'], ['single', 'Single or multi'], ['patterns', 'Patterns'], ['hld', 'Architecture'], ['plan', 'Supervisor and DAG'], ['state', 'State and recovery'], ['design', 'Design and data'], ['code', 'Code'], ['stream', 'Kafka and streaming'], ['gov', 'Approval and security'], ['fail', 'Failures'], ['cost', 'Cost and capacity'], ['ops', 'Observability and evals'], ['adr', 'Frameworks and ADRs'], ['qa', 'Interview'], ['lab', 'Quiz']];

export default function AgentLab() {
  const [st, setSt] = useState(load); const [hi, setHiS] = useState(initHi);
  const [ct, setCt] = useState(0), [mt, setMt] = useState(0);
  const setHi = v => { setHiS(v); try { localStorage.setItem(LK, v ? 'hi' : 'en'); } catch {} };
  const save = p => { const n = { ...st, ...p }; setSt(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const T = (en, h) => tr(hi, en, h);
  return <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'}>
    <div className="crumb"><Link to="/">Home</Link> › Multi-agent orchestration lab</div>
    <header className="il-hero"><small>AI05 · AI System Design Masterclass · Principal Architect</small><h1 className="page">{T('Multi-Agent Orchestration Platform: Rohan\'s risk assessment, an interactive lab', 'Multi-Agent Orchestration Platform: Rohan ka risk assessment, interactive lab')}</h1>
      <div className="il-tabs" role="group" aria-label="Language"><button type="button" aria-pressed={hi} className={hi ? 'on' : ''} onClick={() => setHi(true)}>Hinglish</button><button type="button" aria-pressed={!hi} className={!hi ? 'on' : ''} onClick={() => setHi(false)}>English</button></div>
      <p className="lead">{T('One manager, specialist agents, a task graph, checkpoints, budgets, human approval and verification. Learn how a bank coordinates AI agents safely, and when not to use them at all.', 'Ek manager, specialist agents, task graph, checkpoints, budgets, human approval aur verification. Seekho ki bank AI agents ko safely kaise coordinate karta hai, aur kab unhe use hi nahi karna.')}</p>
      <p className="il-mute">{T('A reference design with illustrative numbers and prices, not a deployed or tested system. Code is a sketch. This lab is my own explanation of the AI05 note.', 'Reference design jisme numbers aur prices illustrative hain, deployed ya tested system nahi. Code sketch hai. Yeh lab AI05 note ki meri apni vyakhya hai.')} <Link to="/lab/mcp-platform">{T('Previous: AI04 MCP platform lab', 'Pichla: AI04 MCP platform lab')}</Link></p>
      <nav className="il-toc" aria-label="Sections">{TOC.map(([id, t]) => <button key={id} type="button" onClick={() => go(id)}>{t}</button>)}</nav></header>

    <Sec id="story" n="1" title={T('The business problem: one request, many departments', 'Business problem: ek request, kai departments')}><Story hi={hi} k="open" /><Dia code={D.FLOWS.biz} id="biz" />
      <Note>{T('Each agent is specialized. The supervisor decides who does what, which tasks run in parallel and how results are consolidated.', 'Har agent specialized hai. Supervisor tay karta hai ki kaun kya karega, kaun se tasks parallel chalenge aur results kaise consolidate honge.')}</Note></Sec>

    <Sec id="single" n="2" title={T('Traditional, single agent or multi-agent?', 'Traditional, single agent ya multi-agent?')}><Story hi={hi} k="team" />
      <div className="il-card"><Table head={[T('Capability', 'Capability'), T('Traditional app', 'Traditional app'), T('Single AI agent', 'Single AI agent'), T('Multi-agent platform', 'Multi-agent platform')]} rows={D.COMPARE} /></div>
      <Need hi={hi} />
      <Note>{T('Not every AI application needs multi-agent architecture. If one RAG pipeline solves the business problem, do not introduce agents.', 'Har AI application ko multi-agent architecture nahi chahiye. Ek RAG pipeline se problem solve ho to agents mat jodo.')}</Note></Sec>

    <Sec id="agent" n="3" title={T('What exactly is an AI agent?', 'AI agent asal mein kya hai?')}>
      <div className="il-grid2"><Dia code={D.FLOWS.agent} id="agent-d" /><div className="il-card"><h3>Agent = Model + Instructions + Tools + State + Control</h3><p>{T('The LLM is only the intelligence. The agent is the whole execution system. The Compliance Agent has regulatory instructions, policy-retrieval tools, customer context and a compliance output schema. It must not be allowed to execute a payment.', 'LLM sirf intelligence hai. Agent poora execution system hai. Compliance Agent ke paas regulatory instructions, policy-retrieval tools, customer context aur compliance output schema hota hai. Use payment execute karne ki permission nahi honi chahiye.')}</p></div></div>
      <div className="il-card"><h3>{T('Problems a multi-agent design solves', 'Multi-agent design kaunsi problems solve karta hai')}</h3><Table head={[T('Business problem', 'Business problem'), T('Architecture solution', 'Architecture solution')]} rows={D.PROBLEMS} /></div></Sec>

    <Sec id="patterns" n="4" title={T('Orchestration patterns and workflow versus agentic', 'Orchestration patterns aur workflow vs agentic')}>
      <Patterns hi={hi} />
      <div className="il-grid2"><div className="il-card"><h3>{T('Workflow: the developer fixes the path', 'Workflow: developer path tay karta hai')}</h3><Dia code={D.FLOWS.wf} id="wf" /></div><div className="il-card"><h3>{T('Agentic: the model chooses within limits', 'Agentic: model limits ke andar chunta hai')}</h3><Dia code={D.FLOWS.agentic} id="agentic" /></div></div>
      <Note>{T('Enterprise answer: a hybrid. A deterministic outer workflow, AI decisions inside bounded steps, mandatory security and compliance controls, explicit termination, and human approval for consequential actions.', 'Enterprise jawab: hybrid. Deterministic outer workflow, bounded steps ke andar AI decisions, mandatory security aur compliance controls, explicit termination, aur consequential actions ke liye human approval.')}</Note></Sec>

    <Sec id="hld" n="5" title={T('High-level design and request lifecycle', 'High-level design aur request lifecycle')}>
      <Dia code={D.FLOWS.hld} id="hld-d" cap={T('React and Spring Boot at the edge, a Python LangGraph orchestration engine in the middle, specialized agents, then the gateways to models, knowledge and tools.', 'Edge par React aur Spring Boot, beech mein Python LangGraph orchestration engine, specialized agents, phir models, knowledge aur tools ke gateways.')} />
      <div className="il-card"><h3>{T('Technology selection', 'Technology selection')}</h3><Table head={[T('Layer', 'Layer'), T('Technology', 'Technology'), T('Responsibility', 'Zimmedari')]} rows={D.STACK} /><Mute>{T('A proposed reference stack. Using both Spring Boot and Python demonstrates enterprise integration, it is not mandatory.', 'Proposed reference stack. Spring Boot aur Python dono use karna enterprise integration dikhane ke liye hai, mandatory nahi.')}</Mute></div>
      <Dia code={D.FLOWS.life} id="life-d" cap={T('A browser disconnect must not cancel the run: the user reconnects and fetches the existing status.', 'Browser disconnect run cancel nahi karna chahiye: user reconnect karke existing status le.')} /></Sec>

    <Sec id="plan" n="6" title={T('The supervisor, the plan and the DAG', 'Supervisor, plan aur DAG')}><Story hi={hi} k="manager" />
      <div className="il-grid2"><div className="il-card"><h3>{T('Seven responsibilities', 'Saat zimmedariyan')}</h3><Table head={[T('Responsibility', 'Zimmedari'), T('Example', 'Example')]} rows={D.SUP} /></div><div><Code c={D.CODE.plan} lang="json" /></div></div>
      <Validate hi={hi} />
      <Dia code={D.FLOWS.dag} id="dag-d" /><Dag hi={hi} />
      <div className="il-card"><h3>{T('Agent registry', 'Agent registry')}</h3><Code c={D.CODE.reg} lang="json" /><Mute>{T('Gives capability discovery, versions, input and output contracts, ownership, tool permissions and health. Platform admins control it, never an LLM.', 'Capability discovery, versions, input aur output contracts, ownership, tool permissions aur health deta hai. Ise platform admins control karte hain, LLM nahi.')}</Mute></div></Sec>

    <Sec id="state" n="7" title={T('Memory, shared state and checkpoints', 'Memory, shared state aur checkpoints')}><Story hi={hi} k="crash" />
      <div className="il-grid2"><div className="il-card"><h3>{T('Six kinds of memory', 'Chhe tarah ki memory')}</h3><Table head={[T('Type', 'Type'), T('Example', 'Example'), T('Storage', 'Storage')]} rows={D.MEM} /></div><div className="il-card"><h3>AgentContext = RelevantTask + AuthorizedData + RequiredEvidence</h3><p>{T('Giving every agent the full conversation is expensive and a security risk. Agents exchange structured findings and evidence references, not unrestricted chat histories.', 'Har agent ko poori conversation dena mehnga bhi hai aur security risk bhi. Agents structured findings aur evidence references exchange karte hain, unrestricted chat histories nahi.')}</p></div></div>
      <Dia code={D.FLOWS.ckpt} id="ckpt" /><Checkpoint hi={hi} />
      <Dia code={D.FLOWS.state} id="state-d" /><Machine hi={hi} /></Sec>

    <Sec id="design" n="8" title={T('Agent communication, MCP, A2A, LLD and data', 'Agent communication, MCP, A2A, LLD aur data')}>
      <div className="il-grid2"><div className="il-card"><h3>{T('How agents talk', 'Agents kaise baat karte hain')}</h3><Table head={[T('Mechanism', 'Mechanism'), T('Use case', 'Use case')]} rows={D.COMM} /></div><div className="il-card"><h3>{T('Who does what', 'Kaun kya karta hai')}</h3><Table head={[T('Technology', 'Technology'), T('Purpose', 'Purpose')]} rows={D.TECH} /><Mute>{T('MCP is not an orchestration framework, and A2A does not give you a workflow engine.', 'MCP orchestration framework nahi hai, aur A2A workflow engine nahi deta.')}</Mute></div></div>
      <Dia code={D.FLOWS.a2a} id="a2a" /><Dia code={D.FLOWS.mcp} id="mcp-d" cap={T('Tool discovery is not authorization: every call still passes policy checks.', 'Tool discovery authorization nahi hai: har call policy checks se guzarti hai.')} />
      <Dia code={D.FLOWS.cls} id="cls" />
      <div className="il-grid2"><div className="il-card"><h3>{T('Tables', 'Tables')}</h3><Table head={[T('Table', 'Table'), T('Important fields', 'Important fields')]} rows={D.TABLES} /><Mute>{T('Use optimistic locking or another concurrency control when workers update shared state.', 'Workers shared state update karein to optimistic locking ya koi aur concurrency control use karo.')}</Mute></div><div className="il-card"><h3>{T('API contract', 'API contract')}</h3><Table head={['Method', 'Endpoint', T('Responsibility', 'Zimmedari')]} rows={D.API} /><Mute>{T('Starting a run returns HTTP 202 Accepted with a runId and an eventsUrl.', 'Run shuru karne par HTTP 202 Accepted, runId aur eventsUrl milta hai.')}</Mute></div></div></Sec>

    <Sec id="code" n="9" title={T('LangGraph, Spring Boot and Spring AI code', 'LangGraph, Spring Boot aur Spring AI code')}>
      <Tabs items={['LangGraph', 'Spring Boot BFF', 'Spring AI agent', 'React SSE', T('Budgets', 'Budgets')]} v={ct} set={setCt} />
      {ct === 0 && <><Code c={D.CODE.graph} lang="python" /><Mute>{T('A deterministic graph with parallel agents, not a supervisor that writes unrestricted graphs. Production compiles it with a durable checkpointer and a unique run ID per thread.', 'Deterministic graph parallel agents ke saath, aisa supervisor nahi jo unrestricted graphs likhe. Production mein durable checkpointer aur har thread ke liye unique run ID ke saath compile hota hai.')}</Mute></>}
      {ct === 1 && <Code c={D.CODE.java} lang="java" />}
      {ct === 2 && <Code c={D.CODE.agent} lang="java" />}
      {ct === 3 && <Code c={D.CODE.sse} lang="typescript" />}
      {ct === 4 && <Code c={D.CODE.budget} lang="yaml" />}
      <Code c={D.CODE.folder} lang="text" /></Sec>

    <Sec id="stream" n="10" title={T('Kafka workers and the React dashboard', 'Kafka workers aur React dashboard')}>
      <div className="il-grid2"><Dia code={D.FLOWS.kafka} id="kafka-d" /><div className="il-card"><h3>{T('Illustrative topics', 'Illustrative topics')}</h3><Table head={[T('Topic', 'Topic'), T('Purpose', 'Purpose')]} rows={D.TOPICS} /></div></div>
      <Kafka hi={hi} />
      <Dia code={D.FLOWS.sse} id="sse-d" /><Replay hi={hi} />
      <Note>{T('Show execution progress, tool status and evidence to the user, never private model reasoning. Native EventSource cannot send custom authorization headers, so use same-origin session cookies or an authenticated streaming implementation.', 'User ko execution progress, tool status aur evidence dikhao, private model reasoning kabhi nahi. Native EventSource custom authorization headers nahi bhej sakta, isliye same-origin session cookies ya authenticated streaming implementation use karo.')}</Note></Sec>

    <Sec id="gov" n="11" title={T('Human approval and security', 'Human approval aur security')}>
      <Dia code={D.FLOWS.hitl} id="hitl" /><Note>{T('Approval binds to the exact action, parameters, identity, expiration and workflow version. Example: “initiate a customer credit-limit review”, requested by the Credit Risk Agent, approved by an authorized Risk Manager.', 'Approval exact action, parameters, identity, expiration aur workflow version se bandhi hoti hai. Example: “customer credit-limit review shuru karo”, Credit Risk Agent ne maanga, authorized Risk Manager ne approve kiya.')}</Note>
      <Dia code={D.FLOWS.perm} id="perm-d" /><Perms hi={hi} />
      <Pick hi={hi} t={T('Security risk and mitigation', 'Security risk aur mitigation')} rows={D.SECURITY} lab={T('Mitigation', 'Mitigation')} />
      <Mute>{T('Controls live outside the model. An agent may not hold more permission than the user it acts for, and a supervisor cannot grant one just by listing it in a plan.', 'Controls model ke bahar rehte hain. Agent us user se zyada permission nahi rakh sakta jiske liye kaam karta hai, aur supervisor plan mein likhkar permission nahi de sakta.')}</Mute></Sec>

    <Sec id="fail" n="12" title={T('Failures, loops and duplicate payments', 'Failures, loops aur duplicate payments')}><Story hi={hi} k="budget" />
      <Pick hi={hi} t={T('What happens when…', 'Kya hota hai jab…')} rows={D.FAILS} lab={T('Recovery', 'Recovery')} />
      <Dia code={D.FLOWS.dup} id="dup" cap={T('A timeout is not a failure. Query by key and reconcile, never blindly retry.', 'Timeout failure nahi hai. Key se query karke reconcile karo, andhadhund retry nahi.')} />
      <Budget hi={hi} />
      <Mute>{T('This connects to the distributed transactions lab: idempotency, outbox, Saga and reconciliation.', 'Yeh distributed transactions lab se judta hai: idempotency, outbox, Saga aur reconciliation.')} <Link to="/lab/transactions">{T('Open it', 'Kholo')}</Link></Mute></Sec>

    <Sec id="cost" n="13" title={T('Cost, tokens and capacity', 'Cost, tokens aur capacity')}>
      <Code c={D.CODE.cost} lang="python" /><Cost hi={hi} /><Cap hi={hi} /></Sec>

    <Sec id="ops" n="14" title={T('Observability and evaluation', 'Observability aur evaluation')}>
      <Dia code={D.FLOWS.trace} id="trace-d" />
      <div className="il-grid2"><div className="il-card"><h3>{T('Metrics', 'Metrics')}</h3><Table head={[T('Metric', 'Metric'), T('Purpose', 'Purpose')]} rows={D.METRICS} /><Mute>{T('Do not record sensitive prompts or financial data in logs indiscriminately.', 'Sensitive prompts ya financial data ko logs mein andhadhund record mat karo.')}</Mute></div><div className="il-card"><h3>{T('Four evaluation levels', 'Chaar evaluation levels')}</h3><Table head={[T('Level', 'Level'), T('Measure', 'Measure')]} rows={D.EVAL_LEVELS} /><Mute>{T('Golden datasets, deterministic assertions, human review and a calibrated LLM judge, which is never the sole authority for critical controls.', 'Golden datasets, deterministic assertions, human review aur calibrated LLM judge, jo critical controls ka akela faisla kabhi nahi karta.')}</Mute></div></div>
      <Cases hi={hi} /></Sec>

    <Sec id="adr" n="15" title={T('Frameworks, ADRs and roadmap', 'Frameworks, ADRs aur roadmap')}>
      <div className="il-card"><h3>{T('Framework selection', 'Framework selection')}</h3><Table head={[T('Framework', 'Framework'), T('Primary strength', 'Primary strength'), T('Suitable use', 'Suitable use')]} rows={D.FRAMEWORKS} /><Mute>{T('Recommended here: Spring Boot, Spring AI, LangGraph and MCP, with PostgreSQL for durable state. Add Temporal only for long-running, highly durable processes, and avoid two competing orchestration engines.', 'Yahan recommended: Spring Boot, Spring AI, LangGraph aur MCP, durable state ke liye PostgreSQL. Temporal sirf long-running, highly durable processes ke liye jodo, aur do competing orchestration engines se bacho.')}</Mute></div>
      <div className="il-card"><h3>{T('Twelve proposed ADRs', 'Barah proposed ADRs')}</h3><Table head={['ADR', T('Decision', 'Decision'), T('Rationale', 'Rationale')]} rows={D.ADR} /><Mute>{T('All proposed for this reference architecture, not approved production decisions.', 'Sab is reference architecture ke liye proposed hain, approved production decisions nahi.')}</Mute></div></Sec>

    <Sec id="qa" n="16" title={T('Principal architect interview', 'Principal architect interview')} lead={T('Twenty questions with architect-level answers. Say yours aloud first.', 'Bees sawaal, architect-level answers ke saath. Pehle apna jawab bolkar dekho.')}><QAList hi={hi} /><h3>{T('Two-minute answer', 'Do minute ka answer')}</h3><blockquote className="il-story">{hi ? D.TWO_MIN[1] : D.TWO_MIN[0]}</blockquote></Sec>

    <Sec id="lab" n="17" title={T('Quiz, roadmap and assignments', 'Quiz, roadmap aur assignments')}><Story hi={hi} k="end" />
      <Dia code={D.FLOWS.story} id="story-d" cap={T('The whole system in one picture. Remember it for interviews.', 'Poora system ek tasveer mein. Interview ke liye yaad rakho.')} /><Story10 hi={hi} />
      <h3>{T('Knowledge check', 'Knowledge check')}</h3><Quiz st={st} save={save} hi={hi} />
      <h3>{T('Six-week roadmap (illustrative)', 'Chhe hafte ka roadmap (illustrative)')}</h3><Table head={[T('Week', 'Week'), T('Milestone', 'Milestone'), T('Deliverables', 'Deliverables')]} rows={D.WEEKS.map((w, i) => [i + 1, w[0], w[1]])} />
      <h3>{T('Ten hands-on assignments', 'Das hands-on assignments')}</h3><Assign st={st} save={save} hi={hi} />
      <p className="il-remember"><b>{T('Takeaway', 'Takeaway')}:</b> {T('The job is not to make agents talk. It is to make their joint work secure, reliable, scalable, explainable, recoverable and cost-controlled.', 'Kaam agents ko baat karwana nahi hai. Unke saath ke kaam ko secure, reliable, scalable, explainable, recoverable aur cost-controlled banana hai.')}</p>
      <div className="il-refs"><b>{T('References', 'References')}</b><ul>{D.REFS.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></div></Sec>
  </div>;
}
