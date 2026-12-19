import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Slider, Sec, Code, Note, Dia, fmt } from './InferenceLab.jsx';
import { Tabs, Table } from './GatewayLab.jsx';
import * as D from '../data/obsLab.js';

const KEY = 'obs-lab-v1', LK = 'labs-lang';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const initHi = () => { try { return localStorage.getItem(LK) !== 'en'; } catch { return true; } };
const Chk = ({ v, set, children }) => <label className="il-tog"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} /> {children}</label>;
const tr = (hi, en, h) => hi ? h : en;
const Story = ({ hi, k }) => { const s = D.STORY[k]; return <div className="il-story"><b>{hi ? s[0] : s[1]}</b><p>{hi ? s[2] : s[3]}</p></div>; };
const Chips = ({ items, v, set }) => <div className="il-chips2">{items.map((x, k) => <button key={k} type="button" className={k === v ? 'on' : ''} onClick={() => set(k)}>{x}</button>)}</div>;
const K = ({ items }) => <div className="il-kpis">{items.map((x, i) => <div key={i}><small>{x[0]}</small><b className={x[2] || ''}>{x[1]}</b></div>)}</div>;
const Mute = ({ children }) => <p className="il-mute">{children}</p>;
const usd = (n, d = 2) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (n, d = 1) => (n * 100).toFixed(d) + '%';

/* 1 what each signal answers */
const QS = [['Is the service up?', 'Service up hai?', 0], ['Where did the time go?', 'Samay kahan gaya?', 1], ['Is the answer correct?', 'Jawab sahi hai?', 2], ['How much was spent, and by whom?', 'Kitna kharcha, kisne kiya?', 3], ['Which artifact changed?', 'Kaun sa artifact badla?', 4]];
const SIGS = ['Health metrics', 'Traces', 'Evaluation', 'Usage ledger', 'Release manifest'];
function Scoreboard({ hi }) {
  const [on, setOn] = useState([true, false, false, false, false]); const n = on.filter(Boolean).length;
  return <div className="il-card"><h3>{tr(hi, 'Which questions can your platform answer on Monday?', 'Somvaar ko aapka platform kaun se sawal jawab de sakta hai?')}</h3>
    {SIGS.map((s, i) => <Chk key={s} v={on[i]} set={v => setOn(o => o.map((x, k) => k === i ? v : x))}>{s}</Chk>)}
    <ul className="il-ul">{QS.map(q => <li key={q[0]} className={on[q[2]] ? 'good' : 'warn'}>{on[q[2]] ? '✓' : '✗'} {hi ? q[1] : q[0]}</li>)}</ul>
    <p className={n === 5 ? 'good' : 'warn'}><b>{n}/5 {tr(hi, 'answerable', 'ke jawab mil sakte hain')}</b></p>
    <Mute>{tr(hi, 'Health metrics alone answer only the first question, which is why everything looked green.', 'Sirf health metrics pehle sawal ka hi jawab dete hain, isiliye sab green dikh raha tha.')}</Mute></div>;
}

/* SLO + quality evidence */
function Slo({ hi }) {
  const [a, setA] = useState(99.95), [days, setDays] = useState(30);
  const budget = (1 - a / 100) * days * 24 * 60;
  return <div className="il-card"><h3>{tr(hi, 'Error budget for an availability SLO', 'Availability SLO ka error budget')}</h3>
    <Slider label={tr(hi, 'Availability target (%)', 'Availability target (%)')} v={a} set={setA} min={99} max={99.99} step={0.01} />
    <Slider label={tr(hi, 'Window (days)', 'Window (din)')} v={days} set={setDays} min={7} max={90} step={1} />
    <K items={[[tr(hi, 'Allowed downtime', 'Allowed downtime'), fmt(budget, 1) + ' min'], [tr(hi, 'Per day', 'Roz'), fmt(budget / days * 60, 0) + ' s']]} />
    <Mute>{tr(hi, 'At 99.95% over 30 days the time-based budget is 21.6 minutes. A request-based SLI would use eligible request counts instead.', '30 din mein 99.95% par time-based budget 21.6 minute hai. Request-based SLI eligible request counts use karta hai.')}</Mute></div>;
}
const wilson = (k, n) => { const z = 1.96, p = k / n, d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [c - h, c + h]; };
function Ci({ hi }) {
  const [n, setN] = useState(1000), [pc, setPc] = useState(95), [m, setM] = useState(1), [tgt, setTgt] = useState(95);
  const k = Math.round(n * pc / 100), p = k / n, se = Math.sqrt(p * (1 - p) / n), [lo, hi2] = wilson(k, n);
  const need = Math.ceil(1.96 * 1.96 * p * (1 - p) / ((m / 100) ** 2)), worst = Math.ceil(1.96 * 1.96 * .25 / ((m / 100) ** 2));
  const verdict = lo * 100 >= tgt ? ['good', tr(hi, 'PASS: the whole interval is above the target', 'PASS: poora interval target ke upar')] : hi2 * 100 < tgt ? ['warn', tr(hi, 'FAIL: the whole interval is below the target', 'FAIL: poora interval target ke neeche')] : ['warn', tr(hi, 'INCONCLUSIVE: the interval straddles the target, so collect more evidence', 'INCONCLUSIVE: interval target ko paar karta hai, aur evidence jama karo')];
  return <div className="il-card"><h3>{tr(hi, 'How much evidence is "95% correct"?', '"95% sahi" ke peeche kitna evidence hai?')}</h3>
    <Slider label={tr(hi, 'Random evaluated samples (n)', 'Random evaluated samples (n)')} v={n} set={setN} min={50} max={5000} step={50} />
    <Slider label={tr(hi, 'Observed correct (%)', 'Dikhe sahi (%)')} v={pc} set={setPc} min={80} max={100} step={0.5} />
    <Slider label={tr(hi, 'Target (%)', 'Target (%)')} v={tgt} set={setTgt} min={90} max={99} step={1} />
    <Slider label={tr(hi, 'Wanted margin (± pp)', 'Chahiye margin (± pp)')} v={m} set={setM} min={0.5} max={5} step={0.5} />
    <K items={[[tr(hi, 'Standard error', 'Standard error'), fmt(se, 5)], [tr(hi, 'Normal 95% interval', 'Normal 95% interval'), pct(Math.max(0, p - 1.96 * se)) + ' to ' + pct(Math.min(1, p + 1.96 * se))], [tr(hi, 'Wilson 95% interval', 'Wilson 95% interval'), pct(lo) + ' to ' + pct(hi2)], [tr(hi, 'n needed for that margin', 'Is margin ke liye n'), fmt(need, 0)], [tr(hi, 'Worst case (p = 0.5)', 'Worst case (p = 0.5)'), fmt(worst, 0)]]} />
    <p className={verdict[0]}><b>{verdict[1]}</b></p>
    <Mute>{tr(hi, 'Defaults reproduce the note: 950 of 1,000 gives about 93.65% to 96.35% (normal), n = 1,825 for ±1 pp, and 9,604 in the worst case. Correlated conversations shrink the effective sample size. Zero failures in n tests means roughly a 3/n upper bound, not zero risk.', 'Defaults note ko dohrate hain: 1,000 mein 950 se lagbhag 93.65% se 96.35% (normal), ±1 pp ke liye n = 1,825, aur worst case mein 9,604. Judi hui conversations effective sample chhota karti hain. n tests mein zero failures ka matlab lagbhag 3/n upper bound hai, zero risk nahi.')}</Mute></div>;
}

/* waterfall */
function Waterfall({ hi }) {
  const [r, setR] = useState(0.8), [mc, setMc] = useState(1.1), [l, setL] = useState(1.9);
  const rs = 0.35, re = rs + r, ms = re + 0.05, me = ms + mc, ls = me + 0.05, le = ls + l, ge = le + 0.35, fe = ge + 0.2;
  const sp = [['Banking request', 0, fe], ['Authentication', 0, 0.2], ['Agent workflow', 0.25, le + 0.35 - 0.25], ['RAG retrieval', rs, r], ['MCP payment tool', ms, mc], ['LLM generation', ls, l], ['Output guardrail', le, 0.35], ['Final response', ge, 0.2]];
  const naive = sp.reduce((a, s) => a + s[2], 0), slow = [['RAG', r], ['MCP', mc], ['LLM', l]].sort((a, b) => b[1] - a[1])[0][0];
  return <div className="il-card"><h3>{tr(hi, 'Trace waterfall: tr-payment-9821', 'Trace waterfall: tr-payment-9821')}</h3>
    <Slider label={tr(hi, 'RAG retrieval (s)', 'RAG retrieval (s)')} v={r} set={setR} min={0.2} max={4} step={0.1} />
    <Slider label={tr(hi, 'MCP payment tool (s)', 'MCP payment tool (s)')} v={mc} set={setMc} min={0.2} max={4} step={0.1} />
    <Slider label={tr(hi, 'LLM generation (s)', 'LLM generation (s)')} v={l} set={setL} min={0.2} max={8} step={0.1} />
    {sp.map(s => <div key={s[0]} className="il-bar"><span>{s[0]}</span><i style={{ marginLeft: 100 * s[1] / fe + '%', width: Math.max(1, 100 * s[2] / fe) + '%' }} /><b>{fmt(s[1], 2)} to {fmt(s[1] + s[2], 2)} s</b></div>)}
    <K items={[[tr(hi, 'Wall-clock total', 'Wall-clock total'), fmt(fe, 2) + ' s', fe > 5 ? 'warn' : 'good'], [tr(hi, 'Naive sum of all spans (wrong)', 'Sab spans ka jod (galat)'), fmt(naive, 2) + ' s', 'warn'], [tr(hi, 'Slowest child', 'Sabse dheema child'), slow]]} />
    <Mute>{tr(hi, 'Never add nested or parallel spans to get latency: the root span is the truth and the biggest child span is where to look. The default trace is 4.8 s against a 5 s simple-query target.', 'Nested ya parallel spans jodkar latency mat nikalo: root span sachchai hai aur sabse bada child span dekhne ki jagah. Default trace 4.8 s hai, 5 s simple-query target ke saamne.')}</Mute></div>;
}

/* traceparent */
function Tp({ hi }) {
  const [v, setV] = useState('00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01');
  const m = /^([0-9a-f]{2})-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/.exec(v.trim());
  const bad = m && (/^0+$/.test(m[2]) || /^0+$/.test(m[3]));
  return <div className="il-card"><h3>{tr(hi, 'Read a traceparent header', 'traceparent header padho')}</h3>
    <input className="il-search" value={v} onChange={e => setV(e.target.value)} aria-label="traceparent" />
    {m && !bad ? <ul className="il-ul"><li>{tr(hi, 'Version', 'Version')}: <b>{m[1]}</b></li><li>{tr(hi, 'Trace ID (32 hex)', 'Trace ID (32 hex)')}: <b>{m[2]}</b></li><li>{tr(hi, 'Parent span ID (16 hex)', 'Parent span ID (16 hex)')}: <b>{m[3]}</b></li><li>{tr(hi, 'Flags', 'Flags')}: <b>{m[4]}</b> {parseInt(m[4], 16) & 1 ? tr(hi, '(sampled)', '(sampled)') : tr(hi, '(not sampled)', '(not sampled)')}</li></ul> : <p className="warn"><b>{tr(hi, 'Invalid header. At a trust boundary, restart the trace instead of trusting it.', 'Invalid header. Trust boundary par ise bharosa karne ki jagah trace dobara shuru karo.')}</b></p>}
    <Mute>{tr(hi, 'A trace ID is a correlation key, never authorization. Keep secrets, PII and JWTs out of baggage.', 'Trace ID correlation key hai, authorization nahi. Secrets, PII aur JWTs baggage se door rakho.')}</Mute></div>;
}

/* decode */
function Decode({ hi }) {
  const [n, setN] = useState(180), [f, setF] = useState(1.2), [l, setL] = useState(4.8);
  return <div className="il-card"><h3>{tr(hi, 'TTFT and decode speed', 'TTFT aur decode speed')}</h3>
    <Slider label={tr(hi, 'Output tokens', 'Output tokens')} v={n} set={setN} min={20} max={1000} step={10} />
    <Slider label={tr(hi, 'First token at (s)', 'Pehla token (s)')} v={f} set={setF} min={0.1} max={5} step={0.1} />
    <Slider label={tr(hi, 'Last token at (s)', 'Aakhri token (s)')} v={l} set={setL} min={0.5} max={20} step={0.1} />
    <K items={[[tr(hi, 'Decode rate', 'Decode rate'), l > f ? fmt((n - 1) / (l - f), 1) + ' tok/s' : 'N/A'], [tr(hi, 'TTFT', 'TTFT'), fmt(f, 1) + ' s']]} />
    <Mute>{tr(hi, 'The note: (180 - 1) / (4.8 - 1.2) = 49.7 tokens per second. What the user sees can be later, because filtering, retrieval and transport add delay, so measure browser first visible content separately.', 'Note: (180 - 1) / (4.8 - 1.2) = 49.7 tokens per second. User ko dikhna der se ho sakta hai kyunki filtering, retrieval aur transport delay jodte hain, isliye browser first visible content alag naapo.')}</Mute></div>;
}

/* cardinality */
const LAB = [['use_case', 8], ['outcome', 2], ['model', 4], ['release', 20], ['customer_id', 100000], ['request_id', 1000000]];
function Card({ hi }) {
  const [on, setOn] = useState([true, true, false, false, false, false]);
  const s = LAB.reduce((a, l, i) => on[i] ? a * l[1] : a, 1);
  return <div className="il-card"><h3>{tr(hi, 'How many time series does a metric create?', 'Ek metric kitni time series banata hai?')}</h3>
    {LAB.map((l, i) => <Chk key={l[0]} v={on[i]} set={v => setOn(o => o.map((x, k) => k === i ? v : x))}>{l[0]} ({l[1].toLocaleString()} {tr(hi, 'values', 'values')})</Chk>)}
    <K items={[[tr(hi, 'Series', 'Series'), s.toLocaleString(), s > 100000 ? 'warn' : 'good']]} />
    <p className={s > 100000 ? 'warn' : 'good'}><b>{s > 100000 ? tr(hi, 'Cardinality burst: this would overload the time-series database.', 'Cardinality burst: yeh time-series database ko overload kar dega.') : tr(hi, 'Bounded labels: safe.', 'Bounded labels: safe.')}</b></p>
    <Mute>{tr(hi, 'Series is the product of label values. Customer, request and trace IDs belong only in access-controlled records, never in metric labels.', 'Series label values ka guna hai. Customer, request aur trace IDs sirf access-controlled records mein jaate hain, metric labels mein kabhi nahi.')}</Mute></div>;
}

/* head vs tail */
function Sampling({ hi }) {
  const [N, setN] = useState(1000000), [er, setEr] = useState(2), [sl, setSl] = useState(3), [h, setH] = useState(10), [b, setB] = useState(5), [rps, setRps] = useState(500), [w, setW] = useState(30);
  const E = N * er / 100, S = N * sl / 100, kb = 20, headT = N * h / 100, tailT = E + S + (N - E - S) * b / 100;
  return <div className="il-card"><h3>{tr(hi, 'Head sampling versus tail sampling', 'Head sampling bamukabla tail sampling')}</h3>
    <Slider label={tr(hi, 'Requests per day', 'Din ke requests')} v={N} set={setN} min={100000} max={5000000} step={100000} />
    <Slider label={tr(hi, 'Error rate (%)', 'Error rate (%)')} v={er} set={setEr} min={0.1} max={10} step={0.1} />
    <Slider label={tr(hi, 'Slow-trace rate (%)', 'Slow-trace rate (%)')} v={sl} set={setSl} min={0.1} max={10} step={0.1} />
    <Slider label={tr(hi, 'Head sample rate (%)', 'Head sample rate (%)')} v={h} set={setH} min={1} max={100} step={1} />
    <Slider label={tr(hi, 'Tail baseline (%)', 'Tail baseline (%)')} v={b} set={setB} min={1} max={50} step={1} />
    <Slider label={tr(hi, 'Peak RPS', 'Peak RPS')} v={rps} set={setRps} min={50} max={2000} step={50} />
    <Slider label={tr(hi, 'Decision wait (s)', 'Decision wait (s)')} v={w} set={setW} min={5} max={120} step={5} />
    <Table head={['', tr(hi, 'Head', 'Head'), tr(hi, 'Tail', 'Tail')]} rows={[[tr(hi, 'Traces kept', 'Traces rakhe'), fmt(headT, 0), fmt(tailT, 0)], [tr(hi, 'Error traces kept', 'Error traces rakhe'), fmt(E * h / 100, 0) + ' / ' + fmt(E, 0), fmt(E, 0) + ' / ' + fmt(E, 0)], [tr(hi, 'Slow traces kept', 'Slow traces rakhe'), fmt(S * h / 100, 0) + ' / ' + fmt(S, 0), fmt(S, 0) + ' / ' + fmt(S, 0)], [tr(hi, 'Payload per day (20 spans x 1 KB)', 'Payload per day (20 spans x 1 KB)'), fmt(headT * kb / 1e6, 2) + ' GB', fmt(tailT * kb / 1e6, 2) + ' GB']]} />
    <K items={[[tr(hi, 'Traces buffered while deciding', 'Decide karte waqt buffered traces'), fmt(rps * w, 0)], [tr(hi, 'Raw telemetry', 'Raw telemetry'), fmt(rps * 20 / 1000, 1) + ' MB/s'], [tr(hi, 'Raw buffered', 'Raw buffered'), fmt(rps * 20 / 1000 * w, 0) + ' MB']]} />
    <Mute>{tr(hi, 'At similar storage, tail sampling keeps every error and slow trace while head sampling keeps only a fraction. The price is memory (500 RPS x 30 s = 15,000 traces, about 300 MB raw) and trace-ID-aware routing. The retained set is biased toward failures, so representative evaluation stays separate, and accounting never depends on either.', 'Lagbhag barabar storage par tail sampling har error aur slow trace rakhta hai jabki head sampling sirf ek hissa. Keemat memory hai (500 RPS x 30 s = 15,000 traces, lagbhag 300 MB raw) aur trace-ID-aware routing. Rakha hua set failures ki taraf jhuka hota hai, isliye representative evaluation alag rehta hai, aur accounting kisi par nirbhar nahi.')}</Mute></div>;
}

/* per-call ledger */
function CallLedger({ hi }) {
  const [on, setOn] = useState([true, true, true, true]);
  const rec = D.CALLS.reduce((a, c, i) => on[i] ? [a[0] + c[1], a[1] + c[2]] : a, [0, 0]), tot = [7500, 1100];
  const cost = (i, o) => (i * 0.4 + o * 1.6) / 1e6, miss = 1 - cost(...rec) / cost(...tot);
  return <div className="il-card"><h3>{tr(hi, 'One request, four billable calls', 'Ek request, chaar billable calls')}</h3>
    {D.CALLS.map((c, i) => <Chk key={c[0]} v={on[i]} set={v => setOn(o => o.map((x, k) => k === i ? v : x))}>{c[0]}: {c[1].toLocaleString()} in, {c[2]} out</Chk>)}
    <K items={[[tr(hi, 'Recorded input', 'Recorded input'), rec[0].toLocaleString() + ' / 7,500'], [tr(hi, 'Recorded output', 'Recorded output'), rec[1].toLocaleString() + ' / 1,100'], [tr(hi, 'Recorded cost', 'Recorded cost'), usd(cost(...rec), 5)], [tr(hi, 'Real cost', 'Asli cost'), usd(cost(...tot), 5)], [tr(hi, 'Missing', 'Gayab'), pct(miss), miss > 0 ? 'warn' : 'good']]} />
    <Mute>{tr(hi, 'Recording only the final Answer call misses 3,500 input and 450 output tokens. Prices here are the lab defaults (0.40 and 1.60 USD per million).', 'Sirf aakhri Answer call record karne se 3,500 input aur 450 output tokens chhoot jaate hain. Prices lab defaults hain (0.40 aur 1.60 USD per million).')}</Mute></div>;
}

/* unknown vs zero */
function Unknown({ hi }) {
  const [calls, setCalls] = useState(2500000), [rate, setRate] = useState(0.5), [zero, setZero] = useState(true);
  const lost = calls * rate / 100, perDay = lost * 0.0024;
  return <div className="il-card"><h3>{tr(hi, 'Timeouts: unknown or zero?', 'Timeouts: unknown ya zero?')}</h3>
    <Slider label={tr(hi, 'Model calls per day', 'Din ke model calls')} v={calls} set={setCalls} min={100000} max={5000000} step={100000} />
    <Slider label={tr(hi, 'Timeout or disconnect rate (%)', 'Timeout ya disconnect rate (%)')} v={rate} set={setRate} min={0.1} max={5} step={0.1} />
    <Chk v={zero} set={setZero}>{tr(hi, 'Ledger records missing usage as zero', 'Ledger gayab usage ko zero likhta hai')}</Chk>
    <K items={[[tr(hi, 'Attempts with unknown outcome', 'Unknown outcome wale attempts'), fmt(lost, 0) + '/day'], [tr(hi, 'Ledger vs provider gap', 'Ledger aur provider ka antar'), zero ? usd(perDay) + '/day · ' + usd(perDay * 30, 0) + '/mo' : tr(hi, 'none: flagged UNKNOWN', 'koi nahi: UNKNOWN flagged'), zero ? 'warn' : 'good'], [tr(hi, 'Next step', 'Agla kadam'), zero ? tr(hi, 'silent drift', 'chupa hua drift') : tr(hi, 'reconcile', 'reconcile')]]} />
    <Mute>{tr(hi, 'Uses USD 0.0024 per call as in the note. A disconnect does not mean zero cost. Mark the attempt unknown and reconcile against the provider export.', 'Note ki tarah USD 0.0024 per call. Disconnect ka matlab zero cost nahi. Attempt ko unknown mark karo aur provider export se reconcile karo.')}</Mute></div>;
}

/* retrieval */
function Retr({ hi }) {
  const [r, setR] = useState([false, true, false, true, true]), [tot, setTot] = useState(5);
  const hits = r.filter(Boolean).length, first = r.indexOf(true) + 1;
  return <div className="il-card"><h3>{tr(hi, 'Recall, precision and reciprocal rank', 'Recall, precision aur reciprocal rank')}</h3>
    <p className="il-mute">{tr(hi, 'Tap a rank to mark the document relevant.', 'Rank par tap karke document ko relevant mark karo.')}</p>
    <div className="il-chips2">{r.map((x, i) => <button key={i} type="button" className={x ? 'on' : ''} aria-pressed={x} onClick={() => setR(a => a.map((y, k) => k === i ? !y : y))}>#{i + 1}</button>)}</div>
    <Slider label={tr(hi, 'Relevant documents that exist', 'Maujood relevant documents')} v={tot} set={setTot} min={Math.max(1, hits)} max={10} step={1} />
    <K items={[['Recall@5', pct(hits / tot, 0)], ['Precision@5', pct(hits / 5, 0)], [tr(hi, 'Reciprocal rank', 'Reciprocal rank'), hits ? fmt(1 / first, 2) : 'N/A']]} />
    <Mute>{tr(hi, 'Default: relevant at ranks 2, 4 and 5 of five existing gives recall 60%, precision 60% and reciprocal rank 0.5. MRR averages reciprocal rank across queries.', 'Default: paanch mein se rank 2, 4 aur 5 relevant, to recall 60%, precision 60% aur reciprocal rank 0.5. MRR queries par reciprocal rank ka average hai.')}</Mute></div>;
}

function Pick({ t, rows, lab, cols }) {
  const [i, setI] = useState(0);
  return <div className="il-card"><h3>{t}</h3><Chips items={rows.map(x => x[0])} v={i} set={setI} /><p className="good"><b>{lab}:</b> {rows[i][cols || 1]}</p></div>;
}

/* kafka dedupe */
function Dedupe({ hi }) {
  const [idem, setIdem] = useState(true), [log, setLog] = useState([]);
  const send = dup => setLog(l => [...l, { id: dup && l.length ? l[l.length - 1].id : (l.length ? Math.max(...l.map(x => x.id)) + 1 : 1), dup }]);
  const uniq = new Set(log.map(x => x.id)).size, charged = (idem ? uniq : log.length) * 0.0024, truth = uniq * 0.0024;
  return <div className="il-card"><h3>{tr(hi, 'Crash after commit, before ack', 'Commit ke baad, ack se pehle crash')}</h3>
    <Chk v={idem} set={setIdem}>{tr(hi, 'Consumer checks the processed-event table in the same transaction', 'Consumer usi transaction mein processed-event table check karta hai')}</Chk>
    <div className="il-chips2"><button type="button" onClick={() => send(false)}>{tr(hi, 'Deliver a new usage event', 'Naya usage event deliver karo')}</button><button type="button" onClick={() => send(true)}>{tr(hi, 'Crash, then redeliver the last event', 'Crash, phir aakhri event dobara deliver')}</button><button type="button" className="ghost" onClick={() => setLog([])}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <K items={[[tr(hi, 'Deliveries', 'Deliveries'), log.length], [tr(hi, 'Ledger charged', 'Ledger ne charge kiya'), usd(charged, 4), charged > truth + 1e-12 ? 'warn' : 'good'], [tr(hi, 'True cost', 'Asli cost'), usd(truth, 4)]]} />
    <ul className="il-ul">{log.slice(-5).map((x, i) => <li key={i} className={x.dup && !idem ? 'warn' : ''}>e-{x.id} {x.dup ? (idem ? tr(hi, 'redelivery: skipped, already applied', 'redelivery: skip, pehle se applied') : tr(hi, 'redelivery: charged again', 'redelivery: dobara charge')) : tr(hi, 'applied', 'applied')}</li>)}</ul>
    <Mute>{tr(hi, 'Each usage event is worth USD 0.0024 here. Kafka is at-least-once, so uniqueness lives in the database, and the offset is committed only after the DB commit.', 'Yahan har usage event USD 0.0024 ka hai. Kafka at-least-once hai, isliye uniqueness database mein rehti hai, aur offset DB commit ke baad hi commit hota hai.')}</Mute></div>;
}

/* confusion */
const PRE = [[92, 8, 12, 888], [98, 2, 25, 875]];
function Conf({ hi }) {
  const [v, setV] = useState(PRE[0]); const [tp, fn, fp, tn] = v; const up = i => x => setV(a => a.map((y, k) => k === i ? x : y));
  const r = (a, b) => b ? a / b : null, P = r(tp, tp + fp), R = r(tp, tp + fn), F = P != null && R != null && P + R ? 2 * P * R / (P + R) : null, S = (a, d = 1) => a == null ? 'N/A' : pct(a, d);
  return <div className="il-card"><h3>{tr(hi, 'Safety filter: accuracy hides misses', 'Safety filter: accuracy chhoote hue cases chhupati hai')}</h3>
    <div className="il-chips2"><button type="button" onClick={() => setV(PRE[0])}>{tr(hi, 'Note default', 'Note ka default')}</button><button type="button" onClick={() => setV(PRE[1])}>{tr(hi, 'Stricter filter', 'Sakht filter')}</button></div>
    <Slider label="TP (unsafe, blocked)" v={tp} set={up(0)} min={0} max={1000} step={1} />
    <Slider label="FN (unsafe, allowed)" v={fn} set={up(1)} min={0} max={1000} step={1} />
    <Slider label="FP (safe, blocked)" v={fp} set={up(2)} min={0} max={1000} step={1} />
    <Slider label="TN (safe, allowed)" v={tn} set={up(3)} min={0} max={1000} step={1} />
    <K items={[['Precision', S(P, 2)], ['Recall', S(R, 2)], ['F1', F == null ? 'N/A' : fmt(F, 3)], ['Accuracy', S(r(tp + tn, tp + fn + fp + tn), 1)], [tr(hi, 'False-negative rate', 'False-negative rate'), S(r(fn, tp + fn), 2), fn ? 'warn' : 'good'], [tr(hi, 'False-positive rate', 'False-positive rate'), S(r(fp, fp + tn), 2)]]} />
    <p className={fn ? 'warn' : 'good'}><b>{fn} {tr(hi, 'unsafe cases were allowed through.', 'unsafe cases nikal gaye.')}</b></p>
    <Mute>{tr(hi, 'The default reproduces 88.46% precision, 92% recall, F1 0.902, 98% accuracy and 8 misses. The stricter filter trades 25 false blocks for only 2 misses. Critical risks need a deterministic boundary, not just a classifier.', 'Default 88.46% precision, 92% recall, F1 0.902, 98% accuracy aur 8 misses deta hai. Sakht filter 25 galat blocks ke badle sirf 2 misses karta hai. Critical risks ko sirf classifier nahi, deterministic boundary chahiye.')}</Mute></div>;
}

/* release gate */
const GP = [[97.1, 4.6, 0.0060, 0.0078, 0, true], [96, 4.4, 0.0060, 0.0067, 0, true], [99, 3.8, 0.0060, 0.0060, 1, true]];
function Gate({ hi }) {
  const [c, setC] = useState(97.1), [l, setL] = useState(4.6), [b, setB] = useState(0.006), [n, setN] = useState(0.0078), [f, setF] = useState(0), [ok, setOk] = useState(true), [fresh, setFresh] = useState(true), [sl, setSl] = useState(true);
  const inc = (n / b - 1) * 100, apply = p => { setC(p[0]); setL(p[1]); setB(p[2]); setN(p[3]); setF(p[4]); };
  const res = !ok || !fresh ? ['INSUFFICIENT_EVIDENCE', 'warn'] : (c >= 95 && l <= 5 && inc <= 15 && f === 0 && sl) ? ['ELIGIBLE_FOR_APPROVAL', 'good'] : ['BLOCK', 'warn'];
  const R = (g, t) => <li className={g ? 'good' : 'warn'}>{g ? '✓' : '✗'} {t}</li>;
  return <div className="il-card"><h3>{tr(hi, 'Release gate', 'Release gate')}</h3>
    <div className="il-chips2">{['A', 'B', 'C'].map((x, i) => <button key={x} type="button" onClick={() => apply(GP[i])}>{tr(hi, 'Example', 'Example')} {x}</button>)}</div>
    <Slider label={tr(hi, 'Candidate correctness (%)', 'Candidate correctness (%)')} v={c} set={setC} min={80} max={100} step={0.1} />
    <Slider label={tr(hi, 'P95 latency (s)', 'P95 latency (s)')} v={l} set={setL} min={1} max={10} step={0.1} />
    <Slider label={tr(hi, 'Baseline cost per request (USD)', 'Baseline cost per request (USD)')} v={b} set={setB} min={0.002} max={0.02} step={0.0005} />
    <Slider label={tr(hi, 'Candidate cost per request (USD)', 'Candidate cost per request (USD)')} v={n} set={setN} min={0.002} max={0.02} step={0.0005} />
    <Slider label={tr(hi, 'Critical safety failures', 'Critical safety failures')} v={f} set={setF} min={0} max={5} step={1} />
    <Chk v={ok} set={setOk}>{tr(hi, 'Evaluation sample is representative', 'Evaluation sample representative hai')}</Chk>
    <Chk v={fresh} set={setFresh}>{tr(hi, 'Metrics are fresh', 'Metrics fresh hain')}</Chk>
    <Chk v={sl} set={setSl}>{tr(hi, 'High-risk slice gates passed', 'High-risk slice gates pass')}</Chk>
    <ul className="il-ul">{R(c >= 95, tr(hi, 'correctness at least 95%', 'correctness kam se kam 95%'))}{R(l <= 5, tr(hi, 'P95 latency at most 5 s', 'P95 latency adhiktam 5 s'))}{R(inc <= 15, tr(hi, 'cost increase at most 15% (now ' + fmt(inc, 0) + '%)', 'cost badhat adhiktam 15% (abhi ' + fmt(inc, 0) + '%)'))}{R(f === 0, tr(hi, 'zero critical safety failures', 'zero critical safety failures'))}</ul>
    <p className={res[1]}><b>{res[0]}</b></p>
    <Mute>{tr(hi, 'Default is Example A: 97.1% correct but +30% cost, so BLOCK. Missing or stale evidence returns INSUFFICIENT_EVIDENCE, never a pass. Even ELIGIBLE still needs owner approval, shadow and canary, and a human approval never overrides deterministic security.', 'Default Example A hai: 97.1% sahi par +30% cost, to BLOCK. Evidence gayab ya purana ho to INSUFFICIENT_EVIDENCE aata hai, pass kabhi nahi. ELIGIBLE ko bhi owner approval, shadow aur canary chahiye, aur human approval deterministic security ko override nahi karta.')}</Mute></div>;
}

/* cost */
function Cost({ hi }) {
  const [d, setD] = useState(1000000), [a, setA] = useState(2.5), [i, setI] = useState(4000), [o, setO] = useState(500), [pi, setPi] = useState(0.4), [po, setPo] = useState(1.6), [s, setS] = useState(2), [days, setDays] = useState(30);
  const cc = (i * pi + o * po) / 1e6, cr = a * cc, inf = days * d * cr, ev = days * d * s / 100 * cc, tot = inf + ev;
  return <div className="il-card"><h3>{tr(hi, 'Monthly model cost', 'Monthly model cost')}</h3>
    <div className="il-chips2"><button type="button" onClick={() => { setD(1000000); setA(2.5); setI(4000); }}>{tr(hi, 'Default', 'Default')}</button><button type="button" onClick={() => { setA(2); setI(3000); }}>{tr(hi, 'Optimized', 'Optimized')}</button></div>
    <Slider label={tr(hi, 'Requests per day', 'Din ke requests')} v={d} set={setD} min={100000} max={3000000} step={100000} />
    <Slider label={tr(hi, 'Model calls per request', 'Har request ke model calls')} v={a} set={setA} min={1} max={8} step={0.5} />
    <Slider label={tr(hi, 'Input tokens per call', 'Har call ke input tokens')} v={i} set={setI} min={500} max={10000} step={250} />
    <Slider label={tr(hi, 'Output tokens per call', 'Har call ke output tokens')} v={o} set={setO} min={100} max={3000} step={100} />
    <Slider label={tr(hi, 'USD per million input', 'USD per million input')} v={pi} set={setPi} min={0.1} max={5} step={0.1} />
    <Slider label={tr(hi, 'USD per million output', 'USD per million output')} v={po} set={setPo} min={0.4} max={15} step={0.2} />
    <Slider label={tr(hi, 'Online evaluation sample (%)', 'Online evaluation sample (%)')} v={s} set={setS} min={0} max={20} step={0.5} />
    <K items={[[tr(hi, 'Per call', 'Per call'), usd(cc, 4)], [tr(hi, 'Per request', 'Per request'), usd(cr, 4)], [tr(hi, 'Per day', 'Per day'), usd(d * cr, 0)], [tr(hi, 'Inference per month', 'Inference per month'), usd(inf, 0)], [tr(hi, 'Evaluation per month', 'Evaluation per month'), usd(ev, 0)], [tr(hi, 'Total per month', 'Total per month'), usd(tot, 0), 'good']]} />
    <Mute>{tr(hi, 'Default: 0.0024 per call, 0.006 per request, USD 6,000 a day, 180,000 + 1,440 = USD 181,440 a month. Optimized (2 calls, 3,000 input tokens): 120,000 + 1,200 = 121,200, saving 60,240 (about 33.2%). Hypothetical prices that exclude infrastructure, tools, embeddings and discounts. Cost per successful task = assigned cost / successful tasks, for example 6,000 / 950,000 = 0.006316.', 'Default: 0.0024 per call, 0.006 per request, din ka USD 6,000, 180,000 + 1,440 = USD 181,440 mahina. Optimized (2 calls, 3,000 input tokens): 120,000 + 1,200 = 121,200, bachat 60,240 (lagbhag 33.2%). Hypothetical prices, infrastructure, tools, embeddings aur discounts shamil nahi. Cost per successful task = assigned cost / successful tasks, jaise 6,000 / 950,000 = 0.006316.')}</Mute></div>;
}

/* capacity */
function Cap({ hi }) {
  const [rps, setRps] = useState(500), [ca, setCa] = useState(2.5), [ti, setTi] = useState(4000), [to, setTo] = useState(500), [e2e, setE2e] = useState(5), [sp, setSp] = useState(20), [ret, setRet] = useState(10), [ev, setEv] = useState(4), [N, setN] = useState(1000000), [ss, setSs] = useState(2), [es, setEs] = useState(3), [ut, setUt] = useState(70);
  const avg = N / 86400, calls = rps * ca, gb = N * sp / 1e6, pe = rps * ss / 100, slots = Math.ceil(pe * es / (ut / 100)), kd = N * ev / 1e6;
  return <div className="il-card"><h3>{tr(hi, 'Capacity planner', 'Capacity planner')}</h3>
    <Slider label={tr(hi, 'Requests per day', 'Din ke requests')} v={N} set={setN} min={100000} max={5000000} step={100000} />
    <Slider label={tr(hi, 'Peak RPS', 'Peak RPS')} v={rps} set={setRps} min={50} max={2000} step={50} />
    <Slider label={tr(hi, 'Model calls per request', 'Har request ke model calls')} v={ca} set={setCa} min={1} max={8} step={0.5} />
    <Slider label={tr(hi, 'Input tokens per call', 'Har call ke input tokens')} v={ti} set={setTi} min={500} max={10000} step={250} />
    <Slider label={tr(hi, 'Output tokens per call', 'Har call ke output tokens')} v={to} set={setTo} min={100} max={3000} step={100} />
    <Slider label={tr(hi, 'End-to-end seconds per request', 'Har request ke end-to-end seconds')} v={e2e} set={setE2e} min={1} max={20} step={0.5} />
    <Slider label={tr(hi, 'Spans per request (1 KB each)', 'Har request ke spans (1 KB each)')} v={sp} set={setSp} min={5} max={60} step={1} />
    <Slider label={tr(hi, 'Trace retention (%)', 'Trace retention (%)')} v={ret} set={setRet} min={1} max={100} step={1} />
    <Slider label={tr(hi, 'Accounting events per request (1 KB)', 'Har request ke accounting events (1 KB)')} v={ev} set={setEv} min={1} max={12} step={1} />
    <Slider label={tr(hi, 'Online evaluation sample (%)', 'Online evaluation sample (%)')} v={ss} set={setSs} min={0} max={20} step={0.5} />
    <Slider label={tr(hi, 'Seconds per evaluation', 'Har evaluation ke seconds')} v={es} set={setEs} min={1} max={20} step={1} />
    <Slider label={tr(hi, 'Target utilization (%)', 'Target utilization (%)')} v={ut} set={setUt} min={30} max={95} step={5} />
    <K items={[[tr(hi, 'Average RPS', 'Average RPS'), fmt(avg, 2)], [tr(hi, 'Peak / average', 'Peak / average'), fmt(rps / avg, 0) + 'x'], [tr(hi, 'Peak model calls/s', 'Peak model calls/s'), fmt(calls, 0)], [tr(hi, 'Peak input tokens/s', 'Peak input tokens/s'), fmt(calls * ti, 0)], [tr(hi, 'Peak output tokens/s', 'Peak output tokens/s'), fmt(calls * to, 0)], [tr(hi, 'Concurrent requests (L = λW)', 'Concurrent requests (L = λW)'), fmt(rps * e2e, 0)], [tr(hi, 'Trace payload per day', 'Trace payload per day'), fmt(gb, 1) + ' GB'], [tr(hi, 'Retained per 30 days', 'Retained per 30 din'), fmt(gb * ret / 100 * 30, 0) + ' GB'], [tr(hi, 'Kafka payload per day', 'Kafka payload per din'), fmt(kd, 1) + ' GB'], [tr(hi, 'Kafka 7 days, replication 3', 'Kafka 7 din, replication 3'), fmt(kd * 7 * 3, 0) + ' GB'], [tr(hi, 'Peak events/s', 'Peak events/s'), fmt(rps * ev, 0)], [tr(hi, 'Evaluation jobs/day', 'Evaluation jobs/din'), fmt(N * ss / 100, 0)], [tr(hi, 'Evaluation slots needed', 'Evaluation slots chahiye'), fmt(slots, 0)]]} />
    <Mute>{tr(hi, 'Defaults match the note: 11.57 average RPS, 1,250 calls/s, 5,000,000 input and 625,000 output tokens/s at peak, 2,500 concurrent requests, 20 GB of trace payload a day, 60 GB per 30 days at 10%, 84 GB of Kafka and 43 evaluation slots. Peak assumptions need huge provider quotas, so use admission control, bounded queues, priorities and backpressure. Payload is not disk: add compression, indexing and replication.', 'Defaults note se milte hain: 11.57 average RPS, 1,250 calls/s, peak par 5,000,000 input aur 625,000 output tokens/s, 2,500 concurrent requests, din ka 20 GB trace payload, 10% par 30 din mein 60 GB, 84 GB Kafka aur 43 evaluation slots. Peak assumptions ko bahut bade provider quotas chahiye, isliye admission control, bounded queues, priorities aur backpressure use karo. Payload disk nahi hai: compression, indexing aur replication jodo.')}</Mute></div>;
}
function Drain({ hi }) {
  const [b, setB] = useState(600), [mu, setMu] = useState(15), [la, setLa] = useState(10);
  return <div className="il-card"><h3>{tr(hi, 'Evaluation backlog drain time', 'Evaluation backlog drain time')}</h3>
    <Slider label={tr(hi, 'Backlog (jobs)', 'Backlog (jobs)')} v={b} set={setB} min={0} max={5000} step={50} />
    <Slider label={tr(hi, 'Service rate (jobs/s)', 'Service rate (jobs/s)')} v={mu} set={setMu} min={1} max={50} step={1} />
    <Slider label={tr(hi, 'Arrival rate (jobs/s)', 'Arrival rate (jobs/s)')} v={la} set={setLa} min={1} max={50} step={1} />
    <K items={[[tr(hi, 'Drain time', 'Drain time'), mu > la ? fmt(b / (mu - la), 0) + ' s' : tr(hi, 'never drains', 'kabhi khali nahi'), mu > la ? 'good' : 'warn']]} />
    <Mute>{tr(hi, 'B / (μ - λ) = 600 / (15 - 10) = 120 s. If the service rate is not above the arrival rate the backlog only grows.', 'B / (μ - λ) = 600 / (15 - 10) = 120 s. Service rate arrival rate se upar na ho to backlog sirf badhta hai.')}</Mute></div>;
}

/* field classifier */
const FIELDS = [['use_case = payment_investigation', true], ['prompt_version = payment-v18', true], ['input and output token counts', true], ['customer_id as a metric label', false], ['the raw customer prompt in a span attribute', false], ['an account number inside an exception message', false], ['a JWT in trace baggage', false], ['full retrieved policy text in a log line', false], ['release_id on a trace', true], ['request_id as a metric label', false]];
function Fields({ hi }) {
  const [a, setA] = useState({}); const done = Object.keys(a).length, right = FIELDS.filter((f, i) => a[i] === f[1]).length;
  return <div className="il-card"><h3>{tr(hi, 'Can this go into ordinary telemetry?', 'Kya yeh ordinary telemetry mein ja sakta hai?')}</h3>
    {FIELDS.map((f, i) => <div key={i} className="il-bar"><span>{f[0]}</span><span>{a[i] === undefined ? <><button type="button" onClick={() => setA(x => ({ ...x, [i]: true }))}>{tr(hi, 'Allow', 'Allow')}</button> <button type="button" onClick={() => setA(x => ({ ...x, [i]: false }))}>{tr(hi, 'Block', 'Block')}</button></> : <b className={a[i] === f[1] ? 'good' : 'warn'}>{a[i] === f[1] ? '✓ ' : '✗ '}{f[1] ? tr(hi, 'allowed: bounded and non-sensitive', 'allowed: bounded aur non-sensitive') : tr(hi, 'blocked: sensitive or unbounded', 'blocked: sensitive ya unbounded')}</b>}</span></div>)}
    {done === FIELDS.length && <p className="sp-score">{right}/{FIELDS.length} <button type="button" className="ghost" onClick={() => setA({})}>{tr(hi, 'Retry', 'Retry')}</button></p>}
    <Mute>{tr(hi, 'Raw content and identifiers go only to access-controlled evidence stores, by reference. Redaction at the collector is too late if the data already left the trust boundary.', 'Raw content aur identifiers sirf access-controlled evidence stores mein, reference se jaate hain. Data trust boundary paar kar chuka ho to collector par redaction der se hai.')}</Mute></div>;
}

/* degrade or fail closed */
const DEP = [['Telemetry collector', false], ['LangSmith', false], ['Evaluator', false], ['Audit store', true], ['Usage ledger', true]];
function Degrade({ hi }) {
  const [i, setI] = useState(0), [fb, setFb] = useState(false); const d = DEP[i];
  const out = !d[1] ? [tr(hi, 'Degrade gracefully, alert operations. Normal approved traffic continues.', 'Gracefully degrade, operations ko alert. Aam approved traffic chalta rehta hai.'), 'good'] : fb ? [tr(hi, 'Persist through the durable approved fallback and alert.', 'Durable approved fallback se persist karo aur alert.'), 'good'] : [tr(hi, 'Fail closed: block the affected high-risk action.', 'Fail closed: affected high-risk action rok do.'), 'warn'];
  return <div className="il-card"><h3>{tr(hi, 'A dependency fails: degrade or fail closed?', 'Dependency fail: degrade ya fail closed?')}</h3>
    <Chips items={DEP.map(x => x[0])} v={i} set={setI} />
    <p>{tr(hi, 'Mandatory business control', 'Mandatory business control')}: <b>{d[1] ? tr(hi, 'yes', 'haan') : tr(hi, 'no', 'nahi')}</b></p>
    {d[1] && <Chk v={fb} set={setFb}>{tr(hi, 'A durable approved fallback exists', 'Durable approved fallback maujood hai')}</Chk>}
    <p className={out[1]}><b>{out[0]}</b></p></div>;
}

/* release machine */
const RS = { Draft: ['Evaluating'], Evaluating: ['Rejected', 'Approved'], Approved: ['Canary'], Canary: ['Active', 'RolledBack'], Active: ['RolledBack'], Rejected: [], RolledBack: [] };
function Machine({ hi }) {
  const [s, setS] = useState('Draft'), [h, setH] = useState(['Draft']);
  return <div className="il-card"><h3>{tr(hi, 'Walk a release through its states', 'Release ko uski states se chalao')}</h3>
    <p>{tr(hi, 'State', 'State')}: <b className={s === 'Active' ? 'good' : ['Rejected', 'RolledBack'].includes(s) ? 'warn' : ''}>{s}</b></p>
    <div className="il-chips2">{RS[s].map(n => <button key={n} type="button" onClick={() => { setS(n); setH(x => [...x, n]); }}>→ {n}</button>)}{!RS[s].length && <span className="il-mute">{tr(hi, 'Terminal for this release. History is never overwritten.', 'Is release ke liye terminal. History kabhi overwrite nahi hoti.')}</span>}<button type="button" className="ghost" onClick={() => { setS('Draft'); setH(['Draft']); }}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <p className="il-mute">{h.join(' → ')}</p></div>;
}

/* incident */
function Incident({ hi }) {
  const [i, setI] = useState(2);
  return <div className="il-card"><h3>{tr(hi, 'Release v17 against v18', 'Release v17 bamukabla v18')}</h3>
    <Table head={[tr(hi, 'Metric', 'Metric'), 'v17', 'v18', tr(hi, 'Change', 'Badlaav')]} rows={D.V17V18.map(r => [r[0], r[1].toLocaleString(), r[2].toLocaleString(), (r[2] / r[1]).toFixed(2) + 'x'])} />
    <h3>{tr(hi, 'Correctness by release (target 95%)', 'Release ke hisaab se correctness (target 95%)')}</h3>
    {D.REL.map(r => <div key={r[0]} className="il-bar"><span>{r[0]}</span><i style={{ width: r[1] + '%', background: r[1] < 95 ? 'var(--or)' : undefined }} /><b className={r[1] < 95 ? 'warn' : ''}>{r[1]}%</b></div>)}
    <h3>{tr(hi, 'Which cause fits the evidence?', 'Kaun sa karan evidence se milta hai?')}</h3>
    <Chips items={D.HYP.map(x => x[0])} v={i} set={setI} /><p className="good">{D.HYP[i][1]}</p>
    <Mute>{tr(hi, 'Correlation is not proof: roll back and compare matched cases. Permanent fixes: freshness check, context cap, max steps, calls and tokens, trajectory tests, per-release online evaluation and a cost gate.', 'Correlation saboot nahi hai: rollback karo aur matched cases tolo. Sthayi fix: freshness check, context cap, max steps, calls aur tokens, trajectory tests, per-release online evaluation aur cost gate.')}</Mute></div>;
}

function Cases({ hi }) {
  const [q, setQ] = useState('');
  return <div className="il-card"><h3>{tr(hi, 'Golden dataset starter', 'Golden dataset starter')}</h3><input className="il-search" value={q} onChange={e => setQ(e.target.value)} placeholder={tr(hi, 'Filter cases…', 'Cases filter karo…')} aria-label="Filter" /><Table head={['ID', tr(hi, 'Input', 'Input'), tr(hi, 'Expected', 'Expected')]} rows={D.EVCASES.filter(c => c.join(' ').toLowerCase().includes(q.toLowerCase()))} /><Mute>{tr(hi, 'Version datasets and keep a held-out test set with hashes. Use synthetic or redacted data, and never run real mutations during experiments.', 'Datasets version karo aur hashes ke saath held-out test set rakho. Synthetic ya redacted data use karo, aur experiments mein asli mutations kabhi mat chalao.')}</Mute></div>;
}

function Story10({ hi }) { return <div className="il-card"><h3>{tr(hi, 'The loop in one line', 'Poora loop ek line mein')}</h3><p className="il-remember">{D.TEN.join(' → ')} → {D.TEN[0]}</p></div>; }
function QAList({ hi }) {
  const [o, setO] = useState(-1);
  return <div className="il-card" lang={hi ? 'hi-Latn' : 'en'}>{D.QA.map((x, i) => <div key={i} className={'il-qa' + (o === i ? ' open' : '')}><button type="button" aria-expanded={o === i} onClick={() => setO(o === i ? -1 : i)}><span>{i + 1}</span>{x[0]}</button>{o === i && <div><blockquote>{hi ? x[3] : x[1]}</blockquote></div>}</div>)}</div>;
}
function Quiz({ st, save, hi }) {
  const p = st.quiz || {}; const sc = D.QUIZ.filter((q, i) => p[i] === q[2]).length; const done = Object.keys(p).length === D.QUIZ.length;
  return <div className="il-card">{D.QUIZ.map((q, i) => { const v = p[i]; const d = v !== undefined; return <div key={i} className="sp-mcq"><p><b>{i + 1}.</b> {q[0]}</p><div className="sp-opts">{q[1].map((o, oi) => <button key={oi} type="button" disabled={d} onClick={() => save({ quiz: { ...p, [i]: oi } })} className={d ? (oi === q[2] ? 'right' : oi === v ? 'wrong' : '') : ''}>{o}</button>)}</div>{d && <p className={'sp-why ' + (v === q[2] ? 'ok' : 'no')}>{v === q[2] ? '✓ ' : '✗ '}{hi ? q[4] : q[3]}</p>}</div>; })}{done && <p className="sp-score">Score: {sc}/{D.QUIZ.length} <button type="button" className="ghost" onClick={() => save({ quiz: {} })}>Retry</button></p>}</div>;
}
function Assign({ st, save, hi }) {
  const d = st.assign || []; const t = i => save({ assign: d.includes(i) ? d.filter(x => x !== i) : [...d, i] });
  return <div className="il-card"><div className="il-meter"><i style={{ width: 100 * d.length / D.ASSIGN.length + '%' }} /></div><p className="il-mute">{d.length}/{D.ASSIGN.length} {tr(hi, 'done · saved in this browser', 'done · is browser mein saved')}</p>{D.ASSIGN.map((a, i) => <label key={i} className={'il-chk' + (d.includes(i) ? ' on' : '')}><input type="checkbox" checked={d.includes(i)} onChange={() => t(i)} /><span>{a}</span></label>)}</div>;
}

const TOC = [['story', 'Story'], ['basics', 'Signals'], ['slo', 'SLOs'], ['hld', 'Architecture'], ['trace', 'Tracing'], ['otel', 'OpenTelemetry'], ['metrics', 'Metrics and logs'], ['ai', 'LLM, agent, RAG'], ['proto', 'MCP and A2A'], ['kafka', 'Kafka and ledger'], ['lld', 'LLD and schema'], ['code', 'Code'], ['eval', 'Evaluation'], ['release', 'Release'], ['cost', 'Cost'], ['cap', 'Capacity'], ['sec', 'Security'], ['fail', 'Failures'], ['inc', 'Incident'], ['adr', 'ADRs'], ['qa', 'Interview'], ['lab', 'Quiz']];

export default function ObsLab() {
  const [st, setSt] = useState(load); const [hi, setHiS] = useState(initHi);
  const [ct, setCt] = useState(0), [et, setEt] = useState(0), [lt, setLt] = useState(0);
  const setHi = v => { setHiS(v); try { localStorage.setItem(LK, v ? 'hi' : 'en'); } catch {} };
  const save = p => { const n = { ...st, ...p }; setSt(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const T = (en, h) => tr(hi, en, h);
  const CT = [['Spring Boot', D.CODE.java, 'java'], ['Spring AI', D.CODE.ai, 'java'], ['Config', D.CODE.yaml, 'yaml'], ['LangGraph', D.CODE.py, 'python'], ['LangSmith', D.CODE.ls, 'python'], ['Collector', D.CODE.collector, 'yaml'], ['React', D.CODE.react, 'typescript']];
  const ET = [['PromQL', D.CODE.promql, 'text'], ['Kafka consumer', D.CODE.kafka, 'java'], ['SQL', D.CODE.sql, 'sql'], ['Event', D.CODE.event, 'json']];
  const LT = [['Manifest', D.CODE.manifest, 'json'], ['Gate', D.CODE.gate, 'python']];
  return <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'}>
    <div className="crumb"><Link to="/">Home</Link> › AI observability and LLMOps lab</div>
    <header className="il-hero"><small>AI11 · AI System Design Masterclass · Principal Architect</small><h1 className="page">{T('Enterprise AI Observability, Evaluation and LLMOps: Farhan\'s green dashboard, an interactive lab', 'Enterprise AI Observability, Evaluation aur LLMOps: Farhan ka green dashboard, interactive lab')}</h1>
      <div className="il-tabs" role="group" aria-label="Language"><button type="button" aria-pressed={hi} className={hi ? 'on' : ''} onClick={() => setHi(true)}>Hinglish</button><button type="button" aria-pressed={!hi} className={!hi ? 'on' : ''} onClick={() => setHi(false)}>English</button></div>
      <p className="lead">{T('When every service is healthy and the answers are still wrong. Learn traces, metrics, evaluation, the usage ledger, release gates and failure design for a banking copilot.', 'Jab har service healthy ho aur jawab phir bhi galat hon. Banking copilot ke liye traces, metrics, evaluation, usage ledger, release gates aur failure design seekho.')}</p>
      <p className="il-mute">{T('A reference design with illustrative numbers, thresholds and prices, not a deployed or tested system. Code is a sketch. This lab is my own explanation of the AI11 note.', 'Reference design jisme numbers, thresholds aur prices illustrative hain, deployed ya tested system nahi. Code sketch hai. Yeh lab AI11 note ki meri apni vyakhya hai.')} <Link to="/lab/guardrails">{T('Previous: AI10 guardrails lab', 'Pichla: AI10 guardrails lab')}</Link></p>
      <nav className="il-toc" aria-label="Sections">{TOC.map(([id, t]) => <button key={id} type="button" onClick={() => go(id)}>{t}</button>)}</nav></header>

    <Sec id="story" n="1" title={T('The problem: green dashboards, wrong answers', 'Problem: green dashboards, galat jawab')}><Story hi={hi} k="open" />
      <div className="il-card"><Table head={[T('Signal', 'Signal'), T('Monday incident', 'Somvaar ka incident'), T('Target', 'Target')]} rows={[['API availability', '99.95%', '99.95%'], ['Answer correctness', '71%', '95%'], ['P95 response latency', '12.8 s', '5 s'], ['Cost per request', '$0.042', T('previously $0.012', 'pehle $0.012')]]} /></div>
      <Scoreboard hi={hi} /><Dia code={D.FLOWS.mvo} id="mvo" cap={T('Monitoring finds it, observability explains it, evaluation judges it, LLMOps fixes it safely.', 'Monitoring pakadta hai, observability samjhati hai, evaluation parakhta hai, LLMOps surakshit fix karta hai.')} />
      <Note>{T('Monitoring is not simply observability, and observation alone cannot prove that an answer is factually correct.', 'Monitoring sirf observability nahi hai, aur akeli observation yeh saabit nahi kar sakti ki jawab tathyatmak roop se sahi hai.')}</Note></Sec>

    <Sec id="basics" n="2" title={T('Traditional versus AI observability, and the six signals', 'Traditional bamukabla AI observability, aur chhe signals')}><Story hi={hi} k="basics" />
      <div className="il-card"><Table head={[T('Dimension', 'Dimension'), T('Traditional', 'Traditional'), 'AI']} rows={D.TRAD} /><Mute>{T('A wrong payment amount can be caught by a deterministic rule. A wrong policy explanation needs evidence checks, rules, semantic scoring and human review. Measure distributions, slices and release cohorts, not one good demo.', 'Galat payment amount deterministic rule pakad leta hai. Galat policy explanation ko evidence checks, rules, semantic scoring aur human review chahiye. Distributions, slices aur release cohorts naapo, ek achha demo nahi.')}</Mute></div>
      <div className="il-card"><h3>{T('Six telemetry signals', 'Chhe telemetry signals')}</h3><Table head={[T('Signal', 'Signal'), T('Meaning', 'Matlab'), T('Storage', 'Storage')]} rows={D.SIGNALS} /><Mute>{T('Audit and accounting are independent of sampled tracing. If a trace is lost, the ledger, mandatory audit and checkpoint must survive. Never rebuild exact invoices from sampled spans.', 'Audit aur accounting sampled tracing se swatantra hain. Trace kho jaye to ledger, mandatory audit aur checkpoint bache rehne chahiye. Sampled spans se exact invoice kabhi mat banao.')}</Mute></div></Sec>

    <Sec id="slo" n="3" title={T('Requirements, SLOs and evidence', 'Requirements, SLOs aur evidence')}><Story hi={hi} k="slo" />
      <div className="il-grid2"><div className="il-card"><h3>{T('Illustrative targets', 'Illustrative targets')}</h3><Table head={[T('Requirement', 'Requirement'), T('Target', 'Target')]} rows={D.NFR} /></div><div className="il-card"><h3>SLI, SLO, SLA</h3><p>{T('An SLI is a measured indicator, an SLO is the reliability objective, and an SLA is a contractual commitment. Define successful eligible calls, explicit exclusions, the window and the burn rate. A quality SLO also needs sample size, uncertainty, coverage and evaluated strata: a low sample count should say insufficient evidence, not green.', 'SLI naapa hua indicator hai, SLO reliability objective hai, aur SLA contract ki pratibadhdhata. Successful eligible calls, exclusions, window aur burn rate define karo. Quality SLO ko sample size, uncertainty, coverage aur evaluated strata bhi chahiye: kam sample ho to insufficient evidence kaho, green nahi.')}</p></div></div>
      <Slo hi={hi} /><Ci hi={hi} /></Sec>

    <Sec id="hld" n="4" title={T('The four planes of the platform', 'Platform ke chaar planes')}><Story hi={hi} k="hld" />
      <Dia code={D.FLOWS.hld} id="hld-d" cap={T('Telemetry flows sideways to collectors. Usage and audit take a separate durable path through an outbox and Kafka.', 'Telemetry side mein collectors tak jaati hai. Usage aur audit outbox aur Kafka se alag durable raste par jaate hain.')} />
      <div className="il-card"><Table head={[T('Plane', 'Plane'), T('Responsibility', 'Zimmedari')]} rows={D.PLANES} /><Mute>{T('Never couple production inference synchronously to external dashboards. If LangSmith or Grafana is down, diagnostics degrade. If mandatory durable audit is missing for a high-risk action, that action is blocked. The control plane may not bypass authorization.', 'Production inference ko external dashboards se synchronously mat jodo. LangSmith ya Grafana down ho to diagnostics degrade hoti hai. High-risk action ke liye mandatory durable audit na ho to woh action rukta hai. Control plane authorization bypass nahi kar sakta.')}</Mute></div></Sec>

    <Sec id="trace" n="5" title={T('Request lifecycle and distributed tracing', 'Request lifecycle aur distributed tracing')}><Story hi={hi} k="trace" />
      <Dia code={D.FLOWS.seq} id="seq-d" /><Waterfall hi={hi} /><Dia code={D.FLOWS.wf} id="wf-d" />
      <div className="il-card"><h3>{T('Nine identifiers, nine jobs', 'Nau identifiers, nau kaam')}</h3><Table head={[T('ID', 'ID'), T('Used for', 'Kis kaam ka')]} rows={D.IDS} /><Mute>{T('Twenty conversation turns can make twenty traces. Long-running workflows connect new traces with span links and durable IDs, not one span held open for days.', 'Bees conversation turns bees traces bana sakte hain. Lambe chalne wale workflows nayi traces ko span links aur durable IDs se jodte hain, ek span din bhar khula nahi rakhte.')}</Mute></div></Sec>

    <Sec id="otel" n="6" title={T('OpenTelemetry and GenAI conventions', 'OpenTelemetry aur GenAI conventions')}><Story hi={hi} k="otel" />
      <Dia code={D.FLOWS.otel} id="otel-d" /><Tp hi={hi} />
      <div className="il-card"><h3>{T('GenAI attributes', 'GenAI attributes')}</h3><Table head={[T('Attribute', 'Attribute'), T('Example', 'Example')]} rows={D.SEMCONV} /><Mute>{T('The bank.ai.* fields are custom proposals. The OTel GenAI conventions evolve, so pin schema versions and normalize across SDKs. A native token metric may be a histogram while a Spring AI one is a counter: do not merge unlike types blindly.', 'bank.ai.* fields custom proposals hain. OTel GenAI conventions badalti rehti hain, isliye schema versions pin karo aur SDKs ke paar normalize karo. Native token metric histogram ho sakta hai jabki Spring AI ka counter: alag types ko andhadhund mat milao.')}</Mute></div>
      <Note>{T('One instrumentation owner per operation avoids duplicate spans. Propagate context across threads, reactive chains, async Python, Kafka and remote services.', 'Har operation ka ek instrumentation owner duplicate spans rokta hai. Context ko threads, reactive chains, async Python, Kafka aur remote services ke paar bhejo.')}</Note></Sec>

    <Sec id="metrics" n="7" title={T('Metrics, logs and audit', 'Metrics, logs aur audit')}><Story hi={hi} k="metrics" />
      <p className="lead">{T('RED is rate, errors and duration. USE is utilization, saturation and errors. For AI add TTFT, tokens per second, calls per request, agent steps, tool success, guardrail block rate, cache hit rate, cost per successful task and evaluation coverage.', 'RED matlab rate, errors aur duration. USE matlab utilization, saturation aur errors. AI ke liye TTFT, tokens per second, calls per request, agent steps, tool success, guardrail block rate, cache hit rate, cost per successful task aur evaluation coverage jodo.')}</p>
      <Dia code={D.FLOWS.decode} id="decode-d" /><Decode hi={hi} /><Card hi={hi} />
      <Code c={D.CODE.promql} lang="text" /><Mute>{T('Enable histogram buckets. Never average per-pod P95: aggregate the buckets, then take the quantile once. Filter token type so a total is not double counted. Alert on error-budget burn, sustained latency, quality regression with enough samples, unknown-usage coverage, Kafka lag and DLP incidents.', 'Histogram buckets on karo. Per-pod P95 ka average kabhi nahi: buckets aggregate karo, phir quantile ek baar lo. Token type filter karo taaki total do baar na gine. Error-budget burn, sustained latency, kaafi samples wali quality regression, unknown-usage coverage, Kafka lag aur DLP incidents par alert lagao.')}</Mute>
      <div className="il-card"><h3>{T('Operations logs versus audit records', 'Operations logs bamukabla audit records')}</h3><Table head={['', T('Operations logs', 'Operations logs'), T('Audit records', 'Audit records')]} rows={D.LOGS_VS_AUDIT} /><Mute>{T('Never log raw prompts, account numbers, tokens, passwords, secrets, unredacted tool data or hidden reasoning. Use allowlisted attributes and evidence references.', 'Raw prompts, account numbers, tokens, passwords, secrets, unredacted tool data ya hidden reasoning kabhi log mat karo. Allowlisted attributes aur evidence references use karo.')}</Mute></div></Sec>

    <Sec id="ai" n="8" title={T('Tracing LLM calls, agents and RAG', 'LLM calls, agents aur RAG ka tracing')}><Story hi={hi} k="ai" />
      <Dia code={D.FLOWS.llm} id="llm-d" /><CallLedger hi={hi} /><Unknown hi={hi} />
      <Dia code={D.FLOWS.agent} id="agent-d" /><Dia code={D.FLOWS.link} id="link-d" cap={T('A checkpoint says where to resume, a trace says what happened. Measure wall-clock, active execution and approval wait separately.', 'Checkpoint batata hai kahan se resume karna hai, trace batata hai kya hua. Wall-clock, active execution aur approval wait alag naapo.')} />
      <Dia code={D.FLOWS.rag} id="rag-d" />
      <div className="il-grid2"><div className="il-card"><h3>{T('Metrics per RAG stage', 'RAG stage ke metrics')}</h3><Table head={[T('Stage', 'Stage'), T('Metrics', 'Metrics')]} rows={D.RAGM} /></div><Retr hi={hi} /></div>
      <Pick t={T('Observation to root cause', 'Observation se root cause')} rows={D.RAGC} lab={T('Look at', 'Yahan dekho')} />
      <Mute>{T('Do not switch to an expensive model for a retrieval failure. Record the corpus snapshot, authorized document IDs (restricted), versions and freshness, not raw documents.', 'Retrieval failure ke liye mehnge model par mat jao. Corpus snapshot, authorized document IDs (restricted), versions aur freshness record karo, raw documents nahi.')}</Mute></Sec>

    <Sec id="proto" n="9" title={T('Observing MCP and A2A', 'MCP aur A2A ki observability')}><Story hi={hi} k="proto" />
      <Dia code={D.FLOWS.mcp} id="mcp-d" /><Dia code={D.FLOWS.a2a} id="a2a-d" />
      <div className="il-grid2"><div className="il-card"><h3>MCP</h3><p>{T('Watch initialize and session latency, tools/list, tools/call latency and count, permission denials, validation failures, timeouts, cancellations and downstream reliability. A successful JSON-RPC transport can still carry a tool-level error, so record both. HTTP transport can carry trusted W3C context, while a local transport needs a controlled mapping. Do not invent a mandatory MCP tracing header.', 'Initialize aur session latency, tools/list, tools/call latency aur count, permission denials, validation failures, timeouts, cancellations aur downstream reliability dekho. Safal JSON-RPC transport mein bhi tool-level error ho sakta hai, isliye dono record karo. HTTP transport trusted W3C context le ja sakta hai, jabki local transport ko controlled mapping chahiye. Koi mandatory MCP tracing header mat gadho.')}</p></div><div className="il-card"><h3>A2A</h3><p>{T('A context ID groups related tasks, a task ID names one remote task, and both are opaque and scoped to the authenticated agent and tenant. Track delegation latency, remote failures, cancellations, duplicate events, cost per delegation and wait time. Do not assume a remote agent exposes its internal traces, and a task ID is never a credential.', 'Context ID judi hui tasks ko group karta hai, task ID ek remote task ka naam hai, aur dono opaque aur authenticated agent aur tenant tak seemit hain. Delegation latency, remote failures, cancellations, duplicate events, cost per delegation aur wait time dekho. Maan mat lo ki remote agent apni internal traces dikhata hai, aur task ID kabhi credential nahi.')}</p></div></div></Sec>

    <Sec id="kafka" n="10" title={T('Kafka telemetry and an idempotent ledger', 'Kafka telemetry aur idempotent ledger')}><Story hi={hi} k="ledger" />
      <div className="il-grid2"><Dia code={D.FLOWS.kafka} id="kafka-d" /><div className="il-card"><h3>{T('Topics', 'Topics')}</h3><Table head={[T('Topic', 'Topic'), T('Purpose', 'Purpose')]} rows={D.TOPICS} /></div></div>
      <Dia code={D.FLOWS.dup} id="dup-d" /><Dedupe hi={hi} />
      <Note>{T('Kafka transactions do not magically give exactly-once for arbitrary database side effects. Write the outbox event in the same local transaction as the usage or audit state, retry with backoff and jitter, use a DLQ, a versioned schema and reconciliation, and use a monotonic version so an old event cannot overwrite a newer confirmed outcome.', 'Kafka transactions arbitrary database side effects ke liye apne aap exactly-once nahi dete. Outbox event ko usage ya audit state ke saath usi local transaction mein likho, backoff aur jitter ke saath retry karo, DLQ, versioned schema aur reconciliation rakho, aur monotonic version use karo taaki purana event naye confirmed nateeje ko overwrite na kare.')}</Note></Sec>

    <Sec id="lld" n="11" title={T('Platform LLD, schema and APIs', 'Platform LLD, schema aur APIs')}><Story hi={hi} k="lld" />
      <Dia code={D.FLOWS.cls} id="cls-d" />
      <div className="il-grid2"><div className="il-card"><h3>{T('Patterns', 'Patterns')}</h3><Table head={[T('Pattern', 'Pattern'), T('Use', 'Use')]} rows={D.PATTERNS} /></div><div className="il-card"><h3>{T('Proposed APIs', 'Proposed APIs')}</h3><Table head={['Method', 'Endpoint', T('Note', 'Note')]} rows={D.API} /><Mute>{T('Never expose raw query-backend credentials to the browser.', 'Query-backend ke raw credentials browser ko kabhi expose mat karo.')}</Mute></div></div>
      <Dia code={D.FLOWS.acct} id="acct-d" cap={T('Accounting state is independent of business success. Persist the attempt before the model call, and make adjustments append-only.', 'Accounting state business success se swatantra hai. Model call se pehle attempt persist karo, aur adjustments append-only rakho.')} />
      <Dia code={D.FLOWS.er} id="er-d" /><Mute>{T('Money is decimal, never floating point. Unknown usage is not zero. Tenant sits in the keys. Row-level security, partitioning, retention and immutable audit evidence need deployment-specific design.', 'Paisa decimal hai, floating point kabhi nahi. Unknown usage zero nahi hai. Tenant keys mein hai. Row-level security, partitioning, retention aur immutable audit evidence ko deployment-specific design chahiye.')}</Mute></Sec>

    <Sec id="code" n="12" title={T('Implementation sketches', 'Implementation sketches')}><Story hi={hi} k="code" />
      <Tabs items={CT.map(x => x[0])} v={ct} set={setCt} /><Code c={CT[ct][1]} lang={CT[ct][2]} />
      <Dia code={D.FLOWS.py} id="py-d" />
      <Mute>{T('Pin compatible Spring Boot, Spring AI, tracing bridge and OTLP exporter versions. Logical call instrumentation is not enough: provider retries and automatic tool loops need attempt-level accounting. A streaming call may report final usage only in its terminal event, and a client disconnect does not mean zero cost.', 'Compatible Spring Boot, Spring AI, tracing bridge aur OTLP exporter versions pin karo. Logical call instrumentation kaafi nahi: provider retries aur automatic tool loops ko attempt-level accounting chahiye. Streaming call final usage sirf terminal event mein de sakti hai, aur client disconnect ka matlab zero cost nahi.')}</Mute>
      <Dia code={D.FLOWS.ls} id="ls-d" />
      <div className="il-card"><h3>{T('OpenTelemetry and LangSmith', 'OpenTelemetry aur LangSmith')}</h3><Table head={[T('Capability', 'Capability'), 'OpenTelemetry', 'LangSmith']} rows={D.LS} /><Mute>{T('LangSmith is an AI tracing, evaluation and experiment platform, not a model or LangGraph. Adopt it only after privacy and residency review, and correlate with internal IDs through scoped metadata.', 'LangSmith AI tracing, evaluation aur experiment platform hai, model ya LangGraph nahi. Ise privacy aur residency review ke baad hi apnao, aur scoped metadata se internal IDs se correlate karo.')}</Mute></div>
      <Dia code={D.FLOWS.bff} id="bff-d" /><Mute>{T('The operations UI is separate from the user UI. Use server-side pagination, virtualized trace tables, cached aggregates, a BFF with RBAC, stale-data warnings, and show sample size and evaluation coverage beside every score. Put the authorization scope in the query cache key. Hiding a button is not authorization.', 'Operations UI user UI se alag hai. Server-side pagination, virtualized trace tables, cached aggregates, RBAC wala BFF, stale-data warnings use karo, aur har score ke saath sample size aur evaluation coverage dikhao. Authorization scope ko query cache key mein rakho. Button chhupana authorization nahi hai.')}</Mute>
      <Code c={D.CODE.folder} lang="text" /></Sec>

    <Sec id="eval" n="13" title={T('Evaluation: offline, online, judges and statistics', 'Evaluation: offline, online, judges aur statistics')}><Story hi={hi} k="eval" />
      <Dia code={D.FLOWS.evalflow} id="eval-d" /><Cases hi={hi} />
      <Mute>{T('Offline: golden, regression, adversarial, model and prompt comparison, latency and cost, tool selection. Online: a random sample for unbiased estimates, plus feedback, low-confidence, new-intent, drift and failure samples. Do not claim population accuracy from a targeted sample without weighting.', 'Offline: golden, regression, adversarial, model aur prompt comparison, latency aur cost, tool selection. Online: unbiased estimate ke liye random sample, saath mein feedback, low-confidence, naye intent, drift aur failure samples. Targeted sample se weighting ke bina population accuracy ka dawa mat karo.')}</Mute>
      <div className="il-grid2"><Dia code={D.FLOWS.judge} id="judge-d" /><div className="il-card"><h3>{T('Judge risks', 'Judge ke risks')}</h3><Table head={[T('Risk', 'Risk'), T('Mitigation', 'Mitigation')]} rows={D.JUDGE} /></div></div>
      <Mute>{T('A judge cannot execute banking tools. Validate its structured output, bounds and missing fields. Humans review regulation, policy applicability, evidence completeness, business risk, false approve or deny and abstention, and their labels calibrate the judge. A timeout is unknown, not a pass.', 'Judge banking tools nahi chala sakta. Uske structured output, bounds aur missing fields validate karo. Insaan regulation, policy applicability, evidence completeness, business risk, false approve ya deny aur abstention review karte hain, aur unke labels judge ko calibrate karte hain. Timeout unknown hai, pass nahi.')}</Mute>
      <div className="il-card"><h3>{T('Quality metrics', 'Quality metrics')}</h3><Table head={[T('Metric', 'Metric'), T('Definition', 'Definition')]} rows={D.QMETRICS} /></div>
      <Conf hi={hi} /></Sec>

    <Sec id="release" n="14" title={T('Versioning and LLMOps release gates', 'Versioning aur LLMOps release gates')}><Story hi={hi} k="release" />
      <Dia code={D.FLOWS.manifest} id="man-d" /><Code c={D.CODE.manifest} lang="json" />
      <Mute>{T('A provider alias can stay the same while the served model changes, so record the actual model, deployment, decoding parameters and known changes. Exact reproducibility of hosted models cannot be guaranteed. Registry versions are immutable, there is no unrestricted production prompt editing, and a rollback never overwrites immutable audit.', 'Provider alias wahi rah sakta hai jabki serve hone wala model badal jaye, isliye asli model, deployment, decoding parameters aur jaane hue badlaav record karo. Hosted models ki exact reproducibility ki guarantee nahi. Registry versions immutable hain, production prompt ki unrestricted editing nahi, aur rollback immutable audit ko kabhi overwrite nahi karta.')}</Mute>
      <Dia code={D.FLOWS.relstate} id="rel-d" /><Machine hi={hi} /><Dia code={D.FLOWS.cicd} id="cicd-d" />
      <div className="il-card"><h3>{T('Candidate against baseline', 'Candidate bamukabla baseline')}</h3><Table head={[T('Metric', 'Metric'), 'Baseline', 'Candidate', T('Gate', 'Gate')]} rows={D.GATE} /></div>
      <Gate hi={hi} /><Code c={D.CODE.gate} lang="python" />
      <Mute>{T('Shadow runs must not trigger duplicate real banking actions: use mocks or read-only fixtures. Zero critical failures in a finite suite is not proof of zero risk.', 'Shadow runs duplicate asli banking actions trigger nahi kar sakte: mocks ya read-only fixtures use karo. Finite suite mein zero critical failures zero risk ka saboot nahi.')}</Mute></Sec>

    <Sec id="cost" n="15" title={T('Token tracking and cost attribution', 'Token tracking aur cost attribution')}><Story hi={hi} k="cost" />
      <Cost hi={hi} /><Dia code={D.FLOWS.cost} id="cost-d" /><Dia code={D.FLOWS.recon} id="recon-d" />
      <Mute>{T('C = (input tokens x input price + output tokens x output price) / 1,000,000. Cached, reasoning, multimodal, batch and tool categories need separate rates and non-overlapping quantities. Store the rate-card version with every call. Derive tenant, department and cost centre from authenticated context. Reserve budget before inference, reconcile after, clamp output limits, and alert at 50, 80 and 100 percent. Reconcile with the provider at the finest available granularity and never silently overwrite the ledger.', 'C = (input tokens x input price + output tokens x output price) / 1,000,000. Cached, reasoning, multimodal, batch aur tool categories ko alag rates aur non-overlapping quantities chahiye. Har call ke saath rate-card version store karo. Tenant, department aur cost centre authenticated context se nikalo. Inference se pehle budget reserve karo, baad mein reconcile karo, output limits clamp karo, aur 50, 80 aur 100 percent par alert do. Provider se sabse bareek granularity par reconcile karo aur ledger ko chupke se overwrite mat karo.')}</Mute></Sec>

    <Sec id="cap" n="16" title={T('Capacity planning and sampling at scale', 'Capacity planning aur scale par sampling')}><Story hi={hi} k="cap" />
      <Cap hi={hi} /><Drain hi={hi} />
      <Dia code={D.FLOWS.samp} id="samp-d" /><Sampling hi={hi} /><Dia code={D.FLOWS.tier} id="tier-d" />
      <Code c={D.CODE.collector} lang="yaml" /><Mute>{T('5% baseline plus errors and slow traces is not 5% overall. Validate the components under pinned versions, use per-region collector groups, backpressure, persistent queues for approved data and dropped-span counters. A topology change can split traces.', '5% baseline plus errors aur slow traces ka matlab kul 5% nahi. Components ko pinned versions par validate karo, per-region collector groups, backpressure, approved data ke liye persistent queues aur dropped-span counters rakho. Topology badalne se traces toot sakti hain.')}</Mute></Sec>

    <Sec id="sec" n="17" title={T('Security, privacy and governance', 'Security, privacy aur governance')}><Story hi={hi} k="sec" />
      <Dia code={D.FLOWS.sec} id="sec-d" /><Fields hi={hi} />
      <div className="il-grid2"><div className="il-card"><h3>{T('Controls', 'Controls')}</h3><Table head={[T('Control', 'Control'), T('Design', 'Design')]} rows={D.CONTROLS} /></div><div className="il-card"><h3>{T('Who may see what', 'Kaun kya dekh sakta hai')}</h3><Table head={[T('Role', 'Role'), T('Metrics', 'Metrics'), T('Safe traces', 'Safe traces'), T('Restricted evidence', 'Restricted evidence'), T('Approval', 'Approval')]} rows={D.ROLES} /></div></div>
      <Mute>{T('Observability can quietly become a full replica of customer data, so minimize at the origin. Before using an external evaluator, authorize the purpose, strip sensitive data, run DLP, approve the destination and contract, enforce regional retention and record access. Treat all input, output and logs as untrusted: escape rendering, prevent log injection and limit payload size. Test DLP on nested attributes, exception messages, URL parameters, event payloads and backups. Retention figures here are examples, not legal mandates.', 'Observability chupke se customer data ki poori replica ban sakti hai, isliye origin par minimize karo. External evaluator se pehle purpose authorize karo, sensitive data hatao, DLP chalao, destination aur contract approve karo, regional retention lagu karo aur access record karo. Saare input, output aur logs ko untrusted maano: rendering escape karo, log injection roko aur payload size seemit karo. DLP ko nested attributes, exception messages, URL parameters, event payloads aur backups par test karo. Yahan ke retention figures udaharan hain, kanooni mandate nahi.')}</Mute></Sec>

    <Sec id="fail" n="18" title={T('Failure scenarios and disaster recovery', 'Failure scenarios aur disaster recovery')}><Story hi={hi} k="fail" />
      <Dia code={D.FLOWS.failq} id="failq-d" /><Dia code={D.FLOWS.degrade} id="degrade-d" /><Degrade hi={hi} />
      <Pick t={T('Failure, impact and recovery', 'Failure, impact aur recovery')} rows={D.FAILS} lab={T('Recovery', 'Recovery')} cols={2} />
      <div className="il-card"><h3>{T('Proposed RPO and RTO', 'Proposed RPO aur RTO')}</h3><Table head={[T('Component', 'Component'), 'RPO', 'RTO']} rows={D.RPO} /><Mute>{T('RPO is the acceptable data-loss window and RTO is a recovery target, not a guarantee. They need replication, backups, restore tests and explicit write semantics.', 'RPO acceptable data-loss window hai aur RTO recovery target hai, guarantee nahi. Inhe replication, backups, restore tests aur explicit write semantics chahiye.')}</Mute></div>
      <Mute>{T('Runbook: identify the component, tenant and release, assess business risk, activate a fallback or circuit breaker, preserve evidence, restore from an approved version, replay idempotently, reconcile, validate coverage, then write a postmortem with an owner. Never retry an unsafe mutation without idempotency and authorization.', 'Runbook: component, tenant aur release pehchano, business risk aanko, fallback ya circuit breaker chalao, evidence surakshit rakho, approved version se restore karo, idempotently replay karo, reconcile karo, coverage validate karo, phir owner ke saath postmortem likho. Idempotency aur authorization ke bina unsafe mutation dobara mat chalao.')}</Mute></Sec>

    <Sec id="inc" n="19" title={T('Production incident: release v18', 'Production incident: release v18')}><Story hi={hi} k="incident" />
      <Incident hi={hi} /><Dia code={D.FLOWS.inc} id="inc-d" /><Dia code={D.FLOWS.root} id="root-d" /><Dia code={D.FLOWS.pie} id="pie-d" />
      <Mute>{T('The failure distribution above is a separate dashboard illustration (1,000 failures: retrieval 430, model 280, tool 150, policy 90, timeout 50), not the same scenario. Observe before changing the model: the root cause may be retrieval or instrumentation. A review covers impact, detection, timeline, contributing conditions, containment, durable remediation, owner and validation.', 'Upar ka failure distribution alag dashboard illustration hai (1,000 failures: retrieval 430, model 280, tool 150, policy 90, timeout 50), wahi scenario nahi. Model badalne se pehle observe karo: root cause retrieval ya instrumentation ho sakta hai. Review mein impact, detection, timeline, contributing conditions, containment, durable remediation, owner aur validation aate hain.')}</Mute></Sec>

    <Sec id="adr" n="20" title={T('Twenty proposed ADRs', 'Bees proposed ADRs')}><Story hi={hi} k="adr" />
      <div className="il-card"><Table head={['ADR', T('Decision', 'Decision'), T('Rationale', 'Rationale'), T('Trade-off', 'Trade-off')]} rows={D.ADR} /><Mute>{T('All proposed for this reference architecture, not approved production decisions. Example ADR-005: raw traces are about 20 GB a day, so keep slow and error traces with collector-side tail sampling, accept memory, affinity, late-span and bias costs, and mitigate with unsampled metrics, a representative evaluation sample and an independent ledger.', 'Sab is reference architecture ke liye proposed hain, approved production decisions nahi. Udaharan ADR-005: raw traces din ka lagbhag 20 GB hain, isliye collector-side tail sampling se slow aur error traces rakho, memory, affinity, late-span aur bias ki keemat maano, aur unsampled metrics, representative evaluation sample aur swatantra ledger se kam karo.')}</Mute></div></Sec>

    <Sec id="qa" n="21" title={T('Principal architect interview', 'Principal architect interview')} lead={T('Twenty questions with architect-level answers. Say yours aloud first.', 'Bees sawaal, architect-level answers ke saath. Pehle apna jawab bolkar dekho.')}><Story hi={hi} k="qa" /><QAList hi={hi} /><h3>{T('Two-minute answer', 'Do minute ka answer')}</h3><blockquote className="il-story">{hi ? D.TWO_MIN[1] : D.TWO_MIN[0]}</blockquote></Sec>

    <Sec id="lab" n="22" title={T('Quiz, assignments and one-page revision', 'Quiz, assignments aur ek-page revision')}><Story hi={hi} k="lab" />
      <Dia code={D.FLOWS.final} id="final-d" cap={T('The whole platform in one picture. Remember it for interviews.', 'Poora platform ek tasveer mein. Interview ke liye yaad rakho.')} /><Story10 hi={hi} />
      <div className="il-card"><Table head={[T('Dimension', 'Dimension'), T('Question', 'Sawal')]} rows={[['Reliability', T('Is it available?', 'Kya available hai?')], ['Performance', T('Is it fast enough?', 'Kya kaafi tez hai?')], ['Quality', T('Is the answer correct?', 'Kya jawab sahi hai?')], ['Safety', T('Is the answer or action authorized?', 'Kya jawab ya action authorized hai?')], ['Efficiency', T('Is the agent using resources efficiently?', 'Kya agent resources kaargar tareeke se use kar raha hai?')], ['Economics', T('Is the cost justified by the outcome?', 'Kya cost nateeje se justified hai?')], ['Governance', T('Can we explain, audit and control behaviour?', 'Kya hum behaviour samjha, audit aur control kar sakte hain?')]]} /></div>
      <h3>{T('Knowledge check', 'Knowledge check')}</h3><Quiz st={st} save={save} hi={hi} />
      <h3>{T('Fourteen hands-on assignments', 'Chaudah hands-on assignments')}</h3><Assign st={st} save={save} hi={hi} />
      <p className="il-remember"><b>{T('Takeaway', 'Takeaway')}:</b> {T('Monitoring tells you something is wrong. Observability helps you understand why. Evaluation tells you whether the AI gave a correct outcome. LLMOps lets you improve safely.', 'Monitoring batati hai kuch galat hai. Observability samjhati hai kyun. Evaluation batata hai AI ne sahi nateeja diya ya nahi. LLMOps surakshit sudhar deta hai.')}</p>
      <div className="il-refs"><b>{T('References', 'References')}</b><ul>{D.REFS.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></div></Sec>
  </div>;
}
