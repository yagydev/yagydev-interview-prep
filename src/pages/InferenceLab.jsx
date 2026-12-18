import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Flow from '../Flow.jsx';
import LangQA from './LangQA.jsx';
import * as HI from '../data/labsHinglish.js';
import { FLOWS, STEPS, OPT, FAIL, QA, QUIZ, ASSIGN, CODE, REFS } from '../data/inferenceLab.js';

const KEY = 'inference-lab-v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const fmt = (n, d = 2) => Number(n).toLocaleString('en-US', { maximumFractionDigits: d });

export function Slider({ label, v, set, min, max, step = 1, unit = '', note }) {
  return <label className="il-sl"><span>{label}: <b>{fmt(v, 3)}{unit}</b></span><input type="range" min={min} max={max} step={step} value={v} onChange={e => set(+e.target.value)} />{note && <small>{note}</small>}</label>;
}
export function Sec({ id, n, title, lead, children }) {
  return <section className="il-sec" id={id}><h2 className="sec">{n}. {title}</h2>{lead && <p className="il-lead">{lead}</p>}{children}</section>;
}
export const Code = ({ c, lang }) => <pre className="il-code" aria-label={lang + ' example'}><code>{c}</code></pre>;
export const Note = ({ children }) => <p className="il-note">⚠️ {children}</p>;
export const Dia = ({ code, id, cap }) => <figure className="il-fig"><Flow code={code} id={id} />{cap && <figcaption>{cap}</figcaption>}</figure>;

/* 1 · training vs inference */
function Modes() {
  const rows = [['Training', 'Large dataset', 'Yes', 'Foundation capabilities', 'Learns billions of numeric parameters. Months of GPU time.'], ['Fine-tuning', 'Domain or task examples', 'Yes: selected or all parameters', 'Adapted model', 'Shifts behaviour and style, not a live database.'], ['Inference', 'New prompt and context', 'Normally no', 'Predictions or generated response', 'Executes the frozen model. This whole lab is about this.'], ['RAG', 'Retrieved facts', 'No', 'Context-grounded generation', 'Brings current, authorised facts into the prompt.']];
  const [i, setI] = useState(2); const r = rows[i];
  return <div className="il-card"><div className="il-tabs" role="tablist">{rows.map((x, k) => <button key={x[0]} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x[0]}</button>)}</div>
    <dl className="il-dl"><dt>Input</dt><dd>{r[1]}</dd><dt>Weights change?</dt><dd className={r[2] === 'No' || r[2] === 'Normally no' ? 'good' : 'warn'}>{r[2]}</dd><dt>Outcome</dt><dd>{r[3]}</dd><dt>In one line</dt><dd>{r[4]}</dd></dl>
    <p className="il-note">A 7B model has about seven billion numeric parameters, not seven billion stored facts. Actual trade status comes from an approved API; policy from RAG; the LLM only explains.</p></div>;
}

/* 2 · request journey */
function Journey() {
  const [i, setI] = useState(0); const [play, setPlay] = useState(false);
  useEffect(() => { if (!play) return; const h = setInterval(() => setI(x => { if (x >= STEPS.length - 1) { setPlay(false); return x; } return x + 1; }), 1500); return () => clearInterval(h); }, [play]);
  const nodes = [['ui', 'React UI'], ['orch', 'Orchestrator'], ['gw', 'LLM gateway'], ['api', 'Serving API'], ['eng', 'Inference engine'], ['gpu', 'GPU / accelerator']];
  const cur = STEPS[i][1];
  return <div className="il-card">
    <div className="il-pipe">{nodes.map(([k, t], x) => <div key={k} className={'il-node' + (cur === k ? ' on' : '')}><span>{x + 1}</span>{t}</div>)}</div>
    <div className="il-step"><small>Step {i + 1} of {STEPS.length}</small><h3>{STEPS[i][0]}</h3><p>{STEPS[i][2]}</p></div>
    <div className="il-bar"><button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={!i}>◀ Back</button><button type="button" className="pri" onClick={() => setPlay(!play)}>{play ? '⏸ Pause' : '▶ Play'}</button><button type="button" onClick={() => setI(Math.min(STEPS.length - 1, i + 1))} disabled={i === STEPS.length - 1}>Next ▶</button><input aria-label="Step" type="range" min="0" max={STEPS.length - 1} value={i} onChange={e => setI(+e.target.value)} /></div>
  </div>;
}

/* 3 · toy tokenizer + token budget */
function toyTokens(s) {
  const out = [];
  for (const m of s.match(/[A-Za-z]+|\d+|\s+|[^\sA-Za-z\d]/g) || []) {
    if (/^\s+$/.test(m)) continue;
    if (/^[A-Za-z]+$/.test(m)) { if (m.length <= 6) out.push(m); else for (let k = 0; k < m.length; k += 4) out.push(m.slice(k, k + 4)); }
    else if (/^\d+$/.test(m)) for (let k = 0; k < m.length; k += 3) out.push(m.slice(k, k + 3));
    else if (/^[\x00-\x7f]$/.test(m)) out.push(m);
    else { out.push(m); out.push('·'); }
  }
  return out;
}
function Tokens() {
  const [t, setT] = useState('Why did trade TRD-1024 fail?');
  const tk = useMemo(() => toyTokens(t), [t]); const words = (t.trim().match(/\S+/g) || []).length;
  const [b, setB] = useState({ sys: 500, hist: 1000, user: 50, rag: 2000, tool: 450, out: 500, lim: 8192 });
  const inp = b.sys + b.hist + b.user + b.rag + b.tool; const tot = inp + b.out; const pct = Math.min(100, 100 * tot / b.lim);
  const set = k => v => setB({ ...b, [k]: v });
  return <div className="il-grid2">
    <div className="il-card"><h3>Toy tokeniser</h3>
      <textarea aria-label="Text to tokenise" rows="2" value={t} onChange={e => setT(e.target.value)} />
      <div className="il-chips">{tk.map((x, i) => <span key={i} style={{ '--h': (i * 47) % 360 }}>{x}<i>{1000 + (x.length * 37 + i * 11) % 9000}</i></span>)}</div>
      <p><b>{words}</b> words → <b>{tk.length}</b> tokens ({words ? (tk.length / words).toFixed(2) : 0} tokens per word)</p>
      <Note>This is a teaching tokeniser. Real segmentation and IDs differ by model; Hindi and code usually need more tokens per word. Measure with your approved model’s tokeniser.</Note></div>
    <div className="il-card"><h3>Token budget</h3>
      <Slider label="System prompt" v={b.sys} set={set('sys')} min={0} max={3000} step={50} />
      <Slider label="History" v={b.hist} set={set('hist')} min={0} max={6000} step={50} />
      <Slider label="User message" v={b.user} set={set('user')} min={0} max={1000} step={10} />
      <Slider label="RAG passages" v={b.rag} set={set('rag')} min={0} max={8000} step={50} />
      <Slider label="Tool facts" v={b.tool} set={set('tool')} min={0} max={3000} step={50} />
      <Slider label="Reserved output" v={b.out} set={set('out')} min={0} max={4000} step={50} />
      <Slider label="Context limit" v={b.lim} set={set('lim')} min={2048} max={32768} step={1024} />
      <div className={'il-meter' + (tot > b.lim ? ' over' : '')}><i style={{ width: pct + '%' }} /></div>
      <p>Input <b>{fmt(inp, 0)}</b> + output <b>{fmt(b.out, 0)}</b> = <b>{fmt(tot, 0)}</b> of {fmt(b.lim, 0)} · {tot <= b.lim ? <span className="good">fits (before special tokens)</span> : <span className="warn">over the limit by {fmt(tot - b.lim, 0)}; do not truncate critical evidence blindly</span>}</p></div>
  </div>;
}

/* 4 · attention */
const AT = ['The', 'trade', 'failed', 'because', 'the', 'account', 'had', 'insufficient', 'securities'];
const BOOST = { failed: { trade: 1.5 }, because: { failed: 1.3 }, account: { trade: .7 }, insufficient: { account: 1.2, failed: .9 }, securities: { insufficient: 1.8, account: .9 } };
function attn(i, causal) {
  const raw = AT.map((_, j) => (!causal || j <= i) ? Math.exp(-Math.abs(i - j) / 3) + (BOOST[AT[i]]?.[AT[j]] || 0) : 0);
  const s = raw.reduce((a, b) => a + b, 0); return raw.map(x => x / s);
}
function Attention() {
  const [row, setRow] = useState(8); const [causal, setCausal] = useState(true);
  const w = attn(row, causal);
  return <div className="il-card">
    <p>Click a token to see which earlier tokens it reads from. <b>Attention(Q,K,V) = softmax(QKᵀ / √d_k + mask) V</b></p>
    <label className="il-tog"><input type="checkbox" checked={causal} onChange={e => setCausal(e.target.checked)} /> Causal mask (decoder-only LLM). Untick to see a bidirectional encoder.</label>
    <div className="il-heat" style={{ gridTemplateColumns: `90px repeat(${AT.length},1fr)` }}>
      <span />{AT.map(t => <b key={t} className="il-hh">{t}</b>)}
      {AT.map((r, i) => [<button type="button" key={r + 'l'} className={'il-hr' + (i === row ? ' on' : '')} onClick={() => setRow(i)}>{r}</button>, ...AT.map((_, j) => { const v = attn(i, causal)[j]; const masked = causal && j > i; return <span key={r + j} className={'il-cell' + (masked ? ' mk' : '') + (i === row ? ' sel' : '')} style={{ '--a': v }} title={masked ? 'masked: future token' : v.toFixed(2)}>{masked ? '×' : v.toFixed(2)}</span>; })])}
    </div>
    <p className="il-read">“{AT[row]}” {causal ? 'can only look back' : 'can look at every token'}. Strongest: {AT.map((t, j) => [t, w[j]]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => `${x[0]} (${x[1].toFixed(2)})`).join(', ')}.</p>
    <Note>Weights here are illustrative. Real attention weights vary per head and layer and are not proof of reasoning or factual correctness. Grouped-query attention shares K/V heads to cut KV memory.</Note>
  </div>;
}

/* 5 · sampling */
const CAND = [['insufficient', .55], ['missing', .20], ['incorrect', .15], ['delayed', .07], ['other', .03]];
function sampleProbs(T, k, p, greedy) {
  let pr = CAND.map(c => c[1]);
  if (greedy || T <= 0.01) return pr.map((x, i) => i === 0 ? 1 : 0);
  const w = pr.map(x => Math.exp(Math.log(x) / T)); const s = w.reduce((a, b) => a + b, 0); pr = w.map(x => x / s);
  const idx = pr.map((x, i) => i).sort((a, b) => pr[b] - pr[a]); const keep = new Set(); let cum = 0;
  idx.forEach((i, r) => { if (r < k && (cum < p || r === 0)) { keep.add(i); cum += pr[i]; } });
  const z = [...keep].reduce((a, i) => a + pr[i], 0); return pr.map((x, i) => keep.has(i) ? x / z : 0);
}
function Sampling() {
  const [T, setT] = useState(1); const [k, setK] = useState(5); const [p, setP] = useState(1); const [g, setG] = useState(false);
  const pr = sampleProbs(T, k, p, g); const [hist, setHist] = useState(null);
  const draw = n => { const c = CAND.map(() => 0); for (let i = 0; i < n; i++) { let r = Math.random(), a = 0; for (let j = 0; j < pr.length; j++) { a += pr[j]; if (r <= a) { c[j]++; break; } } } setHist(c); };
  return <div className="il-grid2">
    <div className="il-card"><h3>Next-token distribution</h3><p>After “Settlement failed due to …”</p>
      <div className="il-bars">{CAND.map((c, i) => <div key={c[0]} className="il-brow"><span>{c[0]}</span><div><i className="base" style={{ width: c[1] * 100 + '%' }} /><i style={{ width: pr[i] * 100 + '%' }} /></div><b>{(pr[i] * 100).toFixed(1)}%</b></div>)}</div>
      <p className="il-mute">Faint bar = original probability. Solid = after your settings.</p>
      <div className="il-bar"><button type="button" onClick={() => draw(1)}>🎲 Sample 1 token</button><button type="button" onClick={() => draw(200)}>Sample 200</button></div>
      {hist && <p>{hist.reduce((a, b) => a + b, 0) === 1 ? <>Picked: <b>{CAND[hist.findIndex(x => x)][0]}</b></> : <>Counts of 200: {CAND.map((c, i) => `${c[0]} ${hist[i]}`).join(' · ')}</>}</p>}</div>
    <div className="il-card"><h3>Decoding controls</h3>
      <Slider label="Temperature" v={T} set={setT} min={0.1} max={2} step={0.05} note="Divides logits by T: low concentrates, high flattens." />
      <Slider label="Top-k" v={k} set={setK} min={1} max={5} />
      <Slider label="Top-p" v={p} set={setP} min={0.1} max={1} step={0.05} note="Smallest ranked set covering at least p." />
      <label className="il-tog"><input type="checkbox" checked={g} onChange={e => setG(e.target.checked)} /> Greedy decoding (always the top token)</label>
      <Note>Lower temperature suits extraction and policy summaries but does not guarantee determinism or truth. Use schemas, grounding, business checks and evaluation.</Note>
      <details><summary>Python demo from the notes</summary><Code c={CODE.py} lang="Python" /></details></div>
  </div>;
}

/* 6 · latency + generation loop */
const OUT = ['Settlement', ' failed', ' due', ' to', ' insufficient', ' securities', ' in', ' the', ' account', '.', ' <EOS>'];
function Latency() {
  const [ttft, setTtft] = useState(0.8); const [tps, setTps] = useState(50); const [n, setN] = useState(400); const [orch, setOrch] = useState(1.2);
  const inf = ttft + (n - 1) / tps; const e2e = inf + orch; const first = ttft + orch;
  const [s, setS] = useState(0); const [play, setPlay] = useState(false);
  useEffect(() => { if (!play) return; const h = setInterval(() => setS(x => { if (x >= OUT.length) { setPlay(false); return x; } return x + 1; }), 700); return () => clearInterval(h); }, [play]);
  const phase = s === 0 ? 'Idle' : s === 1 ? 'Prefill' : 'Decode';
  return <div className="il-grid2">
    <div className="il-card"><h3>Latency calculator</h3>
      <Slider label="TTFT" v={ttft} set={setTtft} min={0.1} max={5} step={0.1} unit=" s" />
      <Slider label="Output speed" v={tps} set={setTps} min={5} max={200} unit=" tok/s" />
      <Slider label="Output tokens" v={n} set={setN} min={20} max={2000} step={10} />
      <Slider label="Sequential orchestration" v={orch} set={setOrch} min={0} max={5} step={0.1} unit=" s" />
      <div className="il-kpis"><div><b>{inf.toFixed(2)} s</b><small>model time = TTFT + (n−1)/speed</small></div><div><b>{e2e.toFixed(2)} s</b><small>end to end</small></div><div><b>{first.toFixed(2)} s</b><small>first visible token</small></div></div>
      <div className="il-tl"><i style={{ width: 100 * orch / e2e + '%' }} title="orchestration" /><i className="a" style={{ width: 100 * ttft / e2e + '%' }} title="TTFT" /><i className="b" style={{ width: 100 * (n - 1) / tps / e2e + '%' }} title="decode" /></div>
      <p className="il-mute">Grey: orchestration · green: TTFT (queue + prefill) · blue: decode. Streaming lowers perceived wait, not total completion time. Defaults reproduce the notes: 0.8 + 399/50 = 8.78 s, plus 1.2 s = 9.98 s.</p></div>
    <div className="il-card"><h3>Generation loop</h3>
      <div className="il-phase"><span className={phase === 'Prefill' ? 'on' : ''}>Prefill</span><span className={phase === 'Decode' ? 'on' : ''}>Decode</span></div>
      <p className="il-gen"><span className="il-pr">[prompt: 4,000 tokens]</span>{OUT.slice(0, s).map((t, i) => <span key={i} className={i === s - 1 ? 'new' : ''}>{t}</span>)}<span className="il-cur">▍</span></p>
      <div className="il-kpis"><div><b>{s === 0 ? 0 : 4000 + s - 1}</b><small>KV cache positions</small></div><div><b>{s === 0 ? '-' : s === 1 ? '4,000 in parallel' : '1 token'}</b><small>processed this step</small></div><div><b>{s ? (ttft + Math.max(0, s - 1) / tps).toFixed(2) + ' s' : '-'}</b><small>elapsed</small></div></div>
      <p className="il-mute">{s === 0 ? 'Press Step to start.' : s === 1 ? 'Prefill: the whole prompt runs in parallel, builds the KV cache and yields the first token.' : s > OUT.length - 1 ? 'EOS: generation stops.' : 'Decode: one new token per step, reusing the cache and appending its own K/V.'}</p>
      <div className="il-bar"><button type="button" onClick={() => setS(Math.min(OUT.length, s + 1))}>Step ▶</button><button type="button" className="pri" onClick={() => { if (s >= OUT.length) setS(0); setPlay(!play); }}>{play ? '⏸' : '▶ Play'}</button><button type="button" onClick={() => { setS(0); setPlay(false); }}>Reset</button></div></div>
  </div>;
}

/* 7 · memory */
const HBM = [24, 40, 80, 141];
function Memory() {
  const [L, setL] = useState(32); const [H, setH] = useState(8); const [D, setD] = useState(128); const [S, setS] = useState(4096); const [C, setC] = useState(32); const [by, setBy] = useState(2);
  const [P, setP] = useState(7); const [wb, setWb] = useState(2); const [gpu, setGpu] = useState(80);
  const kvB = 2 * L * H * D * S * by * C; const perSeq = 2 * L * H * D * S * by; const wGB = P * wb; const kvGB = kvB / 1e9; const over = (wGB + kvGB) * 0.1; const tot = wGB + kvGB + over;
  const sc = Math.max(gpu, tot);
  return <div className="il-grid2">
    <div className="il-card"><h3>KV cache calculator</h3>
      <Slider label="Layers" v={L} set={setL} min={8} max={96} step={4} />
      <Slider label="KV heads" v={H} set={setH} min={1} max={64} />
      <Slider label="Head dimension" v={D} set={setD} min={32} max={256} step={32} />
      <Slider label="Sequence tokens" v={S} set={setS} min={512} max={131072} step={512} />
      <Slider label="Concurrent sequences" v={C} set={setC} min={1} max={256} />
      <label className="il-sl"><span>Element size: <b>{by} bytes</b></span><select value={by} onChange={e => setBy(+e.target.value)}><option value="4">FP32 (4)</option><option value="2">BF16 / FP16 (2)</option><option value="1">INT8 (1)</option></select></label>
      <p><code>2 × layers × KV heads × head_dim × tokens × bytes × sequences</code></p>
      <div className="il-kpis"><div><b>{fmt(perSeq / 2 ** 20, 0)} MiB</b><small>per sequence</small></div><div><b>{fmt(kvB / 2 ** 30, 2)} GiB</b><small>all sequences</small></div></div>
      <p className="il-mute">Defaults reproduce the notes: 512 MiB per sequence, 16 GiB for 32. Full-attention estimate, before allocation overhead; sliding windows differ.</p></div>
    <div className="il-card"><h3>Will it fit on one GPU?</h3>
      <Slider label="Parameters" v={P} set={setP} min={1} max={70} unit=" B" />
      <label className="il-sl"><span>Weight precision: <b>{wb} bytes</b></span><select value={wb} onChange={e => setWb(+e.target.value)}><option value="4">FP32 (4)</option><option value="2">FP16 / BF16 (2)</option><option value="1">INT8 (1)</option><option value="0.5">INT4 (0.5)</option></select></label>
      <label className="il-sl"><span>GPU HBM: <b>{gpu} GB</b></span><select value={gpu} onChange={e => setGpu(+e.target.value)}>{HBM.map(x => <option key={x} value={x}>{x} GB</option>)}</select></label>
      <div className="il-stack" role="img" aria-label="Memory bar"><i className="w" style={{ width: 100 * wGB / sc + '%' }} title="weights" /><i className="k" style={{ width: 100 * kvGB / sc + '%' }} title="KV cache" /><i className="o" style={{ width: 100 * over / sc + '%' }} title="overhead" />{tot <= gpu ? null : <em>over</em>}<u style={{ left: 100 * gpu / sc + '%' }} /></div>
      <p className="il-mute">Blue: weights {fmt(wGB, 1)} GB · green: KV {fmt(kvGB, 1)} GB · orange: 10% runtime headroom {fmt(over, 1)} GB. Line = GPU capacity.</p>
      <p>{tot <= gpu ? <span className="good">Fits: {fmt(tot, 1)} of {gpu} GB.</span> : <span className="warn">Does not fit: needs {fmt(tot, 1)} GB for {gpu} GB. Cut sequences or tokens, quantise, shard or use a bigger GPU.</span>}</p>
      <Note>Weights use decimal GB, KV uses bytes ÷ 10⁹ here; do not mix GB and GiB when sizing. Quantisation needs compatible kernels and must be evaluated on your workload.</Note></div>
  </div>;
}

/* 8 · batching */
const REQ = [['A', 3], ['B', 5], ['C', 2], ['D', 4], ['E', 2], ['F', 4], ['G', 1]];
function sched(cont) {
  const L = Object.fromEntries(REQ); const grid = [[], [], []];
  if (cont) { [['A', 'D'], ['B', 'E'], ['C', 'F', 'G']].forEach((names, s) => names.forEach(n => { for (let k = 0; k < L[n]; k++) grid[s].push(n); })); }
  else { [['A', 'B', 'C'], ['D', 'E', 'F'], ['G']].forEach(batch => { const w = Math.max(...batch.map(n => L[n])); for (let s = 0; s < 3; s++) for (let k = 0; k < w; k++) grid[s].push(batch[s] && k < L[batch[s]] ? batch[s] : ''); }); }
  return grid;
}
function Batching() {
  const [cont, setCont] = useState(true); const g = useMemo(() => sched(cont), [cont]); const W = g[0].length; const used = g.flat().filter(Boolean).length;
  return <div className="il-card">
    <div className="il-tabs"><button className={cont ? '' : 'on'} onClick={() => setCont(false)}>Static batching</button><button className={cont ? 'on' : ''} onClick={() => setCont(true)}>Continuous batching</button></div>
    <div className="il-gantt" style={{ gridTemplateColumns: `60px repeat(${W},1fr)` }}>{g.map((row, s) => [<b key={'s' + s}>Slot {s + 1}</b>, ...row.map((c, i) => <span key={s + '-' + i} className={c ? 'c' + c.charCodeAt(0) % 7 : 'idle'}>{c || '·'}</span>)])}</div>
    <div className="il-kpis"><div><b>{W} steps</b><small>to finish 7 requests</small></div><div><b>{Math.round(100 * used / (3 * W))}%</b><small>slot utilisation</small></div></div>
    <p className="il-mute">Each step is one decode iteration. Requests need A3 B5 C2 D4 E2 F4 G1 steps. Static batches wait for the slowest request; continuous batching refills a slot the moment it frees.</p>
    <Note>More batching can raise aggregate throughput but adds queueing and worsens tail latency. Set maximum tokens, concurrency, batch size, deadlines and tenant fairness; separate interactive traffic from bulk jobs.</Note>
    <Dia code={FLOWS.batch} id="batch" /></div>;
}

/* 9 · cost + capacity */
function Cost() {
  const [i, setI] = useState(4000); const [o, setO] = useState(500); const [pi, setPi] = useState(3); const [po, setPo] = useState(15); const [calls, setCalls] = useState(1); const [inv, setInv] = useState(100000); const [retry, setRetry] = useState(0);
  const per = (i * pi + o * po) / 1e6; const tot = per * inv * calls * (1 + retry / 100);
  const [users, setUsers] = useState(10000); const [qpm, setQpm] = useState(2); const [cq, setCq] = useState(3); const [dur, setDur] = useState(5); const [ti, setTi] = useState(1500); const [to, setTo] = useState(500); const [cap, setCap] = useState(2000); const [ut, setUt] = useState(0.7);
  const rps = users * qpm / 60; const ips = rps * cq; const flight = ips * dur; const tpm = ips * (ti + to) * 60; const outps = ips * to; const rep = Math.ceil(outps / (cap * ut));
  return <div className="il-grid2">
    <div className="il-card"><h3>Cost per task</h3>
      <Slider label="Input tokens" v={i} set={setI} min={100} max={32000} step={100} />
      <Slider label="Output tokens" v={o} set={setO} min={50} max={4000} step={50} />
      <Slider label="Input price" v={pi} set={setPi} min={0.1} max={30} step={0.1} unit=" $/M" />
      <Slider label="Output price" v={po} set={setPo} min={0.1} max={100} step={0.1} unit=" $/M" />
      <Slider label="Invocations per business query" v={calls} set={setCalls} min={1} max={10} />
      <Slider label="Billed retries" v={retry} set={setRetry} min={0} max={50} unit=" %" />
      <Slider label="Queries" v={inv} set={setInv} min={1000} max={1000000} step={1000} />
      <div className="il-kpis"><div><b>${per.toFixed(4)}</b><small>per invocation</small></div><div><b>${fmt(tot, 0)}</b><small>for {fmt(inv, 0)} queries</small></div></div>
      <p className="il-mute">Cost = (input × input price + output × output price) ÷ 1,000,000. Defaults give $0.0195 and $1,950, before caching, tools, infrastructure or fees. Illustrative prices, not current. Optimise cost per successful task.</p></div>
    <div className="il-card"><h3>Capacity planner</h3>
      <Slider label="Peak active users" v={users} set={setUsers} min={100} max={50000} step={100} />
      <Slider label="Questions per user per minute" v={qpm} set={setQpm} min={0.1} max={6} step={0.1} />
      <Slider label="Model calls per question" v={cq} set={setCq} min={1} max={10} />
      <Slider label="Mean call duration" v={dur} set={setDur} min={0.5} max={30} step={0.5} unit=" s" />
      <Slider label="Input tokens per call" v={ti} set={setTi} min={100} max={16000} step={100} />
      <Slider label="Output tokens per call" v={to} set={setTo} min={50} max={4000} step={50} />
      <Slider label="Measured output capacity per replica" v={cap} set={setCap} min={200} max={10000} step={100} unit=" tok/s" />
      <Slider label="Target utilisation" v={ut} set={setUt} min={0.3} max={0.95} step={0.05} />
      <div className="il-kpis"><div><b>{fmt(rps)}</b><small>business req/s</small></div><div><b>{fmt(ips, 0)}</b><small>invocations/s</small></div><div><b>{fmt(flight, 0)}</b><small>in flight (Little’s law)</small></div><div><b>{fmt(tpm / 1e6, 0)} M</b><small>tokens/min</small></div><div><b>{fmt(rep, 0)}</b><small>replicas by output tokens</small></div></div>
      <Note>Hypothetical arithmetic, not a benchmark. Replica count cannot come from aggregate TPM alone: benchmark your real prompt and output mix, hardware, engine, concurrency and cache, and check input processing, failover and shared provider quotas independently. Extra gateway pods cannot fix provider quota exhaustion.</Note></div>
  </div>;
}

/* 10 · optimisation, failures */
function Optim() {
  const tags = ['All', ...new Set(OPT.map(r => r[3]))]; const [f, setF] = useState('All');
  return <div className="il-card"><div className="il-tabs">{tags.map(t => <button key={t} className={t === f ? 'on' : ''} onClick={() => setF(t)}>{t}</button>)}</div>
    <div className="il-tbl"><div className="il-th"><b>Technique</b><b>Problem solved</b><b>Trade-off</b></div>{OPT.filter(r => f === 'All' || r[3] === f).map(r => <div key={r[0]}><b>{r[0]}</b><span>{r[1]}</span><span>{r[2]}</span></div>)}</div>
    <p className="il-note">Speculative decoding: a junior analyst drafts, the senior verifies. A draft mechanism proposes tokens and the target model verifies or corrects them. Correct implementations can preserve the target distribution, but not every speculative technique is equivalent.</p></div>;
}
function Fail() {
  const [o, setO] = useState(0);
  return <div className="il-card il-fail">{FAIL.map((r, i) => <div key={r[0]} className={i === o ? 'open' : ''}><button type="button" aria-expanded={i === o} onClick={() => setO(i === o ? -1 : i)}><b>{r[0]}</b><span>{r[1]}</span></button>{i === o && <p><b>Resolution:</b> {r[2]}<br /><b>Signal to watch:</b> {r[3]}</p>}</div>)}
    <p className="il-note">Fallback only before user-visible output, within deadline, permissions, capacity and retry budget. Never repeat irreversible tool actions. Audit every attempt without logging confidential prompts unnecessarily.</p></div>;
}

/* 11 · managed vs self-hosted */
function Hosting() {
  const rows = [['MVP', 'Fast API integration', 'Serving setup'], ['GPU ownership', 'Provider', 'Enterprise'], ['Cost', 'Usage or reserved capacity', 'GPU hours, utilisation, operations'], ['Data controls', 'Contract and approved endpoints', 'Greater deployment control, still enforce security'], ['Custom model', 'Provider-dependent', 'Potentially greater'], ['Availability', 'Provider SLA + your gateway', 'Your operations and redundancy']];
  const [m, setM] = useState(0);
  return <div className="il-card"><div className="il-tabs"><button className={!m ? 'on' : ''} onClick={() => setM(0)}>Managed</button><button className={m ? 'on' : ''} onClick={() => setM(1)}>Self-hosted</button></div>
    <div className="il-tbl">{rows.map(r => <div key={r[0]} className="il-two"><b>{r[0]}</b><span>{r[m + 1]}</span></div>)}</div>
    <p className="il-note">For a hypothetical bank: start with an approved managed model for permitted data; evaluate private serving when residency, security, workload economics or model needs justify it. Private does not mean inherently secure. Compare total cost of ownership, quality, latency, support, failure domains and expertise.</p></div>;
}

/* 12 · interview Q&A, quiz, assignments */
function QAList() {
  const [open, setOpen] = useState(-1); const [t, setT] = useState(0); const [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const h = setInterval(() => setT(x => { if (x <= 1) { setRun(false); return 0; } return x - 1; }), 1000); return () => clearInterval(h); }, [run]);
  return <div className="il-card">{QA.map((x, i) => <div key={i} className={'il-qa' + (open === i ? ' open' : '')}><button type="button" aria-expanded={open === i} onClick={() => { setOpen(open === i ? -1 : i); setRun(false); }}><span>{i + 1}</span>{x[0]}</button>{open === i && <div><button type="button" className="ghost" onClick={() => { setT(45); setRun(true); }}>{run ? `⏱ ${t}s` : '🎙 Say it in 45 s first'}</button><blockquote>{x[1]}</blockquote></div>}</div>)}</div>;
}
function Quiz({ st, save }) {
  const picks = st.quiz || {}; const score = QUIZ.filter((q, i) => picks[i] === q[2]).length; const done = Object.keys(picks).length === QUIZ.length;
  return <div className="il-card">{QUIZ.map((q, i) => { const p = picks[i]; const d = p !== undefined; return <div key={i} className="sp-mcq"><p><b>{i + 1}.</b> {q[0]}</p><div className="sp-opts">{q[1].map((o, oi) => <button key={oi} type="button" disabled={d} onClick={() => save({ quiz: { ...picks, [i]: oi } })} className={d ? (oi === q[2] ? 'right' : oi === p ? 'wrong' : '') : ''}>{o}</button>)}</div>{d && <p className={'sp-why ' + (p === q[2] ? 'ok' : 'no')}>{p === q[2] ? '✓ ' : '✗ '}{q[3]}</p>}</div>; })}
    {done && <p className="sp-score">Score: {score}/{QUIZ.length} {score === QUIZ.length ? '🎯' : ''} <button type="button" className="ghost" onClick={() => save({ quiz: {} })}>Retry</button></p>}</div>;
}
function Assign({ st, save }) {
  const d = st.assign || []; const toggle = i => save({ assign: d.includes(i) ? d.filter(x => x !== i) : [...d, i] });
  return <div className="il-card"><div className="il-meter"><i style={{ width: 100 * d.length / ASSIGN.length + '%' }} /></div><p className="il-mute">{d.length} of {ASSIGN.length} done · saved in this browser</p>
    {ASSIGN.map((a, i) => <label key={i} className={'il-chk' + (d.includes(i) ? ' on' : '')}><input type="checkbox" checked={d.includes(i)} onChange={() => toggle(i)} /><span>{a}</span></label>)}</div>;
}

const TOC = [['story', 'Story'], ['modes', 'Training vs inference'], ['journey', 'Request journey'], ['tokens', 'Tokens'], ['attn', 'Attention'], ['sampling', 'Sampling'], ['latency', 'Latency'], ['memory', 'Memory'], ['batching', 'Batching'], ['cost', 'Cost and capacity'], ['optim', 'Optimisation'], ['fail', 'Failures'], ['host', 'Serving'], ['qa', 'Interview'], ['lab', 'Quiz and labs']];

export default function InferenceLab() {
  const [st, setSt] = useState(load);
  const save = p => { const n = { ...st, ...p }; setSt(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <div className="wrap il">
      <div className="crumb"><Link to="/">Home</Link> › Inference lab</div>
      <header className="il-hero"><small>P01.03 · Foundation → Principal Architect</small><h1 className="page">LLM inference internals: an interactive lab</h1>
        <p className="lead">From a user prompt to the last streamed token: tokens, attention, sampling, prefill and decode, the KV cache, GPU memory, batching, cost and capacity. Every number is yours to change.</p>
        <p className="il-mute">All banking examples, token IDs, prices and performance numbers are fictional or illustrative. Code is a study skeleton, not production code.</p>
        <nav className="il-toc" aria-label="Sections">{TOC.map(([id, t]) => <button key={id} type="button" onClick={() => go(id)}>{t}</button>)}</nav></header>

      <Sec id="story" n="1" title="What is inference? The banking analyst" lead="A trained analyst is asked: “Why did trade TRD-1024 fail?” They answer from what they learned plus the evidence they are handed. That is inference: running an already-trained model on new input. Weights do not change.">
        <Dia code={FLOWS.trad} id="trad" cap="Traditional code stays the source of truth for interest, eligibility, authorisation and settlement state. The model explains." />
        <div className="il-tbl il-cmp"><div className="il-th"><b>Traditional application</b><b>LLM inference</b></div>{[['Developer-defined instructions', 'Learned parameters and neural-network computation'], ['JVM or Node executes code', 'Inference engine executes model operators'], ['Often deterministic business rules', 'Decoding may sample from a probability distribution'], ['CPU handles logic', 'GPU or accelerator serves large models'], ['Explicit authoritative calculation', 'Generated text needs validation']].map(r => <div key={r[0]}><span>{r[0]}</span><span>{r[1]}</span></div>)}</div></Sec>

      <Sec id="modes" n="2" title="Training, fine-tuning, inference and RAG" lead="Pick a tab to compare what each process takes in and whether weights change."><Modes /><Dia code={FLOWS.train} id="train" /></Sec>

      <Sec id="journey" n="3" title="One banking request, end to end" lead="Step through the ten hops from the employee’s question to the streamed answer."><Journey />
        <Dia code={FLOWS.seq} id="seq" cap="The gateway is not the neural network: it delegates to inference infrastructure. For sensitive workloads, buffer and validate before disclosure." /></Sec>

      <Sec id="tokens" n="4" title="Tokenisation, embeddings and the token budget" lead="Text becomes IDs, IDs index learned vectors, and a position signal such as rotary embeddings is added. Internal token embeddings are not the document embeddings of a RAG store."><Tokens /></Sec>

      <Sec id="attn" n="5" title="Attention: query, key and value" lead="Library analogy: Q is the search request, K the index signal, V the information filed under it."><Attention /><Dia code={FLOWS.attn} id="attn" cap="Multi-head attention uses several learned projections; feed-forward layers and residual/normalisation paths do much of the other computation." /></Sec>

      <Sec id="sampling" n="6" title="Logits, next-token prediction and decoding" lead="The output head produces scores for every vocabulary token. Settings decide which one is chosen."><Sampling /><Dia code={FLOWS.loop} id="loop" cap="Generation ends at EOS, a stop condition, the output limit, cancellation or a serving failure. Output is not inherently factual; a tool call is a structured model output, not an authorised action." /></Sec>

      <Sec id="latency" n="7" title="Prefill, decode, TTFT and end-to-end time" lead="Prefill processes the prompt in parallel and builds the cache; decode produces one token at a time. They have different bottlenecks.">
        <div className="il-tbl il-cmp"><div className="il-th"><b>Prefill</b><b>Decode</b></div>{[['Existing prompt processing', 'Output generation'], ['Parallel across input positions', 'Sequential token dependency'], ['Often compute intensive', 'Often memory-bandwidth intensive at small batches'], ['Strong influence on TTFT', 'Strong influence on inter-token latency'], ['Prefix caching, chunked prefill', 'KV caching, batching, speculation']].map(r => <div key={r[0]}><span>{r[0]}</span><span>{r[1]}</span></div>)}</div>
        <Latency /><Dia code={FLOWS.prefill} id="prefill" cap="Prefill is the transformer running over the prompt, not a separate stage after it. Benchmark p50, p95 and p99, and separate provider TTFT from UI TTFT." /></Sec>

      <Sec id="memory" n="8" title="KV cache, weights and GPU memory" lead="Without a cache every decode step would recompute earlier keys and values. With it, memory grows with context and concurrency."><Memory />
        <Dia code={FLOWS.kv} id="kv" cap="Historical queries are not generally needed in ordinary autoregressive KV caching: only the new Q is computed." />
        <div className="il-tbl il-cmp"><div className="il-th"><b>Cache</b><b>Stores</b></div>{[['KV cache', 'Internal attention tensors'], ['Prefix cache', 'Reusable prompt-prefix state (mind tenant isolation and eviction)'], ['Redis response cache', 'Completed application responses'], ['RAG cache', 'Retrieved passages or embeddings']].map(r => <div key={r[0]}><span>{r[0]}</span><span>{r[1]}</span></div>)}</div>
        <Dia code={FLOWS.hw} id="hw" cap="HBM capacity decides how much state fits; bandwidth decides how fast it moves; FLOPS describe compute. GPU utilisation alone is not a complete latency or throughput metric." /></Sec>

      <Sec id="batching" n="9" title="Concurrency and batching" lead="Concurrency is requests in flight, throughput is work per time, batching shares one execution among many requests."><Batching /></Sec>

      <Sec id="cost" n="10" title="Cost, token budgets and capacity planning" lead="Move the sliders: the defaults reproduce the worked examples, so you can see how each assumption changes the bill and the fleet."><Cost />
        <Dia code={FLOWS.agent} id="agent" cap="One business question may need several inferences. Treat tool results as untrusted data, enforce authorisation downstream, and default to read-only plus human approval for critical banking actions." /></Sec>

      <Sec id="optim" n="11" title="Inference optimisation toolbox" lead="Every technique solves one problem and costs something. Filter by the goal."><Optim /></Sec>

      <Sec id="fail" n="12" title="Production failure scenarios" lead="Open a failure to see the resolution and the signal that would have warned you."><Fail /></Sec>

      <Sec id="host" n="13" title="Serving architecture, managed versus self-hosted, and code" lead="A serving engine such as vLLM implements most of these components, so you rarely build each as a separate service."><Dia code={FLOWS.hld} id="hld" cap="Weights load before readiness, scaling needs warm-up and model load time, queues are bounded, rollouts are versioned." /><Hosting />
        <div className="il-grid2"><div><h3>Java / Spring AI skeleton</h3><Code c={CODE.java} lang="Java" /><p className="il-mute">Pin the Spring AI version, enforce authorisation, deadlines, tool and output validation outside the prompt. Not compiled or deployed.</p></div>
          <div><h3>SSE contract and React sketch</h3><Code c={CODE.sse} lang="SSE" /><Code c={CODE.react} lang="TypeScript" /><p className="il-mute">One network chunk is not one token or event. Keep partial state and explicit retry; use complete-output validation for restricted data.</p></div></div></Sec>

      <Sec id="qa" n="14" title="Principal architect interview answers" lead="Open a question, press the timer and answer out loud before you read."><LangQA en={QA} hi={HI.INFERENCE.qa} twoEn={"“I design an inference architecture by separating business orchestration, model routing and actual model serving. A request becomes tokens; the transformer processes the input during prefill, initialises its KV cache and generates tokens during decode. The engine schedules concurrent requests and manages GPU memory. The gateway enforces policy, quotas, budgets and controlled fallback. I measure first-token latency, throughput, end-to-end latency, quality and cost per successful business task, and I size infrastructure from benchmarks, not registered users.”"} twoHi={HI.INFERENCE.two} /></Sec>

      <Sec id="lab" n="15" title="Quick check, hands-on assignments and cheat sheet"><h3>Quick check</h3><Quiz st={st} save={save} /><h3>Hands-on assignments</h3><Assign st={st} save={save} />
        <h3>Whiteboard cheat sheet</h3><Dia code={FLOWS.cheat} id="cheat" />
        <p className="il-remember"><b>Remember:</b> training = learn · inference = execute · tokeniser = encode · attention = context · prefill = process prompt · decode = generate · KV cache = reuse · GPU = compute · batching = share execution · quantisation = smaller representation · gateway = govern.</p>
        <p className="il-lead"><b>Takeaway:</b> tokens → model weights → compute → KV cache → latency → throughput → cost → quality. The architecture succeeds only when the measured business outcome and security controls meet requirements.</p>
        <div className="il-refs"><b>Official references</b><ul>{REFS.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul></div></Sec>
    </div>
  );
}
