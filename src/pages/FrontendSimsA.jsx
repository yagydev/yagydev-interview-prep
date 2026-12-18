import { useState } from 'react';
import { Slider, Code, fmt } from './InferenceLab.jsx';
import { Table } from './GatewayLab.jsx';

export const tr = (hi, en, h) => hi ? h : en;
export const Chips = ({ items, v, set }) => <div className="il-chips2">{items.map((x, k) => <button key={k} type="button" className={k === v ? 'on' : ''} onClick={() => set(k)}>{x}</button>)}</div>;
export const Chk = ({ v, set, children }) => <label className="il-tog"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} /> {children}</label>;
const K = ({ items }) => <div className="il-kpis">{items.map((x, i) => <div key={i}><small>{x[0]}</small><b className={x[2] || ''}>{x[1]}</b></div>)}</div>;
const Card = ({ t, children }) => <div className="il-card"><h3>{t}</h3>{children}</div>;
const Mute = ({ children }) => <p className="il-mute">{children}</p>;

/* F01 event loop */
const STM = [
  ["console.log('A')", 'sync', 'A'], ["setTimeout(() => log('T'), 0)", 'macro', 'T'], ["Promise.resolve().then(() => log('P'))", 'micro', 'P'],
  ["queueMicrotask(() => log('Q'))", 'micro', 'Q'], ["console.log('B')", 'sync', 'B'], ["(async () => { await null; log('C') })()", 'micro', 'C'],
];
export function F01({ hi }) {
  const [on, setOn] = useState([0, 1, 2, 4]); const [ms, setMs] = useState(200);
  const sel = STM.filter((_, i) => on.includes(i));
  const order = [...sel.filter(s => s[1] === 'sync'), ...sel.filter(s => s[1] === 'micro'), ...sel.filter(s => s[1] === 'macro')].map(s => s[2]);
  const frames = Math.floor(ms / 16.7);
  return <Card t={tr(hi, 'Predict the output, then freeze the page', 'Output predict karo, phir page freeze karo')}>
    {STM.map((s, i) => <Chk key={i} v={on.includes(i)} set={v => setOn(v ? [...on, i].sort() : on.filter(x => x !== i))}><code>{s[0]}</code> <small className="il-mute">({s[1]})</small></Chk>)}
    <K items={[[tr(hi, 'Prints in this order', 'Is order mein print hoga'), order.join(' → ') || '—']]} />
    <Mute>{tr(hi, 'Synchronous lines first, then every microtask (promises, queueMicrotask, code after await), then one macrotask such as a timer.', 'Pehle synchronous lines, phir saare microtasks (promises, queueMicrotask, await ke baad ka code), phir ek macrotask jaise timer.')}</Mute>
    <Slider label={tr(hi, 'A synchronous task blocks the thread for (ms)', 'Synchronous task thread ko kitni der rokta hai (ms)')} v={ms} set={setMs} min={10} max={2000} step={10} />
    <K items={[[tr(hi, 'Frames missed at 60 fps', '60 fps par chhoote frames'), frames, frames > 3 ? 'warn' : 'good'], [tr(hi, 'Feels', 'Kaisa lagta hai'), ms < 50 ? tr(hi, 'smooth', 'smooth') : ms < 200 ? tr(hi, 'janky', 'atakta hua') : tr(hi, 'frozen', 'freeze')]]} />
    <Mute>{tr(hi, 'Keep tasks under about 50 ms. Move heavy parsing to a Web Worker or split it into chunks.', 'Tasks ko lagbhag 50 ms se kam rakho. Heavy parsing Web Worker mein bhejo ya chunks mein todo.')}</Mute></Card>;
}

/* F02 types vs runtime */
const PAY = [['{ id: 1, name: "Asha" }', true, true], ['{ id: 1 }', false, false], ['{ id: "1", name: "Asha" }', false, false]];
export function F02({ hi }) {
  const [p, setP] = useState(1); const [v, setV] = useState(false);
  const ok = PAY[p][1];
  return <Card t={tr(hi, 'TypeScript cannot see the network', 'TypeScript network ko nahi dekh sakta')}>
    <code>type User = {'{'} id: number; name: string {'}'}</code>
    <Chips items={PAY.map(x => x[0])} v={p} set={setP} />
    <Chk v={v} set={setV}>{tr(hi, 'Validate at the boundary with a schema', 'Boundary par schema se validate karo')}</Chk>
    <K items={[[tr(hi, 'Compile time', 'Compile time'), tr(hi, 'passes', 'pass'), 'good'], [tr(hi, 'At runtime', 'Runtime par'), ok ? tr(hi, 'works', 'chalta hai') : v ? tr(hi, 'rejected safely as an error state', 'error state mein safely reject') : tr(hi, 'crashes later: undefined.toUpperCase()', 'baad mein crash: undefined.toUpperCase()'), ok || v ? 'good' : 'warn']]} />
    <Mute>{tr(hi, 'Types are erased at build time. Data from an API, storage or a model is unknown until you validate it. Use unknown plus a schema instead of a cast.', 'Types build time par hat jaate hain. API, storage ya model ka data validate hone tak unknown hai. Cast ki jagah unknown aur schema use karo.')}</Mute></Card>;
}

/* F03 pipeline */
const CSSP = [['width', 1, 1, 1, 1], ['top / left', 1, 1, 1, 1], ['color', 1, 0, 1, 1], ['background-color', 1, 0, 1, 1], ['transform', 0, 0, 0, 1], ['opacity', 0, 0, 0, 1]];
export function F03({ hi }) {
  const [i, setI] = useState(0); const r = CSSP[i]; const st = ['Style', 'Layout', 'Paint', 'Composite'];
  const n = r.slice(1).reduce((a, b) => a + b, 0);
  return <Card t={tr(hi, 'Which stages does a change trigger?', 'Ek change kaun se stages chalata hai?')}>
    <Chips items={CSSP.map(x => x[0])} v={i} set={setI} />
    <div className="il-chips2">{st.map((s, k) => <span key={s} className={'il-step' + (r[k + 1] ? ' on' : '')} style={{ padding: '6px 12px', opacity: r[k + 1] ? 1 : .35 }}>{s} {r[k + 1] ? '✓' : '·'}</span>)}</div>
    <K items={[[tr(hi, 'Stages run', 'Stages'), n + ' / 4', n === 4 ? 'warn' : 'good'], [tr(hi, 'Cost', 'Cost'), n === 4 ? tr(hi, 'high: reflows layout', 'high: layout dobara') : n >= 2 ? tr(hi, 'medium', 'medium') : tr(hi, 'low: GPU only', 'low: sirf GPU'), n === 4 ? 'warn' : 'good']]} />
    <Mute>{tr(hi, 'Animate transform and opacity: they skip layout and paint. Animating width or top forces layout every frame.', 'Transform aur opacity animate karo: yeh layout aur paint skip karte hain. Width ya top animate karne se har frame layout hota hai.')}</Mute></Card>;
}

/* F04 fiber tree */
const TREE = [['App', -1], ['Header', 0], ['Main', 0], ['List', 2], ['Sidebar', 2], ['Item', 3]];
const kids = i => TREE.map((t, k) => [t, k]).filter(([t]) => t[1] === i).map(([, k]) => k);
const sub = i => [i, ...kids(i).flatMap(sub)];
export function F04({ hi }) {
  const [s, setS] = useState(2); const [memo, setMemo] = useState(false);
  const re = memo ? [s] : sub(s);
  return <Card t={tr(hi, 'Click the component that owns the state', 'State wale component par click karo')}>
    <div className="il-chips2">{TREE.map((t, i) => <button key={i} type="button" className={i === s ? 'on' : ''} onClick={() => setS(i)} style={{ marginLeft: (t[1] < 0 ? 0 : (t[1] === 0 ? 1 : t[1] === 2 ? 2 : 3)) * 6 }}>{t[0]}{re.includes(i) ? ' ⟳' : ''}</button>)}</div>
    <Chk v={memo} set={setMemo}>{tr(hi, 'Children wrapped in React.memo, props unchanged', 'Children React.memo mein, props nahi badle')}</Chk>
    <K items={[[tr(hi, 'setState inside', 'setState yahan'), TREE[s][0]], [tr(hi, 'Components re-rendered', 'Re-render hue'), re.map(i => TREE[i][0]).join(', '), re.length > 2 ? 'warn' : 'good'], [tr(hi, 'Count', 'Count'), re.length + ' / ' + TREE.length]]} />
    <Mute>{tr(hi, 'A state change re-renders the owner and everything below it. Move state down to where it is used, or memoize children. Render is a pure calculation, commit is what touches the DOM.', 'State badalne par owner aur uske neeche sab re-render hota hai. State ko wahan le jao jahan use hota hai, ya children memoize karo. Render pure calculation hai, DOM commit mein badalta hai.')}</Mute></Card>;
}

/* F05 concurrent */
export function F05({ hi }) {
  const [n, setN] = useState(20000); const [t, setT] = useState(false);
  const heavy = Math.round(n * 0.02);
  return <Card t={tr(hi, 'Type while a heavy list re-renders', 'Heavy list render hote waqt type karo')}>
    <Slider label={tr(hi, 'Items to filter and render', 'Filter aur render hone wale items')} v={n} set={setN} min={1000} max={100000} step={1000} />
    <Chk v={t} set={setT}>{tr(hi, 'Mark the list update as a transition (useTransition)', 'List update ko transition banao (useTransition)')}</Chk>
    <K items={[[tr(hi, 'List render work', 'List ka kaam'), heavy + ' ms'], [tr(hi, 'Input lag per keystroke', 'Har keystroke ka lag'), (t ? 16 : heavy) + ' ms', t || heavy < 100 ? 'good' : 'warn'], [tr(hi, 'List catches up after', 'List kab update'), t ? tr(hi, 'when idle, and restarts on new typing', 'idle hone par, naye typing par restart') : tr(hi, 'same time as input', 'input ke saath')]]} />
    <Mute>{tr(hi, 'Urgent updates (typing) interrupt non-urgent ones (the list). The user never waits on the heavy part. Illustrative: 0.02 ms per item. A transition does not make the work cheaper, it makes it interruptible.', 'Urgent updates (typing) non-urgent (list) ko interrupt karte hain. User heavy hisse ka intezaar nahi karta. Illustrative: 0.02 ms per item. Transition kaam sasta nahi karta, interruptible banata hai.')}</Mute></Card>;
}

/* F06 reducer */
const FSM = { idle: { FETCH: 'loading' }, loading: { RESOLVE: 'success', REJECT: 'error' }, error: { RETRY: 'loading' }, success: { REFRESH: 'loading', RESET: 'idle' } };
export function F06({ hi }) {
  const [s, setS] = useState('idle'); const [log, setLog] = useState([]);
  const send = a => { const nx = FSM[s][a]; setLog(l => [...l.slice(-5), nx ? `${s} --${a}--> ${nx}` : `${a} ignored in "${s}"`]); if (nx) setS(nx); };
  const acts = ['FETCH', 'RESOLVE', 'REJECT', 'RETRY', 'REFRESH', 'RESET'];
  return <Card t={tr(hi, 'A fetch as a state machine', 'Fetch ek state machine ki tarah')}>
    <p>{tr(hi, 'State', 'State')}: <b className={s === 'error' ? 'warn' : s === 'success' ? 'good' : ''}>{s}</b></p>
    <div className="il-chips2">{acts.map(a => <button key={a} type="button" className={FSM[s][a] ? 'on' : ''} onClick={() => send(a)}>{a}</button>)}<button type="button" className="ghost" onClick={() => { setS('idle'); setLog([]); }}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <ul className="il-ul">{log.map((l, i) => <li key={i} className={l.includes('ignored') ? 'warn' : ''}>{l}</li>)}</ul>
    <Mute>{tr(hi, 'With a reducer, impossible states such as loading and error at once cannot exist: an action that does not fit the current state is simply ignored.', 'Reducer ke saath loading aur error ek saath jaisi impossible states ban hi nahi sakti: current state mein fit na hone wala action ignore ho jaata hai.')}</Mute></Card>;
}

/* F07 optimisation */
export function F07({ hi }) {
  const [n, setN] = useState(10000), [memo, setMemo] = useState(false), [col, setCol] = useState(false), [vir, setVir] = useState(false);
  const nodes = vir ? Math.min(n, 30) : n; const re = col ? 1 : memo ? 1 : nodes; const ms = re * 0.05 + (memo && !col ? nodes * 0.002 : 0);
  return <Card t={tr(hi, 'Profile, then pick the right fix', 'Pehle profile, phir sahi fix')}>
    <Slider label={tr(hi, 'Rows in the list', 'List ki rows')} v={n} set={setN} min={100} max={100000} step={100} />
    <Chk v={col} set={setCol}>{tr(hi, 'Colocate the search state inside the search box', 'Search state search box ke andar rakho')}</Chk>
    <Chk v={memo} set={setMemo}>{tr(hi, 'Memoize rows (stable props)', 'Rows memoize karo (stable props)')}</Chk>
    <Chk v={vir} set={setVir}>{tr(hi, 'Virtualize: render only visible rows', 'Virtualize: sirf dikhti rows render')}</Chk>
    <K items={[[tr(hi, 'DOM rows', 'DOM rows'), fmt(nodes, 0), nodes > 1000 ? 'warn' : 'good'], [tr(hi, 'Rows re-rendered per keystroke', 'Har keystroke par re-render'), fmt(re, 0), re > 1000 ? 'warn' : 'good'], [tr(hi, 'Estimated cost', 'Anumaan cost'), fmt(ms, 1) + ' ms', ms > 16 ? 'warn' : 'good']]} />
    <Mute>{tr(hi, 'Illustrative costs. State placement fixes re-renders, memoization trims them, virtualization fixes DOM size. Measure with the Profiler before and after.', 'Illustrative costs. State placement re-renders theek karta hai, memoization kam karta hai, virtualization DOM size theek karta hai. Pehle aur baad Profiler se naapo.')}</Mute></Card>;
}

/* F08 state classifier */
const WHERE = ['Server state', 'URL state', 'Local state', 'Global state', 'Form state'];
const ITEMS = [['List of orders from the API', 0], ['Selected status filter, shareable in a link', 1], ['Is the filter drawer open', 2], ['Theme used on every page', 3], ['Half-typed address form', 4], ['Current page number of a table', 1]];
export function F08({ hi }) {
  const [a, setA] = useState({});
  const score = ITEMS.filter((x, i) => a[i] === x[1]).length;
  return <Card t={tr(hi, 'Where should this state live?', 'Yeh state kahan rehni chahiye?')}>
    {ITEMS.map((x, i) => <div key={i} className="sp-mcq"><p>{x[0]}</p><div className="sp-opts">{WHERE.map((w, k) => <button key={k} type="button" disabled={a[i] !== undefined} className={a[i] !== undefined ? (k === x[1] ? 'right' : k === a[i] ? 'wrong' : '') : ''} onClick={() => setA(p => ({ ...p, [i]: k }))}>{w}</button>)}</div></div>)}
    {Object.keys(a).length === ITEMS.length && <p className="sp-score">Score: {score}/{ITEMS.length} <button type="button" className="ghost" onClick={() => setA({})}>Retry</button></p>}
    <Mute>{tr(hi, 'Server state is a cache of someone else\'s truth: fetch, cache and refetch it with a query library. Do not copy it into a global store.', 'Server state kisi aur ke sach ka cache hai: query library se fetch, cache aur refetch karo. Ise global store mein copy mat karo.')}</Mute></Card>;
}

/* F09 rendering strategy */
const STRAT = [['SSG', 50, 600, 1200], ['ISR', 50, 600, 1200], ['SSR', 400, 900, 1500], ['CSR', 50, 1800, 2500], ['RSC', 350, 800, 1100]];
const PAGES = [['Marketing page', 0], ['Product catalogue', 1], ['Account dashboard', 4], ['Chat screen', 3]];
const WHY = ['Same for everyone, rarely changes: build once, serve from the CDN.', 'Same for everyone, prices change: regenerate every N seconds.', 'Personal but needs SEO or a fast first paint.', 'Behind a login, highly interactive, SEO does not matter.', 'Data-heavy shell: server components send UI and keep their code off the client.'];
export function F09({ hi }) {
  const [i, setI] = useState(0); const [p, setP] = useState(0); const s = STRAT[i];
  const rec = PAGES[p][1];
  return <Card t={tr(hi, 'What does the user see, and when?', 'User ko kya, kab dikhta hai?')}>
    <Chips items={STRAT.map(x => x[0])} v={i} set={setI} />
    {[['First byte', s[1]], ['First content', s[2]], ['Interactive', s[3]]].map(([l, v]) => <div key={l} className="il-bar"><span>{l}</span><i style={{ width: 100 * v / 2500 + '%' }} /><b>{v} ms</b></div>)}
    <Mute>{tr(hi, 'Illustrative timings on a mid-range phone. Hydration is what makes server HTML interactive.', 'Mid-range phone par illustrative timings. Hydration server HTML ko interactive banata hai.')}</Mute>
    <h4>{tr(hi, 'Pick the page, get the strategy', 'Page chuno, strategy paao')}</h4>
    <Chips items={PAGES.map(x => x[0])} v={p} set={setP} />
    <p className="good"><b>{STRAT[rec][0]}</b>: {WHY[rec]}</p></Card>;
}

/* F10 microfrontends */
export function F10({ hi }) {
  const [teams, setTeams] = useState(8); const [ind, setInd] = useState(true); const [shared, setShared] = useState(false); const [down, setDown] = useState(false); const [fb, setFb] = useState(false);
  const rec = teams < 4 ? tr(hi, 'A modular monolith: one deploy, clear module boundaries', 'Modular monolith: ek deploy, saaf module boundaries') : ind && !shared ? tr(hi, 'Microfrontends can pay off: independent deploys per team', 'Microfrontends kaam aa sakte hain: har team ka alag deploy') : tr(hi, 'Modular monolith with release trains first, boundaries are too coupled', 'Pehle modular monolith aur release trains, boundaries abhi bahut coupled hain');
  return <Card t={tr(hi, 'Do you really need microfrontends?', 'Kya sach mein microfrontends chahiye?')}>
    <Slider label={tr(hi, 'Teams working in the UI', 'UI par kaam karti teams')} v={teams} set={setTeams} min={1} max={30} step={1} />
    <Chk v={ind} set={setInd}>{tr(hi, 'Teams must release independently', 'Teams ko alag release karna hai')}</Chk>
    <Chk v={shared} set={setShared}>{tr(hi, 'Screens share lots of live state', 'Screens bahut live state share karti hain')}</Chk>
    <p className="good"><b>{rec}</b></p>
    <h4>{tr(hi, 'A remote goes down', 'Ek remote down ho jaata hai')}</h4>
    <Chk v={down} set={setDown}>{tr(hi, 'Payments remote is down', 'Payments remote down hai')}</Chk><Chk v={fb} set={setFb}>{tr(hi, 'Shell has an error boundary and fallback', 'Shell mein error boundary aur fallback hai')}</Chk>
    <p className={down && !fb ? 'warn' : 'good'}>{!down ? tr(hi, 'Everything loads.', 'Sab load hota hai.') : fb ? tr(hi, 'Shell, Orders and Support work. Payments shows “temporarily unavailable”.', 'Shell, Orders aur Support chalte hain. Payments “temporarily unavailable” dikhata hai.') : tr(hi, 'One failed import breaks the whole page: blank screen.', 'Ek failed import poora page tod deta hai: blank screen.')}</p></Card>;
}

/* F11 bundle */
export function F11({ hi }) {
  const [ts, setTs] = useState(false), [sp, setSp] = useState(false), [mo, setMo] = useState(false), [net, setNet] = useState(0);
  const parts = [['React + DOM', 45], ['Router', 12], ['App code', 60], ['Lodash (whole)', ts ? 5 : 70], ['Date library', mo ? 12 : 70], ['Charts (Reports route)', sp ? 0 : 150], ['Editor (Notes route)', sp ? 0 : 200]];
  const total = parts.reduce((a, b) => a + b[1], 0); const kbps = [400, 1600, 10000][net];
  return <Card t={tr(hi, 'Shrink the first load', 'Pehla load chhota karo')}>
    <Chk v={ts} set={setTs}>{tr(hi, 'Tree shaking: import only the lodash functions used', 'Tree shaking: sirf use hone wale lodash functions import karo')}</Chk>
    <Chk v={sp} set={setSp}>{tr(hi, 'Route-level code splitting: charts and editor load on demand', 'Route-level code splitting: charts aur editor zaroorat par load')}</Chk>
    <Chk v={mo} set={setMo}>{tr(hi, 'Replace the big date library with a small one', 'Bade date library ki jagah chhota use karo')}</Chk>
    <Chips items={['3G', '4G', 'Wi-Fi']} v={net} set={setNet} />
    {parts.map(p => <div key={p[0]} className="il-bar"><span>{p[0]}</span><i style={{ width: 100 * p[1] / 200 + '%' }} /><b>{p[1]} KB</b></div>)}
    <K items={[[tr(hi, 'Initial JavaScript (gzip)', 'Initial JavaScript (gzip)'), total + ' KB', total > 200 ? 'warn' : 'good'], [tr(hi, 'Download time', 'Download time'), fmt(total * 8 / kbps, 2) + ' s']]} />
    <Mute>{tr(hi, 'Sizes are illustrative. Hashed file names plus a long cache lifetime mean returning users download nothing for unchanged chunks.', 'Sizes illustrative hain. Hashed file names aur lambi cache lifetime se returning users ko unchanged chunks download nahi karne padte.')}</Mute></Card>;
}

/* F12 BFF */
export function F12({ hi }) {
  const [rtt, setRtt] = useState(120); const [m, setM] = useState(2);
  const be = [120, 80, 200]; const sum = be.reduce((a, b) => a + b, 0), mx = Math.max(...be);
  const t = [3 * rtt + sum, rtt + mx, rtt + mx + 20][m]; const kb = [90, 90, 12][m];
  return <Card t={tr(hi, 'One screen, three services', 'Ek screen, teen services')}>
    <Slider label={tr(hi, 'Phone to server round trip (ms)', 'Phone se server round trip (ms)')} v={rtt} set={setRtt} min={30} max={400} step={10} />
    <Chips items={[tr(hi, 'Browser calls one by one', 'Browser ek ek karke'), tr(hi, 'Browser calls in parallel', 'Browser parallel'), tr(hi, 'BFF aggregates', 'BFF aggregate karta hai')]} v={m} set={setM} />
    <K items={[[tr(hi, 'Time to data', 'Data milne tak'), fmt(t, 0) + ' ms', m === 2 ? 'good' : 'warn'], [tr(hi, 'Payload to the phone', 'Phone ko payload'), kb + ' KB'], [tr(hi, 'Requests over the mobile network', 'Mobile network par requests'), m === 2 ? 1 : 3]]} />
    <Mute>{tr(hi, 'Service times 120, 80 and 200 ms. The BFF talks to services over a fast internal network, trims and reshapes the data, and keeps secrets off the device. Illustrative numbers.', 'Service times 120, 80 aur 200 ms. BFF services se fast internal network par baat karta hai, data trim aur reshape karta hai, aur secrets device se door rakhta hai. Illustrative numbers.')}</Mute></Card>;
}
