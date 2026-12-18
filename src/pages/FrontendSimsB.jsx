import { useEffect, useRef, useState } from 'react';
import { Slider, fmt } from './InferenceLab.jsx';
import { Table } from './GatewayLab.jsx';
import { tr, Chips, Chk } from './FrontendSimsA.jsx';

const K = ({ items }) => <div className="il-kpis">{items.map((x, i) => <div key={i}><small>{x[0]}</small><b className={x[2] || ''}>{x[1]}</b></div>)}</div>;
const Card = ({ t, children }) => <div className="il-card"><h3>{t}</h3>{children}</div>;
const Mute = ({ children }) => <p className="il-mute">{children}</p>;

/* F13 real-time */
const RT = [['Stock ticker', 'Server-Sent Events', 'One-way, many updates, auto reconnect over plain HTTP.'], ['Typing indicator in chat', 'WebSocket', 'Two-way and low latency.'], ['AI answer streaming', 'Server-Sent Events or fetch stream', 'One-way token stream per request, easy to cancel.'], ['Notifications', 'Server-Sent Events', 'Server pushes rarely, client never talks back.'], ['Collaborative editing', 'WebSocket', 'Both sides send constantly and order matters.'], ['Nightly report status', 'Polling', 'Rare change: poll every 30 seconds, simplest thing that works.']];
export function F13({ hi }) {
  const [i, setI] = useState(0), [u, setU] = useState(5000), [iv, setIv] = useState(5), [ev, setEv] = useState(2);
  const rps = u / iv, useful = Math.min(1, (ev / 60) / (1 / iv));
  return <Card t={tr(hi, 'Pick the channel', 'Channel chuno')}>
    <Chips items={RT.map(x => x[0])} v={i} set={setI} />
    <p className="good"><b>{RT[i][1]}</b>: {RT[i][2]}</p>
    <h4>{tr(hi, 'What does polling cost?', 'Polling ki keemat kya hai?')}</h4>
    <Slider label={tr(hi, 'Connected users', 'Connected users')} v={u} set={setU} min={100} max={100000} step={100} />
    <Slider label={tr(hi, 'Poll every (seconds)', 'Har kitne second mein poll')} v={iv} set={setIv} min={1} max={60} step={1} />
    <Slider label={tr(hi, 'Real changes per user per minute', 'Har user ke liye asli changes per minute')} v={ev} set={setEv} min={0} max={30} step={1} />
    <K items={[[tr(hi, 'Requests per second', 'Requests per second'), fmt(rps, 0), rps > 2000 ? 'warn' : ''], [tr(hi, 'Requests that found news', 'Jin requests ko news mili'), fmt(useful * 100, 0) + '%', useful < .5 ? 'warn' : 'good']]} />
    <Mute>{tr(hi, 'Push channels send only when something changed, but each open connection needs scaling, heartbeats and reconnect handling.', 'Push channels sirf badlaav par bhejte hain, par har khuli connection ko scaling, heartbeat aur reconnect handling chahiye.')}</Mute></Card>;
}

/* F14 streaming */
const WORDS = 'Your three largest card payments this week look normal. One transfer to a new payee at 02:14 is unusual and has been flagged for review according to policy AML-4 section 2 .'.split(' ');
export function F14({ hi }) {
  const [rate, setRate] = useState(60), [frame, setFrame] = useState(true), [run, setRun] = useState(false), [text, setText] = useState(''), [renders, setRenders] = useState(0), [stopped, setStopped] = useState(false);
  const idx = useRef(0), buf = useRef('');
  useEffect(() => {
    if (!run) return;
    const tk = setInterval(() => {
      if (idx.current >= WORDS.length) { setRun(false); return; }
      const w = WORDS[idx.current++] + ' ';
      if (frame) buf.current += w; else { setText(t => t + w); setRenders(r => r + 1); }
    }, Math.max(4, 1000 / rate));
    const fr = frame ? setInterval(() => { if (buf.current) { const b = buf.current; buf.current = ''; setText(t => t + b); setRenders(r => r + 1); } }, 16) : null;
    return () => { clearInterval(tk); if (fr) clearInterval(fr); };
  }, [run, rate, frame]);
  const start = () => { idx.current = 0; buf.current = ''; setText(''); setRenders(0); setStopped(false); setRun(true); };
  const stop = () => { setRun(false); setStopped(true); };
  return <Card t={tr(hi, 'Stream an answer, then press Stop', 'Answer stream karo, phir Stop dabao')}>
    <Slider label={tr(hi, 'Tokens per second from the model', 'Model se tokens per second')} v={rate} set={setRate} min={5} max={200} step={5} />
    <Chk v={frame} set={setFrame}>{tr(hi, 'Buffer tokens and paint once per frame', 'Tokens buffer karo, har frame mein ek baar paint')}</Chk>
    <div className="il-chips2"><button type="button" onClick={start}>{tr(hi, 'Ask', 'Poochho')}</button><button type="button" disabled={!run} onClick={stop}>{tr(hi, 'Stop', 'Stop')}</button></div>
    <blockquote className="il-story" aria-live="off" style={{ minHeight: 70 }}>{text || tr(hi, 'The answer appears here…', 'Jawab yahan aayega…')}{stopped ? ' ⏹' : ''}</blockquote>
    <K items={[[tr(hi, 'Words shown', 'Words dikhe'), text.trim() ? text.trim().split(' ').length : 0], [tr(hi, 'React renders', 'React renders'), renders, !frame && rate > 60 ? 'warn' : 'good']]} />
    <Mute>{tr(hi, 'Per-token rendering does one render per token, even above 60 a second. Frame batching caps it near 60. Stop aborts the request so the server stops paying for tokens nobody reads.', 'Per-token rendering har token par ek render karti hai, 60 per second se upar bhi. Frame batching ise lagbhag 60 par rokta hai. Stop request abort karta hai taaki server un tokens ka kharch na kare jo koi padhta nahi.')}</Mute></Card>;
}

/* F15 agent */
const AG = [['Plan the investigation', 'plan'], ['Read: customer transactions', 'read'], ['Read: compliance policy', 'read'], ['Write: create investigation ticket', 'write'], ['Show result with ticket ID', 'done']];
export function F15({ hi }) {
  const [i, setI] = useState(0), [st, setSt] = useState('running');
  const next = () => { if (st !== 'running') return; const n = i + 1; if (n >= AG.length) { setI(AG.length); setSt('done'); return; } setI(n); if (AG[n][1] === 'write') setSt('waiting'); };
  const approve = () => { if (st === 'waiting') { setSt('running'); setI(i + 1); } };
  const reset = () => { setI(0); setSt('running'); };
  return <Card t={tr(hi, 'An agent run with an approval gate', 'Approval gate ke saath agent run')}>
    <ol className="il-ul">{AG.map((s, k) => <li key={k} className={k < i || st === 'done' ? 'good' : k === i && st === 'waiting' ? 'warn' : ''}>{s[0]} {k < i || st === 'done' ? '✓' : k === i ? (st === 'waiting' ? tr(hi, '⏸ needs approval', '⏸ approval chahiye') : st === 'stopped' ? '⏹' : '…') : ''}</li>)}</ol>
    <div className="il-chips2"><button type="button" disabled={st !== 'running'} onClick={next}>{tr(hi, 'Next step', 'Agle step')}</button><button type="button" disabled={st !== 'waiting'} onClick={approve}>{tr(hi, 'Approve', 'Approve')}</button><button type="button" disabled={st !== 'waiting'} onClick={() => setSt('stopped')}>{tr(hi, 'Reject', 'Reject')}</button><button type="button" disabled={st === 'done' || st === 'stopped'} onClick={() => setSt('stopped')}>{tr(hi, 'Cancel run', 'Run cancel')}</button><button type="button" className="ghost" onClick={reset}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <p className={st === 'stopped' ? 'warn' : 'good'}><b>{st === 'running' ? tr(hi, 'Running', 'Chal raha hai') : st === 'waiting' ? tr(hi, 'Waiting for a human decision. Nothing was written.', 'Insaan ke faisle ka intezaar. Kuch likha nahi gaya.') : st === 'done' ? tr(hi, 'Finished. The ticket exists.', 'Khatam. Ticket ban gaya.') : tr(hi, 'Stopped. No ticket was created.', 'Ruka. Ticket nahi bana.')}</b></p>
    <Mute>{tr(hi, 'Reads can run on their own. Writes pause for an approval that shows the exact action. The UI shows plan, tool calls and outcome, never hidden reasoning, and the user can always stop.', 'Reads apne aap chal sakte hain. Writes exact action dikhane wali approval ke liye ruk jaate hain. UI plan, tool calls aur outcome dikhata hai, hidden reasoning nahi, aur user hamesha stop kar sakta hai.')}</Mute></Card>;
}

/* F16 web vitals */
const NETS = [['Fast 4G', 10000, 50], ['Slow 4G', 1600, 150], ['3G', 400, 300]];
const rate = (v, g, p) => v <= g ? ['good', 'good'] : v <= p ? ['needs work', 'warn'] : ['poor', 'warn'];
export function F16({ hi }) {
  const [n, setN] = useState(1), [js, setJs] = useState(250), [img, setImg] = useState(200), [lt, setLt] = useState(120), [dim, setDim] = useState(false);
  const [, kbps, rtt] = NETS[n]; const lcp = rtt * 2 + 100 + img * 8 / kbps * 1000 + js * 2, inp = lt + 50, cls = dim ? 0.02 : 0.25;
  const a = rate(lcp, 2500, 4000), b = rate(inp, 200, 500), c = rate(cls, .1, .25);
  return <Card t={tr(hi, 'Core Web Vitals budget', 'Core Web Vitals budget')}>
    <Chips items={NETS.map(x => x[0])} v={n} set={setN} />
    <Slider label={tr(hi, 'JavaScript on the first load (KB)', 'Pehle load par JavaScript (KB)')} v={js} set={setJs} min={50} max={1000} step={10} />
    <Slider label={tr(hi, 'Hero image (KB)', 'Hero image (KB)')} v={img} set={setImg} min={20} max={2000} step={20} />
    <Slider label={tr(hi, 'Longest main-thread task (ms)', 'Sabse lamba main-thread task (ms)')} v={lt} set={setLt} min={0} max={600} step={10} />
    <Chk v={dim} set={setDim}>{tr(hi, 'Reserve image and ad space (width and height set)', 'Image aur ad ki jagah reserve (width aur height set)')}</Chk>
    <K items={[['LCP', fmt(lcp / 1000, 2) + ' s · ' + a[0], a[1]], ['INP', fmt(inp, 0) + ' ms · ' + b[0], b[1]], ['CLS', cls + ' · ' + c[0], c[1]]]} />
    <Mute>{tr(hi, 'Thresholds: LCP 2.5 s, INP 200 ms, CLS 0.1. This model is a rough teaching estimate, not a lab tool: measure real users with field data and put budgets in CI.', 'Thresholds: LCP 2.5 s, INP 200 ms, CLS 0.1. Yeh model mota teaching anumaan hai, lab tool nahi: field data se real users naapo aur budgets CI mein rakho.')}</Mute></Card>;
}

/* F17 XSS */
const PL = ['<b>Great answer</b>', '<img src=x onerror=alert(1)>', '<script>steal()</script>', '<a href="javascript:steal()">click</a>'];
export function F17({ hi }) {
  const [p, setP] = useState(1), [m, setM] = useState(1);
  const bad = /<script|on\w+\s*=|javascript:/i.test(PL[p]);
  const clean = PL[p].replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+\s*=\s*[^\s>]+/gi, '').replace(/javascript:/gi, '');
  const runs = m === 1 && bad, shown = m === 0 ? PL[p] : m === 1 ? PL[p] : clean;
  return <Card t={tr(hi, 'Model output or user text, rendered how?', 'Model output ya user text, kaise render ho?')}>
    <Chips items={PL} v={p} set={setP} />
    <Chips items={[tr(hi, 'Render as text (default)', 'Text ki tarah (default)'), tr(hi, 'dangerouslySetInnerHTML, raw', 'dangerouslySetInnerHTML, raw'), tr(hi, 'Sanitize, then HTML', 'Sanitize, phir HTML')]} v={m} set={setM} />
    <K items={[[tr(hi, 'The browser treats it as', 'Browser ise samajhta hai'), m === 0 ? tr(hi, 'plain text', 'plain text') : tr(hi, 'HTML', 'HTML')], [tr(hi, 'Attacker script runs?', 'Attacker script chalti hai?'), runs ? tr(hi, 'YES: XSS', 'HAAN: XSS') : tr(hi, 'no', 'nahi'), runs ? 'warn' : 'good']]} />
    <p className="il-mute">{tr(hi, 'Text shown to the user', 'User ko dikhne wala text')}: <code>{shown}</code></p>
    <Table head={[tr(hi, 'Token storage', 'Token storage'), tr(hi, 'XSS can read it', 'XSS padh sakta hai'), tr(hi, 'Needs CSRF defence', 'CSRF defence chahiye')]} rows={[['localStorage', tr(hi, 'yes', 'haan'), tr(hi, 'no', 'nahi')], ['httpOnly cookie', tr(hi, 'no', 'nahi'), tr(hi, 'yes, SameSite and token', 'haan, SameSite aur token')]]} />
    <Mute>{tr(hi, 'This demo never injects HTML: it only shows what would happen. Treat AI output as untrusted input, render it as text or sanitize it, and add a Content Security Policy as a second wall.', 'Yeh demo kabhi HTML inject nahi karta: sirf dikhata hai kya hota. AI output ko untrusted input maano, text ki tarah render karo ya sanitize karo, aur doosri deewar ke liye Content Security Policy lagao.')}</Mute></Card>;
}

/* F18 tokens */
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const BR = [['Blue', '#1d4ed8'], ['Amber', '#f59e0b'], ['Teal', '#0f766e']];
export function F18({ hi }) {
  const [b, setB] = useState(1), [dark, setDark] = useState(false);
  const col = BR[b][1], w = ratio(col, '#ffffff'), k = ratio(col, '#111111'), onC = w >= k ? '#ffffff' : '#111111', best = Math.max(w, k);
  const bg = dark ? '#111827' : '#ffffff', fg = dark ? '#f9fafb' : '#111827';
  return <Card t={tr(hi, 'Change a token, every component follows', 'Ek token badlo, har component follow kare')}>
    <Chips items={BR.map(x => x[0])} v={b} set={setB} /><Chk v={dark} set={setDark}>{tr(hi, 'Dark theme', 'Dark theme')}</Chk>
    <div style={{ background: bg, color: fg, padding: 16, borderRadius: 10, border: '1px solid #8884' }}>
      <p style={{ margin: '0 0 8px' }}>--color-brand: {col} · --color-on-brand: {onC}</p>
      <button type="button" style={{ background: col, color: onC, border: 0, padding: '8px 16px', borderRadius: 6, fontWeight: 600 }}>{tr(hi, 'Approve payment', 'Payment approve karo')}</button>{' '}
      <span style={{ border: `2px solid ${col}`, padding: '6px 12px', borderRadius: 6 }}>{tr(hi, 'Outline', 'Outline')}</span></div>
    <K items={[[tr(hi, 'White text on brand', 'Brand par safed text'), fmt(w, 2) + ':1', w >= 4.5 ? 'good' : 'warn'], [tr(hi, 'Dark text on brand', 'Brand par dark text'), fmt(k, 2) + ':1', k >= 4.5 ? 'good' : 'warn'], [tr(hi, 'Token chosen', 'Chuna gaya token'), onC === '#ffffff' ? 'white' : 'near-black', best >= 4.5 ? 'good' : 'warn']]} />
    <Mute>{tr(hi, 'WCAG AA asks for 4.5:1 for body text. A design system encodes that decision once in the token, instead of every team guessing. Version and deprecate tokens like an API.', 'WCAG AA body text ke liye 4.5:1 maangta hai. Design system yeh faisla token mein ek baar encode karta hai, har team ke andaaze par nahi. Tokens ko API ki tarah version aur deprecate karo.')}</Mute></Card>;
}

/* F19 a11y */
const MK = [['<div onClick={save}>Save</div>', 'no', 'none', 'no', 'Save (plain text)'], ['<button onClick={save}>Save</button>', 'yes', 'button', 'yes', 'Save, button'], ['<button><SaveIcon/></button>', 'yes', 'button', 'yes', 'button (no name!)'], ['<button aria-label="Save"><SaveIcon/></button>', 'yes', 'button', 'yes', 'Save, button']];
const LIVE = [['Announce every token', 'noisy', 'The screen reader chatters word by word and drowns out everything else.'], ['aria-live="polite" per finished sentence or at the end', 'good', 'Heard once, without interrupting.'], ['No live region', 'bad', 'A screen reader user never learns that the answer arrived.']];
export function F19({ hi }) {
  const [i, setI] = useState(0), [l, setL] = useState(1);
  const r = MK[i];
  return <Card t={tr(hi, 'What do a keyboard and a screen reader get?', 'Keyboard aur screen reader ko kya milta hai?')}>
    <Chips items={MK.map(x => x[0])} v={i} set={setI} />
    <Table head={[tr(hi, 'Tab reaches it', 'Tab pahunchta hai'), tr(hi, 'Role', 'Role'), tr(hi, 'Enter and Space work', 'Enter aur Space chalte hain'), tr(hi, 'Announced as', 'Announce hota hai')]} rows={[[r[1], r[2], r[3], r[4]]]} />
    <p className={i === 1 || i === 3 ? 'good' : 'warn'}>{i === 0 ? tr(hi, 'Not focusable and no role: keyboard users cannot use it.', 'Focusable nahi aur role nahi: keyboard users ise use nahi kar sakte.') : i === 2 ? tr(hi, 'Reachable but unnamed: a screen reader says just “button”.', 'Pahunch mein hai par naam nahi: screen reader sirf “button” kehta hai.') : tr(hi, 'Native behaviour for free.', 'Native behaviour free mein.')}</p>
    <h4>{tr(hi, 'A streaming AI answer', 'Streaming AI answer')}</h4>
    <Chips items={LIVE.map(x => x[0])} v={l} set={setL} /><p className={LIVE[l][1] === 'good' ? 'good' : 'warn'}>{LIVE[l][2]}</p>
    <Mute>{tr(hi, 'First rule of ARIA: use a native element if one exists. Also keep a visible focus ring and move focus sensibly after a dialog opens.', 'ARIA ka pehla niyam: native element ho to wahi use karo. Visible focus ring rakho aur dialog khulne ke baad focus sahi jagah bhejo.')}</Mute></Card>;
}

/* F20 testing */
const BUGS = [['Date formatter is off by one day', 0], ['A disabled button still looks clickable', 1], ['Checkout form posts to the wrong endpoint', 2], ['Login through SSO works end to end', 3], ['Backend renamed a JSON field', 4], ['Layout shifts on small phones', 5]];
const LAY = [['Unit', 5], ['Component', 150], ['Integration', 1000], ['End-to-end', 20000], ['Contract', 50], ['Visual', 500]];
export function F20({ hi }) {
  const [a, setA] = useState({}); const [u, setU] = useState(500), [c, setC] = useState(150), [it, setIt] = useState(40), [e, setE] = useState(10);
  const secs = u * .01 + c * .2 + it * 1.5 + e * 25;
  return <Card t={tr(hi, 'Which layer catches this bug cheapest?', 'Yeh bug kaun si layer sabse sasti pakadti hai?')}>
    {BUGS.map((b, i) => <div key={i} className="sp-mcq"><p>{b[0]}</p><div className="sp-opts">{LAY.map((l, k) => <button key={k} type="button" disabled={a[i] !== undefined} className={a[i] !== undefined ? (k === b[1] ? 'right' : k === a[i] ? 'wrong' : '') : ''} onClick={() => setA(p => ({ ...p, [i]: k }))}>{l[0]}</button>)}</div></div>)}
    <h4>{tr(hi, 'Your pyramid', 'Aapka pyramid')}</h4>
    <Slider label="Unit" v={u} set={setU} min={0} max={2000} step={50} /><Slider label="Component" v={c} set={setC} min={0} max={500} step={10} /><Slider label="Integration" v={it} set={setIt} min={0} max={200} step={5} /><Slider label="End-to-end" v={e} set={setE} min={0} max={100} step={1} />
    <K items={[[tr(hi, 'Suite time (illustrative)', 'Suite time (illustrative)'), fmt(secs / 60, 1) + ' min'], [tr(hi, 'Shape', 'Shape'), e > it ? tr(hi, 'ice-cream cone: slow and flaky', 'ice-cream cone: slow aur flaky') : tr(hi, 'a healthy pyramid', 'sehatmand pyramid'), e > it ? 'warn' : 'good']]} />
    <Mute>{tr(hi, 'Many fast tests at the bottom, a few critical end-to-end flows on top. Costs here are illustrative.', 'Neeche bahut saare fast tests, upar kuch critical end-to-end flows. Yahan costs illustrative hain.')}</Mute></Card>;
}

/* F21 SLO */
export function F21({ hi }) {
  const [s, setS] = useState(1), [bad, setBad] = useState(20);
  const slo = [99, 99.9, 99.99][s], budget = (100 - slo) / 100 * 43200, left = Math.max(0, 100 * (1 - bad / budget));
  return <Card t={tr(hi, 'How much failure can you afford?', 'Kitna failure afford kar sakte ho?')}>
    <Chips items={['99%', '99.9%', '99.99%']} v={s} set={setS} />
    <Slider label={tr(hi, 'Bad minutes already used this 30 days', 'Is 30 din mein kharch hue bad minutes')} v={bad} set={setBad} min={0} max={500} step={1} />
    <K items={[[tr(hi, 'Error budget per 30 days', '30 din ka error budget'), fmt(budget, 1) + ' min'], [tr(hi, 'Budget left', 'Budget bacha'), fmt(left, 0) + '%', left < 25 ? 'warn' : 'good'], [tr(hi, 'Policy', 'Policy'), left < 25 ? tr(hi, 'freeze risky releases, fix reliability', 'risky releases roko, reliability theek karo') : tr(hi, 'keep shipping', 'shipping jaari rakho'), left < 25 ? 'warn' : 'good']]} />
    <div className="il-meter"><i style={{ width: left + '%' }} /></div>
    <Mute>{tr(hi, 'An SLO is a promise measured from the user\'s side, such as a request succeeding. Every extra nine costs about ten times more. Trace the browser to the backend with one correlation ID.', 'SLO user ki taraf se naapa gaya wada hai, jaise request ka safal hona. Har extra nine lagbhag das guna mehnga padta hai. Ek correlation ID se browser se backend tak trace karo.')}</Mute></Card>;
}

/* F22 CI/CD */
const STG = ['Build', 'Test and lint', 'Security scan', 'Staging deploy', 'Canary', 'Production'];
export function F22({ hi }) {
  const [f, setF] = useState(-1), [er, setEr] = useState(0.5);
  const pass = k => f === -1 || k < f;
  const steps = [1, 5, 25, 100]; const rb = er > 2;
  return <Card t={tr(hi, 'Break the pipeline, then the canary', 'Pipeline todo, phir canary')}>
    <small>{tr(hi, 'Fail at', 'Yahan fail')}</small>
    <Chips items={[tr(hi, 'Nowhere', 'Kahin nahi'), ...STG]} v={f + 1} set={k => setF(k - 1)} />
    <div className="il-chips2">{STG.map((s, k) => <span key={s} className="il-step" style={{ padding: '6px 10px', opacity: f !== -1 && k > f ? .35 : 1 }}>{s} {f === k ? '✗' : pass(k) ? '✓' : '·'}</span>)}</div>
    <p className={f === -1 ? 'good' : 'warn'}>{f === -1 ? tr(hi, 'All stages pass: released.', 'Saare stages pass: release.') : tr(hi, 'Stopped at ', 'Yahan ruka: ') + STG[f] + tr(hi, '. Later stages never run and nothing reaches users.', '. Aage ke stages nahi chalte aur kuch users tak nahi pahunchta.')}</p>
    <h4>{tr(hi, 'Progressive rollout', 'Progressive rollout')}</h4>
    <Slider label={tr(hi, 'Error rate of the new version (%)', 'Naye version ka error rate (%)')} v={er} set={setEr} min={0} max={10} step={0.5} />
    <div className="il-chips2">{steps.map(s => <span key={s} className="il-step" style={{ padding: '6px 10px' }}>{s}%</span>)}</div>
    <p className={rb ? 'warn' : 'good'}><b>{rb ? tr(hi, 'Error rate above the 2% guard: automatic rollback at 1% of users.', '2% guard se upar error rate: 1% users par automatic rollback.') : tr(hi, 'Guard holds: 1% → 5% → 25% → 100%.', 'Guard theek: 1% → 5% → 25% → 100%.')}</b></p>
    <Mute>{tr(hi, 'The guard value is illustrative. Roll back faster than you debug: a feature flag or previous build should be one click away. Keep database or API changes backward compatible.', 'Guard value illustrative hai. Debug se pehle rollback karo: feature flag ya purana build ek click door ho. Database ya API changes backward compatible rakho.')}</Mute></Card>;
}

/* F23 trade-offs */
const CRIT = ['Cost', 'Speed to market', 'Performance', 'Simplicity', 'Team autonomy'];
const OPT = [['Static site and CDN', [5, 5, 5, 5, 2]], ['SSR on containers', [3, 3, 4, 3, 3]], ['Microfrontends and BFF', [2, 2, 3, 1, 5]]];
export function F23({ hi }) {
  const [w, setW] = useState([3, 3, 3, 3, 1]);
  const sc = OPT.map(o => o[1].reduce((a, r, i) => a + r * w[i], 0) / (w.reduce((a, b) => a + b, 0) || 1));
  const best = sc.indexOf(Math.max(...sc));
  return <Card t={tr(hi, 'Weigh what matters, see what wins', 'Jo zaroori hai usko tolo, dekho kya jeetta hai')}>
    {CRIT.map((c, i) => <Slider key={c} label={c} v={w[i]} set={v => setW(x => x.map((y, k) => k === i ? v : y))} min={0} max={5} step={1} />)}
    {OPT.map((o, i) => <div key={o[0]} className="il-bar"><span>{o[0]}</span><i style={{ width: sc[i] * 20 + '%' }} /><b>{fmt(sc[i], 2)}</b></div>)}
    <p className="good"><b>{OPT[best][0]}</b></p>
    <Mute>{tr(hi, 'Ratings are one illustrative opinion, 5 is best. Change the weights and the answer changes: that is the point of an ADR. Write the options, the decision and when to revisit it.', 'Ratings ek illustrative raay hain, 5 sabse accha. Weights badlo to jawab badalta hai: ADR ka yahi maqsad hai. Options, faisla aur dobara kab dekhna hai likho.')}</Mute></Card>;
}

/* F24 case studies + RADIO */
const RADIO = [['R', 'Requirements', 'Requirements', 'Who are the users, what devices, what scale, what must never happen?', 'Users kaun hain, kaun se devices, kitna scale, kya kabhi nahi hona chahiye?'], ['A', 'Architecture', 'Architecture', 'Components, rendering strategy, where the BFF and cache sit.', 'Components, rendering strategy, BFF aur cache kahan.'], ['D', 'Data and state', 'Data aur state', 'Entities, API shape, who owns each piece of state.', 'Entities, API shape, har state kiski.'], ['I', 'Interface', 'Interface', 'Component tree, loading, empty and error states, accessibility, i18n.', 'Component tree, loading, empty aur error states, accessibility, i18n.'], ['O', 'Optimisations', 'Optimisations', 'Performance, security, resilience, cost, metrics and rollout.', 'Performance, security, resilience, cost, metrics aur rollout.']];
export function F24({ hi, t }) {
  const cases = t.en.concepts.filter(c => /^Case \d/.test(c[0])); const hc = t.hi.concepts.filter(c => /^Case \d/.test(c[0]));
  const [i, setI] = useState(0), [d, setD] = useState([]);
  const c = hi ? (hc[i] || cases[i]) : cases[i];
  return <Card t={tr(hi, 'Practise a design interview with RADIO', 'RADIO se design interview practise karo')}>
    <Chips items={cases.map(x => x[0].replace(/^Case (\d): /, '$1 · '))} v={i} set={k => { setI(k); setD([]); }} />
    <blockquote className="il-story">{c[1]}</blockquote>
    <div className="il-meter"><i style={{ width: 100 * d.length / RADIO.length + '%' }} /></div>
    {RADIO.map((r, k) => <label key={r[0]} className={'il-chk' + (d.includes(k) ? ' on' : '')}><input type="checkbox" checked={d.includes(k)} onChange={() => setD(x => x.includes(k) ? x.filter(y => y !== k) : [...x, k])} /><span><b>{r[0]} · {hi ? r[2] : r[1]}</b>: {hi ? r[4] : r[3]}</span></label>)}
    <Mute>{tr(hi, 'Say each letter aloud for this case before you tick it. State assumptions first, draw data flow and state ownership, and name the trade-offs.', 'Is case ke liye har letter bolkar phir tick karo. Pehle assumptions batao, data flow aur state ownership banao, aur trade-offs ka naam lo.')}</Mute></Card>;
}
