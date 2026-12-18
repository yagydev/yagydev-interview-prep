import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Slider, Sec, Code, Note, Dia, fmt } from './InferenceLab.jsx';
import { Tabs, Table } from './GatewayLab.jsx';
import * as D from '../data/mcpPlatformLab.js';

const KEY = 'mcp-platform-lab-v1', LK = 'labs-lang';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const initHi = () => { try { return localStorage.getItem(LK) !== 'en'; } catch { return true; } };
const Chk = ({ v, set, children }) => <label className="il-tog"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} /> {children}</label>;
const tr = (hi, en, h) => hi ? h : en;
const Story = ({ hi, k }) => { const s = D.STORY[k]; return <div className="il-story"><b>{hi ? s[0] : s[1]}</b><p>{hi ? s[2] : s[3]}</p></div>; };
const Chips = ({ items, v, set }) => <div className="il-chips2">{items.map((x, k) => <button key={k} type="button" className={k === v ? 'on' : ''} onClick={() => set(k)}>{x}</button>)}</div>;

/* 2 integration calculator */
function NM({ hi }) {
  const [n, setN] = useState(20), [m, setM] = useState(50);
  return <div className="il-card"><h3>{tr(hi, 'How many integrations?', 'Kitne integrations?')}</h3>
    <Slider label={tr(hi, 'AI applications (N)', 'AI applications (N)')} v={n} set={setN} min={1} max={100} step={1} />
    <Slider label={tr(hi, 'Business services (M)', 'Business services (M)')} v={m} set={setM} min={1} max={200} step={1} />
    <div className="il-kpis"><div><small>{tr(hi, 'Point-to-point N × M', 'Point-to-point N × M')}</small><b>{fmt(n * m, 0)}</b></div><div><small>{tr(hi, 'Shared platform N + M', 'Shared platform N + M')}</small><b>{fmt(n + m, 0)}</b></div><div><small>{tr(hi, 'Relationships saved', 'Bachat')}</small><b>{fmt(Math.max(0, n * m - n - m), 0)}</b></div></div>
    <p className="il-mute">{tr(hi, 'Topology counts only, assuming every app needs every service and adapters are reused. Not measured code savings. Mapping, authorization, tests and versioning still cost effort, and the shared platform adds a hop and a larger blast radius.', 'Sirf topology counts, maan ke ki har app ko har service chahiye aur adapters reuse hote hain. Measured code savings nahi. Mapping, authorization, tests aur versioning ka kaam phir bhi hai, aur shared platform ek hop aur bada blast radius jodta hai.')}</p></div>;
}

/* 3 primitives */
function Prims({ hi }) {
  const [i, setI] = useState(0); const p = D.PRIMS[i];
  return <div className="il-card"><h3>{tr(hi, 'Pick a primitive', 'Primitive chuno')}</h3><Chips items={D.PRIMS.map(x => x[0])} v={i} set={setI} />
    <div className="il-grid2"><div className="il-step"><small>{tr(hi, 'Who controls it', 'Kaun control karta hai')}</small><p>{p[1]}</p></div><div className="il-step"><small>{tr(hi, 'Methods', 'Methods')}</small><p><code>{p[2]}</code></p></div></div>
    <p><b>{tr(hi, 'Banking example', 'Banking example')}:</b> {p[3]}</p><p className="il-mute">{hi ? p[4] : tr(hi, 'Model-controlled never means unrestricted: the host and the server both still authorise. Roots are context, not a sandbox. Never use elicitation to collect secrets.', '')}</p></div>;
}

/* 4 json-rpc */
function Rpc({ hi }) {
  const [i, setI] = useState(0); const r = D.JRPC[i];
  return <div className="il-card"><h3>{tr(hi, 'Five message shapes', 'Paanch message shapes')}</h3><Chips items={D.JRPC.map(x => x[0])} v={i} set={setI} />
    <p>{hi ? r[3] : r[1]}</p><Code c={r[2]} lang="json" />
    <p className="il-mute">{tr(hi, 'JSON-RPC errors are protocol failures. isError true is a valid call whose operation failed. Do not read HTTP 200 as business success, and never use the JSON-RPC id as a business idempotency key.', 'JSON-RPC errors protocol failures hain. isError true valid call hai jiska operation fail hua. HTTP 200 ko business success mat samjho, aur JSON-RPC id ko business idempotency key kabhi mat banao.')}</p></div>;
}

/* 5 lifecycle */
function Life({ hi }) {
  const [i, setI] = useState(0); const s = D.LIFE[i];
  return <div className="il-card"><h3>{tr(hi, 'Walk the lifecycle', 'Lifecycle step by step')}</h3><Chips items={D.LIFE.map((x, k) => (k + 1) + '. ' + x[0])} v={i} set={setI} />
    <p>{hi ? s[2] : s[1]}</p><Code c={s[3]} lang="json" /></div>;
}

/* 6 discovery funnel */
function Funnel({ hi }) {
  const [t, setT] = useState(10000), [a, setA] = useState(20), [b, setB] = useState(25), [c, setC] = useState(16), [k, setK] = useState(3);
  const t1 = Math.round(t * a / 100), t2 = Math.round(t1 * b / 100), t3 = Math.round(t2 * c / 100), t4 = Math.min(t3, 10), t5 = Math.min(t4, k);
  const rows = [[tr(hi, 'Registered tools', 'Registered tools'), t], [tr(hi, 'After tenant filter', 'Tenant filter ke baad'), t1], [tr(hi, 'After authorization filter', 'Authorization filter ke baad'), t2], [tr(hi, 'After domain filter', 'Domain filter ke baad'), t3], [tr(hi, 'After semantic retrieval (top 10)', 'Semantic retrieval (top 10) ke baad'), t4], [tr(hi, 'Schemas sent to the LLM', 'LLM ko bheje schemas'), t5]];
  return <div className="il-card"><h3>{tr(hi, 'Permission-aware tool funnel', 'Permission-aware tool funnel')}</h3>
    <Slider label={tr(hi, 'Registered tools', 'Registered tools')} v={t} set={setT} min={500} max={20000} step={500} />
    <Slider label={tr(hi, 'Tenant keeps (%)', 'Tenant rakhta hai (%)')} v={a} set={setA} min={1} max={100} step={1} />
    <Slider label={tr(hi, 'Authorization keeps (% of that)', 'Authorization rakhta hai (%)')} v={b} set={setB} min={1} max={100} step={1} />
    <Slider label={tr(hi, 'Domain keeps (% of that)', 'Domain rakhta hai (%)')} v={c} set={setC} min={1} max={100} step={1} />
    <Slider label={tr(hi, 'Final top-k', 'Final top-k')} v={k} set={setK} min={1} max={10} step={1} />
    {rows.map((r, i) => <div key={i} className="il-bar"><span>{r[0]}</span><i style={{ width: Math.max(1, 100 * r[1] / t) + '%' }} /><b>{fmt(r[1], 0)}</b></div>)}
    <p className="il-mute">{tr(hi, 'Defaults reproduce the note\'s 10,000, 2,000, 500, 80, 10, 3. Unauthorized tools never reach the model, but retrieval still grants no access: execution authorizes again. Measure recall so a poor ranking does not hide the right tool.', 'Defaults note ke 10,000, 2,000, 500, 80, 10, 3 reproduce karte hain. Unauthorized tools model tak nahi pahunchte, par retrieval access nahi deta: execution par phir authorization hota hai. Recall naapo taaki kharab ranking sahi tool na chhupa de.')}</p></div>;
}

/* 7 registry states */
function Registry({ hi }) {
  const [s, setS] = useState('Draft'); const [h, setH] = useState(['Draft']);
  const go = n => { setS(n); setH(x => [...x, n]); };
  return <div className="il-card"><h3>{tr(hi, 'Move a tool through its lifecycle', 'Tool ko lifecycle mein chalao')}</h3>
    <p>{tr(hi, 'Current state', 'Current state')}: <b className={s === 'Active' ? 'good' : s === 'Disabled' || s === 'Rejected' ? 'warn' : ''}>{s}</b> {s === 'Active' ? tr(hi, '— visible to entitled users', '— entitled users ko dikhta hai') : tr(hi, '— not advertised to models', '— models ko advertise nahi hota')}</p>
    <div className="il-chips2">{D.REGISTRY_STATES[s].map(n => <button key={n} type="button" onClick={() => go(n)}>→ {n}</button>)}<button type="button" className="ghost" onClick={() => { setS('Draft'); setH(['Draft']); }}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <p className="il-mute">{h.join(' → ')}</p>
    <p className="il-mute">{tr(hi, 'Hash the reviewed description and schemas. An unexpected change returns the tool to Review. Health is not approval: a healthy tool can still be Disabled. Keep historical versions for audit.', 'Reviewed description aur schemas ka hash rakho. Unexpected change tool ko Review mein wapas bhejta hai. Health approval nahi hai: healthy tool bhi Disabled ho sakta hai. Audit ke liye purane versions rakho.')}</p></div>;
}

/* 8 gateway decision simulator */
const ROLES = ['Customer support', 'Payment officer', 'Compliance officer', 'AI agent'];
const TOOLS = ['Get account status', 'Initiate payment', 'Retrieve AML policy', 'Modify customer KYC'];
function decide(role, tool, o) {
  const steps = []; const ok = (t, d) => steps.push([t, d, true]); const no = (t, d) => { steps.push([t, d, false]); return { steps, end: 'REJECTED', why: d }; };
  if (!o.active) return no('Registry', 'Tool is disabled or unknown');
  ok('Registry', 'Tool is active and approved');
  const rule = D.POLICY.find(p => p[0] === ROLES[role] && p[1] === TOOLS[tool]);
  if (!rule) return no('Policy', 'No matching rule, fail closed');
  if (rule[2] === 'Deny' || rule[2].startsWith('Deny')) return no('Policy', 'Policy says: ' + rule[2]);
  if (o.tenant === false) return no('Tenant', 'Authenticated tenant does not own the object');
  ok('Tenant', 'Tenant owns the object');
  if (rule[2].startsWith('Allow if assigned')) { if (!o.assigned) return no('Policy', 'Principal is not assigned to this customer'); ok('Policy', 'Allowed: principal is assigned'); }
  else ok('Policy', 'Policy says: ' + rule[2]);
  if (!o.schema) return no('Schema', 'Arguments fail the input schema');
  ok('Schema', 'Arguments match the schema');
  if (rule[2] === 'Approval required') {
    if (o.approval === 'none') return { steps: [...steps, ['Approval', 'Exact action persisted, waiting for an approver', null]], end: 'PENDING_APPROVAL', why: 'Waiting for an authorized approver' };
    if (o.approval === 'expired') return no('Approval', 'Approval expired: reauthorize and ask again');
    if (o.approval === 'changed') return no('Approval', 'Request hash changed since approval: new approval needed');
    ok('Approval', 'Hash, approver and expiry verified');
  }
  ok('Execute', 'Reserve durable execution with an idempotency key, call the domain server');
  ok('Domain', 'Domain server authorizes the object and business rules independently');
  return { steps, end: 'SUCCESS', why: 'Executed, audited and returned' };
}
function Decision({ hi }) {
  const [role, setRole] = useState(1), [tool, setTool] = useState(1);
  const [o, setO] = useState({ active: true, tenant: true, assigned: true, schema: true, approval: 'valid' });
  const up = p => setO(x => ({ ...x, ...p }));
  const r = decide(role, tool, o);
  return <div className="il-card"><h3>{tr(hi, 'Gateway decision simulator', 'Gateway decision simulator')}</h3>
    <div className="il-grid2"><div><small>{tr(hi, 'Who is calling', 'Kaun call kar raha hai')}</small><Chips items={ROLES} v={role} set={setRole} /></div><div><small>{tr(hi, 'Which tool', 'Kaun sa tool')}</small><Chips items={TOOLS} v={tool} set={setTool} /></div></div>
    <div className="il-chips2"><Chk v={o.active} set={v => up({ active: v })}>{tr(hi, 'Tool active', 'Tool active')}</Chk><Chk v={o.tenant} set={v => up({ tenant: v })}>{tr(hi, 'Tenant matches', 'Tenant match')}</Chk><Chk v={o.assigned} set={v => up({ assigned: v })}>{tr(hi, 'Assigned to customer', 'Customer assigned')}</Chk><Chk v={o.schema} set={v => up({ schema: v })}>{tr(hi, 'Valid arguments', 'Valid arguments')}</Chk></div>
    <small>{tr(hi, 'Approval state', 'Approval state')}</small><Chips items={['none', 'valid', 'expired', 'changed']} v={['none', 'valid', 'expired', 'changed'].indexOf(o.approval)} set={k => up({ approval: ['none', 'valid', 'expired', 'changed'][k] })} />
    <ol className="il-ul">{r.steps.map((s, i) => <li key={i} className={s[2] === true ? 'good' : s[2] === false ? 'warn' : ''}><b>{s[0]}</b>: {s[1]} {s[2] === true ? '✓' : s[2] === false ? '✗' : '…'}</li>)}</ol>
    <p className={r.end === 'SUCCESS' ? 'good' : 'warn'}><b>{r.end}</b> · {r.why}</p>
    <p className="il-mute">{tr(hi, 'Rules come from the note\'s example policy. Any combination without a rule is denied: fail closed. The model\'s own arguments never supply identity or tenant.', 'Rules note ki example policy se hain. Jis combination ka rule nahi, wo deny: fail closed. Model ke arguments identity ya tenant kabhi nahi dete.')}</p></div>;
}

/* 9 approval binding */
function Approval({ hi }) {
  const [amt, setAmt] = useState(1000000), [appr, setAppr] = useState(null), [mins, setMins] = useState(0), [same, setSame] = useState(false);
  const canon = 'initiate_payment|A|B|' + amt;
  const valid = appr && appr.hash === canon && mins < 5 && !(same && appr.by === 'requester');
  return <div className="il-card"><h3>{tr(hi, 'Approval is bound to the exact action', 'Approval exact action se bandhi hai')}</h3>
    <Slider label={tr(hi, 'Amount (INR)', 'Amount (INR)')} v={amt} set={setAmt} min={100000} max={2000000} step={100000} />
    <Slider label={tr(hi, 'Minutes since approval', 'Approval ke baad minutes')} v={mins} set={setMins} min={0} max={10} step={1} />
    <div className="il-chips2"><button type="button" onClick={() => setAppr({ hash: canon, by: 'officer' })}>{tr(hi, 'Officer approves this exact action', 'Officer exact action approve karta hai')}</button><button type="button" onClick={() => setAppr({ hash: canon, by: 'requester' })}>{tr(hi, 'Requester approves own action', 'Requester khud approve karta hai')}</button><button type="button" className="ghost" onClick={() => setAppr(null)}>{tr(hi, 'Clear', 'Clear')}</button></div>
    <Chk v={same} set={setSame}>{tr(hi, 'Policy requires maker-checker (requester ≠ approver)', 'Policy maker-checker maangti hai (requester ≠ approver)')}</Chk>
    <div className="il-kpis"><div><small>{tr(hi, 'Current request hash', 'Current request hash')}</small><b>{canon}</b></div><div><small>{tr(hi, 'Approved hash', 'Approved hash')}</small><b>{appr ? appr.hash : '—'}</b></div><div><small>{tr(hi, 'Expiry', 'Expiry')}</small><b>{mins < 5 ? tr(hi, 'valid', 'valid') : tr(hi, 'expired', 'expire')}</b></div></div>
    <p className={valid ? 'good' : 'warn'}><b>{!appr ? tr(hi, 'No approval: execution is blocked', 'Approval nahi: execution blocked') : valid ? tr(hi, 'Approval valid: revalidate policy, then execute once', 'Approval valid: policy revalidate karo, phir ek baar execute') : appr.hash !== canon ? tr(hi, 'Arguments changed: the old approval is invalid', 'Arguments badle: purani approval invalid') : mins >= 5 ? tr(hi, 'Approval expired', 'Approval expire ho gayi') : tr(hi, 'Maker-checker violated: requester cannot approve', 'Maker-checker toota: requester approve nahi kar sakta')}</b></p>
    <p className="il-mute">{tr(hi, 'Single-use approvals are consumed atomically, but an idempotent resume must return the existing outcome rather than write twice. Approval never replaces authorization.', 'Single-use approvals atomically consume hoti hain, par idempotent resume existing outcome lautaye, dobara write na kare. Approval authorization ki jagah nahi leti.')}</p></div>;
}

/* 10 lost response */
function Lost({ hi }) {
  const [s, setS] = useState(0), [key, setKey] = useState(true);
  const names = [tr(hi, 'Blind retry', 'Andhadhund retry'), tr(hi, 'Mark FAILED, stop', 'FAILED mark karke ruk jao'), tr(hi, 'UNKNOWN, then reconcile by key', 'UNKNOWN, phir key se reconcile')];
  const pay = s === 0 ? (key ? 1 : 2) : 1;
  const state = s === 0 ? (key ? 'SUCCESS' : 'SUCCESS (twice)') : s === 1 ? 'FAILED (wrong)' : 'SUCCESS';
  const bad = pay > 1 || s === 1;
  return <div className="il-card"><h3>{tr(hi, 'Payment committed, response lost', 'Payment ho gayi, response kho gaya')}</h3><Chips items={names} v={s} set={setS} /><Chk v={key} set={setKey}>{tr(hi, 'Payment Service enforces a stable idempotency key', 'Payment Service stable idempotency key enforce karti hai')}</Chk>
    <div className="il-kpis"><div><small>{tr(hi, 'Payments in the ledger', 'Ledger mein payments')}</small><b className={pay > 1 ? 'warn' : 'good'}>{pay}</b></div><div><small>{tr(hi, 'Execution state recorded', 'Execution state')}</small><b className={bad ? 'warn' : 'good'}>{state}</b></div></div>
    <p className={bad ? 'warn' : 'good'}>{s === 0 && !key ? tr(hi, 'The retry created a second payment. Never retry a write without a downstream-enforced key.', 'Retry ne doosri payment bana di. Downstream-enforced key ke bina write retry kabhi mat karo.') : s === 0 ? tr(hi, 'The downstream deduplicated by key, so one payment exists. This works only because the domain enforces it.', 'Downstream ne key se dedupe kiya, isliye ek payment hai. Yeh tabhi chalta hai jab domain enforce kare.') : s === 1 ? tr(hi, 'One payment exists but the system believes it failed: the user may pay again. A timeout is not a confirmed failure.', 'Ek payment hai par system maanta hai ki fail hui: user dobara pay kar sakta hai. Timeout confirmed failure nahi hai.') : tr(hi, 'Query the outcome with the same business key, find the canonical payment, persist SUCCESS. No duplicate and the state is true.', 'Wahi business key se outcome poochho, canonical payment milti hai, SUCCESS persist karo. Duplicate nahi aur state sach hai.')}</p></div>;
}

/* 11 capacity */
function Capacity({ hi }) {
  const [u, setU] = useState(100000), [a, setA] = useState(10), [r, setR] = useState(2), [t, setT] = useState(5), [l, setL] = useState(500), [cap, setCap] = useState(200), [ut, setUt] = useState(70);
  const rps = u * a / 100 * r * t / 60, inflight = rps * l / 1000, eff = cap * ut / 100, rep = Math.max(3, Math.ceil(rps / eff)), over = rps > 2000;
  return <div className="il-card"><h3>{tr(hi, 'Capacity calculator', 'Capacity calculator')}</h3>
    <Slider label={tr(hi, 'Registered users', 'Registered users')} v={u} set={setU} min={10000} max={500000} step={10000} />
    <Slider label={tr(hi, 'Active (%)', 'Active (%)')} v={a} set={setA} min={1} max={50} step={1} />
    <Slider label={tr(hi, 'Requests per active user per minute', 'Requests per active user per minute')} v={r} set={setR} min={1} max={10} step={1} />
    <Slider label={tr(hi, 'Tool calls per request', 'Tool calls per request')} v={t} set={setT} min={1} max={15} step={1} />
    <Slider label={tr(hi, 'Mean tool latency (ms)', 'Mean tool latency (ms)')} v={l} set={setL} min={100} max={3000} step={100} />
    <Slider label={tr(hi, 'Assumed max RPS per replica', 'Assumed max RPS per replica')} v={cap} set={setCap} min={50} max={500} step={10} />
    <Slider label={tr(hi, 'Target utilization (%)', 'Target utilization (%)')} v={ut} set={setUt} min={30} max={90} step={5} />
    <div className="il-kpis"><div><small>{tr(hi, 'Tool calls / sec', 'Tool calls / sec')}</small><b>{fmt(rps, 2)}</b></div><div><small>{tr(hi, 'In-flight (L = λ × W)', 'In-flight (L = λ × W)')}</small><b>{fmt(inflight, 2)}</b></div><div><small>{tr(hi, 'Gateway replicas', 'Gateway replicas')}</small><b>{rep}</b></div></div>
    <p className={over ? 'warn' : 'good'}>{over ? tr(hi, 'Above the proposed 2,000 RPS target: provision more or apply quotas.', 'Proposed 2,000 RPS target se upar: aur provision karo ya quotas lagao.') : tr(hi, 'Within the proposed 2,000 RPS target.', 'Proposed 2,000 RPS target ke andar.')}</p>
    <p className="il-mute">{tr(hi, 'Tool RPS = (U × A × R × T) / 60. Replicas = max(3, ceil(RPS / (RPS per replica × utilization))). Defaults give 1,666.67 RPS, 833.33 in flight and 12 replicas. These are assumptions, not load-test results: the real bottleneck is often a downstream service, identity exchange, a database or the LLM provider.', 'Tool RPS = (U × A × R × T) / 60. Replicas = max(3, ceil(RPS / (RPS per replica × utilization))). Defaults se 1,666.67 RPS, 833.33 in flight aur 12 replicas aate hain. Yeh assumptions hain, load-test results nahi: asli bottleneck aksar downstream service, identity exchange, database ya LLM provider hota hai.')}</p></div>;
}

/* trace */
function Trace({ hi }) {
  const rows = [['Intent classification', 0, 350], ['Tool discovery', 350, 400], ['Transaction MCP', 400, 850], ['Risk MCP', 850, 1150], ['Compliance MCP', 1150, 1550], ['Final LLM response', 1550, 2850]];
  const [par, setPar] = useState(false);
  return <div className="il-card"><h3>{tr(hi, 'Trace TRACE-101', 'Trace TRACE-101')}</h3>
    <Chk v={par} set={setPar}>{tr(hi, 'Run Risk and Compliance in parallel', 'Risk aur Compliance parallel chalao')}</Chk>
    {rows.map((x, i) => { const d = x[2] - x[1]; return <div key={i} className="il-bar"><span>{x[0]}</span><i style={{ width: 100 * d / 1300 + '%' }} /><b>{d} ms</b></div>; })}
    <p><b>{tr(hi, 'Total', 'Total')}: {fmt(par ? 2850 - 300 : 2850, 0)} ms</b> {par ? tr(hi, '(saved 300 ms, the shorter of Risk and Compliance)', '(300 ms bacha, Risk aur Compliance mein se chhota)') : tr(hi, '(sequential)', '(sequential)')}</p>
    <p className="il-mute">{tr(hi, 'Risk needs the transaction data, so it must wait for Transaction MCP. Compliance policy lookup does not depend on Risk, so only read-only independent calls may run in parallel. Correlation IDs are not secrets or authorization. Keep user and customer IDs out of metric labels.', 'Risk ko transaction data chahiye, isliye Transaction MCP ka wait. Compliance policy lookup Risk par depend nahi karta, isliye sirf read-only independent calls parallel chalti hain. Correlation IDs secret ya authorization nahi hain. Metric labels mein user aur customer IDs mat rakho.')}</p></div>;
}

/* threat picker */
function Threats({ hi }) {
  const [i, setI] = useState(0);
  return <div className="il-card"><h3>{tr(hi, 'Threat and mitigation', 'Threat aur mitigation')}</h3><Chips items={D.THREATS.map(x => x[0])} v={i} set={setI} /><p className="good"><b>{tr(hi, 'Mitigation', 'Mitigation')}:</b> {D.THREATS[i][1]}</p></div>;
}
function Failures({ hi }) {
  const [i, setI] = useState(0);
  return <div className="il-card"><h3>{tr(hi, 'What happens when…', 'Kya hota hai jab…')}</h3><Chips items={D.FAILS.map(x => x[0])} v={i} set={setI} /><p className="good"><b>{tr(hi, 'Handling', 'Handling')}:</b> {D.FAILS[i][1]}</p></div>;
}
function Cases({ hi }) {
  const [q, setQ] = useState('');
  const f = D.EVAL_CASES.filter(c => (c.join(' ')).toLowerCase().includes(q.toLowerCase()));
  return <div className="il-card"><h3>{tr(hi, 'Evaluation cases', 'Evaluation cases')}</h3><input className="il-search" value={q} onChange={e => setQ(e.target.value)} placeholder={tr(hi, 'Filter cases…', 'Cases filter karo…')} aria-label="Filter" /><Table head={['ID', tr(hi, 'Test', 'Test'), tr(hi, 'Expected', 'Expected')]} rows={f} /></div>;
}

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

const TOC = [['story', 'Story'], ['why', 'Why MCP'], ['basics', 'Fundamentals'], ['proto', 'Protocol'], ['req', 'Requirements'], ['hld', 'Architecture'], ['plane', 'Planes and gateway'], ['disc', 'Registry and discovery'], ['lld', 'Design and data'], ['code', 'Code'], ['front', 'Frontend and agent'], ['sec', 'Security and approval'], ['res', 'Resilience'], ['scale', 'Scale and observability'], ['test', 'Testing and evals'], ['deploy', 'Deploy and ADRs'], ['qa', 'Interview'], ['lab', 'Quiz'] ];

export default function McpPlatformLab() {
  const [st, setSt] = useState(load); const [hi, setHiS] = useState(initHi);
  const [ct, setCt] = useState(0), [ft, setFt] = useState(0), [rt, setRt] = useState(0), [ls, setLs] = useState(0);
  const setHi = v => { setHiS(v); try { localStorage.setItem(LK, v ? 'hi' : 'en'); } catch {} };
  const save = p => { const n = { ...st, ...p }; setSt(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const T = (en, h) => tr(hi, en, h);
  const [inv, setInv] = useState(0);
  return <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'}>
    <div className="crumb"><Link to="/">Home</Link> › Enterprise MCP platform lab</div>
    <header className="il-hero"><small>AI04 · AI System Design Masterclass · Principal Architect</small><h1 className="page">{T('Design an Enterprise MCP Platform: the Banking Copilot, an interactive lab', 'Enterprise MCP Platform design: Banking Copilot, interactive lab')}</h1>
      <div className="il-tabs" role="group" aria-label="Language"><button type="button" aria-pressed={hi} className={hi ? 'on' : ''} onClick={() => setHi(true)}>Hinglish</button><button type="button" aria-pressed={!hi} className={!hi ? 'on' : ''} onClick={() => setHi(false)}>English</button></div>
      <p className="lead">{T('One request touches transactions, fraud, compliance and ticketing. Learn how an enterprise connects AI to its systems with MCP, a governed gateway, permission-aware discovery, deterministic authorization, human approval and reconciliation.', 'Ek request transactions, fraud, compliance aur ticketing, sabko chhooti hai. Seekho ki enterprise AI ko apne systems se MCP, governed gateway, permission-aware discovery, deterministic authorization, human approval aur reconciliation ke saath kaise jodta hai.')}</p>
      <p className="il-mute">{T('A reference design with illustrative targets and numbers, not a deployed or tested system. SDK snippets are sketches: pin and verify compatible versions first. This lab is my own explanation of the AI04 note.', 'Reference design jisme targets aur numbers illustrative hain, deployed ya tested system nahi. SDK snippets sketches hain: pehle compatible versions pin aur verify karo. Yeh lab AI04 note ki meri apni vyakhya hai.')}</p>
      <nav className="il-toc" aria-label="Sections">{TOC.map(([id, t]) => <button key={id} type="button" onClick={() => go(id)}>{t}</button>)}</nav></header>

    <Sec id="story" n="1" title={T('The business problem: one line, ten systems', 'Business problem: ek line, das systems')}><Story hi={hi} k="open" />
      <Dia code={D.FLOWS.story} id="story-d" />
      <div className="il-card"><h3>{T('The ten-step workflow', 'Das-step workflow')}</h3><Chips items={D.INV.map((_, i) => String(i + 1))} v={inv} set={setInv} /><p><b>{D.INV[inv][0]}</b>: {hi ? D.INV[inv][2] : D.INV[inv][1]}</p></div>
      <Note>{T('Core principle: the LLM proposes the action, the agent coordinates the workflow, MCP standardizes capability access, deterministic policy authorizes execution, and enterprise services keep authority over business operations.', 'Core principle: LLM action propose karta hai, agent workflow coordinate karta hai, MCP capability access standardise karta hai, deterministic policy execution authorise karti hai, aur business operations ki authority enterprise services ke paas rehti hai.')}</Note></Sec>

    <Sec id="why" n="2" title={T('What problems an enterprise MCP platform solves', 'Enterprise MCP platform kaunsi problems solve karta hai')}><Story hi={hi} k="phone" />
      <div className="il-card"><Table head={[T('Business problem', 'Business problem'), T('Architectural solution', 'Architectural solution')]} rows={D.PROBLEMS} /></div>
      <Note>{T('MCP standardizes communication. It does not by itself provide security policy, governance, approval workflows, true multi-tenancy, reliability or scalability. Those you design. MCP tells you how to call a payment tool, not whether this employee may debit this account.', 'MCP communication standardise karta hai. Security policy, governance, approval workflows, true multi-tenancy, reliability ya scalability khud nahi deta. Wo aap design karte ho. MCP batata hai payment tool kaise call karna hai, yeh nahi ki yeh employee yeh account debit kar sakta hai ya nahi.')}</Note>
      <Dia code={D.FLOWS.nm} id="nm" /><NM hi={hi} /></Sec>

    <Sec id="basics" n="3" title={T('MCP fundamentals, host, client and server', 'MCP fundamentals, host, client aur server')}>
      <div className="il-grid2"><div className="il-card"><h3>{T('Where MCP sits', 'MCP kahan baithta hai')}</h3><Table head={[T('Technology', 'Technology'), T('Responsibility', 'Zimmedari')]} rows={D.TECH} /><p className="il-mute">{T('MCP does not replace REST. An MCP server can call REST, GraphQL, JDBC, gRPC or existing services. It is also distinct from model-provider function calling: the host translates authorized tool specs and tool-call requests into MCP operations.', 'MCP REST ko replace nahi karta. MCP server REST, GraphQL, JDBC, gRPC ya existing services call kar sakta hai. Yeh model-provider function calling se bhi alag hai: host authorized tool specs aur tool-call requests ko MCP operations mein badalta hai.')}</p></div><Dia code={D.FLOWS.fund} id="fund" /></div>
      <Dia code={D.FLOWS.hcs} id="hcs" />
      <div className="il-grid2">{D.ROLES3.map(r => <div key={r[0]} className="il-card"><h3>{r[0]}</h3><p>{hi ? r[3] : r[1]}</p><p className="il-mute">{r[2]}</p></div>)}</div>
      <Dia code={D.FLOWS.prim} id="prim" /><Prims hi={hi} /></Sec>

    <Sec id="proto" n="4" title={T('Protocol: JSON-RPC, lifecycle and transport', 'Protocol: JSON-RPC, lifecycle aur transport')}>
      <Rpc hi={hi} /><div className="il-card"><h3>{T('Four identities, never confuse them', 'Chaar identities, confuse mat karo')}</h3><Table head={[T('Identity', 'Identity'), T('Purpose', 'Purpose')]} rows={D.IDENT} /></div>
      <Dia code={D.FLOWS.life} id="life" /><Life hi={hi} />
      <Dia code={D.FLOWS.cancel} id="cancel" cap={T('Cancellation is cooperative and cannot reverse a committed business side effect.', 'Cancellation cooperative hai aur committed business side effect ko reverse nahi kar sakta.')} />
      <div className="il-grid2"><div className="il-card"><h3>{T('STDIO vs Streamable HTTP', 'STDIO vs Streamable HTTP')}</h3><Table head={[T('Feature', 'Feature'), 'STDIO', 'Streamable HTTP']} rows={D.TRANSPORT} /></div><Dia code={D.FLOWS.trans} id="trans" /></div>
      <Note>{T('Proposed transport for the Banking Copilot: Streamable HTTP. It is different from the legacy HTTP+SSE transport, and it may use SSE for streaming but need not. Treat session IDs as untrusted and bind them to an authenticated identity, since HTTP authorization is independent of the session ID. For STDIO, log to stderr so you do not corrupt the protocol stream. The browser SSE from the BFF is a different layer from MCP transport.', 'Banking Copilot ke liye proposed transport: Streamable HTTP. Yeh legacy HTTP+SSE transport se alag hai, aur streaming ke liye SSE use kar sakta hai par zaroori nahi. Session IDs ko untrusted maano aur authenticated identity se bind karo, kyunki HTTP authorization session ID se independent hai. STDIO mein stderr par log karo taaki protocol stream kharab na ho. BFF se browser ka SSE MCP transport se alag layer hai.')}</Note></Sec>

    <Sec id="req" n="5" title={T('Requirements', 'Requirements')}>
      <div className="il-grid2"><div className="il-card"><h3>{T('Functional', 'Functional')}</h3><Table head={['ID', T('Requirement', 'Requirement')]} rows={D.FR} /></div><div className="il-card"><h3>{T('Non-functional, proposed targets', 'Non-functional, proposed targets')}</h3><Table head={[T('Metric', 'Metric'), T('Target', 'Target')]} rows={D.NFR} /><p className="il-mute">{T('A platform availability target is not a promise that each dependency succeeds. Give every dependency its own SLO and failure posture. Platform-metadata RPO does not give financial-ledger guarantees: specify those in the domain.', 'Platform availability target ka matlab yeh nahi ki har dependency succeed hogi. Har dependency ka apna SLO aur failure posture rakho. Platform-metadata RPO financial-ledger guarantees nahi deta: wo domain mein specify karo.')}</p></div></div>
      <Note>{T('A registration documents owner, endpoint, schema, authorization scope, risk rating, idempotency, timeout, allowed network destinations, output sensitivity, SLA and support contact. A call is rejected if the tool is disabled, unknown or not entitled.', 'Registration mein owner, endpoint, schema, authorization scope, risk rating, idempotency, timeout, allowed network destinations, output sensitivity, SLA aur support contact documented hote hain. Tool disabled, unknown ya not entitled ho to call reject hoti hai.')}</Note></Sec>

    <Sec id="hld" n="6" title={T('High-level design', 'High-level design')}><Story hi={hi} k="office" />
      <Dia code={D.FLOWS.hld} id="hld-d" cap={T('Channels, host and BFF, AI01 to AI03 services, the MCP gateway platform, domain MCP servers and cross-cutting infrastructure.', 'Channels, host aur BFF, AI01 se AI03 services, MCP gateway platform, domain MCP servers aur cross-cutting infrastructure.')} />
      <div className="il-card"><h3>{T('Architecture principles', 'Architecture principles')}</h3><ul className="il-ul">{D.PRINCIPLES.map(x => <li key={x}>{x}</li>)}</ul></div>
      <Dia code={D.FLOWS.inv} id="inv-d" cap={T('The full investigation. Authorization and audit repeat on every call. Not every operation needs approval, but every operation needs authorization.', 'Poori investigation. Authorization aur audit har call par dohrate hain. Har operation ko approval nahi chahiye, par har operation ko authorization chahiye.')} /></Sec>

    <Sec id="plane" n="7" title={T('Control plane, data plane and the gateway', 'Control plane, data plane aur gateway')}>
      <div className="il-grid2"><div className="il-card"><h3>{T('Two planes', 'Do planes')}</h3><Table head={[T('Control plane', 'Control plane'), T('Data plane', 'Data plane')]} rows={D.CPDP} /><p className="il-mute">{T('If registry management is briefly down, runtime executions can continue on cached versioned policy inside bounded validity and revocation limits. Sensitive operations fail closed when current authorization cannot be established. Revocation must invalidate caches promptly. A cached discovery result is not an authorization grant.', 'Registry management thodi der down ho to runtime executions bounded validity aur revocation limits ke andar cached versioned policy par chalte reh sakte hain. Current authorization establish na ho paaye to sensitive operations fail closed. Revocation caches ko jaldi invalidate kare. Cached discovery authorization grant nahi hai.')}</p></div><Dia code={D.FLOWS.cpdp} id="cpdp" /></div>
      <Dia code={D.FLOWS.gw} id="gw" cap={T('The gateway is a server to upstream hosts and a client to downstream servers. It is custom architecture, not a protocol primitive.', 'Gateway upstream hosts ke liye server aur downstream servers ke liye client hai. Yeh custom architecture hai, protocol primitive nahi.')} />
      <div className="il-card"><h3>{T('Eight gateway responsibilities', 'Gateway ki aath zimmedariyan')}</h3><Table head={['', T('Responsibility', 'Responsibility')]} rows={D.GWRESP} /><p className="il-mute">{T('An aggregating gateway terminates separate protocol relationships: independent request IDs, pagination and capability sets, and it advertises only what it really supports. Do not tunnel upstream credentials, and do not assume downstream tools share a trust boundary. Trade-off: central governance and reuse against latency, a bottleneck and a bigger blast radius. Mitigate with replicas, bulkheads and domain segmentation. The alternative is direct clients with a common policy library.', 'Aggregating gateway alag protocol relationships terminate karta hai: independent request IDs, pagination aur capability sets, aur sirf wahi advertise karta hai jo sach mein support karta ho. Upstream credentials tunnel mat karo, aur maan mat lo ki downstream tools ek trust boundary share karte hain. Trade-off: central governance aur reuse badle latency, bottleneck aur bade blast radius ke. Replicas, bulkheads aur domain segmentation se kam karo. Alternative: common policy library ke saath direct clients.')}</p></div></Sec>

    <Sec id="disc" n="8" title={T('Registry and dynamic tool discovery', 'Registry aur dynamic tool discovery')}>
      <div className="il-grid2"><div><Code c={D.CODE.reg} lang="json" /></div><Dia code={D.FLOWS.reg} id="reg-d" /></div>
      <Registry hi={hi} />
      <Dia code={D.FLOWS.disc} id="disc-d" /><Funnel hi={hi} />
      <div className="il-card"><h3>{T('Retrieval algorithm', 'Retrieval algorithm')}</h3><ol className="il-ul">{['Resolve principal, tenant, channel and current policy.', 'Filter active approved tools by entitlement.', 'Filter domain and operation type using intent.', 'Rank lexical and semantic relevance using reviewed descriptions.', 'Return a bounded top-k of tool definitions.', 'Ask for clarification if ambiguous, or route to a deterministic high-risk workflow.', 'Validate the proposed canonical tool name, version and arguments at execution.'].map(x => <li key={x}>{x}</li>)}</ol><p className="il-mute">{T('Namespace tools, for example payment.get_payment_status and account.get_account_status. Key caches by tenant, entitlement set, policy version and catalog version, so a search never returns a same-named tool from another tenant.', 'Tools ko namespace do, jaise payment.get_payment_status aur account.get_account_status. Caches ko tenant, entitlement set, policy version aur catalog version se key karo, taaki search kisi doosre tenant ka same-name tool na de.')}</p></div></Sec>

    <Sec id="lld" n="9" title={T('Low-level design and database', 'Low-level design aur database')}>
      <Dia code={D.FLOWS.cls} id="cls" />
      <Dia code={D.FLOWS.exec} id="exec-d" cap={T('UNKNOWN matters in banking: a timeout is not always a failure, and cancellation does not imply rollback.', 'Banking mein UNKNOWN important hai: timeout hamesha failure nahi, aur cancellation ka matlab rollback nahi.')} />
      <div className="il-grid2"><div><Code c={D.CODE.req} lang="json" /></div><div className="il-card"><h3>{T('Contract controls', 'Contract controls')}</h3><p>{T('Input schemas: required fields, types, lengths, enums, numeric bounds and additionalProperties false where compatible. A schema cannot verify object entitlement or legal business state, so validate both.', 'Input schemas: required fields, types, lengths, enums, numeric bounds aur jahan compatible ho additionalProperties false. Schema object entitlement ya legal business state verify nahi kar sakta, isliye dono validate karo.')}</p></div></div>
      <div className="il-grid2"><div className="il-card"><h3>{T('Tables', 'Tables')}</h3><Table head={[T('Table', 'Table'), T('Responsibility', 'Responsibility')]} rows={D.TABLES} /></div><Dia code={D.FLOWS.er} id="er" /></div>
      <Code c={D.CODE.sql} lang="sql" />
      <Note>{T('PostgreSQL holds control-plane and execution metadata, Redis is a bounded non-authoritative cache, Kafka delivers events after the outbox publishes them. For financial writes the idempotency key is mandatory: reserve it atomically and reject the same key with a different canonical request hash. The gateway\'s unique constraint is not enough, the domain service must enforce its own. Do not store raw sensitive payloads indiscriminately, and keep audit tamper-evident.', 'PostgreSQL control-plane aur execution metadata rakhta hai, Redis bounded non-authoritative cache hai, Kafka outbox publish karne ke baad events deliver karta hai. Financial writes ke liye idempotency key mandatory hai: atomically reserve karo aur same key different canonical request hash ke saath reject karo. Gateway ka unique constraint kaafi nahi, domain service apna enforce kare. Raw sensitive payloads andhadhund store mat karo, aur audit tamper-evident rakho.')}</Note></Sec>

    <Sec id="code" n="10" title={T('Java and Python MCP servers', 'Java aur Python MCP servers')}>
      <Tabs items={['Spring AI tool', T('Gateway execution', 'Gateway execution'), 'Python risk server']} v={ct} set={setCt} />
      {ct === 0 && <><Code c={D.CODE.tool} lang="java" /><p className="il-mute">{T('Authenticated context must come from verified credentials and be propagated explicitly across async boundaries. Never bypass business authorization by reading core tables.', 'Authenticated context verified credentials se aaye aur async boundaries ke paar explicitly propagate ho. Core tables padhkar business authorization bypass mat karo.')}</p></>}
      {ct === 1 && <><Code c={D.CODE.exec} lang="java" /><Code c={D.CODE.boundary} lang="text" /><p className="il-mute">{T('Do not hold a database transaction open while waiting for a remote tool call. An invalid output after a committed write means reconcile, not automatic retry. Commit the business record and the domain outbox together.', 'Remote tool call ka wait karte hue database transaction khula mat rakho. Committed write ke baad invalid output ka matlab reconcile, automatic retry nahi. Business record aur domain outbox saath commit karo.')}</p></>}
      {ct === 2 && <><Code c={D.CODE.py} lang="python" /><Table head={['Java Spring Boot', 'Python']} rows={[['Core banking integration', 'ML inference'], ['Payment operations', 'Document processing'], ['Transaction management', 'Risk model execution'], ['Enterprise security', 'AI evaluation'], ['High-throughput business APIs', 'Data science workloads']]} /><p className="il-mute">{T('Both servers speak MCP, so a polyglot stack is possible. Do not duplicate business authorization in AI-specific code without enforcement in the authoritative domain service.', 'Dono servers MCP bolte hain, isliye polyglot stack possible hai. AI-specific code mein business authorization duplicate mat karo jab tak authoritative domain service mein enforce na ho.')}</p></>}</Sec>

    <Sec id="front" n="11" title={T('React frontend, LangGraph and MCP', 'React frontend, LangGraph aur MCP')}>
      <div className="il-grid2"><Dia code={D.FLOWS.react} id="react" /><div className="il-card"><h3>{T('Browser rules', 'Browser rules')}</h3><ul className="il-ul">{['The browser never gets direct access to MCP servers.', 'It never receives service credentials or hidden model reasoning.', 'The BFF authorizes workflow ownership on every stream and action.', 'CSRF controls for mutations, event IDs and dedupe on reconnect, versioned schemas, bounded memory.', 'A client-side approval toggle is never authorization.', 'Show workflow events, not chain-of-thought.'].map(x => <li key={x}>{x}</li>)}</ul></div></div>
      <Dia code={D.FLOWS.reactseq} id="reactseq" /><Code c={D.CODE.ts} lang="typescript" />
      <Dia code={D.FLOWS.lg} id="lg" />
      <Code c={D.CODE.route} lang="python" />
      <Note>{T('LangGraph and MCP are not competitors: LangGraph orchestrates the workflow, MCP reaches external capabilities. Persist typed state (request, authorized candidates, verified results, execution IDs, policy outcomes, pending approval), never hidden reasoning. Use durable checkpoints, bounded iterations, deadlines and tool budgets. An old checkpoint is not authority: revalidate approval and policy on resume. Parallelize only safe independent reads.', 'LangGraph aur MCP competitors nahi: LangGraph workflow orchestrate karta hai, MCP external capabilities tak pahunchata hai. Typed state persist karo (request, authorized candidates, verified results, execution IDs, policy outcomes, pending approval), hidden reasoning nahi. Durable checkpoints, bounded iterations, deadlines aur tool budgets rakho. Purana checkpoint authority nahi: resume par approval aur policy revalidate karo. Sirf safe independent reads parallel karo.')}</Note></Sec>

    <Sec id="sec" n="12" title={T('Authentication, authorization, approval and multi-tenancy', 'Authentication, authorization, approval aur multi-tenancy')}>
      <Dia code={D.FLOWS.authn} id="authn" />
      <div className="il-grid2"><div className="il-card"><h3>{T('Example policy', 'Example policy')}</h3><Table head={[T('Role', 'Role'), T('Tool', 'Tool'), T('Decision', 'Decision')]} rows={D.POLICY} /></div><div className="il-card"><p>{T('OIDC authenticates the user, an OAuth access token authorizes access to a resource server. Validate issuer, signature, audience, expiry and scopes. Use workload identity for service trust and scoped downstream tokens or token exchange, never uncontrolled passthrough. Never treat model arguments such as userId or tenantId as identity. RBAC gives role-level access, ABAC adds tenant, purpose, ownership, risk and amount. Fail closed when uncertain.', 'OIDC user ko authenticate karta hai, OAuth access token resource server ka access authorize karta hai. Issuer, signature, audience, expiry aur scopes validate karo. Service trust ke liye workload identity aur scoped downstream tokens ya token exchange, uncontrolled passthrough kabhi nahi. userId ya tenantId jaise model arguments ko identity mat maano. RBAC role-level access deta hai, ABAC tenant, purpose, ownership, risk aur amount jodta hai. Uncertain ho to fail closed.')}</p></div></div>
      <Code c={D.CODE.policy} lang="text" />
      <Decision hi={hi} />
      <Story hi={hi} k="approval" />
      <Dia code={D.FLOWS.appr} id="appr" /><Approval hi={hi} />
      <Dia code={D.FLOWS.inj} id="inj" cap={T('Even if a poisoned document fools the model into asking for a payment, deterministic enforcement and the domain service stop it.', 'Poisoned document model ko bahka bhi de, deterministic enforcement aur domain service use rok dete hain.')} />
      <Threats hi={hi} />
      <div className="il-card"><h3>{T('Multi-tenancy design', 'Multi-tenancy design')}</h3><ul className="il-ul">{D.TENANCY.map(x => <li key={x}>{x}</li>)}</ul></div></Sec>

    <Sec id="res" n="13" title={T('Resilience and distributed transactions', 'Resilience aur distributed transactions')}><Story hi={hi} k="lost" />
      <div className="il-card"><h3>{T('Patterns from the distributed transactions lab', 'Distributed transactions lab ke patterns')}</h3><Table head={[T('Pattern', 'Pattern'), T('Use here', 'Yahan use')]} rows={D.PATTERNS} /><p className="il-mute"><Link to="/lab/transactions">{T('Open the distributed transactions lab', 'Distributed transactions lab kholo')}</Link></p></div>
      <Dia code={D.FLOWS.lost} id="lost" /><Lost hi={hi} />
      <Failures hi={hi} />
      <Dia code={D.FLOWS.saga} id="saga-d" cap={T('Outbox relays events to Kafka, consumers deduplicate, and a reconciliation worker resolves uncertain outcomes.', 'Outbox events Kafka ko relay karta hai, consumers dedupe karte hain, aur reconciliation worker uncertain outcomes resolve karta hai.')} />
      <Note>{T('Never blindly retry a financial write after a timeout. MCP itself guarantees no exactly-once business execution. For a multi-step workflow use domain-approved compensating actions, not a pretend rollback: a financial compensation is a new governed transaction needing its own authorization. Kafka is commonly at-least-once, so consumers deduplicate. A dead-letter queue is for investigation, never a way to silently drop failed financial work.', 'Timeout ke baad financial write andhadhund retry mat karo. MCP khud exactly-once business execution guarantee nahi karta. Multi-step workflow ke liye domain-approved compensating actions use karo, pretend rollback nahi: financial compensation nayi governed transaction hai jise apni authorization chahiye. Kafka aam taur par at-least-once hai, isliye consumers dedupe karte hain. Dead-letter queue investigation ke liye hai, failed financial work chupchap girane ke liye nahi.')}</Note></Sec>

    <Sec id="scale" n="14" title={T('Scalability, capacity and observability', 'Scalability, capacity aur observability')}>
      <Capacity hi={hi} />
      <div className="il-card"><Table head={[T('Scenario', 'Scenario'), T('Users', 'Users'), T('Active', 'Active'), 'Req/min', 'Tools/req', T('Latency', 'Latency'), 'RPS', 'In-flight', 'Replicas']} rows={[['POC', '1,000', '10%', 2, 5, '0.5 s', 17, 9, '3 minimum'], ['Enterprise', '100,000', '10%', 2, 5, '0.5 s', '1,667', 834, 12], ['Peak', '100,000', '20%', 3, 5, '0.5 s', '5,000', '2,500', 36]]} /><p className="il-mute">{T('The peak case exceeds the proposed 2,000 RPS target: provision more or apply quotas.', 'Peak case proposed 2,000 RPS target se upar hai: aur provision karo ya quotas lagao.')}</p></div>
      <Dia code={D.FLOWS.scale} id="scale-d" />
      <div className="il-card"><ul className="il-ul">{['Stateless execution where practical, durable workflow state separate from transient connections.', 'Connection pooling per destination and trust scope, never pool user credentials unsafely.', 'Routing or shared session management for stateful MCP sessions.', 'Bounded concurrency, backpressure and per-tenant and per-domain quotas.', 'Cache reviewed metadata with bounded TTL and revocation.', 'Autoscale on in-flight requests, queue depth, CPU, throughput and domain saturation.', 'Scale Java IO-bound adapters, Python CPU or GPU workloads and the gateway independently.', 'Spread across availability zones, test losing one.', 'Plan for agent fan-out, bursts, retries, tail latency and downstream rate limits.', 'Shortlist tools to cut tokens, cache within freshness and authorization, record cost per completed workflow. Never trade mandatory controls for latency or cost.'].map(x => <li key={x}>{x}</li>)}</ul></div>
      <Dia code={D.FLOWS.trace} id="trace-d" /><Trace hi={hi} />
      <Note>{T('Use OpenTelemetry, Prometheus, Grafana, a tracing backend and a SIEM. Track success by tool and domain, p95 and p99, authorization failures, approval waiting time, schema failures, cache hits, retries, circuit state, concurrency, unknown outcomes with reconciliation age, and tokens and cost per workflow. Security audit is separately durable and access-controlled, and traces may be sampled but required audits never.', 'OpenTelemetry, Prometheus, Grafana, tracing backend aur SIEM use karo. Tool aur domain ke hisaab se success, p95 aur p99, authorization failures, approval waiting time, schema failures, cache hits, retries, circuit state, concurrency, unknown outcomes aur reconciliation age, aur workflow ke hisaab se tokens aur cost track karo. Security audit alag durable aur access-controlled hai, traces sample ho sakte hain par required audits kabhi nahi.')}</Note></Sec>

    <Sec id="test" n="15" title={T('MCP Inspector, testing and evaluation', 'MCP Inspector, testing aur evaluation')}>
      <div className="il-grid2"><div className="il-card"><h3>Inspector</h3><Code c={D.CODE.inspector} lang="bash" /><ol className="il-ul">{D.INSPECTOR.map(x => <li key={x}>{x}</li>)}</ol></div><div className="il-card"><h3>{T('Testing layers', 'Testing layers')}</h3><Table head={[T('Layer', 'Layer'), T('Coverage', 'Coverage')]} rows={D.TESTING} /></div></div>
      <div className="il-grid2"><div className="il-card"><h3>{T('Acceptance targets', 'Acceptance targets')}</h3><Table head={[T('Metric', 'Metric'), T('Proposed target', 'Proposed target')]} rows={D.EVAL_METRICS} /><p className="il-mute">{T('Acceptance criteria, not guarantees of production safety.', 'Acceptance criteria hain, production safety ki guarantee nahi.')}</p></div><div className="il-card"><p>{T('API testing checks the right result. AI evaluation checks the right tool, the right arguments, the workflow and a grounded conclusion. Use synthetic identities, signed expected outcomes, tool mocks, adversarial inputs and traces. Measure exact side effects and policy decisions, not only an LLM judge. Keep read and write workflows apart, test in staging without real payment credentials, and gate releases on negative, regression and red-team cases.', 'API testing sahi result check karti hai. AI evaluation sahi tool, sahi arguments, workflow aur grounded conclusion check karti hai. Synthetic identities, signed expected outcomes, tool mocks, adversarial inputs aur traces use karo. Exact side effects aur policy decisions naapo, sirf LLM judge nahi. Read aur write workflows alag rakho, staging mein real payment credentials ke bina test karo, aur releases ko negative, regression aur red-team cases par gate karo.')}</p></div></div>
      <Cases hi={hi} /></Sec>

    <Sec id="deploy" n="16" title={T('AWS deployment and architecture decisions', 'AWS deployment aur architecture decisions')}>
      <Dia code={D.FLOWS.aws} id="aws" />
      <Note>{T('EKS with private networking is an enterprise-scale reference. Keep domain MCP endpoints private, use network policy, workload identity and restricted egress, TLS, managed secrets with rotation, backups with tested restore, separate environments and synthetic data. EKS may be overkill for a POC: ECS Fargate or an existing container platform can be simpler and cheaper.', 'EKS private networking ke saath enterprise-scale reference hai. Domain MCP endpoints private rakho, network policy, workload identity aur restricted egress, TLS, rotation ke saath managed secrets, tested restore ke saath backups, alag environments aur synthetic data use karo. POC ke liye EKS overkill ho sakta hai: ECS Fargate ya existing container platform simple aur sasta ho sakta hai.')}</Note>
      <div className="il-card"><h3>CI/CD</h3><ol className="il-ul">{D.CICD.map(x => <li key={x}>{x}</li>)}</ol><p className="il-mute">{T('Rollback must respect persisted workflow state and schema compatibility.', 'Rollback persisted workflow state aur schema compatibility ka dhyan rakhe.')}</p></div>
      <div className="il-card"><h3>{T('Fifteen proposed ADRs', 'Pandrah proposed ADRs')}</h3><Table head={['ADR', T('Decision', 'Decision'), T('Reason', 'Reason'), T('Trade-off or alternative', 'Trade-off ya alternative')]} rows={D.ADR} /><p className="il-mute">{T('All proposed, not previously approved. Revisit when constraints, protocol version, residency, security review, cost or SLOs change.', 'Sab proposed hain, pehle se approved nahi. Constraints, protocol version, residency, security review, cost ya SLOs badle to dobara dekho.')}</p></div></Sec>

    <Sec id="qa" n="17" title={T('Principal architect interview', 'Principal architect interview')} lead={T('Twenty questions with architect-level answers. Say yours aloud first.', 'Bees sawaal, architect-level answers ke saath. Pehle apna jawab bolkar dekho.')}><QAList hi={hi} /><h3>{T('Two-minute answer', 'Do minute ka answer')}</h3><blockquote className="il-story">{hi ? D.TWO_MIN[1] : D.TWO_MIN[0]}</blockquote></Sec>

    <Sec id="lab" n="18" title={T('Quiz, roadmap, assignments and revision', 'Quiz, roadmap, assignments aur revision')}><Story hi={hi} k="end" />
      <Dia code={D.FLOWS.final} id="final" cap={T('The complete AI01 to AI04 picture to remember for interviews.', 'Poori AI01 se AI04 picture jo interview ke liye yaad rakhni hai.')} />
      <div className="il-card"><h3>{T('Five responsibilities', 'Paanch zimmedariyan')}</h3><Table head={[T('Component', 'Component'), T('Meaning', 'Matlab')]} rows={D.REMEMBER.map(r => [r[0], hi ? r[1] : r[2]])} /><p className="il-remember"><b>{T('Sequence', 'Sequence')}:</b> {D.SEQ.join(' → ')}</p></div>
      <h3>{T('Knowledge check', 'Knowledge check')}</h3><Quiz st={st} save={save} hi={hi} />
      <h3>{T('Six-week roadmap', 'Chhe hafte ka roadmap')}</h3><Table head={[T('Week', 'Week'), T('Focus', 'Focus'), T('Deliverables', 'Deliverables')]} rows={D.WEEKS.map((w, i) => [i + 1, w[0], w[1]])} />
      <h3>{T('Ten practical assignments', 'Das practical assignments')}</h3><Assign st={st} save={save} hi={hi} />
      <p className="il-mute">{T('Acceptance: all synthetic tasks work, unauthorized operations fail closed, duplicate-write tests show zero duplicate side effects, uncertain states resolve through reconciliation, traces correlate end to end, schemas validate, and capacity assumptions are grounded in real load tests. No live financial operations needed.', 'Acceptance: saare synthetic tasks chalte hain, unauthorized operations fail closed, duplicate-write tests mein zero duplicate side effects, uncertain states reconciliation se resolve, traces end to end correlate, schemas validate, aur capacity assumptions real load tests par based. Live financial operations ki zaroorat nahi.')}</p>
      <h3>{T('Revision notes', 'Revision notes')}</h3><div className="il-card"><ul className="il-ul">{D.REVISION.map(x => <li key={x}>{x}</li>)}</ul></div>
      <p className="il-remember"><b>{T('Takeaway', 'Takeaway')}:</b> {T('The LLM proposes, the agent coordinates, MCP standardizes access, the policy engine authorizes, and the enterprise service performs the operation.', 'LLM propose karta hai, agent coordinate karta hai, MCP access standardise karta hai, policy engine authorise karta hai, aur enterprise service operation karti hai.')}</p>
      <div className="il-refs"><b>{T('References', 'References')}</b><ul>{D.REFS.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></div></Sec>
  </div>;
}
