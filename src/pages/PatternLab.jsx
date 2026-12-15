import { useEffect, useRef, useState } from 'react';

// Small interactive simulators, one per pattern. Numbers are illustrative.
const T = (hi, en, hin) => (hi ? hin : en);
const Bar = ({ v, max, cls }) => <i className={'pl-bar ' + (cls || '')} style={{ width: Math.min(100, max ? (100 * v) / max : 0) + '%' }} />;

function LoadBalancer({ hi }) {
  const [servers, setServers] = useState([0, 1, 2].map(i => ({ n: 'S' + (i + 1), up: true, hits: 0 })));
  const [algo, setAlgo] = useState('rr'); const [deep, setDeep] = useState(false);
  const [failed, setFailed] = useState(0); const rr = useRef(0);
  const send = k => {
    const s = servers.map(x => ({ ...x })); let f = 0;
    for (let i = 0; i < k; i++) {
      const pool = s.filter(x => (deep ? x.up : true)); if (!pool.length) { f++; continue; }
      const t = algo === 'rr' ? pool[rr.current++ % pool.length] : pool.reduce((a, b) => (b.hits < a.hits ? b : a));
      if (!t.up) f++; else t.hits++;
    }
    setServers(s); setFailed(failed + f);
  };
  const max = Math.max(1, ...servers.map(s => s.hits));
  return <div>
    <div className="pl-row">
      <label>{T(hi, 'Algorithm', 'Algorithm')}: <select value={algo} onChange={e => setAlgo(e.target.value)}><option value="rr">{T(hi, 'Round robin', 'Round robin')}</option><option value="lc">{T(hi, 'Least connections', 'Least connections')}</option></select></label>
      <label><input type="checkbox" checked={deep} onChange={e => setDeep(e.target.checked)} /> {T(hi, 'Health checks remove failed servers', 'Health checks fail hue servers ko hataate hain')}</label>
    </div>
    <div className="pl-row"><button onClick={() => send(10)}>{T(hi, 'Send 10 requests', '10 requests bhejiye')}</button><button onClick={() => { setServers(servers.map((x, i) => (i === 1 ? { ...x, up: !x.up } : x))); }}>{servers[1].up ? T(hi, 'Crash server S2', 'Server S2 crash kijiye') : T(hi, 'Restart server S2', 'Server S2 restart kijiye')}</button><button className="ghost" onClick={() => { setServers(servers.map(x => ({ ...x, hits: 0, up: true }))); setFailed(0); rr.current = 0; }}>{T(hi, 'Reset', 'Reset')}</button></div>
    {servers.map(s => <div key={s.n} className="pl-line"><b>{s.n}</b><span className={s.up ? 'ok' : 'bad'}>{s.up ? T(hi, 'up', 'chal raha') : T(hi, 'down', 'band')}</span><div className="pl-track"><Bar v={s.hits} max={max} cls={s.up ? '' : 'dim'} /></div><em>{s.hits}</em></div>)}
    <p className={'pl-out' + (failed ? ' bad' : '')}>{T(hi, 'Failed requests: ', 'Fail hue requests: ')}<b>{failed}</b>{failed && !deep ? T(hi, '. The balancer is still sending traffic to a dead server. Turn on health checks.', '. Balancer abhi bhi mare hue server ko traffic bhej raha hai. Health checks on kijiye.') : ''}</p>
  </div>;
}

function Scaling({ hi }) {
  const [redis, setRedis] = useState(false); const [carts, setCarts] = useState([0, 0, 0]); const [shared, setShared] = useState(0);
  const [msg, setMsg] = useState(''); const r = useRef(0); const [users, setUsers] = useState(3000);
  const next = () => r.current++ % 3;
  const add = () => { const s = next(); if (redis) setShared(shared + 1); else setCarts(carts.map((c, i) => (i === s ? c + 1 : c))); setMsg(T(hi, 'Added to cart on server S' + (s + 1), 'Cart mein jodha, server S' + (s + 1) + ' par')); };
  const view = () => { const s = next(); const n = redis ? shared : carts[s]; setMsg(n ? T(hi, 'Server S' + (s + 1) + ' shows ' + n + ' item(s). Cart is fine.', 'Server S' + (s + 1) + ' ' + n + ' item dikhata hai. Cart theek hai.') : T(hi, 'Server S' + (s + 1) + ' shows an EMPTY cart. The user thinks the cart vanished.', 'Server S' + (s + 1) + ' KHAALI cart dikhata hai. User ko lagta hai cart gayab ho gaya.')); };
  const need = Math.max(2, Math.ceil(users / 1500));
  return <div>
    <div className="pl-row"><label><input type="checkbox" checked={redis} onChange={e => { setRedis(e.target.checked); setCarts([0, 0, 0]); setShared(0); setMsg(''); r.current = 0; }} /> {T(hi, 'Sessions in Redis (stateless servers)', 'Sessions Redis mein (stateless servers)')}</label></div>
    <div className="pl-row"><button onClick={add}>{T(hi, 'Add item to cart', 'Cart mein item jodiye')}</button><button onClick={view}>{T(hi, 'Refresh the cart page', 'Cart page refresh kijiye')}</button></div>
    <div className="pl-boxes">{[0, 1, 2].map(i => <div key={i}><b>S{i + 1}</b><span>{redis ? T(hi, 'no state', 'koi state nahi') : T(hi, 'cart: ', 'cart: ') + carts[i]}</span></div>)}{redis && <div className="hl"><b>Redis</b><span>{T(hi, 'cart: ', 'cart: ') + shared}</span></div>}</div>
    <p className={'pl-out' + (msg.includes('EMPTY') || msg.includes('KHAALI') ? ' bad' : '')}>{msg || T(hi, 'Try: add an item, then refresh a few times.', 'Try kijiye: ek item jodiye, phir kai baar refresh kijiye.')}</p>
    <div className="pl-row"><label>{T(hi, 'Concurrent users', 'Concurrent users')}: <b>{users.toLocaleString()}</b> <input type="range" min="500" max="15000" step="500" value={users} onChange={e => setUsers(+e.target.value)} /></label></div>
    <p className="pl-out">{T(hi, 'Autoscaler (1 server per 1,500 users, minimum 2) runs ', 'Autoscaler (1,500 users par 1 server, kam se kam 2) chalata hai ')}<b>{need}</b>{T(hi, ' servers.', ' servers.')}{!redis ? T(hi, ' It can only scale freely when the servers are stateless.', ' Yeh tabhi freely scale ho sakta hai jab servers stateless hon.') : ''}</p>
  </div>;
}

function Gateway({ hi }) {
  const [sel, setSel] = useState('ok'); const [log, setLog] = useState([]); const used = useRef(0);
  const send = () => {
    let step = 3, code = 200, note = T(hi, 'Routed to the orders service', 'Orders service tak route hua');
    if (sel === 'bad') { step = 0; code = 401; note = T(hi, 'Stopped at authentication: invalid key', 'Authentication par ruka: galat key'); }
    else { used.current = sel === 'over' ? 11 : used.current + 1; if (used.current > 10) { step = 1; code = 429; note = T(hi, 'Stopped at rate limit: quota used up (Retry-After: 1s)', 'Rate limit par ruka: quota khatam (Retry-After: 1s)'); } }
    setLog([{ step, code, note }, ...log].slice(0, 5));
  };
  const steps = [T(hi, '1 Authenticate', '1 Authenticate'), T(hi, '2 Rate limit', '2 Rate limit'), T(hi, '3 Route', '3 Route'), T(hi, '4 Service', '4 Service')];
  const last = log[0];
  return <div>
    <div className="pl-row"><label>{T(hi, 'Request', 'Request')}: <select value={sel} onChange={e => { setSel(e.target.value); used.current = 0; }}><option value="ok">{T(hi, 'Valid key', 'Sahi key')}</option><option value="bad">{T(hi, 'Invalid key', 'Galat key')}</option><option value="over">{T(hi, 'Valid key, over the quota', 'Sahi key, quota se zyada')}</option></select></label><button onClick={send}>{T(hi, 'Send request', 'Request bhejiye')}</button></div>
    <div className="pl-flow">{steps.map((s, i) => <span key={s} className={last ? (i < last.step ? 'pass' : i === last.step && last.code !== 200 ? 'stop' : last.code === 200 ? 'pass' : '') : ''}>{s}</span>)}</div>
    <ul className="pl-log">{log.map((l, i) => <li key={i} className={l.code === 200 ? 'ok' : 'bad'}><b>{l.code}</b> {l.note}</li>)}</ul>
    <p className="pl-out">{T(hi, 'Auth, limits and logging happen once, here, not in every service.', 'Auth, limits aur logging ek baar, yahin hote hain, har service mein nahi.')}</p>
  </div>;
}

function Bff({ hi }) {
  const [net, setNet] = useState('2g'); const [bff, setBff] = useState(false);
  const rtt = net === '2g' ? 0.5 : 0.04; const kbps = net === '2g' ? 40 : 2000;
  const calls = bff ? 1 : 7; const kb = bff ? 12 : 180;
  const sec = calls * rtt + kb / kbps;
  return <div>
    <div className="pl-row"><label>{T(hi, 'Network', 'Network')}: <select value={net} onChange={e => setNet(e.target.value)}><option value="2g">{T(hi, 'Mobile on weak 2G', 'Mobile, kamzor 2G')}</option><option value="wifi">{T(hi, 'Web on fast broadband', 'Web, tez broadband')}</option></select></label><label><input type="checkbox" checked={bff} onChange={e => setBff(e.target.checked)} /> {T(hi, 'Use a BFF for this client', 'Is client ke liye BFF use kijiye')}</label></div>
    <div className="pl-boxes"><div><b>{calls}</b><span>{T(hi, 'API calls', 'API calls')}</span></div><div><b>{kb} KB</b><span>{T(hi, 'downloaded', 'download hua')}</span></div><div className={sec > 5 ? 'bad' : 'hl'}><b>{sec.toFixed(1)} s</b><span>{T(hi, 'screen ready', 'screen taiyar')}</span></div></div>
    <div className="pl-track"><Bar v={sec} max={12} cls={sec > 5 ? 'warn' : ''} /></div>
    <p className="pl-out">{bff ? T(hi, 'One small call. The BFF fans out to the services in parallel and trims the fields.', 'Ek chhota call. BFF parallel mein services ko bulata hai aur fields trim karta hai.') : T(hi, 'Seven calls, each with its own round trip and full objects the screen never shows.', 'Saat calls, har ek ka apna round trip aur poore objects jo screen kabhi dikhati nahi.')}</p>
  </div>;
}

function RateLimit({ hi }) {
  const CAP = 20, REFILL = 10; const [tok, setTok] = useState(CAP); const ref = useRef(CAP); const [log, setLog] = useState({ ok: 0, no: 0 });
  useEffect(() => { const t = setInterval(() => { ref.current = Math.min(CAP, ref.current + REFILL / 10); setTok(ref.current); }, 100); return () => clearInterval(t); }, []);
  const send = k => { let ok = 0, no = 0; for (let i = 0; i < k; i++) { if (ref.current >= 1) { ref.current -= 1; ok++; } else no++; } setTok(ref.current); setLog(l => ({ ok: l.ok + ok, no: l.no + no })); };
  return <div>
    <div className="pl-row"><button onClick={() => send(1)}>{T(hi, 'Send 1 request', '1 request bhejiye')}</button><button onClick={() => send(30)}>{T(hi, 'Send a burst of 30', '30 ka burst bhejiye')}</button><button className="ghost" onClick={() => { ref.current = CAP; setTok(CAP); setLog({ ok: 0, no: 0 }); }}>{T(hi, 'Reset', 'Reset')}</button></div>
    <div className="pl-line"><b>{T(hi, 'Bucket', 'Bucket')}</b><div className="pl-track"><Bar v={tok} max={CAP} /></div><em>{tok.toFixed(1)} / {CAP}</em></div>
    <div className="pl-boxes"><div className="hl"><b>{log.ok}</b><span>{T(hi, 'allowed (200)', 'allow hue (200)')}</span></div><div className={log.no ? 'bad' : ''}><b>{log.no}</b><span>{T(hi, 'rejected (429, Retry-After)', 'reject hue (429, Retry-After)')}</span></div></div>
    <p className="pl-out">{T(hi, 'The bucket holds 20 tokens and refills at 10 a second. A burst of 30 gets 20 through at once, the rest get 429. Wait a second and try again.', 'Bucket mein 20 tokens hain aur 10 prati second bharte hain. 30 ka burst 20 ek saath nikalta hai, baaki ko 429 milta hai. Ek second ruk kar dobara try kijiye.')}</p>
  </div>;
}

const LOC = { Mumbai: 20, Nagpur: 70, London: 150, Singapore: 90 };
function Cdn({ hi }) {
  const [loc, setLoc] = useState('Nagpur'); const [ver, setVer] = useState(true);
  const [origin, setOrigin] = useState('v1'); const [edge, setEdge] = useState({}); const [out, setOut] = useState(null);
  const key = ver ? 'banner.' + origin + '.png' : 'banner.png';
  const req = () => { const hit = edge[loc + key]; const content = hit || origin; if (!hit) setEdge({ ...edge, [loc + key]: origin }); setOut({ hit: !!hit, ms: hit ? 15 : 15 + LOC[loc] * 2, content, stale: content !== origin }); };
  return <div>
    <div className="pl-row"><label>{T(hi, 'User in', 'User yahan')}: <select value={loc} onChange={e => { setLoc(e.target.value); setOut(null); }}>{Object.keys(LOC).map(l => <option key={l}>{l}</option>)}</select></label><label><input type="checkbox" checked={ver} onChange={e => { setVer(e.target.checked); setOut(null); }} /> {T(hi, 'Versioned file names', 'Versioned file names')}</label></div>
    <div className="pl-row"><button onClick={req}>{T(hi, 'Request banner image', 'Banner image maangiye')}</button><button onClick={() => { setOrigin('v2'); setOut(null); }} disabled={origin === 'v2'}>{T(hi, 'Fix the banner at the origin (v2)', 'Origin par banner theek kijiye (v2)')}</button><button className="ghost" onClick={() => { setEdge({}); setOrigin('v1'); setOut(null); }}>{T(hi, 'Reset', 'Reset')}</button></div>
    <p className="pl-out">{T(hi, 'Origin is in Mumbai and now holds banner ', 'Origin Mumbai mein hai aur abhi banner ')}<b>{origin}</b>{T(hi, '. Requested file: ', ' rakhta hai. Maangi gayi file: ')}<code>{key}</code></p>
    {out && <div className="pl-boxes"><div className={out.hit ? 'hl' : ''}><b>{out.hit ? 'HIT' : 'MISS'}</b><span>{out.hit ? T(hi, 'served by the edge', 'edge ne serve kiya') : T(hi, 'fetched from origin', 'origin se laaya gaya')}</span></div><div className={out.ms > 100 ? 'bad' : 'hl'}><b>{out.ms} ms</b><span>{T(hi, 'latency', 'latency')}</span></div><div className={out.stale ? 'bad' : 'hl'}><b>{out.content}</b><span>{out.stale ? T(hi, 'STALE: the old banner', 'STALE: purana banner') : T(hi, 'current content', 'taaza content')}</span></div></div>}
    <p className="pl-out">{T(hi, 'Request twice: the first is a miss, the second is a fast hit. Then fix the banner. Without versioned names the edge keeps serving the old copy; with them the new URL is a fresh miss.', 'Do baar maangiye: pehla miss, doosra tez hit. Phir banner theek kijiye. Versioned names ke bina edge purani copy serve karta rehta hai; unke saath nayi URL taaza miss hoti hai.')}</p>
  </div>;
}


// ---- Generic engines, configured from the pattern data (x.lab) ----
const tx = (v, hi) => (Array.isArray(v) ? (hi ? v[1] : v[0]) : v);

function FlowLab({ lab, hi }) {
  const [fail, setFail] = useState(true); const [on, setOn] = useState(false); const [pos, setPos] = useState(-1); const [done, setDone] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const run = () => {
    clearInterval(timer.current); setDone(false); let i = 0; setPos(0);
    timer.current = setInterval(() => {
      i++; const stopHere = fail && !on && i > lab.fail;
      if (i >= lab.nodes.length || stopHere) { clearInterval(timer.current); setPos(stopHere ? lab.fail : lab.nodes.length); setDone(true); } else setPos(i);
    }, 420);
  };
  const res = !fail ? lab.ok : on ? lab.on : lab.off;
  const state = i => (pos < 0 ? '' : fail && i === lab.fail && pos >= i ? (on ? 'warn' : done ? 'stop' : 'run') : i < pos ? 'pass' : i === pos && !done ? 'run' : done && !(fail && !on) ? 'pass' : '');
  return <div>
    <div className="pl-row"><label><input type="checkbox" checked={fail} onChange={e => { setFail(e.target.checked); setPos(-1); setDone(false); }} /> {tx(lab.failLabel, hi)}</label>
      <label><input type="checkbox" checked={on} onChange={e => { setOn(e.target.checked); setPos(-1); setDone(false); }} /> {tx(lab.tog, hi)}</label></div>
    <div className="pl-row"><button onClick={run}>{T(hi, 'Send a request', 'Ek request bhejiye')}</button></div>
    <div className="pl-flow pl-nodes">{lab.nodes.map((n, i) => <span key={n + i} className={state(i)}>{n}</span>)}</div>
    {done && <>
      <div className={'pl-result ' + (fail && !on ? 'bad' : 'ok')}>{tx(res.msg, hi)}</div>
      <div className="pl-boxes">{res.stats.map(([k, v], i) => <div key={i} className={fail && !on ? 'bad' : 'hl'}><b>{v}</b><span>{tx(k, hi)}</span></div>)}</div></>}
    {!done && <p className="pl-out">{T(hi, 'Press the button, then flip the switches and try again to compare.', 'Button dabaiye, phir switches badalkar dobara try kijiye aur compare kijiye.')}</p>}
  </div>;
}

function StepsLab({ lab, hi }) {
  const [i, setI] = useState(0); const st = lab.steps; const s = st[i];
  return <div>
    <ol className="pl-steps">{st.map((x, k) => <li key={k} className={(k < i ? 'pass ' : k === i ? 'cur ' : '') + (x[4] ? 'badstep' : '')}><button onClick={() => setI(k)} aria-label={'Step ' + (k + 1)}>{k + 1}</button></li>)}</ol>
    <div className={'pl-result ' + (s[4] ? 'bad' : 'ok')}><b>{T(hi, 'Step ', 'Step ')}{i + 1}/{st.length}: {hi ? s[2] : s[0]}</b><p>{hi ? s[3] : s[1]}</p></div>
    <div className="pl-row"><button onClick={() => setI(Math.max(0, i - 1))} disabled={!i}>{T(hi, 'Back', 'Peeche')}</button><button onClick={() => setI(Math.min(st.length - 1, i + 1))} disabled={i === st.length - 1}>{T(hi, 'Next step', 'Agla step')}</button><button className="ghost" onClick={() => setI(0)}>{T(hi, 'Restart', 'Dobara shuru')}</button></div>
  </div>;
}

function SliderLab({ lab, hi }) {
  const [x, setX] = useState(lab.value);
  const ev = e => { try { return new Function('x', 'return ' + e)(x); } catch { return NaN; } };
  return <div>
    <div className="pl-row"><label>{tx(lab.label, hi)}: <b>{x}{lab.unit || ''}</b> <input type="range" min={lab.min} max={lab.max} step={lab.step || 1} value={x} onChange={e => setX(+e.target.value)} /></label></div>
    <div className="pl-boxes">{lab.outs.map((o, k) => { const v = ev(o.expr); const bad = o.bad ? ev(o.bad) : false; return <div key={k} className={bad ? 'bad' : 'hl'}><b>{Number.isFinite(v) ? v.toLocaleString(undefined, { maximumFractionDigits: o.fix ?? 0 }) : '-'}{o.unit || ''}</b><span>{tx(o.label, hi)}</span></div>; })}</div>
    {lab.note && <p className="pl-out">{tx(lab.note, hi)}</p>}
  </div>;
}

const GEN = { flow: FlowLab, steps: StepsLab, slider: SliderLab };

const LABS = { 1: LoadBalancer, 2: Scaling, 3: Gateway, 4: Bff, 5: RateLimit, 6: Cdn };
export const hasLab = (n, lab) => !!LABS[n] || !!(lab && GEN[lab.kind]);
export default function PatternLab({ n, hi, lab }) {
  const L = LABS[n] || (lab && GEN[lab.kind]); if (!L) return null;
  return <section className="plab" aria-label={T(hi, 'Interactive lab', 'Interactive lab')}><h3>{T(hi, 'Try it yourself', 'Khud aazmaiye')} <small>{T(hi, 'interactive, numbers are illustrative', 'interactive, numbers illustrative hain')}</small></h3><L hi={hi} lab={lab} /></section>;
}
