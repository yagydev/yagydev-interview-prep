import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Slider, Sec, Code, Note, Dia, fmt } from './InferenceLab.jsx';
import { Tabs, Table } from './GatewayLab.jsx';
import * as D from '../data/ragLab.js';

const KEY = 'rag-lab-v1', LK = 'labs-lang';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const initHi = () => { try { return localStorage.getItem(LK) !== 'en'; } catch { return true; } };
const Chk = ({ v, set, children }) => <label className="il-tog"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} /> {children}</label>;
const tr = (hi, en, h) => hi ? h : en;


/* 1 · bank departments story, with illustrations */
const ICON = {
  ops: <><circle cx="40" cy="40" r="12" /><path d="M40 16v8M40 56v8M16 40h8M56 40h8M23 23l6 6M51 51l6 6M57 23l-6 6M29 51l-6 6" /><path d="M14 72h52" strokeDasharray="4 4" /></>,
  comp: <><path d="M40 10l24 8v20c0 16-10 26-24 32C26 64 16 54 16 38V18z" /><path d="M29 40l8 8 15-17" /></>,
  hr: <><circle cx="28" cy="30" r="8" /><circle cx="54" cy="32" r="7" /><path d="M12 62c0-10 7-16 16-16s16 6 16 16M44 62c1-8 6-13 12-13 7 0 12 5 12 13" /></>,
  tech: <><rect x="14" y="14" width="52" height="16" rx="3" /><rect x="14" y="36" width="52" height="16" rx="3" /><circle cx="24" cy="22" r="2" /><circle cx="24" cy="44" r="2" /><path d="M32 22h24M32 44h24M40 52v10M28 66h24" /></>,
};
const DEPTS = [
  ['ops', 'Operations', 'Operations', 'Trade settlement procedures, operational SOPs and exception handling.', 'Trade settlement procedures, operational SOPs aur exception handling.'],
  ['comp', 'Compliance', 'Compliance', 'Regulatory policies, sanctions procedures and internal controls.', 'Regulatory policies, sanctions procedures aur internal controls.'],
  ['hr', 'Human Resources', 'Human Resources', 'Leave policies, employee benefits and onboarding.', 'Leave policies, employee benefits aur onboarding.'],
  ['tech', 'Technology', 'Technology', 'Architecture documents, application runbooks and incident procedures.', 'Architecture documents, application runbooks aur incident procedures.'],
];
const SRC = ['PDF', 'Word', 'Excel', 'PPT', 'Drive', 'SharePoint', 'Confluence', 'Database', 'Website', 'API'];
function Departments({ hi }) {
  const [sel, setSel] = useState(0);
  return <div className="il-card"><p className="il-lead">{tr(hi, 'Imagine you are an AI Solution Architect at a global investment bank. The bank has thousands of employees and multiple departments.', 'Imagine kijiye aap ek global investment bank mein AI Solution Architect hain. Bank mein thousands of employees hain aur multiple departments hain.')}</p>
    <div className="il-depts">{DEPTS.map((d, i) => <button type="button" key={d[0]} className={i === sel ? 'on' : ''} aria-pressed={i === sel} onClick={() => setSel(i)}>
      <svg viewBox="0 0 80 80" width="72" height="72" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={d[1] + ' icon'}>{ICON[d[0]]}</svg>
      <b>{d[1]}</b><span>{hi ? d[4] : d[3]}</span></button>)}</div>
    <svg className="il-scatter" viewBox="0 0 640 150" role="img" aria-label={tr(hi, 'Knowledge scattered across ten kinds of sources, with no single place to ask', 'Knowledge das tarah ke sources mein bikhra hua, poochne ki koi ek jagah nahi')}>
      {SRC.map((s, i) => { const x = 20 + (i % 5) * 124, y = 14 + Math.floor(i / 5) * 56; return <g key={s}><rect x={x} y={y} width="108" height="40" rx="8" fill="var(--panel)" stroke="var(--line)" /><text x={x + 54} y={y + 25} textAnchor="middle" fill="currentColor" fontSize="14">{s}</text></g>; })}
      <text x="320" y="140" textAnchor="middle" fill="var(--mute)" fontSize="13">{tr(hi, 'Scattered knowledge: PDFs, Office files, Drive, SharePoint, Confluence, databases, websites and APIs', 'Bikhra hua knowledge: PDFs, Office files, Drive, SharePoint, Confluence, databases, websites aur APIs')}</text>
    </svg>
    <svg className="il-scatter" viewBox="0 0 640 120" role="img" aria-label={tr(hi, 'Employee asks a question and gets an authorised, cited answer from enterprise knowledge', 'Employee sawaal poochta hai aur enterprise knowledge se authorised, cited answer paata hai')}>
      <rect x="10" y="30" width="130" height="60" rx="10" fill="var(--panel)" stroke="var(--y)" /><text x="75" y="55" textAnchor="middle" fill="currentColor" fontSize="13">{tr(hi, 'Employee', 'Employee')}</text><text x="75" y="74" textAnchor="middle" fill="var(--mute)" fontSize="11">{tr(hi, 'asks the question', 'sawaal poochta hai')}</text>
      <path d="M140 60h60" stroke="var(--y)" strokeWidth="2" markerEnd="url(#a)" /><defs><marker id="a" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--y)" /></marker></defs>
      <rect x="200" y="30" width="240" height="60" rx="10" fill="var(--panel)" stroke="var(--cy)" /><text x="320" y="55" textAnchor="middle" fill="currentColor" fontSize="13">{tr(hi, 'Authorised enterprise search', 'Authorised enterprise search')}</text><text x="320" y="74" textAnchor="middle" fill="var(--mute)" fontSize="11">{tr(hi, 'only what this person may see', 'sirf wahi jo is vyakti ko dikhna chahiye')}</text>
      <path d="M440 60h60" stroke="var(--y)" strokeWidth="2" markerEnd="url(#a)" />
      <rect x="500" y="30" width="130" height="60" rx="10" fill="var(--panel)" stroke="var(--gr)" /><text x="565" y="55" textAnchor="middle" fill="currentColor" fontSize="13">{tr(hi, 'Cited answer', 'Cited answer')}</text><text x="565" y="74" textAnchor="middle" fill="var(--mute)" fontSize="11">{tr(hi, 'policy + section', 'policy + section')}</text>
    </svg>
    <p className="il-note">{tr(hi, 'Selected: ', 'Selected: ')}<b>{DEPTS[sel][1]}</b>: {hi ? DEPTS[sel][4] : DEPTS[sel][3]} {tr(hi, 'Each department owns knowledge the others must not necessarily see.', 'Har department ka knowledge hai jo baaki sabko dikhna zaroori nahi.')}</p></div>;
}

/* 1 · story + problems */
function Problems({ hi }) {
  const [i, setI] = useState(0); const p = D.PROBLEMS[i];
  return <div className="il-card"><h3>{tr(hi, 'Eight enterprise problems', 'Aath enterprise problems')}</h3>
    <div className="il-chips2">{D.PROBLEMS.map((x, k) => <button key={x[0]} type="button" className={k === i ? 'on' : ''} onClick={() => setI(k)}>{x[0]}</button>)}</div>
    <div className="il-step"><small>{tr(hi, 'The pain', 'Dikkat')}</small><p>{hi ? p[3] : p[0]}</p><small>{tr(hi, 'Solution', 'Solution')}</small><h3>{p[1]}</h3><small>{tr(hi, 'How to validate', 'Validate kaise karein')}</small><p>{p[2]}</p></div>
    <p className="il-note">{tr(hi, 'Enterprise RAG is not just a vector database connected to an LLM. It is a knowledge ingestion, retrieval, security, generation and evaluation system.', 'Enterprise RAG sirf vector database + LLM nahi hai. Yeh knowledge ingestion, retrieval, security, generation aur evaluation ka poora system hai.')}</p></div>;
}
function Pipelines({ hi }) {
  const [t, setT] = useState(0);
  return <div className="il-card"><Tabs items={[tr(hi, 'Without vs with RAG', 'Bina RAG vs RAG ke saath'), tr(hi, 'Two pipelines', 'Do pipelines')]} v={t} set={setT} />
    {t === 0 ? <Dia code={D.FLOWS.rag} id="rag" cap={tr(hi, 'RAG does not normally update model weights. Updating documents updates retrieval context. It reduces hallucination risk but does not guarantee accuracy.', 'RAG normally model weights nahi badalta. Documents update karne se retrieval context update hota hai. Yeh hallucination risk kam karta hai, accuracy ki guarantee nahi deta.')} /> :
      <><Dia code={D.FLOWS.two} id="two" /><Table head={[tr(hi, 'Pipeline A: preparation', 'Pipeline A: taiyari'), tr(hi, 'Pipeline B: runtime', 'Pipeline B: runtime')]} rows={D.PIPE} /></>}</div>;
}

/* 2 · ingestion */
function Lifecycle({ hi }) {
  const T = { Discovered: ['Queued'], Queued: ['Extracting'], Extracting: ['Validating', 'Failed'], Validating: ['Chunking', 'Quarantined'], Chunking: ['Embedding'], Embedding: ['Indexing', 'Failed'], Indexing: ['Published', 'Failed'], Published: ['Queued', 'Revoked', 'Deleted'], Failed: ['Queued'], Quarantined: [], Revoked: [], Deleted: [] };
  const why = { Queued: 'Bounded retry or new version', Revoked: 'Access removed: excluded at once', Deleted: 'Source deleted: tombstone excludes it before physical cleanup', Quarantined: 'Validation failed: never published', Failed: 'Retry is bounded, then dead-letter' };
  const [s, setS] = useState('Discovered'); const [log, setLog] = useState(['Discovered']);
  const go = n => { setS(n); setLog(l => [...l, n]); };
  return <div className="il-card"><h3>{tr(hi, 'Walk a document through its lifecycle', 'Document ko lifecycle mein chalao')}</h3>
    <p>{tr(hi, 'Current state', 'Abhi ki state')}: <b className="good">{s}</b> {why[s] && <span className="il-mute">· {why[s]}</span>}</p>
    <div className="il-bar">{T[s].map(n => <button key={n} type="button" className="pri" onClick={() => go(n)}>→ {n}</button>)}{!T[s].length && <span className="il-mute">{tr(hi, 'Terminal state.', 'Terminal state.')}</span>}<button type="button" onClick={() => { setS('Discovered'); setLog(['Discovered']); }}>{tr(hi, 'Restart', 'Dobara shuru')}</button></div>
    <p className="il-mute">{log.join(' → ')}</p>
    <Dia code={D.FLOWS.life} id="life" />
    <Code c={D.CODE.meta} lang="json" /><Note>{tr(hi, 'A content hash means unchanged chunks need no re-embedding, but ACL and metadata updates may still be required. Idempotency key: tenant + source ID + content version + processing config. Stage per version, then atomically switch the active-version pointer.', 'Content hash se unchanged chunks ko re-embed nahi karna padta, par ACL aur metadata update phir bhi zaroori ho sakte hain. Idempotency key: tenant + source ID + content version + processing config. Version stage karo, phir active-version pointer atomically switch karo.')}</Note></div>;
}
function Ingest({ hi }) {
  return <><Dia code={D.FLOWS.hld} id="hld" cap={tr(hi, 'AI01 provides model routing, limits, cost and fallback. AI02 provides authorised knowledge retrieval. Avoid forcing every box into a separate microservice.', 'AI01 model routing, limits, cost aur fallback deta hai. AI02 authorised knowledge retrieval deta hai. Har box ko alag microservice banana zaroori nahi.')} />
    <div className="il-grid2"><div><Dia code={D.FLOWS.conn} id="conn" cap={tr(hi, 'One connector interface and one document contract, not a separate pipeline per source.', 'Ek connector interface aur ek document contract, har source ke liye alag pipeline nahi.')} /><Code c={D.CODE.conn} lang="Java" /></div>
      <div className="il-card"><h3>{tr(hi, 'Formats and extraction', 'Formats aur extraction')}</h3><Table head={[tr(hi, 'Format', 'Format'), tr(hi, 'Extraction', 'Extraction')]} rows={D.FORMATS} /><p className="il-mute">{tr(hi, 'Splitting a financial table at random loses the link between amounts and headings. Reject unsupported formats explicitly, never execute macros or embedded code, and use authoritative APIs for live values.', 'Financial table ko randomly todne se amounts aur headings ka rishta toot jaata hai. Unsupported formats explicitly reject karo, macros ya embedded code kabhi execute mat karo aur live values ke liye authoritative APIs use karo.')}</p></div></div>
    <Lifecycle hi={hi} /></>;
}

/* 3 · drive + revocation */
function Revoke({ hi }) {
  const [stale, setStale] = useState(true); const [recheck, setRecheck] = useState(false); const [cite, setCite] = useState(false);
  const leak = stale && !recheck;
  return <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Yesterday allowed, today revoked', 'Kal access tha, aaj revoke ho gaya')}</h3>
    <p>{tr(hi, 'Employee A could read the settlement SOP yesterday. Today the source revoked access.', 'Employee A kal settlement SOP padh sakta tha. Aaj source ne access revoke kar diya.')}</p>
    <Chk v={stale} set={setStale}>{tr(hi, 'Indexed ACL is still stale', 'Indexed ACL abhi bhi stale hai')}</Chk>
    <Chk v={recheck} set={setRecheck}>{tr(hi, 'Authoritative entitlement recheck before disclosure', 'Disclosure se pehle authoritative entitlement recheck')}</Chk>
    <Chk v={cite} set={setCite}>{tr(hi, 'Citation re-authorised when the source is opened', 'Source kholte time citation dobara authorise')}</Chk>
    <p className={leak ? 'warn' : 'good'}>{leak ? tr(hi, '✗ Leak: the stale ACL lets A read revoked content.', '✗ Leak: stale ACL se A revoked content padh leta hai.') : tr(hi, '✓ Blocked: revoked evidence is dropped and the answer abstains.', '✓ Blocked: revoked evidence hata diya gaya aur answer abstain karta hai.')}</p>
    {!cite && <p className="warn">{tr(hi, '⚠ Without source-open recheck a cached citation link can still disclose it.', '⚠ Source-open recheck ke bina cached citation link se bhi disclosure ho sakta hai.')}</p>}
    <Note>{tr(hi, 'Update ACL separately from the content hash, propagate tombstones and revocations, and fail closed on unknown or stale access. Revocation must not wait for expensive re-embedding.', 'ACL ko content hash se alag update karo, tombstones aur revocations propagate karo aur unknown ya stale access par fail closed. Revocation ko mehnge re-embedding ka wait nahi karna chahiye.')}</Note></div>
    <div><Dia code={D.FLOWS.drive} id="drive" cap={tr(hi, 'A folder link is an identifier, not permission. Use scoped, least-privilege credentials, store checkpoints only after the work is durably recorded, and resync if a checkpoint is invalidated.', 'Folder link sirf identifier hai, permission nahi. Scoped, least-privilege credentials use karo, checkpoint tabhi store karo jab kaam durably record ho jaaye aur checkpoint invalid ho to resync karo.')} /></div></div>;
}

/* 4 · chunking */
function Chunker({ hi }) {
  const [Dt, setD] = useState(10000); const [C, setC] = useState(500); const [O, setO] = useState(100);
  const oo = Math.min(O, C - 1); const stride = C - oo; const n = Math.max(1, Math.ceil((Dt - C) / stride) + 1); const last = Dt - (n - 1) * stride; const total = (n - 1) * C + Math.min(C, Math.max(last, 0));
  return <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Fixed-size overlapping chunks', 'Fixed-size overlapping chunks')}</h3><Slider label={tr(hi, 'Document tokens (D)', 'Document tokens (D)')} v={Dt} set={setD} min={1000} max={50000} step={500} /><Slider label={tr(hi, 'Chunk size (C)', 'Chunk size (C)')} v={C} set={setC} min={100} max={2000} step={50} /><Slider label={tr(hi, 'Overlap (O)', 'Overlap (O)')} v={oo} set={setO} min={0} max={Math.min(C - 50, 1000)} step={10} />
    <div className="il-kpis"><div><b>{stride}</b><small>stride = C − O</small></div><div><b>{n}</b><small>{tr(hi, 'chunks', 'chunks')}</small></div><div><b>{fmt(total, 0)}</b><small>{tr(hi, 'indexed tokens', 'indexed tokens')}</small></div><div><b>{(total / Dt).toFixed(2)}×</b><small>{tr(hi, 'storage inflation', 'storage inflation')}</small></div></div>
    <div className="il-chunks">{Array.from({ length: Math.min(n, 60) }, (_, i) => <i key={i} style={{ left: (i * stride / Dt) * 100 + '%', width: Math.min(C, Dt - i * stride) / Dt * 100 + '%', top: (i % 3) * 9 }} />)}</div>
    <p className="il-mute">{tr(hi, 'count = max(1, ceil((D − C) / (C − O)) + 1). Defaults: 25 chunks, 12,400 tokens. Try O = 0 (20 chunks) and O = 200 (33 chunks); then compare recall, tokens and cost on golden queries.', 'count = max(1, ceil((D − C) / (C − O)) + 1). Defaults: 25 chunks, 12,400 tokens. O = 0 (20 chunks) aur O = 200 (33 chunks) try karo, phir golden queries par recall, tokens aur cost compare karo.')}</p></div>
    <div><Dia code={D.FLOWS.chunk} id="chunk" /><Table head={['Strategy', 'Suitable', 'Trade-off']} rows={D.CHUNKS} /><p className="il-mute">{tr(hi, 'Starting hypothesis: 400 to 800 tokens with structural boundaries and tested overlap. Not universal. Keep page, section or row coordinates for citations and merge adjacent results at retrieval.', 'Starting hypothesis: 400 se 800 tokens, structural boundaries aur tested overlap ke saath. Universal nahi hai. Citations ke liye page, section ya row coordinates rakho aur retrieval par adjacent results merge karo.')}</p></div></div>;
}

/* 5 · embeddings + vector DB */
function Embed({ hi }) {
  const [a, b] = [[0.21, 0.84, -0.35], [0.23, 0.79, -0.31]]; const dot = a.reduce((s, x, i) => s + x * b[i], 0); const na = Math.hypot(...a), nb = Math.hypot(...b); const cos = dot / (na * nb); const euc = Math.hypot(...a.map((x, i) => x - b[i]));
  const [q, setQ] = useState(0);
  return <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Same meaning, different words', 'Meaning same, words alag')}</h3><p>{tr(hi, 'Document: “Insufficient securities inventory can prevent settlement completion.” Question: “Why did my trade fail because shares were unavailable?”', 'Document: “Insufficient securities inventory can prevent settlement completion.” Question: “Why did my trade fail because shares were unavailable?”')}</p>
    <Code c={`Insufficient securities -> [${a.join(', ')}, ...]\nShares unavailable      -> [${b.join(', ')}, ...]`} lang="vectors" />
    <div className="il-kpis"><div><b>{cos.toFixed(4)}</b><small>cosine (first 3 dims)</small></div><div><b>{euc.toFixed(4)}</b><small>Euclidean distance</small></div></div>
    <p className="il-mute">cosine = dot(A,B) / (‖A‖·‖B‖). {tr(hi, 'Fictional vectors, truncated to 3 of ~1536 dimensions. Use the metric your embedding model expects.', 'Fictional vectors, ~1536 mein se sirf 3 dimensions. Wahi metric use karo jo aapka embedding model expect karta hai.')}</p>
    <Dia code={D.FLOWS.emb} id="emb" /></div>
    <div className="il-card"><h3>{tr(hi, 'Vector search and databases', 'Vector search aur databases')}</h3><Tabs items={['Exact', 'ANN', 'HNSW', 'IVF']} v={q} set={setQ} />
      <div className="il-step"><p>{[tr(hi, 'Compare every eligible vector. Perfect recall, slowest at scale.', 'Har eligible vector se compare. Recall perfect, scale par slowest.'), tr(hi, 'Approximate nearest neighbours: trades some recall for speed.', 'Approximate nearest neighbours: speed ke liye thoda recall chhodta hai.'), tr(hi, 'Graph-based ANN traversal: strong recall and speed, more memory.', 'Graph-based ANN traversal: achha recall aur speed, memory zyada.'), tr(hi, 'Search only selected partitions: cheaper, tune the partitions probed.', 'Sirf selected partitions search karo: sasta, kitne partitions probe karein yeh tune karo.')][q]}</p></div>
      <Table head={[tr(hi, 'Technology', 'Technology'), tr(hi, 'Evaluate when', 'Kab evaluate karein')]} rows={D.VDB} /><Note>{tr(hi, 'Tune the index and filtered search on a realistic workload, and make sure filtering never causes unauthorised disclosure. Benchmark existing platforms (for example Azure AI Search or an existing MongoDB Atlas) before adding another data platform.', 'Index aur filtered search realistic workload par tune karo aur dhyan rakho ki filtering se unauthorised disclosure na ho. Naya data platform jodne se pehle existing platforms (jaise Azure AI Search ya existing MongoDB Atlas) benchmark karo.')}</Note></div></div>;
}

/* 6 · hybrid + rerank */
function Hybrid({ hi }) {
  const [mode, setMode] = useState(2); const [k, setK] = useState(60);
  const kr = [...D.CAND].sort((a, b) => b[1] - a[1]).map(c => c[0]); const vr = [...D.CAND].sort((a, b) => b[2] - a[2]).map(c => c[0]);
  const rows = D.CAND.map(c => { const r1 = kr.indexOf(c[0]) + 1, r2 = vr.indexOf(c[0]) + 1; return { n: c[0], r1, r2, rrf: 1 / (k + r1) + 1 / (k + r2) }; });
  const sorted = [...rows].sort((a, b) => mode === 0 ? a.r1 - b.r1 : mode === 1 ? a.r2 - b.r2 : b.rrf - a.rrf);
  const [r1, setR1] = useState(1); const [r2, setR2] = useState(3); const one = 1 / (60 + r1) + 1 / (60 + r2);
  const [rr, setRr] = useState(false);
  return <><Dia code={D.FLOWS.hyb} id="hyb" cap={tr(hi, 'The access filter is mandatory on both branches. Raw scores are not comparable across engines, which is why we fuse ranks.', 'Access filter dono branches par mandatory hai. Alag engines ke raw scores comparable nahi, isliye ranks fuse karte hain.')} />
    <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Keyword, vector or hybrid (RRF)?', 'Keyword, vector ya hybrid (RRF)?')}</h3><Tabs items={['Keyword / BM25', 'Vector', 'Hybrid RRF']} v={mode} set={setMode} /><Slider label="k" v={k} set={setK} min={1} max={200} />
      <Table head={['#', 'Candidate', 'Kw rank', 'Vec rank', 'RRF']} rows={sorted.map((r, i) => [i + 1, r.n, r.r1, r.r2, r.rrf.toFixed(5)])} />
      <p className="il-mute">{tr(hi, 'Exact IDs favour keyword, paraphrases favour semantic. Check with evaluation; hybrid does not always win.', 'Exact IDs keyword ko favour karte hain, paraphrases semantic ko. Evaluation se check karo; hybrid hamesha nahi jeetta.')}</p></div>
      <div className="il-card"><h3>RRF(d) = Σ 1 / (k + rank)</h3><Slider label={tr(hi, 'Rank in list 1', 'List 1 mein rank')} v={r1} set={setR1} min={1} max={30} /><Slider label={tr(hi, 'Rank in list 2', 'List 2 mein rank')} v={r2} set={setR2} min={1} max={30} />
        <div className="il-kpis"><div><b>{one.toFixed(5)}</b><small>k = 60</small></div></div><p className="il-mute">{tr(hi, 'Ranks 1 and 3 give 1/61 + 1/63 = 0.03227. Sum only over lists that contain the document.', 'Ranks 1 aur 3 se 1/61 + 1/63 = 0.03227. Sirf un lists ka sum lo jinmein document hai.')}</p></div></div>
    <div className="il-card"><h3>{tr(hi, 'Reranking reorders the candidates', 'Reranking candidates ko reorder karta hai')}</h3><Chk v={rr} set={setRr}>{tr(hi, 'Apply cross-encoder reranker', 'Cross-encoder reranker lagao')}</Chk>
      <ol className="il-ul">{D.RERANK.map((r, i) => <li key={i} className={rr && i === 0 ? 'good' : ''}>{r[rr ? 1 : 0]}</li>)}</ol>
      <p className="il-mute">{tr(hi, 'Starting configuration: keyword top 20 + vector top 20, fuse and deduplicate, rerank the authorised top 20 to 30, keep 5 to 8. A bi-encoder embeds separately (scalable); a cross-encoder reads query and passage together (precise, costlier). Never send unauthorised candidates to the reranker.', 'Starting configuration: keyword top 20 + vector top 20, fuse aur deduplicate, authorised top 20 se 30 rerank, 5 se 8 rakho. Bi-encoder alag embed karta hai (scalable); cross-encoder query aur passage saath padhta hai (precise, mehnga). Unauthorised candidates reranker ko kabhi mat bhejo.')}</p></div></>;
}

/* 7 · runtime + authz */
const STEPS = [['Authenticate', 'Question + authenticated session reach the Spring Boot RAG orchestrator.', 'Question aur authenticated session RAG orchestrator tak pahunchte hain.'], ['Resolve entitlements', 'Effective scopes, groups and classification are resolved from trusted identity.', 'Trusted identity se effective scopes, groups aur classification nikalte hain.'], ['Embed query', 'The compatible embedding model returns the query vector.', 'Compatible embedding model query vector deta hai.'], ['Authorised hybrid retrieval', 'Keyword and vector search run in parallel with the mandatory access filter.', 'Keyword aur vector search parallel chalte hain, mandatory access filter ke saath.'], ['Revalidate', 'Sensitive evidence is rechecked against the authoritative entitlement service.', 'Sensitive evidence authoritative entitlement service se dobara check hota hai.'], ['Rerank', 'Only permitted candidates are reranked; the best 5 to 8 survive.', 'Sirf permitted candidates rerank hote hain; best 5 se 8 bachte hain.'], ['Assemble context', 'Deduplicate, respect the token budget and attach citation coordinates.', 'Deduplicate karo, token budget maano aur citation coordinates jodo.'], ['Generate through AI01', 'Prompt + evidence go to an approved LLM via the gateway.', 'Prompt + evidence gateway se approved LLM ko jaate hain.'], ['Validate and cite', 'Claims and citations are verified server-side; no evidence means abstain.', 'Claims aur citations server-side verify hote hain; evidence nahi to abstain.']];
function Runtime({ hi }) {
  const [i, setI] = useState(0); const [play, setPlay] = useState(false);
  useEffect(() => { if (!play) return; const h = setInterval(() => setI(x => { if (x >= STEPS.length - 1) { setPlay(false); return x; } return x + 1; }), 1500); return () => clearInterval(h); }, [play]);
  return <div className="il-card"><div className="il-step"><small>Step {i + 1} / {STEPS.length}</small><h3>{STEPS[i][0]}</h3><p>{hi ? STEPS[i][2] : STEPS[i][1]}</p></div>
    <div className="il-bar"><button type="button" disabled={!i} onClick={() => setI(i - 1)}>◀</button><button type="button" className="pri" onClick={() => { if (i >= STEPS.length - 1) setI(0); setPlay(!play); }}>{play ? '⏸' : '▶ Play'}</button><button type="button" disabled={i === STEPS.length - 1} onClick={() => setI(i + 1)}>▶</button><input aria-label="Step" type="range" min="0" max={STEPS.length - 1} value={i} onChange={e => setI(+e.target.value)} /></div></div>;
}
function Answer({ hi }) {
  const [ev, setEv] = useState(true);
  return <div className="il-card"><h3>{tr(hi, 'Grounded answer, or abstain', 'Grounded answer, ya abstain')}</h3><Code c={D.CODE.prompt} lang="prompt" /><Chk v={ev} set={setEv}>{tr(hi, 'Authorised evidence S1 was retrieved', 'Authorised evidence S1 retrieve hua')}</Chk>
    <p className={ev ? 'good' : 'warn'}>{ev ? '“According to SOP-014 v3.0, section 4.2, escalation is required within 30 minutes. [S1]”' : tr(hi, '“I do not have enough authorised evidence to answer.” (abstain, never invent)', '“Mere paas answer ke liye kaafi authorised evidence nahi hai.” (abstain karo, invent kabhi nahi)')}</p>
    <p className="il-mute">{tr(hi, 'Fictional policy, not a real bank policy. The citation names the exact version, page and section, is validated server-side and opens only after authorisation. Contradictory passages: label uncertainty and versions, do not invent a reconciliation.', 'Fictional policy hai, real bank policy nahi. Citation exact version, page aur section batata hai, server-side validate hota hai aur authorisation ke baad hi khulta hai. Contradictory passages mein uncertainty aur versions label karo, reconciliation invent mat karo.')}</p></div>;
}
function Perms({ hi }) {
  const [u, setU] = useState(1);
  return <><Dia code={D.FLOWS.authz} id="authz" />
    <div className="il-card"><h3>{tr(hi, 'Same index, different people', 'Same index, alag log')}</h3><Tabs items={D.USERS} v={u} set={setU} />
      <div className="il-tbl il-cmp">{D.DOCS.map(d => <div key={d[0]}><span>{d[0]}</span><span className={d[1][u] ? 'good' : 'warn'}>{d[1][u] ? '✓ Allow' : '✗ Deny'}</span></div>)}</div>
      <Note>{tr(hi, 'Simplified group policy. Real systems resolve inherited allow/deny, tenant identity, direct sharing, classification, residency and revocation. Apply authorisation during retrieval and revalidate before disclosing, not only after generation. Never trust frontend tenant or group fields. A relevance score is not an access decision.', 'Simplified group policy. Real systems inherited allow/deny, tenant identity, direct sharing, classification, residency aur revocation resolve karte hain. Authorisation retrieval ke dauran lagao aur disclosure se pehle revalidate karo, sirf generation ke baad nahi. Frontend ke tenant ya group fields par bharosa mat karo. Relevance score access decision nahi hai.')}</Note></div></>;
}

/* 8 · design */
function Design({ hi }) {
  return <><Dia code={D.FLOWS.er} id="er" cap={tr(hi, 'Primary records hold the active version, ACL, audit IDs, parser and embedding versions and the source URI. The search index is a derived projection, not the authority; use a transactional outbox and reconcile partial writes.', 'Primary records mein active version, ACL, audit IDs, parser aur embedding versions aur source URI hote hain. Search index derived projection hai, authority nahi; transactional outbox use karo aur partial writes reconcile karo.')} />
    <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Fourteen classes', 'Chaudah classes')}</h3><Table head={['Class', 'Responsibility']} rows={D.CLASSES} /></div>
      <div className="il-card"><h3>{tr(hi, 'APIs', 'APIs')}</h3><Table head={['API', 'Purpose']} rows={D.API} /><p className="il-mute">{tr(hi, 'Illustrative dashboard: 100,000 documents, 98,750 indexed, 50 failed, 1,200 pending. No live metrics.', 'Illustrative dashboard: 100,000 documents, 98,750 indexed, 50 failed, 1,200 pending. Live metrics nahi hain.')}</p></div></div></>;
}
function Code2({ hi }) {
  const [t, setT] = useState(0); const items = [['Orchestrator', D.CODE.svc], ['Spring AI advisor', D.CODE.adv], ['Python worker', D.CODE.py]];
  return <div className="il-grid2"><div className="il-card"><Tabs items={items.map(x => x[0])} v={t} set={setT} /><Code c={items[t][1]} lang="code" />
    <Note>{tr(hi, 'Study sketches. Dependencies, interfaces, error handling, access filters, validation, cancellation, tests and authorisation need real implementations. Trust a server-derived typed filter, never a client-supplied one. The basic advisor alone is not safe for multi-tenant RAG.', 'Study sketches hain. Dependencies, interfaces, error handling, access filters, validation, cancellation, tests aur authorisation ke real implementations chahiye. Server-derived typed filter par trust karo, client ka diya hua nahi. Akela basic advisor multi-tenant RAG ke liye safe nahi.')}</Note></div>
    <div><Dia code={D.FLOWS.py} id="py" cap={tr(hi, 'At-least-once delivery means idempotent jobs. Bound retries, dead-letter persistent failures, monitor queue age and poison messages, and limit archive expansion, file size, parser privileges and time.', 'At-least-once delivery matlab idempotent jobs. Retries bound karo, persistent failures dead-letter karo, queue age aur poison messages monitor karo aur archive expansion, file size, parser privileges aur time limit karo.')} /></div></div>;
}

/* 9 · calculators */
function Calcs({ hi }) {
  const [dc, setDc] = useState(100000); const [cp, setCp] = useState(20); const [dim, setDim] = useState(1536); const [by, setBy] = useState(4); const [cop, setCop] = useState(2);
  const vec = dc * cp; const raw = vec * dim * by / 1e9;
  const [au, setAu] = useState(10000); const [qm, setQm] = useState(2); const [cand, setCand] = useState(20);
  const qps = au * qm / 60;
  const [st, setSt] = useState([50, 80, 150, 200, 20, 800]); const names = ['Authorization', 'Query embedding', 'Hybrid retrieval', 'Reranking', 'Context construction', 'Model TTFT'];
  const sub = st.reduce((a, b) => a + b, 0);
  const [q, setQ] = useState(100000); const [calls, setCalls] = useState(1); const [ti, setTi] = useState(4000); const [to, setTo] = useState(500); const [pi, setPi] = useState(3); const [po, setPo] = useState(15);
  const gen = q * calls * (ti * pi + to * po) / 1e6; const idx = dc * cp * 500 / 1e6 * 0.02;
  return <><div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Vector storage', 'Vector storage')}</h3><Slider label="Documents" v={dc} set={setDc} min={1000} max={2000000} step={1000} /><Slider label="Chunks / document" v={cp} set={setCp} min={1} max={100} /><Slider label="Dimensions" v={dim} set={setDim} min={128} max={4096} step={64} /><label className="il-sl"><span>{tr(hi, 'Bytes per dimension', 'Bytes per dimension')}: <b>{by}</b></span><select value={by} onChange={e => setBy(+e.target.value)}><option value="4">Float32 (4)</option><option value="2">Float16 (2)</option><option value="1">Int8 (1)</option></select></label><Slider label={tr(hi, 'Total copies', 'Total copies')} v={cop} set={setCop} min={1} max={5} />
      <div className="il-kpis"><div><b>{fmt(vec, 0)}</b><small>vectors</small></div><div><b>{fmt(raw, 3)} GB</b><small>raw primary</small></div><div><b>{fmt(raw * cop, 3)} GB</b><small>{cop} copies</small></div></div>
      <p className="il-mute">{tr(hi, 'storage = docs × chunks/doc × dimensions × bytes × copies. Defaults: 2,000,000 vectors, 12.288 GB, 24.576 GB with 2 copies. Real indexes add HNSW/ANN structures, keyword data, metadata, source text, replication, backups and migration overhead.', 'storage = docs × chunks/doc × dimensions × bytes × copies. Defaults: 2,000,000 vectors, 12.288 GB, 2 copies par 24.576 GB. Real indexes mein HNSW/ANN structures, keyword data, metadata, source text, replication, backups aur migration overhead bhi jodte hain.')}</p></div>
      <div className="il-card"><h3>{tr(hi, 'Runtime load', 'Runtime load')}</h3><Slider label={tr(hi, 'Peak active users', 'Peak active users')} v={au} set={setAu} min={100} max={100000} step={100} /><Slider label={tr(hi, 'Questions per user per minute', 'Questions per user per minute')} v={qm} set={setQm} min={0.1} max={6} step={0.1} /><Slider label={tr(hi, 'Rerank candidates per query', 'Rerank candidates per query')} v={cand} set={setCand} min={5} max={100} />
        <div className="il-kpis"><div><b>{fmt(qps)}</b><small>business QPS</small></div><div><b>{fmt(qps, 0)}</b><small>query embeddings/s</small></div><div><b>{fmt(qps * 2, 0)}</b><small>hybrid ops/s</small></div><div><b>{fmt(qps * cand, 0)}</b><small>reranker pairs/s</small></div><div><b>{fmt(qps, 0)}</b><small>LLM calls/s (1 per query)</small></div></div>
        <Note>{tr(hi, 'Steady-state estimates, not capacity guarantees. Benchmark at the chosen p95 and index size; check provider quotas, bursts and headroom. Agent loops multiply LLM calls.', 'Steady-state estimates hain, capacity guarantee nahi. Chuney hue p95 aur index size par benchmark karo; provider quotas, bursts aur headroom check karo. Agent loops LLM calls multiply karte hain.')}</Note></div></div>
    <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Latency budget', 'Latency budget')}</h3>{names.map((n, i) => <Slider key={n} label={n + ' (ms)'} v={st[i]} set={v => setSt(st.map((x, j) => j === i ? v : x))} min={0} max={n === 'Model TTFT' ? 3000 : 500} step={10} />)}<div className="il-kpis"><div><b>{sub} ms</b><small>{tr(hi, 'sequential subtotal', 'sequential subtotal')}</small></div></div>
      <p className="il-mute">{tr(hi, 'Defaults sum to 1,300 ms, excluding extra network, output validation and decode. Run keyword and vector retrieval in parallel, skip needless query rewriting, limit rerank candidates, merge duplicate context. Streaming improves perceived time, not total work.', 'Defaults ka sum 1,300 ms hai, extra network, output validation aur decode ke bina. Keyword aur vector retrieval parallel chalao, bekaar query rewriting skip karo, rerank candidates limit karo, duplicate context merge karo. Streaming perceived time kam karta hai, total kaam nahi.')}</p></div>
      <div className="il-card"><h3>{tr(hi, 'Cost', 'Cost')}</h3><Slider label="Queries / month" v={q} set={setQ} min={1000} max={1000000} step={1000} /><Slider label="Model calls per query" v={calls} set={setCalls} min={1} max={6} /><Slider label="Input tokens" v={ti} set={setTi} min={500} max={20000} step={100} /><Slider label="Output tokens" v={to} set={setTo} min={50} max={3000} step={50} /><Slider label="Input $/M" v={pi} set={setPi} min={0.1} max={20} step={0.1} /><Slider label="Output $/M" v={po} set={setPo} min={0.1} max={80} step={0.1} />
        <div className="il-kpis"><div><b>${fmt(gen, 0)}</b><small>{tr(hi, 'generation / month', 'generation / month')}</small></div><div><b>${fmt(idx, 0)}</b><small>{tr(hi, 'initial embedding (illustrative $0.02/M)', 'initial embedding (illustrative $0.02/M)')}</small></div></div>
        <p className="il-mute">{tr(hi, 'Defaults: $1,950 a month for one call per query, $3,900 for two. Initial indexing is 100,000 × 20 × 500 = 1 billion tokens, about $20 embedding-only at a hypothetical rate. Optimise only after a quality baseline; track cost per successful task. Cache keys include tenant, ACL and policy versions, active document version and options; reauthorise cached results.', 'Defaults: ek call per query par $1,950 per month, do calls par $3,900. Initial indexing 100,000 × 20 × 500 = 1 billion tokens, hypothetical rate par sirf embedding ~$20. Quality baseline ke baad hi optimise karo; cost per successful task track karo. Cache keys mein tenant, ACL aur policy versions, active document version aur options hone chahiye; cached results ko reauthorise karo.')}</p></div></div></>;
}

/* 10 · evaluation */
function Metrics({ hi }) {
  const [rel, setRel] = useState(4); const [ret, setRet] = useState(5); const [hit, setHit] = useState(3); const [first, setFirst] = useState([1, 3, 2]);
  const h = Math.min(hit, ret, rel); const mrr = first.reduce((a, r) => a + 1 / r, 0) / first.length;
  return <><Dia code={D.FLOWS.eval} id="eval" /><div className="il-grid2"><div className="il-card"><h3>Precision@K / Recall@K</h3><Slider label={tr(hi, 'Known relevant chunks', 'Known relevant chunks')} v={rel} set={setRel} min={1} max={20} /><Slider label={tr(hi, 'Retrieved (K)', 'Retrieved (K)')} v={ret} set={setRet} min={1} max={30} /><Slider label={tr(hi, 'Retrieved that are relevant', 'Retrieved mein se relevant')} v={hit} set={setHit} min={0} max={20} />
      <div className="il-kpis"><div><b>{fmt(100 * h / ret, 1)}%</b><small>Precision@{ret}</small></div><div><b>{fmt(100 * h / rel, 1)}%</b><small>Recall@{ret}</small></div></div><p className="il-mute">{tr(hi, 'Defaults: 3 of 5 retrieved are relevant, 4 known → 60% and 75%.', 'Defaults: 5 mein se 3 retrieved relevant hain, 4 known → 60% aur 75%.')}</p></div>
      <div className="il-card"><h3>MRR</h3><p className="il-mute">{tr(hi, 'Rank of the first relevant result for three queries:', 'Teen queries mein pehle relevant result ka rank:')}</p>{first.map((r, i) => <Slider key={i} label={`Query ${i + 1}`} v={r} set={v => setFirst(first.map((x, j) => j === i ? v : x))} min={1} max={10} />)}<div className="il-kpis"><div><b>{mrr.toFixed(3)}</b><small>MRR</small></div></div><p className="il-mute">{tr(hi, 'Rank 1 gives 1, rank 3 gives 1/3; average over the set. nDCG uses graded relevance.', 'Rank 1 se 1, rank 3 se 1/3; set par average. nDCG graded relevance use karta hai.')}</p></div></div>
    <div className="il-card"><Table head={[tr(hi, 'Test question', 'Test question'), tr(hi, 'Expected behaviour', 'Expected behaviour')]} rows={D.TESTS} /><p className="il-mute">{tr(hi, 'Generation: faithfulness, correctness, relevance, citation accuracy, abstention accuracy, security correctness. Proposed targets (validate with the business): zero unauthorised retrieval in negative tests, 100% of citations resolve to an authorised source version, recall@5 and quality set from the baseline. Do not use an LLM judge alone as proof.', 'Generation: faithfulness, correctness, relevance, citation accuracy, abstention accuracy, security correctness. Proposed targets (business se validate karo): negative tests mein zero unauthorised retrieval, 100% citations authorised source version par resolve hon, recall@5 aur quality baseline se set ho. Akela LLM judge proof nahi.')}</p></div></>;
}

/* 11 · security + failures + versioning */
function Versioning({ hi }) {
  const [valid, setValid] = useState(true); const [v2ok, setV2ok] = useState(true);
  const ans = valid ? ['“Escalate within 30 minutes (v3).”', 'good'] : v2ok ? ['“Escalate within 60 minutes (v2).” Flag the failed v3 update; keep v2 only while it is still authorised and valid.', 'warn'] : ['No authorised evidence: abstain. Never serve a revoked version.', 'warn'];
  return <div className="il-grid2"><div className="il-card"><h3>{tr(hi, 'Publishing policy v3', 'Policy v3 publish karna')}</h3><Chk v={valid} set={setValid}>{tr(hi, 'v3 validated (staged, verified)', 'v3 validated (stage aur verify hua)')}</Chk><Chk v={v2ok} set={setV2ok}>{tr(hi, 'v2 is still authorised and valid', 'v2 abhi bhi authorised aur valid hai')}</Chk>
    <p><b>Q:</b> escalation SLA?</p><p className={ans[1]}>{ans[0]}</p><p className="il-mute">{tr(hi, 'Fictional: v2 is 60 minutes, v3 is 30. If the old version is revoked, block it immediately instead of serving stale information. Reconcile storage and index metadata on a schedule and test races between publication and ACL updates.', 'Fictional: v2 60 minutes, v3 30. Purana version revoke ho to stale information dene ke bajaye turant block karo. Storage aur index metadata schedule par reconcile karo aur publication aur ACL updates ke beech races test karo.')}</p></div><Dia code={D.FLOWS.ver} id="ver" /></div>;
}
function Sec2({ hi }) {
  const [q, setQ] = useState('');
  const f = (rows) => rows.filter(r => (r[0] + r[1]).toLowerCase().includes(q.toLowerCase()));
  return <><Dia code={D.FLOWS.threat} id="threat" cap={tr(hi, 'Example: a malicious PDF tells the system to ignore policy. Indirect prompt injection happens when untrusted content is treated as instruction. A prompt alone is not a security boundary.', 'Example: malicious PDF system ko policy ignore karne ko kehta hai. Indirect prompt injection tab hota hai jab untrusted content ko instruction maan liya jaaye. Sirf prompt security boundary nahi hai.')} />
    <div className="il-card"><input aria-label="Filter threats and failures" className="il-search" placeholder={tr(hi, 'Filter, e.g. ACL, OCR, injection', 'Filter karo, jaise ACL, OCR, injection')} value={q} onChange={e => setQ(e.target.value)} />
      <div className="il-grid2"><div><h3>{tr(hi, 'Threats and controls', 'Threats aur controls')}</h3><Table head={['Threat', 'Control']} rows={f(D.THREATS)} /></div><div><h3>{tr(hi, 'Failures and resolution', 'Failures aur resolution')}</h3><Table head={['Failure', 'Resolution']} rows={f(D.FAILS)} /></div></div>
      <p className="il-mute">{tr(hi, 'Validate MIME type and actual file content, and secure every external data path (retrieval cache, logs, debug tools), not just the final LLM.', 'MIME type aur actual file content validate karo aur har external data path (retrieval cache, logs, debug tools) secure karo, sirf final LLM nahi.')}</p></div></>;
}

/* 12 · deploy + agentic + integration */
function Deploy({ hi }) {
  return <><Dia code={D.FLOWS.aws} id="aws" /><Table head={['Layer', 'AWS', 'Azure']} rows={D.AWS_AZ} /><p className="il-mute">{tr(hi, 'Choose by approved enterprise platform, operational maturity, benchmark, cost and residency. Multi-AZ where supported, restore tests, DR drills, restricted egress and private networking.', 'Approved enterprise platform, operational maturity, benchmark, cost aur residency se choose karo. Jahan supported ho Multi-AZ, restore tests, DR drills, restricted egress aur private networking.')}</p></>;
}
function Agentic({ hi }) {
  const [i, setI] = useState(0); const [a, setA] = useState(null); const s = D.SCEN[i]; const opts = ['RAG', 'MCP tool', 'RAG + MCP'];
  return <><div className="il-grid2"><div className="il-card"><h3>Traditional RAG</h3><Dia code={D.FLOWS.trad} id="trad" /><Table head={['Capability', 'Purpose']} rows={[['Traditional RAG', 'Retrieve current enterprise knowledge'], ['Fine-tuning', 'Adapt model behavior/task capabilities'], ['MCP', 'Standardized access to tools/resources'], ['Agentic RAG', 'Bounded planning and dynamic multi-step retrieval'], ['AI01 Gateway', 'Inference model governance']]} /></div>
    <div className="il-card"><h3>{tr(hi, 'Which one fits?', 'Kaun sa fit hai?')}</h3><p><b>{s[0]}</b></p><div className="il-bar">{opts.map((o, k) => <button key={o} type="button" disabled={a !== null} className={a === null ? '' : k === s[1] ? 'pri' : k === a ? 'bad' : ''} onClick={() => setA(k)}>{o}</button>)}</div>
      {a !== null && <><p className={'sp-why ' + (a === s[1] ? 'ok' : 'no')}>{a === s[1] ? '✓ ' : '✗ '}{hi ? s[3] : s[2]}</p><button type="button" className="ghost" onClick={() => { setI((i + 1) % D.SCEN.length); setA(null); }}>{tr(hi, 'Next ▶', 'Agla ▶')}</button></>}</div></div>
    <Dia code={D.FLOWS.agentic} id="agentic" cap={tr(hi, 'Bound iterations, tool allowlists, time and token cost, and require human approval for any action. Start deterministic and prove value before agentic complexity.', 'Iterations, tool allowlists, time aur token cost bound karo aur kisi bhi action ke liye human approval rakho. Pehle deterministic se shuru karo aur agentic complexity se pehle value prove karo.')} />
    <Dia code={D.FLOWS.integ} id="integ" cap={tr(hi, 'Orchestrator owns the business workflow, RAG owns knowledge retrieval, MCP provides connectivity, the gateway owns inference governance, React owns the experience.', 'Orchestrator business workflow ka owner hai, RAG knowledge retrieval ka, MCP connectivity deta hai, gateway inference governance ka owner hai aur React experience ka.')} /></>;
}
function Roadmap({ hi }) {
  const [i, setI] = useState(0);
  return <div className="il-card"><Tabs items={D.PHASES.map((p, k) => (k + 1) + '. ' + p[0])} v={i} set={setI} /><div className="il-step"><h3>{D.PHASES[i][0]}</h3><p>{hi ? D.PHASES[i][2] : D.PHASES[i][1]}</p></div><Note>{tr(hi, 'Security is a prerequisite before any confidential data is indexed or visible, not deferred to phase 4. Keep the proof of concept read-only with synthetic data.', 'Security koi bhi confidential data index ya visible hone se pehle ki shart hai, phase 4 tak taalne ki cheez nahi. Proof of concept read-only rakho aur synthetic data use karo.')}</Note></div>;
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
  return <div className="il-card"><div className="il-meter"><i style={{ width: 100 * d.length / D.ASSIGN.length + '%' }} /></div><p className="il-mute">{d.length}/{D.ASSIGN.length} {tr(hi, 'done · saved in this browser · use synthetic data', 'done · is browser mein saved · synthetic data use karo')}</p>{D.ASSIGN.map((a, i) => <label key={i} className={'il-chk' + (d.includes(i) ? ' on' : '')}><input type="checkbox" checked={d.includes(i)} onChange={() => t(i)} /><span>{a}</span></label>)}</div>;
}

const TOC = [['story', 'Story'], ['ingest', 'Ingestion'], ['drive', 'Drive sync'], ['chunk', 'Chunking'], ['embed', 'Embeddings'], ['hybrid', 'Hybrid and rerank'], ['runtime', 'Runtime'], ['design', 'Design'], ['scale', 'Scale and cost'], ['eval', 'Evaluation'], ['sec', 'Security'], ['deploy', 'Deploy'], ['agentic', 'Agentic'], ['road', 'Roadmap'], ['qa', 'Interview'], ['lab', 'Quiz']];

export default function RagLab() {
  const [st, setSt] = useState(load); const [hi, setHiS] = useState(initHi);
  const setHi = v => { setHiS(v); try { localStorage.setItem(LK, v ? 'hi' : 'en'); } catch {} };
  const save = p => { const n = { ...st, ...p }; setSt(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const go = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const T = (en, h) => tr(hi, en, h);
  return <div className="wrap il" lang={hi ? 'hi-Latn' : 'en'}>
    <div className="crumb"><Link to="/">Home</Link> › RAG lab</div>
    <header className="il-hero"><small>AI02 · AI System Design Masterclass</small><h1 className="page">{T('Design an enterprise RAG platform: an interactive lab', 'Enterprise RAG platform design karo: interactive lab')}</h1>
      <div className="il-tabs" role="group" aria-label="Language"><button type="button" aria-pressed={hi} className={hi ? 'on' : ''} onClick={() => setHi(true)}>Hinglish</button><button type="button" aria-pressed={!hi} className={!hi ? 'on' : ''} onClick={() => setHi(false)}>English</button></div>
      <p className="lead">{T('Employees need the current, approved, cited policy, not a generic model answer. Build the two pipelines, break permissions, version a policy and size the platform.', 'Employees ko current, approved aur cited policy chahiye, generic model answer nahi. Do pipelines banao, permissions tod ke dekho, policy ko version karo aur platform ka size nikalo.')}</p>
      <p className="il-mute">{T('All banking data, policy IDs, prices and workloads are illustrative. Code is an architectural skeleton, not tested production code. Companion to the Multi-LLM gateway lab.', 'Saara banking data, policy IDs, prices aur workloads illustrative hain. Code architectural skeleton hai, tested production code nahi. Multi-LLM gateway lab ka companion.')}</p>
      <nav className="il-toc" aria-label="Sections">{TOC.map(([id, t]) => <button key={id} type="button" onClick={() => go(id)}>{t}</button>)}</nav></header>
    <Sec id="story" n="1" title={T('Why an enterprise needs RAG', 'Enterprise ko RAG kyun chahiye')} lead={T('An employee asks: “What is the approved escalation procedure if a securities settlement fails?” They want the current approved policy, the right section and a citation. The LLM does not know confidential, current bank policy. RAG retrieves authorised facts and supplies them as context; the source stays authoritative, not the model.', 'Employee poochta hai: “Securities settlement fail ho jaaye to approved escalation procedure kya hai?” Use current approved policy, sahi section aur citation chahiye. LLM ko confidential, current bank policy nahi pata. RAG authorised facts retrieve karke context mein deta hai; authoritative source rehta hai, model nahi.')}><Departments hi={hi} /><Problems hi={hi} /><Pipelines hi={hi} /></Sec>
    <Sec id="ingest" n="2" title={T('Architecture, multi-source ingestion and lifecycle', 'Architecture, multi-source ingestion aur lifecycle')}><Ingest hi={hi} /></Sec>
    <Sec id="drive" n="3" title={T('Google Drive sync and the revocation story', 'Google Drive sync aur revocation ki kahani')}><Revoke hi={hi} /></Sec>
    <Sec id="chunk" n="4" title={T('Chunking: preserve meaning', 'Chunking: meaning bachao')} lead={T('One escalation paragraph inside a 100-page PDF. Sending the whole PDF wastes tokens, adds latency and distracts the model.', '100 page ke PDF mein ek escalation paragraph. Poora PDF bhejne se tokens waste hote hain, latency badhti hai aur model distract hota hai.')}><Chunker hi={hi} /></Sec>
    <Sec id="embed" n="5" title={T('Embeddings and vector databases', 'Embeddings aur vector databases')}><Embed hi={hi} /></Sec>
    <Sec id="hybrid" n="6" title={T('Hybrid search, RRF and reranking', 'Hybrid search, RRF aur reranking')}><Hybrid hi={hi} /></Sec>
    <Sec id="runtime" n="7" title={T('Runtime flow, grounded answers and permissions', 'Runtime flow, grounded answers aur permissions')} lead={T('Step through the request, then see why Rahul, Priya and Amit get different results from the same index.', 'Request ko step karke dekho, phir samjho ki same index se Rahul, Priya aur Amit ko alag results kyun milte hain.')}><Runtime hi={hi} /><Dia code={D.FLOWS.run} id="run" /><Answer hi={hi} /><Perms hi={hi} /></Sec>
    <Sec id="design" n="8" title={T('Low-level design, Java/Spring AI and Python workers', 'Low-level design, Java/Spring AI aur Python workers')}><Design hi={hi} /><Code2 hi={hi} /></Sec>
    <Sec id="scale" n="9" title={T('Scale, latency and cost', 'Scale, latency aur cost')}><Calcs hi={hi} /></Sec>
    <Sec id="eval" n="10" title={T('RAG evaluation', 'RAG evaluation')}><Metrics hi={hi} /></Sec>
    <Sec id="sec" n="11" title={T('Threats, failures and versioning', 'Threats, failures aur versioning')}><Sec2 hi={hi} /><Versioning hi={hi} /></Sec>
    <Sec id="deploy" n="12" title={T('AWS deployment and Azure options', 'AWS deployment aur Azure options')}><Deploy hi={hi} /></Sec>
    <Sec id="agentic" n="13" title={T('RAG, fine-tuning, MCP, agentic RAG and the AI01 + AI02 + MCP picture', 'RAG, fine-tuning, MCP, agentic RAG aur AI01 + AI02 + MCP picture')}><Agentic hi={hi} /></Sec>
    <Sec id="road" n="14" title={T('Implementation roadmap', 'Implementation roadmap')}><Roadmap hi={hi} /></Sec>
    <Sec id="qa" n="15" title={T('Principal architect interview', 'Principal architect interview')} lead={T('Sixteen questions with architect-level answers. Say yours aloud first.', 'Solah sawaal, architect-level answers ke saath. Pehle apna jawab bolkar dekho.')}><QAList hi={hi} /><h3>{T('Two-minute whiteboard answer', 'Do minute ka whiteboard answer')}</h3><blockquote className="il-story">{hi ? D.TWO_MIN[1] : D.TWO_MIN[0]}</blockquote><Dia code={D.FLOWS.white} id="white" cap={T('Whiteboard: Pipeline A ingestion, Pipeline B runtime, evaluation and observability across both.', 'Whiteboard: Pipeline A ingestion, Pipeline B runtime, aur dono ke upar evaluation aur observability.')} /></Sec>
    <Sec id="lab" n="16" title={T('Quiz, assignments, cheat sheet', 'Quiz, assignments, cheat sheet')}><h3>{T('Knowledge check', 'Knowledge check')}</h3><Quiz st={st} save={save} hi={hi} /><h3>{T('Assignments A01 to A12', 'Assignments A01 se A12')}</h3><Assign st={st} save={save} hi={hi} />
      <h3>{T('Cheat sheet', 'Cheat sheet')}</h3><Table head={[T('Problem', 'Problem'), T('Remember', 'Yaad rakho')]} rows={D.CHEAT} />
      <p className="il-remember"><b>{T('Final takeaway', 'Final takeaway')}:</b> {T('the goal of RAG is to retrieve the right authorised knowledge for the right user and produce a reliable, grounded, traceable answer. Validate with production evidence, not the architecture diagram alone.', 'RAG ka goal right authorised knowledge ko right user ke liye retrieve karke reliable, grounded, traceable answer generate karna hai. Production evidence se validate karo, sirf architecture diagram se nahi.')}</p>
      <div className="il-refs"><b>{T('Official references', 'Official references')}</b><ul>{D.REFS.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul><p className="il-mute">{T('Next modules: AI03 Enterprise MCP Platform, AI04 Agentic AI Orchestration, AI05 AI Security and Governance, AI06 Voice AI Platform, AI07 Evaluation and Observability.', 'Agle modules: AI03 Enterprise MCP Platform, AI04 Agentic AI Orchestration, AI05 AI Security and Governance, AI06 Voice AI Platform, AI07 Evaluation and Observability.')}</p></div></Sec>
  </div>;
}
