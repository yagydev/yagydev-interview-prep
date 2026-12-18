import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Slider, Sec, Code, Note, Dia, fmt } from './InferenceLab.jsx';
import { Tabs, Table } from './GatewayLab.jsx';
import * as D from '../data/txnLab.js';

const KEY = 'txn-lab-v1', LK = 'labs-lang';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const initHi = () => { try { return localStorage.getItem(LK) !== 'en'; } catch { return true; } };
const Chk = ({ v, set, children }) => <label className="il-tog"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} /> {children}</label>;
const tr = (hi, en, h) => hi ? h : en;
const Story = ({ hi, k }) => { const s = D.STORY[k]; return <div className="il-story"><b>{hi ? s[0] : s[1]}</b><p>{hi ? s[2] : s[3]}</p></div>; };

/* 1 failures board */
function Board({ hi }) {
  const [i, setI] = useState(0); const w = D.WRONG[i];
  return <div className="il-card"><h3>{tr(hi, 'Six bad nights, one design', 'Chhe buri raatein, ek design')}</h3>
    <div className="il-chips2">{D.WRONG.map((x, k) => <button key={k} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x[0]}</button>)}</div>
    <div className="il-grid2"><div className="il-step"><small>{tr(hi, 'Without the pattern', 'Pattern ke bina')}</small><p className="warn">{w[1]}</p></div><div className="il-step"><small>{tr(hi, 'With the pattern', 'Pattern ke saath')}</small><p className="good">{w[2]}</p></div></div>
    <p><b>{tr(hi, 'Pattern', 'Pattern')}:</b> {w[3]}</p><p><b>{tr(hi, 'Meera sees', 'Meera ko dikhta hai')}:</b> “{hi ? w[4] : w[5]}”</p></div>;
}

/* 3 saga */
function SagaSim({ hi }) {
  const [f, setF] = useState(5); const [cf, setCf] = useState(false);
  const done = f === 0 ? D.STEPS.length : f - 1;
  const comp = f === 0 ? [] : D.STEPS.slice(0, done).map((s, i) => [i, s]).reverse();
  const refundStep = 3;
  const compFail = cf && comp.some(([i]) => i === refundStep);
  const status = f === 0 ? 'COMPLETED' : compFail ? 'COMPENSATION_FAILED → MANUAL_REVIEW' : 'COMPENSATED';
  return <div className="il-card"><h3>{tr(hi, 'Break a step and watch the compensation', 'Ek step todo aur compensation dekho')}</h3>
    <div className="il-chips2">{[0, 1, 2, 3, 4, 5].map(k => <button key={k} type="button" className={k === f ? 'on' : ''} onClick={() => setF(k)}>{k === 0 ? tr(hi, 'No failure', 'Koi failure nahi') : tr(hi, 'Step ', 'Step ') + k + ' ' + tr(hi, 'fails', 'fail')}</button>)}</div>
    <Chk v={cf} set={setCf}>{tr(hi, 'The refund itself fails', 'Refund khud fail ho jaye')}</Chk>
    <div className="il-grid2"><div><h4>{tr(hi, 'Forward', 'Aage')}</h4><ol className="il-ul">{D.STEPS.map((s, i) => <li key={i} className={i < done || f === 0 ? 'good' : i === f - 1 ? 'warn' : ''} style={{ opacity: f !== 0 && i > f - 1 ? .4 : 1 }}>{s[0]} {f !== 0 && i === f - 1 ? '✗' : (f === 0 || i < done) ? '✓' : '·'}</li>)}</ol></div>
      <div><h4>{tr(hi, 'Compensation, in reverse', 'Compensation, ulte kram mein')}</h4>{comp.length ? <ol className="il-ul">{comp.map(([i, s]) => <li key={i} className={i === refundStep && compFail ? 'warn' : ''}>{s[1]} {i === refundStep && compFail ? '✗' : '✓'}</li>)}</ol> : <p className="il-mute">{tr(hi, 'Nothing to compensate.', 'Compensate karne ko kuch nahi.')}</p>}</div></div>
    <p className={status === 'COMPLETED' ? 'good' : 'warn'}><b>{tr(hi, 'Saga status', 'Saga status')}: {status}</b></p>
    <p className="il-mute">{tr(hi, 'A refund is a new financial transaction, not an erasure. Compensations can fail too, so add REFUND_PENDING, COMPENSATION_FAILED and MANUAL_REVIEW, and keep every command idempotent. Fail at step 5 and the payment is refunded even though it succeeded.', 'Refund nayi financial transaction hai, erasure nahi. Compensations bhi fail ho sakti hain, isliye REFUND_PENDING, COMPENSATION_FAILED aur MANUAL_REVIEW jodo aur har command idempotent rakho. Step 5 fail karo to payment succeed hone ke baad bhi refund hota hai.')}</p></div>;
}
function Saga({ hi }) {
  const [t, setT] = useState(0);
  return <><Story hi={hi} k="saga" />
    <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'One database vs a Saga', 'Ek database vs Saga')}</h3><Table head={['', tr(hi, 'Local transaction', 'Local transaction'), tr(hi, 'Across services', 'Services ke beech')]} rows={D.COMPARE} /></div>
      <div className="il-card"><Tabs items={[tr(hi, 'Orchestration', 'Orchestration'), tr(hi, 'Choreography', 'Choreography')]} v={t} set={setT} />{t === 0 ? <Dia code={D.FLOWS.orch} id="orch" /> : <Dia code={D.FLOWS.chor} id="chor" />}</div></div>
    <div className="il-card"><Table head={['', 'Orchestration', 'Choreography']} rows={D.ORCH_CHOR} /><p className="il-mute">{tr(hi, 'Use orchestration for dependent financial steps, complex compensation and a need for central visibility. Use choreography when reactions are independent and the flow is simple.', 'Dependent financial steps, complex compensation aur central visibility chahiye to orchestration. Reactions independent hon aur flow simple ho to choreography.')}</p></div>
    <SagaSim hi={hi} /><Dia code={D.FLOWS.saga} id="saga" /><div className="il-grid2"><Dia code={D.FLOWS.state} id="state" cap={tr(hi, 'Saga state machine. Production adds REFUND_PENDING, COMPENSATION_FAILED and MANUAL_REVIEW. Persist state with each transition so a crashed orchestrator resumes.', 'Saga state machine. Production mein REFUND_PENDING, COMPENSATION_FAILED aur MANUAL_REVIEW jodte hain. Har transition ke saath state persist karo taaki crashed orchestrator resume ho.')} />
      <div className="il-card"><h3>{tr(hi, 'Three failure scenarios', 'Teen failure scenarios')}</h3><ul className="il-ul"><li><b>A.</b> {tr(hi, 'Payment fails: mark failed only when the provider confirms, release the reservation, return a business status.', 'Payment fail: tabhi failed mark karo jab provider confirm kare, reservation release karo, business status do.')}</li><li><b>B.</b> {tr(hi, 'Payment succeeds, order confirmation fails: do not assume payment failed, retry confirmation idempotently, refund only if policy says the order cannot complete.', 'Payment succeed, order confirmation fail: payment failed mat maano, confirmation idempotently retry karo, refund tabhi jab policy kahe ki order complete nahi ho sakta.')}</li><li><b>C.</b> {tr(hi, 'Orchestrator crashes: persisted state and idempotent commands let it resume.', 'Orchestrator crash: persisted state aur idempotent commands se resume hota hai.')}</li></ul></div></div></>;
}

/* 4 idempotency */
function IdemSim({ hi }) {
  const [useKey, setUseKey] = useState(true); const [uniq, setUniq] = useState(true);
  const [ch, setCh] = useState([]); const [log, setLog] = useState([]);
  const add = (c, l) => { setCh(x => [...x, ...c]); setLog(x => [...x, l]); };
  const seen = useRef(null);
  const single = () => {
    if (!useKey) return add([10000], tr(hi, 'No key: a new ₹10,000 charge', 'Key nahi: ₹10,000 ki nayi charge'));
    if (seen.current !== null) return setLog(x => [...x, tr(hi, 'Key K1 found, same payload: original result returned, no new charge', 'Key K1 mili, same payload: original result wapas, nayi charge nahi')]);
    seen.current = 10000; add([10000], tr(hi, 'Key K1 inserted: one charge of ₹10,000', 'Key K1 insert hui: ₹10,000 ki ek charge'));
  };
  const both = () => {
    if (!useKey) return add([10000, 10000], tr(hi, 'No key: two requests, two charges', 'Key nahi: do requests, do charges'));
    if (seen.current !== null) return setLog(x => [...x, tr(hi, 'Both found K1: both return the original result', 'Dono ko K1 mili: dono original result dete hain')]);
    if (!uniq) { seen.current = 10000; return add([10000, 10000], tr(hi, 'Both saw “no row” and both inserted: two charges (no UNIQUE constraint)', 'Dono ne “row nahi” dekha aur dono ne insert kiya: do charges (UNIQUE constraint nahi)')); }
    seen.current = 10000; add([10000], tr(hi, 'UNIQUE constraint rejected one insert, it fetched the winner: one charge', 'UNIQUE constraint ne ek insert reject kiya, usne winner fetch kiya: ek charge'));
  };
  const diff = () => {
    if (!useKey) return add([12000], tr(hi, 'No key: a new ₹12,000 charge', 'Key nahi: ₹12,000 ki nayi charge'));
    if (seen.current !== null) return setLog(x => [...x, tr(hi, 'Key K1 reused with a different request hash: rejected (409), no charge', 'Key K1 alag request hash ke saath reuse: reject (409), charge nahi')]);
    seen.current = 12000; add([12000], tr(hi, 'Key K1 inserted for ₹12,000', 'Key K1 ₹12,000 ke liye insert hui'));
  };
  const reset = () => { setCh([]); setLog([]); seen.current = null; };
  const total = ch.reduce((a, b) => a + b, 0);
  return <div className="il-card"><h3>{tr(hi, 'Tap Pay and see what is charged', 'Pay dabao aur dekho kitna charge hota hai')}</h3>
    <Chk v={useKey} set={v => { setUseKey(v); reset(); }}>{tr(hi, 'Idempotency-Key header (K1) and request hash', 'Idempotency-Key header (K1) aur request hash')}</Chk><Chk v={uniq} set={v => { setUniq(v); reset(); }}>{tr(hi, 'Database UNIQUE constraint on the key', 'Key par database UNIQUE constraint')}</Chk>
    <div className="il-bar"><button type="button" className="pri" onClick={single}>{tr(hi, 'Tap Pay (₹10,000)', 'Pay dabao (₹10,000)')}</button><button type="button" onClick={both}>{tr(hi, 'Two taps at the same instant', 'Do taps ek hi pal mein')}</button><button type="button" onClick={diff}>{tr(hi, 'Same key, ₹12,000', 'Same key, ₹12,000')}</button><button type="button" className="ghost" onClick={reset}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <div className="il-kpis"><div><b className={ch.length > 1 ? 'warn' : ''}>{ch.length}</b><small>{tr(hi, 'charges', 'charges')}</small></div><div><b className={ch.length > 1 ? 'warn' : 'good'}>₹{fmt(total, 0)}</b><small>{tr(hi, 'charged to Meera', 'Meera se charge')}</small></div></div>
    <ol className="il-ul">{log.map((l, i) => <li key={i}>{l}</li>)}</ol>
    <p className="il-mute">{tr(hi, 'Try “Two taps” with the UNIQUE constraint off: both requests can see no row and both charge. The key alone is not enough, the database constraint is the final arbiter.', '“Do taps” ko UNIQUE constraint off karke try karo: dono requests ko row nahi dikhti aur dono charge karte hain. Sirf key kaafi nahi, database constraint antim faisla karta hai.')}</p></div>;
}
function Idem({ hi }) {
  return <><Story hi={hi} k="idem" /><div className="il-grid2"><IdemSim hi={hi} /><Dia code={D.FLOWS.idem} id="idem" /></div>
    <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Five identifiers, five jobs', 'Paanch identifiers, paanch kaam')}</h3><Table head={['ID', tr(hi, 'Purpose', 'Kaam')]} rows={D.IDS} /><p className="il-mute">{tr(hi, 'A retry reuses the idempotency key. A genuinely new payment attempt uses a new attempt ID.', 'Retry idempotency key reuse karta hai. Sach mein naya payment attempt naya attempt ID leta hai.')}</p></div><div><Code c={D.CODE.http} lang="http" /><Code c={D.CODE.sql} lang="sql" /></div></div>
    <Code c={D.CODE.idem} lang="Java" /></>;
}

/* 5 outbox */
function OutboxSim({ hi }) {
  const [ob, setOb] = useState(true); const [kd, setKd] = useState(false); const [cr, setCr] = useState(false); const [ci, setCi] = useState(true);
  let pub, del, note, bad = false;
  if (!ob) { if (kd) { pub = tr(hi, 'Event never published', 'Event publish hi nahi hua'); del = 0; note = tr(hi, 'DB says SUCCESS but downstream never hears about it, and nothing will retry.', 'DB mein SUCCESS hai par downstream ko kabhi khabar nahi, aur retry bhi nahi hoga.'); bad = true; } else { pub = tr(hi, 'Published once', 'Ek baar publish'); del = 1; note = tr(hi, 'Worked this time, but the DB write and the publish are two separate steps, so the gap is always there.', 'Is baar chala, par DB write aur publish do alag steps hain, isliye gap hamesha rehta hai.'); } }
  else { if (kd) { pub = tr(hi, 'Waits in the outbox, published when Kafka returns', 'Outbox mein intezaar, Kafka wapas aate hi publish'); del = cr ? 2 : 1; note = tr(hi, 'Nothing lost. Downstream is delayed, so alert on outbox age and lag.', 'Kuch lost nahi. Downstream late hai, isliye outbox age aur lag par alert lagao.'); } else { pub = cr ? tr(hi, 'Published, publisher crashed before marking, published again', 'Publish hua, publisher mark karne se pehle crash, dobara publish') : tr(hi, 'Published once', 'Ek baar publish'); del = cr ? 2 : 1; note = cr ? tr(hi, 'At-least-once delivery: the same event arrives twice.', 'At-least-once delivery: wahi event do baar aata hai.') : tr(hi, 'Atomic write plus event record, delivered.', 'Atomic write aur event record, deliver hua.'); } }
  const eff = ci ? (del ? 1 : 0) : del;
  return <div className="il-card"><h3>{tr(hi, 'Pay, then break Kafka or the publisher', 'Pay karo, phir Kafka ya publisher todo')}</h3>
    <Chk v={ob} set={setOb}>{tr(hi, 'Use a transactional outbox (otherwise: write DB, then publish)', 'Transactional outbox use karo (warna: DB write, phir publish)')}</Chk><Chk v={kd} set={setKd}>{tr(hi, 'Kafka is unavailable', 'Kafka unavailable hai')}</Chk><Chk v={cr} set={setCr}>{tr(hi, 'Publisher crashes after publishing, before marking the row', 'Publisher publish ke baad, row mark karne se pehle crash')}</Chk><Chk v={ci} set={setCi}>{tr(hi, 'Consumer is idempotent (processed_events)', 'Consumer idempotent hai (processed_events)')}</Chk>
    <div className="il-kpis"><div><b>SUCCESS</b><small>payment DB</small></div><div><b>{ob ? '1 NEW' : '-'}</b><small>outbox row</small></div><div><b className={bad ? 'warn' : ''}>{del}</b><small>{tr(hi, 'deliveries', 'deliveries')}</small></div><div><b className={eff !== 1 ? 'warn' : 'good'}>{eff}</b><small>{tr(hi, 'order confirmations', 'order confirmations')}</small></div></div>
    <p><b>{pub}</b></p><p className={bad || eff > 1 ? 'warn' : 'good'}>{note} {eff > 1 ? tr(hi, 'The non-idempotent consumer confirms twice.', 'Non-idempotent consumer do baar confirm karta hai.') : ''}</p></div>;
}
function Outbox({ hi }) {
  return <><Story hi={hi} k="outbox" /><div className="il-grid2"><Dia code={D.FLOWS.outbox} id="outbox" /><OutboxSim hi={hi} /></div><Dia code={D.FLOWS.outseq} id="outseq" cap={tr(hi, 'The outbox removes the dual-write gap, it does not give exactly-once delivery. Use a stable event ID, record processed IDs with the business change in one transaction, define ordering and partitioning, and monitor outbox lag and retry volume.', 'Outbox dual-write gap hatata hai, exactly-once delivery nahi deta. Stable event ID use karo, processed IDs ko business change ke saath ek transaction mein record karo, ordering aur partitioning tay karo, aur outbox lag aur retry volume monitor karo.')} />
    <div className="il-grid2"><Code c={D.CODE.outsql} lang="sql" /><div><Code c={D.CODE.outjava} lang="Java" /><Code c={D.CODE.pub} lang="pseudo" /></div></div></>;
}

/* 6 circuit breaker */
function Breaker({ hi }) {
  const init = { st: 'CLOSED', win: [], ho: [], blocked: 0, unk: 0, log: [] };
  const [s, setS] = useState(init);
  const reset = () => setS(init);
  const call = kind => setS(p => {
    const n = { ...p, win: [...p.win], ho: [...p.ho], log: [...p.log] };
    const ok = kind === 'ok'; const msg = kind === 'timeout' ? tr(hi, 'Timeout: outcome UNKNOWN, not FAILED', 'Timeout: outcome UNKNOWN, FAILED nahi') : ok ? tr(hi, 'Success', 'Success') : tr(hi, 'Failure', 'Failure');
    if (n.st === 'OPEN') { n.blocked++; n.log.push(tr(hi, 'Call blocked, fallback returns PENDING', 'Call block, fallback PENDING deta hai')); return n; }
    if (kind === 'timeout') n.unk++;
    if (n.st === 'CLOSED') { n.win.push(ok); if (n.win.length > 20) n.win.shift(); const f = n.win.filter(x => !x).length; if (n.win.length >= 10 && f / n.win.length >= .5) { n.st = 'OPEN'; n.log.push(msg + ' → ' + tr(hi, `failure rate ${Math.round(100 * f / n.win.length)}% reached 50%: OPEN`, `failure rate ${Math.round(100 * f / n.win.length)}% ne 50% chhua: OPEN`)); } else n.log.push(msg); }
    else { n.ho.push(ok); if (!ok) { n.st = 'OPEN'; n.ho = []; n.log.push(msg + ' → ' + tr(hi, 'trial failed: back to OPEN', 'trial fail: wapas OPEN')); } else if (n.ho.length >= 3) { n.st = 'CLOSED'; n.ho = []; n.win = []; n.log.push(msg + ' → ' + tr(hi, '3 trial calls succeeded: CLOSED', '3 trial calls succeed: CLOSED')); } else n.log.push(msg + ` (${tr(hi, 'trial', 'trial')} ${n.ho.length}/3)`); }
    return n;
  });
  const wait = () => setS(p => p.st === 'OPEN' ? { ...p, st: 'HALF_OPEN', ho: [], log: [...p.log, tr(hi, 'Wait 20 s over: HALF_OPEN, 3 trial calls allowed', '20 s ka wait khatam: HALF_OPEN, 3 trial calls allowed')] } : p);
  const f = s.win.filter(x => !x).length;
  return <div className="il-card"><h3>{tr(hi, 'Drive the breaker yourself', 'Breaker khud chalao')}</h3>
    <div className="il-kpis"><div><b className={s.st === 'CLOSED' ? 'good' : 'warn'}>{s.st}</b><small>state</small></div><div><b>{s.win.length ? Math.round(100 * f / s.win.length) + '%' : '-'}</b><small>{tr(hi, 'failure rate (last 20)', 'failure rate (last 20)')}</small></div><div><b>{s.blocked}</b><small>{tr(hi, 'blocked calls', 'blocked calls')}</small></div><div><b className={s.unk ? 'warn' : ''}>{s.unk}</b><small>{tr(hi, 'unknown outcomes', 'unknown outcomes')}</small></div></div>
    <div className="il-bar"><button type="button" onClick={() => call('ok')}>{tr(hi, 'Call: success', 'Call: success')}</button><button type="button" onClick={() => call('fail')}>{tr(hi, 'Call: failure', 'Call: failure')}</button><button type="button" onClick={() => call('timeout')}>{tr(hi, 'Call: timeout', 'Call: timeout')}</button><button type="button" className="pri" onClick={wait} disabled={s.st !== 'OPEN'}>{tr(hi, 'Wait 20 s', 'Wait 20 s')}</button><button type="button" className="ghost" onClick={reset}>Reset</button></div>
    <div className="il-chunks" aria-label="window" style={{ height: 22 }}>{s.win.map((x, i) => <i key={i} style={{ left: i * 5 + '%', width: '4%', top: 6, height: 9, background: x ? 'var(--gr)' : 'var(--rd,#e5604d)' }} />)}</div>
    <ol className="il-ul" style={{ maxHeight: 170, overflow: 'auto' }}>{s.log.slice(-8).map((l, i) => <li key={i}>{l}</li>)}</ol>
    <p className="il-mute">{tr(hi, 'Config from the note: window 20, minimum 10 calls, 50% threshold, 20 s open, 3 trial calls (the trial rule here is simplified). Try 10 failures in a row, then wait, then one failure in half-open. A timeout counts against the breaker, but the payment stays UNKNOWN, and the fallback never says FAILED.', 'Note ka config: window 20, minimum 10 calls, 50% threshold, 20 s open, 3 trial calls (yahan trial rule simplified hai). 10 failures lagataar try karo, phir wait, phir half-open mein ek failure. Timeout breaker ke against gina jaata hai, par payment UNKNOWN rehta hai, aur fallback kabhi FAILED nahi kehta.')}</p></div>;
}
function Backoff({ hi }) {
  const [base, setBase] = useState(1000); const [fac, setFac] = useState(2); const [n, setN] = useState(3); const [jit, setJit] = useState(20); const [cl, setCl] = useState(1000);
  const d = Array.from({ length: n - 1 }, (_, i) => base * Math.pow(fac, i));
  return <div className="il-card"><h3>{tr(hi, 'Backoff and the retry storm', 'Backoff aur retry storm')}</h3><Slider label={tr(hi, 'First wait (ms)', 'Pehla wait (ms)')} v={base} set={setBase} min={100} max={5000} step={100} /><Slider label={tr(hi, 'Multiplier', 'Multiplier')} v={fac} set={setFac} min={1} max={4} step={0.5} /><Slider label={tr(hi, 'Attempts', 'Attempts')} v={n} set={setN} min={1} max={6} /><Slider label={tr(hi, 'Jitter (%)', 'Jitter (%)')} v={jit} set={setJit} min={0} max={100} step={5} /><Slider label={tr(hi, 'Clients hitting a failing gateway', 'Failing gateway ko hit karne wale clients')} v={cl} set={setCl} min={10} max={10000} step={10} />
    <div className="il-kpis"><div><b>{d.length ? d.map(x => fmt(x / 1000, 1) + 's').join(' · ') : '-'}</b><small>{tr(hi, 'waits', 'waits')}</small></div><div><b>{fmt(d.reduce((a, b) => a + b * (1 + jit / 100), 0) / 1000, 1)}s</b><small>{tr(hi, 'max total wait', 'max total wait')}</small></div><div><b className="warn">{fmt(cl * n, 0)}</b><small>{tr(hi, 'requests with retries', 'retries ke saath requests')}</small></div><div><b className="good">{fmt(cl, 0)}</b><small>{tr(hi, 'with open breaker (blocked after the first window)', 'open breaker ke saath (pehli window ke baad block)')}</small></div></div>
    <Dia code={D.FLOWS.retry} id="retry" /><p className="il-mute">{tr(hi, 'Retry only transient, retry-safe operations, never indefinitely, and never a financial call without a safe idempotency key. Jitter spreads clients so they do not return in one wave. Add bulkheads (separate pools per dependency) so one sick dependency cannot use all your threads. The “with open breaker” figure is a simple illustration, not a measurement.', 'Sirf transient, retry-safe operations retry karo, kabhi indefinitely nahi, aur safe idempotency key ke bina financial call kabhi nahi. Jitter clients ko failayta hai taaki woh ek wave mein wapas na aayein. Bulkheads (har dependency ka alag pool) lagao taaki ek bimaar dependency saare threads na kha le. “Open breaker ke saath” figure simple illustration hai, measurement nahi.')}</p></div>;
}
function Resil({ hi }) {
  return <><Story hi={hi} k="cb" /><div className="il-grid2"><Breaker hi={hi} /><div><Dia code={D.FLOWS.cb} id="cb" /><Code c={D.CODE.cb} lang="Java + YAML" /></div></div><Backoff hi={hi} />
    <Note>{tr(hi, 'Critical payment rule: if a request timed out after reaching the provider, the outcome may be unknown. Breaker fallbacks must not report PAYMENT_FAILED unless failure is confirmed.', 'Critical payment rule: request provider tak pahunchne ke baad timeout ho to outcome unknown ho sakta hai. Breaker fallback tab tak PAYMENT_FAILED report na kare jab tak failure confirm na ho.')}</Note></>;
}

/* 7 reconciliation */
function Recon({ hi }) {
  const [i, setI] = useState(0); const [a, setA] = useState(null); const r = D.MISMATCH[i];
  const opts = D.MISMATCH.map(x => x[2]);
  return <><Story hi={hi} k="recon" /><div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'What should the worker do?', 'Worker ko kya karna chahiye?')}</h3>
    <div className="il-tbl il-cmp"><div><span>Payment record</span><b>{r[0]}</b></div><div><span>Order record</span><b>{r[1]}</b></div></div>
    <div className="il-chips2">{opts.map(o => <button key={o} type="button" disabled={a !== null} className={a === null ? '' : o === r[2] ? 'on' : o === a ? 'bad' : ''} onClick={() => setA(o)}>{o}</button>)}</div>
    {a !== null && <><p className={'sp-why ' + (a === r[2] ? 'ok' : 'no')}>{a === r[2] ? '✓ ' : '✗ '}{r[2]}. {r[3]}</p><button type="button" className="ghost" onClick={() => { setI((i + 1) % D.MISMATCH.length); setA(null); }}>{tr(hi, 'Next ▶', 'Agla ▶')}</button></>}
    <p className="il-mute">{tr(hi, 'Never overwrite local state from one external status. Verify transaction IDs, amounts, currency, provider references and lifecycle rules.', 'Ek external status se local state kabhi overwrite mat karo. Transaction IDs, amounts, currency, provider references aur lifecycle rules verify karo.')}</p></div><Dia code={D.FLOWS.recon} id="recon" /></div><Code c={D.CODE.recon} lang="Java" /></>;
}

/* 8 lifecycle and client */
function Client({ hi }) {
  const [i, setI] = useState(3); const h = D.HTTP[i];
  return <><div className="il-grid2"><Dia code={D.FLOWS.life} id="life" cap={tr(hi, 'An unknown outcome is different from a confirmed failure.', 'Unknown outcome confirmed failure se alag hai.')} /><Dia code={D.FLOWS.timeout} id="timeout" /></div>
    <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'What should the client receive?', 'Client ko kya milna chahiye?')}</h3><div className="il-chips2">{D.HTTP.map((x, k) => <button key={k} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x[0]}</button>)}</div>
      <div className="il-step"><small>{tr(hi, 'Business state', 'Business state')}</small><h3>{h[1]}</h3><small>HTTP</small><h3>{h[2]}</h3></div>{(i === 0 || i === 3) && <Code c={D.CODE.resp} lang="json" />}
      <p className="il-mute">{tr(hi, 'A 504 does not prove the payment failed. Show a pending state and poll the status endpoint or push an update. Never push the customer into a new payment attempt because a browser timed out.', '504 se yeh prove nahi hota ki payment fail hua. Pending state dikhao aur status endpoint poll karo ya push update bhejo. Browser timeout ki wajah se customer ko naye payment attempt ke liye kabhi mat dhakelo.')}</p></div>
      <Dia code={D.FLOWS.fail} id="fail" /></div></>;
}

/* 9 e2e */
function Ops({ hi }) {
  const [k, setK] = useState(null);
  return <><Dia code={D.FLOWS.e2e} id="e2e" /><Story hi={hi} k="end" />
    <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Observability', 'Observability')}</h3><ul className="il-ul">{D.METRICS.map(x => <li key={x}>{x}</li>)}</ul><p className="il-mute">{tr(hi, 'One correlation ID and distributed tracing across services.', 'Services ke beech ek correlation ID aur distributed tracing.')}</p></div><div className="il-card"><h3>{tr(hi, 'Security', 'Security')}</h3><ul className="il-ul">{D.SECURITY.map(x => <li key={x}>{x}</li>)}</ul></div></div>
    <div className="il-card"><h3>{tr(hi, 'Six rules to remember', 'Yaad rakhne ke chhe rules')}</h3>{D.RULES.map((r, i) => <div key={i} className={'il-qa' + (k === i ? ' open' : '')}><button type="button" onClick={() => setK(k === i ? null : i)}><span>{i + 1}</span>{hi ? r[1] : r[0]}</button></div>)}</div></>;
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
  return <div className="il-card"><div className="il-meter"><i style={{ width: 100 * d.length / D.EXERCISES.length + '%' }} /></div><p className="il-mute">{d.length}/{D.EXERCISES.length} {tr(hi, 'done · saved in this browser', 'done · is browser mein saved')}</p>{D.EXERCISES.map((a, i) => <label key={i} className={'il-chk' + (d.includes(i) ? ' on' : '')}><input type="checkbox" checked={d.includes(i)} onChange={() => t(i)} /><span>{a}</span></label>)}</div>;
}

const TOC = [['story', 'Story'], ['arch', 'Architecture'], ['saga', 'Saga'], ['idem', 'Idempotency'], ['outbox', 'Outbox'], ['cb', 'Circuit breaker'], ['recon', 'Reconciliation'], ['client', 'Lifecycle and client'], ['ops', 'End to end'], ['qa', 'Interview'], ['lab', 'Quiz']];

export default function TxnLab() {
  const [st, setSt] = useState(load); const [hi, setHiS] = useState(initHi);
  const setHi = v => { setHiS(v); try { localStorage.setItem(LK, v ? 'hi' : 'en'); } catch {} };
  const save = p => { const n = { ...st, ...p }; setSt(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const T = (en, h) => tr(hi, en, h);
  return <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'}>
    <div className="crumb"><Link to="/">Home</Link> › Distributed transactions lab</div>
    <header className="il-hero"><small>SD53 · System Design · Microservices</small><h1 className="page">{T('Distributed transactions: Meera\'s ₹10,000 payment, an interactive lab', 'Distributed transactions: Meera ka ₹10,000 payment, interactive lab')}</h1>
      <div className="il-tabs" role="group" aria-label="Language"><button type="button" aria-pressed={hi} className={hi ? 'on' : ''} onClick={() => setHi(true)}>Hinglish</button><button type="button" aria-pressed={!hi} className={!hi ? 'on' : ''} onClick={() => setHi(false)}>English</button></div>
      <p className="lead">{T('Follow one payment across Order, Payment, Calculation and Event services. Learn Saga, idempotency, the transactional outbox, circuit breakers and reconciliation by breaking each one yourself.', 'Ek payment ko Order, Payment, Calculation aur Event services ke beech follow karo. Saga, idempotency, transactional outbox, circuit breaker aur reconciliation har ek ko khud todke seekho.')}</p>
      <p className="il-mute">{T('Meera, ShopSetu-style store and all amounts are an invented story. Code is a study sketch, not tested production code. Based on the “System Design: Distributed Transactions” topic in this site\'s masterclass.', 'Meera, store aur saare amounts ek banayi hui kahani hain. Code study sketch hai, tested production code nahi. Is site ke masterclass ke “System Design: Distributed Transactions” topic par based.')} <Link to="/masterclass/53-distributed-transactions">{T('Read the original topic', 'Original topic padho')}</Link></p>
      <nav className="il-toc" aria-label="Sections">{TOC.map(([id, t]) => <button key={id} type="button" onClick={() => go(id)}>{t}</button>)}</nav></header>
    <Sec id="story" n="1" title={T('The bad night: why one transaction cannot span services', 'Buri raat: ek transaction services ke beech kyun nahi chalta')}><Story hi={hi} k="open" /><div className="il-grid2"><Dia code={D.FLOWS.prob} id="prob" /><Board hi={hi} /></div>
      <Note>{T('Each service owns its database and fails independently, and a normal database transaction cannot atomically roll back across them. The objective: keep business consistency, prevent duplicate financial transactions, isolate failures and recover automatically.', 'Har service apne database ki owner hai aur alag se fail hoti hai, aur normal database transaction unke beech atomically rollback nahi kar sakta. Objective: business consistency, duplicate financial transactions se bachav, failures isolate karna aur automatically recover karna.')}</Note></Sec>
    <Sec id="arch" n="2" title={T('Architecture overview', 'Architecture overview')}><Dia code={D.FLOWS.hld} id="hld" cap={T('Each service owns its data. Never let one service modify another service\'s database.', 'Har service apna data khud rakhti hai. Ek service ko doosri service ka database kabhi modify mat karne do.')} /><div className="il-grid2"><div className="il-card"><h3>{T('Responsibilities', 'Zimmedariyan')}</h3><Table head={['Component', T('Responsibility', 'Zimmedari')]} rows={D.RESP} /></div><div className="il-card"><h3>{T('Who owns which state', 'Kaun si state kiski')}</h3><Table head={['Service', T('Owns', 'Owner of')]} rows={D.OWN} /><p className="il-mute">{T('The orchestrator coordinates. It should not replace each service\'s domain logic.', 'Orchestrator coordinate karta hai. Use har service ki domain logic ka replacement nahi banna chahiye.')}</p></div></div></Sec>
    <Sec id="saga" n="3" title={T('Saga: the wedding planner', 'Saga: wedding planner')}><Saga hi={hi} /></Sec>
    <Sec id="idem" n="4" title={T('Idempotency: the receipt number', 'Idempotency: receipt number')}><Idem hi={hi} /></Sec>
    <Sec id="outbox" n="5" title={T('Transactional outbox: the diary', 'Transactional outbox: diary')}><Outbox hi={hi} /></Sec>
    <Sec id="cb" n="6" title={T('Circuit breaker, retries and bulkheads: the MCB', 'Circuit breaker, retries aur bulkheads: MCB')}><Resil hi={hi} /></Sec>
    <Sec id="recon" n="7" title={T('Reconciliation: passbook versus tracker', 'Reconciliation: passbook vs tracker')}><Recon hi={hi} /></Sec>
    <Sec id="client" n="8" title={T('Payment lifecycle and what the client sees', 'Payment lifecycle aur client ko kya dikhta hai')}><Client hi={hi} /></Sec>
    <Sec id="ops" n="9" title={T('End to end, operations and the better ending', 'End to end, operations aur behtar ending')}><Ops hi={hi} /></Sec>
    <Sec id="qa" n="10" title={T('Principal architect interview', 'Principal architect interview')} lead={T('Eleven questions with architect-level answers. Say yours aloud first.', 'Gyarah sawaal, architect-level answers ke saath. Pehle apna jawab bolkar dekho.')}><QAList hi={hi} /><h3>{T('Two-minute answer', 'Do minute ka answer')}</h3><blockquote className="il-story">{hi ? D.TWO_MIN[1] : D.TWO_MIN[0]}</blockquote></Sec>
    <Sec id="lab" n="11" title={T('Quiz, exercises and revision', 'Quiz, exercises aur revision')}><h3>{T('Knowledge check', 'Knowledge check')}</h3><Quiz st={st} save={save} hi={hi} /><h3>{T('Practical exercises', 'Practical exercises')}</h3><Assign st={st} save={save} hi={hi} />
      <div className="il-grid2"><div><h3>{T('Quick revision', 'Quick revision')}</h3><Table head={[T('Pattern', 'Pattern'), T('Problem', 'Problem'), T('Principle', 'Principle')]} rows={D.REVISION} /></div><div><h3>{T('Suggested order', 'Suggested order')}</h3><Table head={['Phase', T('Focus', 'Focus')]} rows={D.PHASES.map((p, i) => [i + 1, p[1]])} /></div></div>
      <p className="il-remember"><b>{T('Final principle', 'Final principle')}:</b> {T('design for failure as a normal condition. At every stage ask: what is the current business state, is the outcome confirmed or unknown, can the operation be safely retried, and can the system recover on its own?', 'Failure ko normal condition maan kar design karo. Har stage par poochho: abhi business state kya hai, outcome confirmed hai ya unknown, kya operation safely retry ho sakta hai, aur kya system khud recover kar sakta hai?')}</p>
      <div className="il-refs"><b>{T('References', 'References')}</b><ul>{D.REFS.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></div></Sec>
  </div>;
}
