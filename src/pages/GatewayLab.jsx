import { Breadcrumb } from '../Breadcrumb.jsx';
import { useHinglish } from '../useLang.js';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Slider, Sec, Code, Note, Dia, fmt } from './InferenceLab.jsx';
import * as D0 from '../data/gatewayLab.js';
import { WalkCtx } from '../labsI18n.jsx';
import { LangCtx, makeH, useH, useHi, translateNs } from '../labsI18n.jsx';
const DH = translateNs(D0, ['FLOWS', 'CODE', 'DEPS', 'QA', 'TWO_MIN', 'REFS', 'ROADMAP']);
const D = D0;
const useD = () => (useHi() ? DH : D0);
import LangQA from './LangQA.jsx';
import * as HI from '../data/labsHinglish.js';

const KEY = 'gateway-lab-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const Tabs = ({ items, v, set }) => <div className="il-tabs" role="tablist">{items.map((t, i) => <button key={t} type="button" role="tab" aria-selected={i === v} className={i === v ? 'on' : ''} onClick={() => set(i)}>{t}</button>)}</div>;
export const Table = ({ head, rows }) => <div className="il-tbl il-cmp" style={{}}><div className="il-th" style={{ gridTemplateColumns: `repeat(${head.length},1fr)` }}>{head.map(h => <b key={h}>{h}</b>)}</div>{rows.map((r, i) => <div key={i} style={{ gridTemplateColumns: `repeat(${head.length},1fr)` }}>{r.map((c, j) => <span key={j}>{c}</span>)}</div>)}</div>;

/* 1 · before/after + problems */
function Story() {
  const H = useH(); const D = useD();
  const [after, setAfter] = useState(false); const [p, setP] = useState(0);
  return <>
    <div className="il-card"><Tabs items={[H("Before: every team for itself"), H("After: one gateway")]} v={after ? 1 : 0} set={i => setAfter(!!i)} />
      <Flow2 code={after ? D.FLOWS.after : D.FLOWS.before} id={after ? 'after' : 'before'} />
      <p className="il-mute">Five apps: {D.APPS.map(a => a[0]).join(', ')}.</p></div>
    <div className="il-card"><h3>{H("Seven problems, seven solutions")}</h3>
      <div className="il-chips2">{D.PROBLEMS.map((x, i) => <button key={x[0]} type="button" className={i === p ? 'on' : ''} onClick={() => setP(i)}>{x[0]}</button>)}</div>
      <div className="il-step"><small>{H("The pain")}</small><p>{D.PROBLEMS[p][2]}</p><small>{H("The architectural answer")}</small><h3>{D.PROBLEMS[p][1]}</h3></div>
      <p className="il-note">{H("A gateway is not just an HTTP proxy. It is a policy-driven model access layer.")}</p></div></>;
}
import Flow from '../Flow.jsx';
const Flow2 = ({ code, id }) => <figure className="il-fig"><Flow code={code} id={id} /></figure>;

/* 2 · which gateway */
function Which() {
  const H = useH(); const D = useD();
  const qs = [[H("Is this user allowed to call the application at all?"), 0], [H("Which approved model should answer, and what is the fallback?"), 1], [H("May this agent call the “block account” tool with these arguments?"), 2], [H("What is the next step in a multi-step task?"), 3], [H("Which provider has the cheapest approved price for this prompt?"), 1], [H("Should this MCP server be reachable by the compliance agent?"), 2]];
  const [i, setI] = useState(0); const [a, setA] = useState(null);
  return <div className="il-card"><h3>{H("Whose job is it?")}</h3><p><b>{qs[i][0]}</b></p>
    <div className="il-bar">{D.COMPONENTS.map((c, k) => <button key={c[0]} type="button" className={a === null ? '' : k === qs[i][1] ? 'pri' : k === a ? 'bad' : ''} disabled={a !== null} onClick={() => setA(k)}>{c[0]}</button>)}</div>
    {a !== null && <p className={'sp-why ' + (a === qs[i][1] ? 'ok' : 'no')}>{a === qs[i][1] ? '✓ ' : '✗ '}{D.COMPONENTS[qs[i][1]][0]}: {D.COMPONENTS[qs[i][1]][1]}.</p>}
    {a !== null && <button type="button" className="ghost" onClick={() => { setI((i + 1) % qs.length); setA(null); }}>{H("Next question ▶")}</button>}
    <Table head={[H("Component"), H("Main responsibility")]} rows={D.COMPONENTS.map(c => [c[0], c[1]])} />
    <p className="il-note">{H("These can be logical modules in a single deployment at first. Separate microservices are not mandatory.")}</p></div>;
}

/* 3 · requirements */
function Reqs({ st, save }) {
  const H = useH(); const D = useD();
  const d = st.fr || []; const t = i => save({ fr: d.includes(i) ? d.filter(x => x !== i) : [...d, i] });
  return <div className="il-grid2"><div className="il-card"><h3>{H("15 functional requirements")}</h3><div className="il-meter"><i style={{ width: 100 * d.length / D.FR.length + '%' }} /></div><p className="il-mute">{H("Tick the ones you would raise first in a requirements workshop")} ({d.length}/15, {H("saved here")}).</p>
    {D.FR.map((r, i) => <label key={r} className={'il-chk' + (d.includes(i) ? ' on' : '')}><input type="checkbox" checked={d.includes(i)} onChange={() => t(i)} /><span>FR{String(i + 1).padStart(2, '0')} · {r}</span></label>)}</div>
    <div className="il-card"><h3>{H("Proposed non-functional targets")}</h3><Table head={[H("Requirement"), H("Target (illustrative)")]} rows={D.NFR} /><Note>{H("Validate with business, security, platform and compliance stakeholders. Gateway uptime and provider inference availability are different SLOs.")}</Note></div></div>;
}

/* 4 · planes */
function GatewayIncident({ hi }) {
  const [scenario, choose] = useState(0);
  const outcomes = hi
    ? [
        [
          'Private endpoint band',
          'Approved local model par retry',
          'Bedrock private endpoint se pehla token aane se pehle timeout hua. Case local model ki context limit mein hai aur deadline mein waqt bacha hai. Gateway access aur budget dobara check karke approved local model ko ek retry bhejta hai. Meera ko usi screen par poora summary milta hai.',
        ],
        [
          'Dono private routes band',
          'Manual review ka raasta',
          'Public model healthy aur sasta hai, par is case ke liye allowed nahi hai. Gateway request rokta hai. Meera ko original case notes aur manual review ka option milta hai. Audit mein reason dikhta hai ki koi approved route available nahi tha.',
        ],
        [
          'Aadha jawab mila',
          'Adhura summary pehchaano',
          'Meera ko “Customer ne payment...” dikha aur stream toot gayi. Doosre model ka jawab usi line mein jodne se meaning badal sakta hai. Host draft ko incomplete mark karta hai. Meera naya attempt shuru kare toh policy phir check hogi aur naya jawab alag dikhega.',
        ],
      ]
    : [
        [
          'Private endpoint down',
          'Retry on the approved local model',
          'The private Bedrock endpoint times out before sending any text. The case fits the local model’s context window and time remains. The gateway rechecks access and budget, then makes one retry on the approved local model. Meera receives a complete summary in the same app.',
        ],
        [
          'Both private routes down',
          'Offer manual review',
          'A public model is healthy and cheaper, but the case policy excludes it. The gateway stops the request. Meera can still open the original notes and review the dispute manually. The audit record explains that no approved route was available.',
        ],
        [
          'Stream breaks halfway',
          'Flag the unfinished summary',
          'Meera sees “The customer made a payment…” and the stream drops. Appending a different model’s continuation could change the meaning. The host marks the draft incomplete. If Meera starts again, the new attempt goes through policy checks and appears separately.',
        ],
      ];
  return (
    <div className="il-card" lang={hi ? 'hi-Latn' : 'en'}>
      <h3>{hi ? 'Meera ki screen par kya hoga?' : 'What will Meera see?'}</h3>
      <p>
        {hi
          ? 'Is case ke liye sirf Bedrock private endpoint aur bank ka local model approved hain. Failure badal kar dekho ki gateway ka decision kaise badalta hai.'
          : 'For this case, the bank approves only its private Bedrock endpoint and its local model. Change the failure to see which action the gateway can take.'}
      </p>
      <div
        className="il-tabs"
        role="group"
        aria-label={hi ? 'Failure chuno' : 'Choose a failure'}
      >
        {outcomes.map(([name], i) => (
          <button
            key={i}
            type="button"
            aria-pressed={scenario === i}
            className={scenario === i ? 'on' : ''}
            onClick={() => choose(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <strong>{outcomes[scenario][1]}</strong>
        <p>{outcomes[scenario][2]}</p>
      </div>
      <p className="il-note">
        {hi
          ? 'Kya solve hua? Ab paanchon apps ek hi policy se decide karti hain ki retry kab karni hai aur kab rukna hai. Support team trace ID se dekh sakti hai ki kaunsa model chuna gaya aur kyun.'
          : 'What changed? All five apps now share one rule for when to retry and when to stop. Support can use a trace ID to explain which model handled the case and why.'}
      </p>
    </div>
  );
}

function Planes() {
  const H = useH(); const D = useD();
  const [i, setI] = useState(0); const x = D.PLANE[i];
  return <div className="il-card"><h3>{H("Control plane or data plane?")}</h3>
    <div className="il-grid2"><div><b>{H("Control plane")}</b><p className="il-mute">{H("Model registry, pricing, policies, approved deployments, routing, evaluation, canary and rollback. Like the committee that decides the rules.")}</p></div><div><b>{H("Data plane")}</b><p className="il-mute">{H("Live authentication, validation, routing, inference, streaming, failures and metering. Like the staff processing daily transactions.")}</p></div></div>
    <p><b>{H("What happens when…")}</b></p><div className="il-chips2">{D.PLANE.map((p, k) => <button key={k} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)}>{p[0]}</button>)}</div>
    <div className="il-step"><h3 className={x[2]}>{x[1]}</h3><p>{x[3]}</p></div></div>;
}

/* 5 · routing simulator */
const CLASSES = ['public', 'internal', 'confidential', 'restricted'];
function Router() {
  const H = useH(); const D = useD();
  const [task, setTask] = useState('faq'); const [cls, setCls] = useState('public'); const [res, setRes] = useState('any'); const [vis, setVis] = useState(false); const [tools, setTools] = useState(false);
  const [inT, setInT] = useState(2000); const [outT, setOutT] = useState(500); const [bud, setBud] = useState(0.02); const [minQ, setMinQ] = useState(85); const [pref, setPref] = useState('cost'); const [down, setDown] = useState({});
  const cost = d => (inT * d.pin + outT * d.pout) / 1e6;
  const rows = D.DEPS.map(d => {
    const why = [];
    if (down[d.id]) why.push(H('unhealthy / circuit open'));
    if (!d.classes.includes(cls)) why.push(H('not approved for {c} data').replace('{c}', cls));
    if (res === 'EU or private' && !['EU', 'PRIV'].includes(d.region)) why.push(H('region {r} outside EU/private').replace('{r}', d.region));
    if (res === 'private only' && d.region !== 'PRIV') why.push(H('region {r} is not private').replace('{r}', d.region));
    if (vis && !d.caps.includes('vision')) why.push(H('no vision capability'));
    if (tools && !d.caps.includes('tools')) why.push(H('no tool calling'));
    if (inT + outT > d.ctx) why.push(H('context {n} too small').replace('{n}', fmt(d.ctx, 0)));
    if (!why.length && cost(d) > bud) why.push(H('cost ${c} exceeds budget').replace('{c}', cost(d).toFixed(4)));
    return { d, why, c: cost(d) };
  });
  const ok = rows.filter(r => !r.why.length);
  const good = ok.filter(r => r.d.q[task] >= minQ);
  const pool = good.length ? good : ok;
  const key = r => pref === 'cost' ? r.c : pref === 'latency' ? r.d.lat : -r.d.q[task];
  const pick = [...pool].sort((a, b) => key(a) - key(b))[0];
  return <div className="il-grid2">
    <div className="il-card"><h3>{H("Request")}</h3>
      <label className="il-sl"><span>{H("Task")}</span><select value={task} onChange={e => setTask(e.target.value)}><option value="faq">{H("FAQ / simple text")}</option><option value="extraction">{H("Extraction")}</option><option value="reasoning">{H("Reasoning")}</option><option value="code">{H("Code")}</option></select></label>
      <label className="il-sl"><span>{H("Data class")}</span><select value={cls} onChange={e => setCls(e.target.value)}>{CLASSES.map(c => <option key={c}>{c}</option>)}</select></label>
      <label className="il-sl"><span>{H("Residency policy")}</span><select value={res} onChange={e => setRes(e.target.value)}><option value="any">{H("any")}</option><option value="EU or private">{H("EU or private")}</option><option value="private only">{H("private only")}</option></select></label>
      <label className="il-tog"><input type="checkbox" checked={vis} onChange={e => setVis(e.target.checked)} />{' '}{H("Needs vision (scanned document)")}</label>
      <label className="il-tog"><input type="checkbox" checked={tools} onChange={e => setTools(e.target.checked)} />{' '}{H("Needs tool calling")}</label>
      <Slider label={H("Input tokens")} v={inT} set={setInT} min={200} max={150000} step={200} /><Slider label={H("Output tokens")} v={outT} set={setOutT} min={50} max={4000} step={50} />
      <Slider label={H("Budget for this call")} v={bud} set={setBud} min={0.001} max={0.2} step={0.001} unit=" $" /><Slider label={H("Minimum quality for this task")} v={minQ} set={setMinQ} min={50} max={99} />
      <label className="il-sl"><span>{H("Rank eligible models by")}</span><select value={pref} onChange={e => setPref(e.target.value)}><option value="cost">{H("Lowest cost")}</option><option value="latency">{H("Lowest latency")}</option><option value="quality">{H("Highest quality")}</option></select></label>
      <p className="il-mute">{H("Click a deployment on the right to simulate an outage.")}</p></div>
    <div className="il-card"><h3>{H("Decision")}</h3>
      <div className="il-route">{rows.map(r => <button type="button" key={r.d.id} onClick={() => setDown(d => ({ ...d, [r.d.id]: !d[r.d.id] }))} className={(r.why.length ? 'out' : pick && pick.d.id === r.d.id ? 'win' : 'ok')}><b>{r.d.name}{down[r.d.id] ? ' (down)' : ''}</b><small>{r.d.region} · q{r.d.q[task]} · {r.d.lat}s · ${r.c.toFixed(4)}</small><span>{r.why.length ? '✗ ' + r.why.join('; ') : pick && pick.d.id === r.d.id ? H("★ selected") : H("✓ eligible, ranked lower")}</span></button>)}</div>
      {pick ? <p className="good">{H("Selected:")}{' '}<b>{pick.d.name}</b>{!good.length && <span className="warn"> (no eligible model meets quality {minQ}; best eligible chosen, so review the policy)</span>}</p> : <p className="warn"><b>{H("Fail closed.")}</b>{' '}{H("No eligible deployment. Return a controlled error. Do not fall back to a model that breaks policy just because it is available.")}</p>}
      <Note>{H("Security and capability are hard constraints, never weighted factors. Fallback must re-check the same constraints, remaining budget and deadline. Prices, latency and quality here are fictional.")}</Note></div></div>;
}

/* 6 · LLD + patterns */
function Lld() {
  const H = useH(); const D = useD();
  const [p, setP] = useState(0); const [c, setC] = useState(0);
  const codes = [[H("Adapter and registry"), D.CODE.adapter], [H("Router (hard filters then score)"), D.CODE.router], ['Gateway service (reserve, execute, reconcile)', D.CODE.service]];
  return <div className="il-grid2"><div className="il-card"><h3>{H("Eight patterns")}</h3><div className="il-chips2">{D.PATTERNS.map((x, i) => <button key={x[0]} type="button" className={i === p ? 'on' : ''} onClick={() => setP(i)}>{x[0]}</button>)}</div><div className="il-step"><h3>{D.PATTERNS[p][0]}</h3><p>{D.PATTERNS[p][1]}</p></div>
    <h3>{H("Routing strategies")}</h3><Table head={[H("Strategy"), H("Selection basis")]} rows={D.ROUTES} /></div>
    <div className="il-card"><Tabs items={codes.map(x => x[0].split(' (')[0])} v={c} set={setC} /><p className="il-mute">{codes[c][0]}</p><Code c={codes[c][1]} lang="Java" />
      <Note>{H("Conceptual sketches, not compile-tested. Real code needs fields, constructors, validation, error mapping, tests and a provider-aware stream lifecycle. Admission should be atomic and account for retries; never release unknown usage as zero.")}</Note></div></div>;
}

/* 7 · contract */
function Contract() {
  const H = useH(); const D = useD();
  const [t, setT] = useState(0);
  return <div className="il-grid2"><div className="il-card"><Tabs items={[H("Request"), H("Response"), H("Stream events")]} v={t} set={setT} /><Code c={[D.CODE.req, D.CODE.res, D.CODE.ts][t]} lang="API" /></div>
    <div className="il-card"><h3>{H("Rules of the contract")}</h3><ul className="il-ul"><li><b>{H("Hints, not trust:")}</b>{' '}{H("taskType and alias are caller hints, never security decisions.")}</li><li><b>{H("Identity from the token:")}</b>{' '}{H("derive tenant and client from authenticated context, then verify entitlement.")}</li><li><b>{H("No injected system prompts")}</b>{' '}{H("from untrusted callers.")}</li><li><b>{H("Preserve meaning:")}</b>{' '}{H("refusals, structured outputs, finish reasons, usage and tool-call semantics.")}</li><li><b>{H("Honest errors:")}</b>{' '}{H("reject unsupported capabilities instead of silently degrading.")}</li><li><b>{H("No vendor keys or payloads")}</b>{' '}{H("in the browser.")}</li></ul></div></div>;
}

/* 8 · request journey with fan-out */
function Journey() {
  const H = useH(); const D = useD();
  const [i, setI] = useState(0); const [play, setPlay] = useState(false);
  useEffect(() => { if (!play) return; const h = setInterval(() => setI(x => { if (x >= D.FANOUT.length - 1) { setPlay(false); return x; } return x + 1; }), 1600); return () => clearInterval(h); }, [play]);
  const sum = D.FANOUT.slice(0, i + 1).reduce((a, s) => a.map((v, k) => v + s[2][k]), [0, 0, 0, 0]);
  return <div className="il-card"><div className="il-step"><small>Step {i + 1} of {D.FANOUT.length}</small><h3>{D.FANOUT[i][0]}</h3><p>{D.FANOUT[i][1]}</p></div>
    <div className="il-kpis"><div><b>{sum[0]}</b><small>{H("model calls")}</small></div><div><b>{sum[1]}</b><small>{H("tool executions")}</small></div><div><b>{sum[2]}</b><small>{H("policy checks")}</small></div><div><b>{sum[3]}</b><small>{H("budget reservations")}</small></div></div>
    <div className="il-bar"><button type="button" disabled={!i} onClick={() => setI(i - 1)}>{H("◀ Back")}</button><button type="button" className="pri" onClick={() => { if (i >= D.FANOUT.length - 1) setI(0); setPlay(!play); }}>{play ? H("⏸ Pause") : H("▶ Play")}</button><button type="button" disabled={i === D.FANOUT.length - 1} onClick={() => setI(i + 1)}>{H("Next ▶")}</button><input aria-label={H("Step")} type="range" min="0" max={D.FANOUT.length - 1} value={i} onChange={e => setI(+e.target.value)} /></div></div>;
}

/* 9 · streaming */
const SIM = ['started: Authenticating request', 'status: Applying data security policy', 'status: Selecting eligible deployment', 'token: Based on authorised transaction records…', 'token: Three transactions require review…', 'completed: Analysis complete; no automatic account-blocking performed'];
function Stream() {
  const H = useH();
  const [n, setN] = useState(0); const [cut, setCut] = useState(false); const [play, setPlay] = useState(false);
  useEffect(() => { if (!play) return; const h = setInterval(() => setN(x => { if (x >= SIM.length || (cut && x >= 4)) { setPlay(false); return x; } return x + 1; }), 900); return () => clearInterval(h); }, [play, cut]);
  const broken = cut && n >= 4;
  return <div className="il-grid2"><div className="il-card"><h3>{H("Three independent streams")}</h3><p className="il-mute">{H("Provider → gateway (native events) · gateway → host (normalised events) · host → React (application SSE). The UI never depends on one provider.")}</p>
    <label className="il-tog"><input type="checkbox" checked={cut} onChange={e => { setCut(e.target.checked); setN(0); setPlay(false); }} />{' '}{H("Provider drops the connection mid-stream")}</label>
    <div className="il-evlog">{SIM.slice(0, Math.min(n, cut ? 4 : 6)).map((s, i) => <p key={i}><code>{s.split(':')[0]}</code>{H(s.slice(s.indexOf(':') + 1).trim())}</p>)}{broken && <p className="bad2"><code>error</code>{' '}{H("Stream interrupted. The answer is marked incomplete: retry explicitly. No other model silently continues.")}</p>}</div>
    <div className="il-bar"><button type="button" className="pri" onClick={() => { setN(0); setPlay(true); }}>{H("▶ Run")}</button><button type="button" onClick={() => setN(Math.min(SIM.length, n + 1))}>{H("Step")}</button></div></div>
    <div className="il-card"><h3>{H("React checklist")}</h3><ul className="il-ul"><li>{H("Correlate runId, inference requestId and tool callId.")}</li><li>{H("Parse SSE properly: UTF-8 boundaries, multiple data lines, events split across chunks. Validate every event.")}</li><li>{H("AbortController plus backend cancellation. Cancellation is best effort.")}</li><li>{H("Reconnect with explicit run IDs and resumable history if you implement it.")}</li><li>{H("Sanitise generated Markdown/HTML; disable unsafe links and actions.")}</li><li>{H("Show server-confirmed status, not fabricated percentages.")}</li><li>{H("Cookie auth needs CSRF protection.")}</li><li>{H("For restricted data, consider buffered output review instead of streaming unvalidated text.")}</li></ul></div></div>;
}

/* 10 · failure */
function Failure() {
  const H = useH(); const D = useD();
  const [s, setS] = useState(0); const [q, setQ] = useState('');
  return <><Dia code={D.FLOWS.fail} id="fail" />
    <div className="il-card"><h3>{H("Where did it fail?")}</h3><Tabs items={D.STAGES.map(x => x[0])} v={s} set={setS} /><div className="il-step"><h3>{D.STAGES[s][1]}</h3><p>{D.STAGES[s][2]}</p></div>
      <Note>{H("Even a failed call can accrue provider cost. A request ID is not a business idempotency key. Retries must share the overall deadline and a bounded attempt count, and must not multiply across layers.")}</Note></div>
    <div className="il-card"><h3>{H("14 recovery rules")}</h3><input aria-label={H("Filter failures")} className="il-search" placeholder={H("Filter, e.g. 429, redis, residency")} value={q} onChange={e => setQ(e.target.value)} />
      <Table head={[H("Failure"), H("Recovery")]} rows={D.RECOVERY.filter(r => (r[0] + r[1]).toLowerCase().includes(q.toLowerCase()))} /></div></>;
}

/* 11 · cost + scale */
function CostScale() {
  const H = useH();
  const [pi, setPi] = useState([3, 0.3]); const [po, setPo] = useState([15, 1.2]); const [ti, setTi] = useState(2000); const [to, setTo] = useState(500); const [N, setN] = useState(100000); const [f, setF] = useState(70);
  const cp = (ti * pi[0] + to * po[0]) / 1e6; const ce = (ti * pi[1] + to * po[1]) / 1e6; const all = N * cp; const mix = N * (f / 100 * ce + (1 - f / 100) * cp); const sv = all - mix;
  const [U, setU] = useState(100000); const [a, setA] = useState(10); const [q, setQ] = useState(2); const [k, setK] = useState(3); const [W, setW] = useState(5); const [T, setT] = useState(2000);
  const act = U * a / 100; const qps = act * q / 60; const cps = qps * k; const fl = cps * W; const tpm = cps * T * 60;
  return <div className="il-grid2">
    <div className="il-card"><h3>{H("Model tiering savings")}</h3>
      <Slider label={H("Premium input price")} v={pi[0]} set={v => setPi([v, pi[1]])} min={0.1} max={30} step={0.1} unit=" $/M" /><Slider label={H("Premium output price")} v={po[0]} set={v => setPo([v, po[1]])} min={0.1} max={100} step={0.1} unit=" $/M" />
      <Slider label={H("Economical input price")} v={pi[1]} set={v => setPi([pi[0], v])} min={0.05} max={10} step={0.05} unit=" $/M" /><Slider label={H("Economical output price")} v={po[1]} set={v => setPo([po[0], v])} min={0.05} max={40} step={0.05} unit=" $/M" />
      <Slider label={H("Average input tokens")} v={ti} set={setTi} min={100} max={32000} step={100} /><Slider label={H("Average output tokens")} v={to} set={setTo} min={50} max={4000} step={50} /><Slider label={H("Monthly calls")} v={N} set={setN} min={1000} max={1000000} step={1000} /><Slider label={H("Share routed to economical")} v={f} set={setF} min={0} max={100} unit=" %" />
      <div className="il-kpis"><div><b>${cp.toFixed(4)}</b><small>{H("premium per call")}</small></div><div><b>${ce.toFixed(4)}</b><small>{H("economical per call")}</small></div><div><b>${fmt(all, 0)}</b><small>{H("all premium")}</small></div><div><b>${fmt(mix, 0)}</b><small>{H("mixed")}</small></div><div><b className="good">${fmt(sv, 0)} · {all ? fmt(100 * sv / all, 2) : 0}%</b><small>{H("saved per month")}</small></div></div>
      <p className="il-mute">total = N × [f × C<sub>eco</sub> + (1−f) × C<sub>premium</sub>{H("]. Defaults give $0.0135 and $0.0012, $1,350 vs $489, saving $861 or 63.78%. Savings hold only if the economical model meets the task’s quality bar. Real bills also include cached and reasoning tokens, tools, hosting, retries and taxes.")}</p></div>
    <div className="il-card"><h3>{H("One lakh users: what load is that?")}</h3>
      <Slider label={H("Registered users")} v={U} set={setU} min={1000} max={500000} step={1000} /><Slider label={H("Active fraction")} v={a} set={setA} min={1} max={50} unit=" %" /><Slider label={H("Queries per active user per minute")} v={q} set={setQ} min={0.1} max={6} step={0.1} /><Slider label={H("LLM invocations per query")} v={k} set={setK} min={1} max={10} /><Slider label={H("Mean inference duration")} v={W} set={setW} min={0.5} max={30} step={0.5} unit=" s" /><Slider label={H("Tokens per invocation")} v={T} set={setT} min={200} max={16000} step={100} />
      <div className="il-kpis"><div><b>{fmt(act, 0)}</b><small>{H("active users")}</small></div><div><b>{fmt(qps)}</b><small>{H("queries/s")}</small></div><div><b>{fmt(cps, 0)}</b><small>{H("inference calls/s")}</small></div><div><b>{fmt(fl, 0)}</b><small>{H("in flight (Little’s law)")}</small></div><div><b>{fmt(tpm / 1e6, 0)} M</b><small>{H("tokens/min")}</small></div></div>
      <Note>{H("Steady-state estimates, not maximum capacity. Profile bursts, long-lived streams, retries and per-model provider quotas. Scaling only Spring Boot containers cannot fix constrained provider throughput. Virtual threads cut blocking overhead; they do not add quota, CPU or database connections.")}</Note></div></div>;
}

/* 12 · cache trap */
function CacheTrap() {
  const H = useH();
  const [mode, setMode] = useState(0); const [asked, setAsked] = useState([]);
  const who = ['Customer A', 'Customer B']; const bal = { 'Customer A': '$4,200', 'Customer B': '$180' };
  const cache = {}; const out = [];
  asked.forEach(u => { const k = mode === 0 ? 'What is my balance?' : u + '|scope|data-v7|tmpl-v3|model-v2|What is my balance?'; let hit = k in cache; if (!hit) cache[k] = bal[u]; out.push([u, cache[k], hit, cache[k] !== bal[u]]); });
  return <div className="il-card"><h3>{H("The response-cache trap")}</h3><Tabs items={[H("Key = prompt only"), H("Key = tenant + scope + data version + template + model + prompt")]} v={mode} set={i => { setMode(i); setAsked([]); }} />
    <div className="il-bar">{who.map(u => <button key={u} type="button" onClick={() => setAsked(a => [...a, u])}>{u} asks “What is my balance?”</button>)}<button type="button" className="ghost" onClick={() => setAsked([])}>{H("Reset")}</button></div>
    <div className="il-evlog">{out.map((r, i) => <p key={i} className={r[3] ? 'bad2' : ''}><code>{r[0]}</code>{' '}{H("sees")}{' '}<b>{r[1]}</b> · {r[2] ? 'cache HIT' : 'cache miss'}{r[3] ? H(" · WRONG: another customer’s data leaked") : ''}</p>)}{!out.length && <p className="il-mute">{H("Ask as A, then as B.")}</p>}</div>
    <p className="il-note">{H("Verify authorisation even on a cache hit, and consider not caching generated responses for live balances or sensitive changing data. Never cache by prompt alone.")}</p></div>;
}

/* 13 · evaluation */
function Evals() {
  const H = useH(); const D = useD();
  const [mq, setMq] = useState(90); const [ml, setMl] = useState(3);
  const ok = D.EVAL.filter(e => e[1] >= mq && e[2] <= ml); const pick = ok[0];
  return <div className="il-grid2"><div className="il-card"><h3>{H("Cheapest model that meets the bar")}</h3><Slider label={H("Minimum task success")} v={mq} set={setMq} min={80} max={99} unit=" %" /><Slider label={H("Maximum average latency")} v={ml} set={setMl} min={0.5} max={6} step={0.1} unit=" s" />
    <Table head={[H("Tier"), H("Success"), H("Latency"), H("Cost"), H("Meets bar?")]} rows={D.EVAL.map(e => [e[0], e[1] + '%', e[2] + ' s', e[3] + '×', e[1] >= mq && e[2] <= ml ? '✓' : '✗'])} />
    <p>{pick ? <span className="good">{H("Choose")}{' '}<b>{pick[0]}</b>{H(": the cheapest tier that meets both criteria.")}</span> : <span className="warn">{H("No tier meets the bar. Relax the requirement, improve the prompt or evaluate other models.")}</span>}</p><Note>{H("Fictional evaluation, not a vendor benchmark. Use separate datasets for summarisation, extraction, reasoning, tool selection, adversarial inputs and refusals; run CI regression and canaries for model, prompt or policy changes.")}</Note></div>
    <div className="il-card"><h3>{H("Eleven AI metrics")}</h3><Table head={[H("Metric"), H("Why it matters")]} rows={D.METRICS} /><p className="il-mute">{H("Correlate user request, run ID, inference request ID, attempt ID and tool call ID in OpenTelemetry traces. Avoid logging raw PII, prompts or credentials by default.")}</p></div></div>;
}

/* 14 · tech */
function Tech() {
  const H = useH(); const D = useD();
  const [i, setI] = useState(0);
  return <div className="il-grid2"><div className="il-card"><h3>{H("Build or adopt?")}</h3><div className="il-chips2">{D.TECH.map((t, k) => <button key={t[1]} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)}>{t[0]}</button>)}</div><div className="il-step"><small>{H("Consider")}</small><h3>{D.TECH[i][1]}</h3><p><b>{H("Benefit:")}</b> {D.TECH[i][2]}<br /><b>{H("Watch:")}</b> {D.TECH[i][3]}</p></div><Note>{H("Verify current licensing, capabilities and deployment support for the release you choose. Benchmark existing products for security policy, cost, audit and provider behaviour before building custom.")}</Note>
    <p className="il-mute">{H("Proposed initial stack: React/TypeScript, Spring Boot/Spring AI, OpenAI plus AWS Bedrock, PostgreSQL, Redis, Resilience4j, optional Kafka, OIDC, Secrets Manager and IAM, Micrometer/OpenTelemetry, ECS or existing Kubernetes. Start modular, not as many services.")}</p></div>
    <div className="il-card"><h3>{H("Decision trade-offs")}</h3><Table head={[H("Decision"), H("Benefit"), H("Trade-off")]} rows={D.TRADE} /></div></div>;
}

function QAList() {
  const D = useD();
  const [open, setOpen] = useState(-1);
  return <div className="il-card">{D.QA.map((x, i) => <div key={i} className={'il-qa' + (open === i ? ' open' : '')}><button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}><span>{i + 1}</span>{x[0]}</button>{open === i && <div><blockquote>{x[1]}</blockquote></div>}</div>)}</div>;
}
function Quiz({ st, save }) {
  const H = useH(); const D = useD();
  const picks = st.quiz || {}; const score = D.QUIZ.filter((q, i) => picks[i] === q[2]).length; const done = Object.keys(picks).length === D.QUIZ.length;
  return <div className="il-card">{D.QUIZ.map((q, i) => { const p = picks[i]; const dn = p !== undefined; return <div key={i} className="sp-mcq"><p><b>{i + 1}.</b> {q[0]}</p><div className="sp-opts">{q[1].map((o, oi) => <button key={oi} type="button" disabled={dn} onClick={() => save({ quiz: { ...picks, [i]: oi } })} className={dn ? (oi === q[2] ? 'right' : oi === p ? 'wrong' : '') : ''}>{o}</button>)}</div>{dn && <p className={'sp-why ' + (p === q[2] ? 'ok' : 'no')}>{p === q[2] ? '✓ ' : '✗ '}{q[3]}</p>}</div>; })}
    {done && <p className="sp-score">Score: {score}/{D.QUIZ.length} <button type="button" className="ghost" onClick={() => save({ quiz: {} })}>{H("Retry")}</button></p>}</div>;
}
function Project({ st, save }) {
  const H = useH(); const D = useD();
  const d = st.proj || []; const t = i => save({ proj: d.includes(i) ? d.filter(x => x !== i) : [...d, i] });
  return <div className="il-grid2"><div className="il-card"><h3>{H("Hands-on project")}</h3><div className="il-meter"><i style={{ width: 100 * d.length / D.PROJECT.length + '%' }} /></div><p className="il-mute">{d.length}/{D.PROJECT.length} {H("done · saved in this browser · use fictional data")}</p>{D.PROJECT.map((x, i) => <label key={i} className={'il-chk' + (d.includes(i) ? ' on' : '')}><input type="checkbox" checked={d.includes(i)} onChange={() => t(i)} /><span>{x}</span></label>)}</div>
    <div className="il-card"><h3>{H("Acceptance criteria")}</h3><ul className="il-ul">{D.ACCEPT.map(x => <li key={x}>{x}</li>)}</ul></div></div>;
}

const TOC = [['story', 'Story'], ['who', 'Which gateway'], ['req', 'Requirements'], ['hld', 'HLD'], ['route', 'Routing lab'], ['lld', 'LLD'], ['api', 'API'], ['seq', 'Request journey'], ['stream', 'Streaming'], ['fail', 'Failures'], ['cost', 'Cost and scale'], ['sec', 'Security'], ['data', 'Data and cache'], ['eval', 'Evaluation'], ['tech', 'Trade-offs'], ['qa', 'Interview'], ['lab', 'Quiz and project']];

export default function GatewayLab() {
  const hi = useHinglish(); const H = makeH(hi); const D = hi ? DH : D0;
  const [st, setSt] = useState(load);
  const save = p => { const n = { ...st, ...p }; setSt(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return <LangCtx.Provider value={hi}><WalkCtx.Provider value="gateway"><div className="wrap il">
    <Breadcrumb><Link to="/">{H("Home")}</Link>{' '}{H("› Multi-LLM gateway lab")}</Breadcrumb>
    <header className="il-hero"><small>{H("AI01 · Senior UI Architect → Principal AI Solution Architect")}</small><h1 className="page">{H("Design an enterprise Multi-LLM gateway: an interactive lab")}</h1>
      <p className="lead">{H("A banking copilot, five AI apps, four providers and one CTO complaint. Route requests, break providers, run out of budget and size a platform for one lakh users, then explain it in two minutes.")}</p>
      <p className="il-mute">{H("The architecture is proposed. Prices, quality scores, capacity numbers and deployments are fictional or illustrative, not measured. Code is conceptual and has not been compiled against a pinned SDK.")}</p>
      <nav className="il-toc" aria-label={H("Sections")}>{TOC.map(([id, t]) => <button key={id} type="button" onClick={() => go(id)}>{H(t)}</button>)}</nav></header>

    <Sec id="story" n="1" title={H("The story: Banking Copilot’s production problem")} lead={H("Six months in, the CTO hears about rising cost, outages, scattered API keys, sensitive data risk and no central visibility. “I want a centralised AI platform where applications consume different LLMs without independently managing integration, security, routing, cost and failover.”")}><Story /></Sec>
    <Sec id="who" n="2" title={H("LLM gateway, MCP gateway or API gateway?")} lead={H("Three gateways, one orchestrator. Test yourself.")}><Dia code={D.FLOWS.three} id="three" /><Which /></Sec>
    <Sec id="req" n="3" title={H("Requirements")}><Reqs st={st} save={save} /></Sec>
    <Sec id="hld" n="4" title={H("High-level design: control plane and data plane")}
      lead={hi
        ? 'Shaam ke 4:55 hain. Meera ko customer ki disputed payment ka summary chahiye. Bank ki paanch AI apps apne provider aur retries khud sambhaalti hain. Aaj private endpoint band hai. Ek app ruk gayi, doosri public model par retry karne waali hai. Customer ki details bank ke bahar bheje bina Meera ki madad kaise karein?'
        : 'It’s 4:55 p.m. Meera needs a summary of a disputed payment. Five banking apps each manage their own providers and retries. When the private endpoint goes down, one app freezes and another is about to retry on a public model. How can Meera keep working without sending customer details outside the bank?'}
    >
      <Dia code={D.FLOWS.hld} id="hld" cap={hi
        ? 'Solid arrows par request, response aur storage ka flow dekho. Dotted arrows bataate hain ki rules kahan se aate hain. Chaar provider branches mein se ek baar mein sirf ek route chuna jaata hai.'
        : 'Solid arrows show requests, responses and storage interactions. Dotted arrows show where the rules come from. Follow just one provider branch per attempt.'} />
      <GatewayIncident hi={hi} />
      <Planes />
    </Sec>
    <Sec id="route" n="5" title={H("Model routing lab")} lead={H("The most important component. Change the request, flip a deployment to down, and watch hard filters remove models before any ranking happens.")}><Router /><Dia code={D.FLOWS.route} id="route" cap={H("Rank only eligible deployments. Consider a policy-versioned alias and controlled rollouts.")} /></Sec>
    <Sec id="lld" n="6" title={H("Low-level design")} lead={H("Patterns, strategies and Java sketches.")}><Dia code={D.FLOWS.lld} id="lld" /><Lld /></Sec>
    <Sec id="api" n="7" title={H("The unified inference API")}><Contract /></Sec>
    <Sec id="seq" n="8" title={H("One chat message, many model calls")} lead={H("Watch the counters: fan-out is what drives capacity and cost.")}><Journey /><Dia code={D.FLOWS.seq} id="seq" cap={H("Authorised retrieval may happen through MCP before or between inference calls. The gateway should not itself execute sensitive business tools.")} /></Sec>
    <Sec id="stream" n="9" title={H("React and streaming architecture")}><Stream /></Sec>
    <Sec id="fail" n="10" title={H("Failure: the primary provider is unavailable")} lead={H("Compliance report time, HTTP 503. Whether you may switch depends on how far the answer has got.")}><Failure /></Sec>
    <Sec id="cost" n="11" title={H("Token budgets, cost and one lakh users")} lead={H("Defaults reproduce the notes’ worked examples.")}><CostScale />
      <Dia code={D.FLOWS.aws} id="aws" cap={H("Distributed admission is a logical capability, not necessarily a separate service. Use bounded admission, per-provider quotas, tenant fairness, load shedding and verified timeouts.")} />
      <Table head={[H("Java workload"), H("Approach")]} rows={[['Blocking I/O', H("Java 21 virtual threads with bounded admission")], ['Streaming', H("Reactor/WebFlux with non-blocking adapters")], ['CPU-heavy preprocessing', H("Bounded executor near core count; tune empirically")], [H("Independent calls"), H("CompletableFuture or reactive composition")], [H("Long batch work"), 'Queue-based asynchronous processing']]} /></Sec>
    <Sec id="sec" n="12" title={H("Security architecture")} lead={H("Availability cannot override data policy.")}><Dia code={D.FLOWS.sec} id="sec" />
      <Table head={[H("Control"), H("Responsibility")]} rows={[['Identity', H("Verify caller and tenant; never trust a user ID from the prompt")], ['Model policy', H("Allowed application, user, alias and deployment")], ['PII / data class', H("Classify and redact where appropriate")], ['Residency', H("Verify approved processing region and contractual retention")], ['Prompt injection', H("External content is untrusted data; authorisation lives outside the model")], ['Output controls', H("Prevent unauthorised disclosure and unsafe rendering")], ['Credentials', 'Workload identity, server-side secrets, short-lived credentials'], ['Audit', H("Trace decisions; redact sensitive content and tokens")]]} />
      <p className="il-note">{H("Cross-region inference can restrict processing to a configured geography, but eligible destination regions and provider data handling need specific enterprise approval. A cloud platform’s name alone does not establish residency compliance. Guardrails complement deterministic authorisation, not replace it.")}</p></Sec>
    <Sec id="data" n="13" title={H("Database and caching architecture")}><div className="il-grid2"><div><Dia code={D.FLOWS.er} id="er" cap={H("Conceptual relationships; a physical schema needs versioned mapping tables and immutable attempt IDs.")} /></div><div className="il-card"><h3>{H("Nine PostgreSQL tables")}</h3><Table head={[H("Table"), H("Purpose")]} rows={D.TABLES} /></div></div><CacheTrap /></Sec>
    <Sec id="eval" n="14" title={H("Observability and model evaluation")}><Evals /></Sec>
    <Sec id="tech" n="15" title={H("Technology choices and trade-offs")}><Tech /></Sec>
    <Sec id="qa" n="16" title={H("Principal architect interview")} lead={H("Twelve questions. Say your answer aloud before opening it.")}><LangQA lang={hi ? 'hi' : 'en'} en={D.QA} hi={HI.GATEWAY.qa} twoEn={D.TWO_MIN} twoHi={HI.GATEWAY.two} /></Sec>
    <Sec id="lab" n="17" title={H("Quiz, project and the whole story in one table")}><h3>{H("Quick check")}</h3><Quiz st={st} save={save} /><h3>{H("Project")}</h3><Project st={st} save={save} />
      <h3>{H("Before and after")}</h3><Table head={[H("Before"), H("After")]} rows={D.ESSENCE} />
      <p className="il-remember"><b>{H("Final mental model:")}</b>{' '}{H("a Multi-LLM Gateway is not just about integrating many models. It centrally governs model access, intelligent routing, cost, reliability and security.")}</p>
      <div className="il-refs"><b>{H("Official references")}</b>{' '}{H("(verify version and applicability before implementation)")}<ul>{D.REFS.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></div>
      <div className="il-refs"><b>{H("AI system design roadmap")}</b><ul>{D.ROADMAP.map(x => <li key={x}>{x}</li>)}</ul></div></Sec>
  </div></WalkCtx.Provider></LangCtx.Provider>;
}
