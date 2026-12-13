import { useState } from 'react';

/* SFD Chat Companion: architecture ("How it works") and orchestration (workflow) views.
   Internal system names are replaced with generic ones on purpose. */

const Box = ({ b, on, onClick }) => (
  <button type="button" className={'ab ' + (b.tone || '') + (on ? ' on' : '')} onClick={onClick} aria-pressed={on}>
    <b>{b.t}</b><span>{b.s}</span>
  </button>
);

function Lane({ n, title, boxes, sel, setSel, note, plain }) {
  return (
    <section className="lane">
      <h3><i>{n}</i>{title}</h3>
      <ol className={'lane-row' + (plain ? ' plain' : '')}>{boxes.map(b => <li key={b.id}><Box b={b} on={sel === b.id} onClick={() => setSel(sel === b.id ? null : b.id)} /></li>)}</ol>
      {boxes.some(b => b.id === sel) && (() => { const b = boxes.find(x => x.id === sel); return (
        <div className="ab-detail" role="region" aria-label={b.t}>
          <h4>{b.t}</h4><p>{b.d}</p>
          {b.why && <p className="why"><b>Why this way: </b>{b.why}</p>}
          {b.say && <blockquote>{b.say}</blockquote>}
        </div>); })()}
      {note && <p className="lane-note">{note}</p>}
    </section>
  );
}

const ONLINE = [
  { id: 'user', t: 'Employee', s: 'Single sign-on', tone: 'p', d: 'Signs in through the firm’s single sign-on. Roles decide which data and admin screens the person may see.', why: 'Identity comes from the enterprise directory, so no separate passwords and role checks are consistent.' },
  { id: 'ui', t: 'Chat UI', s: 'React, streaming', d: 'Shows the conversation, question cards and buttons (for example “Yes, client data”). The reply streams in as it is written.', why: 'Buttons for fixed questions give clean, structured answers; streaming makes a multi-second answer feel fast.' },
  { id: 'api', t: 'Chat API', s: 'FastAPI on ECS', d: 'Receives each chat message, checks the role, loads the session and runs the turn. Several copies run behind a load balancer; session state lives in PostgreSQL so any copy can serve any request.', why: 'Stateless containers scale horizontally; async FastAPI handles many slow model calls at once; SSE streams the answer.', say: '“The API is stateless: session state lives in Aurora, so any task can serve any request.”' },
  { id: 'flow', t: 'Workflow + rules', s: 'Code owns policy', tone: 'y', d: 'The orchestrator. Code decides the order of questions and applies policy rules, for example confidential data blocks the light route. See the Orchestration tab for the full flow.', why: 'Policy must give the same answer every time and be auditable; “the model said so” is not a defence in a regulated firm.' },
  { id: 'rj', t: 'Retrieve + judge', s: 'pgvector HNSW, LLM judge', tone: 'b', d: 'The LLM rewrites the request into the firm’s vocabulary, the request is embedded, the closest categories are fetched by meaning (a pool of 50) from pgvector with an HNSW index, and an LLM judge drops poor fits from the shortlist.', why: 'Users don’t know the category names; embeddings match meaning; “similar” is not “right”, so a judge checks.' },
  { id: 'ans', t: 'Compose answer', s: 'Templates + criteria', d: 'The final text is built from approved templates that quote the category’s official criteria, with page numbers from policy documents. Ends with a prefilled request form.', why: 'No invented criteria: the model never writes the policy text itself.' },
];
const MODELS = [
  { id: 'llm', t: 'Bedrock: small LLM', s: 'Rewrite + judge', tone: 'b', d: 'A small, fast Claude model (Haiku class) on Amazon Bedrock rewrites the query and judges candidates. Data stays in the firm’s AWS account.', why: 'The tasks are narrow, so a small model is fast and cheap enough; the big decisions stay in code.' },
  { id: 'emb', t: 'Bedrock: embeddings', s: 'Titan v2, 1,024 dims', tone: 'b', d: 'Titan Text Embeddings v2 turns requests and category descriptions into 1,024-number vectors.', why: 'Managed embeddings in the same account; the same model is used for documents and queries.' },
  { id: 'pg', t: 'Aurora PostgreSQL', s: 'pgvector, sessions', tone: 'g', d: 'Holds vector tables, source tables, chat sessions and (in test) decision traces. The HNSW index (m=16, ef_search=100) cut search from about 25 seconds of full scans to under a second.', why: 'The data was already relational; one database for vectors, filters and sessions keeps operations simple.' },
];
const DATA = [
  { id: 'src', t: 'Data sources', s: 'Data lake, catalogue API, files', d: 'Supplier master, engagements and transactions from the data lake; the technology catalogue from an internal API; admin-uploaded Excel and policy PDFs from S3.' },
  { id: 'ing', t: 'Ingest job', s: 'Lambda, nightly or “Load now”', d: 'Runs on a schedule (EventBridge) or when an admin clicks Load now. Hashes every row and upserts only changed rows. A load that returns zero rows is refused so good data is never wiped.', why: 'Incremental loads are cheap and fast; the empty-load guard protects production from a broken upstream.' },
  { id: 'emb2', t: 'Chunk + embed', s: 'Structure-aware, Titan', tone: 'b', d: 'Policy PDFs are split by document structure (headings, definitions) and keep their page numbers; changed rows and chunks are embedded with Titan v2.', why: 'A definition stays whole and keeps its page for citation.' },
  { id: 'swap', t: 'Build + atomic swap', s: 'New index beside old', d: 'The new index is built next to the live one, checked, then swapped in a single step.', why: 'Users never see a half-built index, and rollback is instant.' },
  { id: 'store', t: 'Aurora pgvector', s: 'Live index', tone: 'g', d: 'The live vector and SQL tables the chat reads from.' },
  { id: 'obs', t: 'Observability + evals', s: 'Feedback, eval per deploy', d: 'Thumbs feedback, regression evaluation on every deployment and per-turn decision traces (traces are on in test, planned for production).', why: 'Evidence for every change; failures become new test cases.' },
];
const OPS = [
  { id: 'ci', t: 'Delivery', s: 'CI, CD, Terraform', d: 'Build and test in CI (1,000+ unit tests), evaluation gate, automated deployment pipeline, infrastructure as Terraform.' },
  { id: 'sec', t: 'Security', s: 'SSO roles, IAM, TLS', d: 'Single sign-on roles, least-privilege IAM, only approved Bedrock models, TLS everywhere, no customer data in prompts beyond what the flow needs.' },
];

export function HowItWorks() {
  const [sel, setSel] = useState(null);
  return (
    <div className="arch">
      <p className="lead">An employee describes a purchase in plain language and is routed to the right procurement process among about 360 categories. <b>The LLM interprets and judges; code owns the order of questions, the rules and the final wording.</b> A nightly pipeline keeps the data fresh. Tap any box for details.</p>
      <div className="legend"><span className="lg b">AI model / retrieval</span><span className="lg g">Data store</span><span className="lg y">Code-owned orchestration</span></div>
      <Lane n="1" title="Online: one chat turn" boxes={ONLINE} sel={sel} setSel={setSel} />
      <Lane n="↓" title="Called during the turn" boxes={MODELS} sel={sel} setSel={setSel} plain note="Workflow calls the LLM for rewrite and judge; retrieval reads vectors from Aurora." />
      <Lane n="2" title="Data: nightly ingestion" boxes={DATA} sel={sel} setSel={setSel} />
      <Lane n="3" title="Delivery and security" boxes={OPS} sel={sel} setSel={setSel} plain />

      <h2 className="sec">Key numbers</h2>
      <div className="kpis">
        {[['~360', 'procurement categories'], ['<1 s', 'vector search (was ~25 s)'], ['90%', 'first answers acceptable (108/120)'], ['1,000+', 'unit tests, eval on every deploy']].map(([a, b]) => <div key={b}><b>{a}</b><span>{b}</span></div>)}
      </div>

      <h2 className="sec">Built but not yet in production</h2>
      <div className="tbl md"><table><thead><tr><th>Feature</th><th>Status</th><th>How to say it</th></tr></thead><tbody>
        <tr><td>Hybrid search (BM25 + vector)</td><td>Built, off</td><td>Production ranks by vector search plus a small lexical boost; hybrid is the next step after re-tuning thresholds.</td></tr>
        <tr><td>Reranker</td><td>Built, off</td><td>Planned with hybrid search, gated on the eval set.</td></tr>
        <tr><td>Decision traces</td><td>On in test</td><td>Planned for production with PII-safe fields, so feedback becomes test cases.</td></tr>
        <tr><td>Citation component in UI</td><td>Partial</td><td>Page numbers appear in the answer text; a UI component is planned.</td></tr>
      </tbody></table></div>

      <h2 className="sec">Say it in 30 seconds</h2>
      <blockquote className="say">“Three layers. Online, a React chat UI calls a stateless FastAPI service on ECS; a code-owned workflow asks questions in a fixed order, uses Bedrock for query rewrite and an LLM judge, and pgvector with HNSW for retrieval, then composes the answer from approved templates. Offline, a nightly Lambda hashes and upserts only changed rows, refuses empty loads and swaps the index atomically. Around it, SSO roles, IAM, CI with 1,000+ tests and an eval on every deploy.”</blockquote>
    </div>
  );
}

/* ---------- Orchestration ---------- */

const STEPS = [
  { k: 'in', t: 'Message in', who: 'code', d: 'API loads the session and the current state of the conversation (which questions are already answered).' },
  { k: 'u', t: 'Understand', who: 'llm', d: 'The LLM restates the request in the firm’s category language: “hire a clown for the offsite” → “entertainment performer for a corporate event”.' },
  { k: 'r', t: 'Retrieve', who: 'code', d: 'Embed the rewritten request; fetch a pool of the 50 closest categories and past precedents by meaning from pgvector (HNSW).' },
  { k: 'j', t: 'Judge', who: 'llm', d: 'The LLM reads the top candidates and rejects poor fits (“buy a boat” drops “Bus Fares”). If the judge call fails, tuned score thresholds decide instead.' },
  { k: 'c', t: 'Confident?', who: 'code', d: 'If no single category is clear, ask one clarifying question and loop back. If still unclear after that, hand over to a human procurement broker.', dec: true },
  { k: 'q', t: 'Fixed questions', who: 'code', d: 'Code asks the policy questions in a fixed order (below) and records each answer in the session.' },
  { k: 'rules', t: 'Apply rules', who: 'code', d: 'Deterministic rules turn the answers into a route, e.g. confidential data blocks the light route.' },
  { k: 'out', t: 'Compose + stream', who: 'code', d: 'Approved template with the category’s official criteria and page numbers, streamed over SSE, ending in a prefilled request form.' },
];

const GATES = [
  { q: 'What do you want to buy?', how: 'Understand → Retrieve → Judge', out: 'A shortlist, then one category' },
  { q: 'Will client or confidential data be shared?', how: 'Button answer; code rule', out: 'Yes / confidential → the light route is blocked' },
  { q: 'Is there an existing supplier engagement?', how: 'Silent lookup in the engagement system, relevance score threshold', out: 'Yes → simplified route possible; No → new engagement' },
  { q: 'Technology or service?', how: 'Category type; technology catalogue lookup', out: 'Technology → catalogue checks; service → service route' },
];

const ENDS = [
  ['Category route + prefilled form', 'The normal outcome: the right process, its official criteria, and a form already filled in from the chat.', 'g'],
  ['Simplified route', 'A small purchase rides on an existing, larger approved engagement with the same supplier.', 'b'],
  ['New engagement', 'No suitable engagement exists, or the light route is blocked: start the full onboarding process.', 'y'],
  ['Hand over to a human', 'The system can’t decide after one clarifying question: a procurement broker takes the conversation.', 'p'],
];

export function Orchestration() {
  const [step, setStep] = useState('u');
  const cur = STEPS.find(s => s.k === step);
  return (
    <div className="arch">
      <p className="lead"><b>Orchestration is code, not an autonomous agent.</b> A deterministic workflow decides the next step on every turn; the LLM is called only for two narrow jobs (understand and judge). That keeps the flow predictable, testable and auditable.</p>

      <h2 className="sec">One chat turn, step by step</h2>
      <ol className="orch">{STEPS.map((s, i) => (
        <li key={s.k}><button type="button" className={'os ' + s.who + (s.dec ? ' dec' : '') + (step === s.k ? ' on' : '')} onClick={() => setStep(s.k)} aria-pressed={step === s.k}>
          <i>{i + 1}</i><b>{s.t}</b><small>{s.who === 'llm' ? 'LLM' : 'Code'}</small></button></li>))}
      </ol>
      {cur && <div className="ab-detail"><h4>{cur.t} <small className={'who ' + cur.who}>{cur.who === 'llm' ? 'LLM decides' : 'Code decides'}</small></h4><p>{cur.d}</p></div>}

      <h2 className="sec">The fixed question order</h2>
      <p className="lane-note">Code asks these in order, skips any already answered, and never lets the model reorder or skip them.</p>
      <div className="gates">{GATES.map((g, i) => (
        <div className="gate" key={g.q}><i>{i + 1}</i><div><b>{g.q}</b><span><em>How: </em>{g.how}</span><span><em>Effect: </em>{g.out}</span></div></div>))}
      </div>

      <h2 className="sec">End states</h2>
      <div className="ends">{ENDS.map(([t, d, c]) => <div key={t} className={'end ' + c}><b>{t}</b><span>{d}</span></div>)}</div>

      <h2 className="sec">Who decides what</h2>
      <div className="tbl md"><table><thead><tr><th>Decision</th><th>Owner</th><th>Why</th></tr></thead><tbody>
        <tr><td>Rewrite the request in firm vocabulary</td><td>LLM</td><td>Language understanding is what models are good at.</td></tr>
        <tr><td>Is a candidate category a real fit?</td><td>LLM judge (threshold fallback)</td><td>Similar meaning is not the same as right.</td></tr>
        <tr><td>Which question comes next</td><td>Code</td><td>Same order every time; easy to audit and test.</td></tr>
        <tr><td>Which route is allowed</td><td>Code rules</td><td>Policy must be deterministic and explainable.</td></tr>
        <tr><td>Final wording and criteria</td><td>Templates</td><td>No invented criteria; official text only.</td></tr>
      </tbody></table></div>

      <h2 className="sec">When things go wrong</h2>
      <div className="ends">
        {[['Judge call fails', 'Fall back to score thresholds tuned on labelled data.'], ['Nothing matches well', 'Ask one clarifying question, then hand over to a human.'], ['Model or search slow', 'Stream progress; timeouts and retries on model calls.'], ['Bad overnight data', 'Zero-row loads refused; atomic swap keeps the old index live.']].map(([t, d]) => <div key={t} className="end r"><b>{t}</b><span>{d}</span></div>)}
      </div>

      <h2 className="sec">Worked example</h2>
      <ol className="trace">
        <li><b>User:</b> “I need to hire a clown for the team offsite.”</li>
        <li><b>Understand (LLM):</b> “entertainment performer for a corporate event”.</li>
        <li><b>Retrieve + judge:</b> shortlist of event categories; “Event entertainment” kept, unrelated ones dropped.</li>
        <li><b>Q2 data (code):</b> “Will you share client data?” → No.</li>
        <li><b>Q3 supplier (code, silent):</b> no existing engagement with this supplier.</li>
        <li><b>Rules (code):</b> service purchase, no confidential data, no engagement → category route.</li>
        <li><b>Answer (template):</b> the category’s criteria with page numbers and a prefilled request form, streamed.</li>
      </ol>

      <h2 className="sec">Why not a fully autonomous agent?</h2>
      <blockquote className="say">“In a regulated firm the route must be the same for the same facts, and we must explain it to auditors. So the orchestration is a deterministic state machine in code, and the LLM is a tool inside it for understanding and judging. That gave us predictability, 1,000+ unit tests on the flow, and an eval on every deploy, while still handling plain-language requests.”</blockquote>
    </div>
  );
}
