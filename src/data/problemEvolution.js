// One combined view of Enterprise AI Platform V3 to V5.06 (V5.01 is the baseline the V5 pages build on).
// Everything here is a proposal with illustrative numbers, the same as the version pages it links to.
export const evolutionPath = '/problem/evolution';

export const versions = [
  {
    tag: 'V3', name: 'Enterprise AI Platform V3', to: '/problem/overview', pages: '19 chapters, 35 decisions',
    question: 'What is the whole shape of the system?',
    changed: ['Starts from five departments that each want one assistant but have different data, rules and risk.', 'Defines 4 gateways, 3 execution cells, 6 knowledge bases, 5 agents, 5+ MCP tool servers and a control plane above them.'],
    why: 'Nothing can be reviewed until the boundaries are named. V3 says what the assistant is not: not a core banking replacement, not an autonomous decider, not a tool with broad cross-domain access.',
    concepts: ['API = Access, RAG = Knowledge, MCP = Business action, LLM = Intelligence', 'Twelve layers, separation of duties', 'Abstain or escalate when evidence is missing'],
    line: 'Four gateways are functions, not four mandatory network hops.',
  },
  {
    tag: 'V5.02', name: 'Centralized AI control plane', to: '/problem/control-plane', pages: '42 sections',
    question: 'Who sets the rules, and how do cells follow them without a bottleneck?',
    changed: ['Before: each application hardcoded its own models, tools, prompts and limits.', 'After: registries, a policy engine, approved configuration, signed snapshots and quota leases published from one governed place.'],
    why: 'Duplicated governance gives inconsistent answers and an audit nightmare. A central service on every request would be a single point of failure, so the control plane is never on the request path.',
    concepts: ['Control plane vs data plane', 'Registries are catalogues, not permissions', 'Maker-checker and signed immutable config', 'PAP, PDP, PIP, PEP', 'Quota leases', 'Kill switches, and rollback never lifts a revocation'],
    line: 'Author centrally, decide locally, and fail closed when configuration expires.',
  },
  {
    tag: 'V5.03', name: 'Enterprise cell-based execution', to: '/problem/cell-execution', pages: '45 sections',
    question: 'Where does the work run, and how far can a failure spread?',
    changed: ['Before: one shared runtime where a noisy neighbour or a bad deploy could hit every department.', 'After: three cells (Risk and Compliance, Protection, Support and Feedback), each with its own state, credentials, network rules and capacity.'],
    why: 'A cell is a proven failure and security boundary. Three balances isolation against the fixed cost of each extra cell, and it is a starting count rather than a law.',
    concepts: ['Execution cell and blast radius', 'Cell affinity and inter-cell APIs', 'Durable workflow state', 'Transaction reconciliation', 'AI-aware autoscaling', 'Failover and failback'],
    line: 'Three namespaces sharing credentials are not three cells. Prove isolation with negative tests.',
  },
  {
    tag: 'V5.04', name: 'API gateway, BFF and intelligent routing', to: '/problem/gateway-routing', pages: '37 sections',
    question: 'How does a request get in and find the right cell?',
    changed: ['Before: entry, session handling and cell choice were one blurred box.', 'After: the API gateway guards the perimeter, the BFF owns the browser session and contract, the router picks domain, cell and a bounded strategy.'],
    why: 'One user request can trigger several model, tool and retrieval calls, so requests are not equal units of work. Admission has to be token-aware and identity has to be handled step by step.',
    concepts: ['OIDC, OAuth2, JWT, RBAC, ABAC, mTLS', 'Rate limit vs throttle vs concurrency vs admission', 'Idempotency keys', 'SSE streaming with resumable IDs', 'Absolute deadlines', 'Simplest eligible strategy wins'],
    line: 'A valid JWT is not permission. The LLM never makes an authorization decision.',
  },
  {
    tag: 'V5.05', name: 'Enterprise federated RAG', to: '/problem/federated-rag', pages: '51 sections',
    question: 'How does the assistant find knowledge it is allowed to see?',
    changed: ['Before: knowledge bases were named but retrieval was not designed in depth.', 'After: domain-owned knowledge behind one RAG gateway (G02), a knowledge-base router, hybrid retrieval with rank fusion and reranking, and permission checks on every answer.'],
    why: 'Central search pools risk and blurs ownership; fully separate systems duplicate effort and cannot answer cross-domain questions. Federation keeps ownership with shared standards.',
    concepts: ['Federated vs centralized RAG', 'Hybrid search, RRF, reranking', 'Pre-filtering vs post-filtering', 'Permission-aware caching', 'Temporal RAG', 'Golden datasets and retrieval metrics'],
    line: 'Similarity finds candidates; it never grants access.',
  },
  {
    tag: 'V5.06', name: 'Knowledge ingestion and document lifecycle', to: '/problem/knowledge-ingestion', pages: '53 sections',
    question: 'How does knowledge get into the index safely and stay correct?',
    changed: ['Before: the index was assumed to be filled and fresh.', 'After: connectors, incremental sync, an event-driven pipeline with outbox and fencing, quarantine, OCR, versioning, ACL sync, atomic publication and provable deletion.'],
    why: 'The best retrieval cannot rescue bad ingestion. Permissions change, documents are updated mid-job, scans have no text layer and deleted documents must really disappear.',
    concepts: ['CDC and delta sync', 'Transactional outbox', 'Idempotent stages and fencing tokens', 'Atomic publication', 'ACL sync separate from content', 'Right to erasure and embedding migration'],
    line: 'A version is visible only when it is complete, validated and authorized.',
  },
];

// Top to bottom through the system. "by" lists the versions that introduce or deepen the layer.
export const layers = [
  { id: 'users', title: 'Experience', by: ['V3', 'V5.04'], items: ['React copilot', 'Secure session cookie, no raw token in the browser', 'SSE streaming of released answers'], note: 'Five departments, one assistant.' },
  { id: 'entry', title: 'Entry and routing', by: ['V5.04'], items: ['G01 API gateway: WAF, token check, coarse limits', 'BFF: session, contract, conversation ownership', 'Router: domain, cell, strategy, admission'], note: 'Three jobs, usually one modular deployment at the start.' },
  { id: 'cells', title: 'Execution cells', by: ['V5.03'], items: ['Cell A: Risk and Compliance', 'Cell B: Protection', 'Cell C: Support and Feedback', 'Spring Boot, Spring AI, LangGraph with durable checkpoints'], note: 'Each cell is an independent failure and security boundary.' },
  { id: 'gateways', title: 'Capability gateways', by: ['V3', 'V5.05'], items: ['G02 RAG: evidence with provenance', 'G03 MCP: business tools and approved writes', 'G04 LLM: approved model profiles, local quota lease'], note: 'Agents never call the vector database, a tool backend or a model provider directly.' },
  { id: 'knowledge', title: 'Knowledge', by: ['V5.05', 'V5.06'], items: ['Six logical knowledge bases (five domains plus shared)', 'Hybrid index: keyword plus vector, permission filters', 'Ingestion: connectors, Kafka events, OCR, versions, ACL sync, deletion'], note: 'The index is derived data. Originals, versions, ACL history and the deletion ledger are the real assets.' },
  { id: 'control', title: 'Control plane (not on the request path)', by: ['V5.02'], items: ['Registries: domain, model, RAG, MCP, agent, prompt, policy', 'Approval, signing, canary, rollback, kill switches', 'Quota coordinator, budgets, audit'], note: 'Publishes signed snapshots, events and leases to every cell.' },
  { id: 'cross', title: 'Cross-cutting', by: ['V3'], items: ['Security and threat model', 'Evaluation gates', 'Observability and audit', 'Resilience, DR and cost'], note: 'Present in every layer, owned by nobody alone.' },
];

// Most-asked interview topics, each tied to the versions that answer it.
export const topics = [
  { t: 'Control plane vs data plane', v: ['V5.02'], a: 'Head office decides and publishes; branches execute. A user request never travels to head office.', l: [['V5.02 §2', '/problem/control-plane#cp-2']] },
  { t: 'Policy: PAP, PDP, PIP, PEP', v: ['V5.02'], a: 'Author centrally, decide locally, enforce at each stage. Emergency deny wins; default is deny.', l: [['V5.02 §12', '/problem/control-plane#cp-12']] },
  { t: 'Safe configuration change', v: ['V5.02'], a: 'Draft, validate, approve an exact hash, sign, canary, activate. Rollback never lifts a revocation.', l: [['V5.02 §15', '/problem/control-plane#cp-15'], ['§17', '/problem/control-plane#cp-17']] },
  { t: 'Quota without a bottleneck', v: ['V5.02', 'V5.03', 'V5.04'], a: 'Hierarchical quota with bounded, expiring leases spent from local counters. Unknown usage is never zero.', l: [['V5.02 §18', '/problem/control-plane#cp-18'], ['V5.04 §13', '/problem/gateway-routing#gw-13']] },
  { t: 'Cells and blast radius', v: ['V3', 'V5.03'], a: 'An isolation boundary you can prove, sized by sensitivity and failure behaviour, paid for with fixed cost.', l: [['V5.03 §3', '/problem/cell-execution#cell-3'], ['§9', '/problem/cell-execution#cell-9']] },
  { t: 'Cell routing and affinity', v: ['V5.03', 'V5.04'], a: 'A conversation stays in the cell that owns its state. Cross-cell needs go through narrow approved APIs.', l: [['V5.03 §11', '/problem/cell-execution#cell-11'], ['V5.04 §17', '/problem/gateway-routing#gw-17']] },
  { t: 'API gateway vs BFF vs router', v: ['V5.04'], a: 'Perimeter, session and contract, and cell choice are three different jobs.', l: [['V5.04 §3', '/problem/gateway-routing#gw-3']] },
  { t: 'Authentication and authorization', v: ['V5.04', 'V5.05'], a: 'OIDC says who, OAuth2 delegates, a JWT proves itself, RBAC and ABAC decide per resource. Recheck at answer time.', l: [['V5.04 §6', '/problem/gateway-routing#gw-6']] },
  { t: 'Rate limiting vs admission control', v: ['V5.04'], a: 'Admission is token-aware: estimate cost, check quota and cell health, then accept, queue, degrade or reject.', l: [['V5.04 §10', '/problem/gateway-routing#gw-10'], ['§13', '/problem/gateway-routing#gw-13']] },
  { t: 'Streaming and deadlines', v: ['V5.04'], a: 'SSE with event IDs for a one-way text answer; an absolute deadline travels through every hop.', l: [['V5.04 §21', '/problem/gateway-routing#gw-21'], ['§26', '/problem/gateway-routing#gw-26']] },
  { t: 'Federated RAG', v: ['V3', 'V5.05'], a: 'Domain-owned knowledge, shared standards, one gateway. Query only the bases the router and policy allow.', l: [['V5.05 §2', '/problem/federated-rag#fr-2'], ['V3 ch.6', '/problem/6']] },
  { t: 'Hybrid search, RRF, reranking', v: ['V5.05'], a: 'Keyword for exact codes, vector for meaning, merged by rank (1 over k plus rank), then a reranker reads query and passage together.', l: [['V5.05 §21-23', '/problem/federated-rag#fr-21']] },
  { t: 'Document-level authorization', v: ['V5.05', 'V5.06'], a: 'Pre-filter inside the search, recheck authoritatively at answer time, key caches by permission scope.', l: [['V5.05 §25-26', '/problem/federated-rag#fr-25'], ['§29', '/problem/federated-rag#fr-29']] },
  { t: 'RAG evaluation', v: ['V3', 'V5.05'], a: 'Golden datasets per domain; recall, precision, reciprocal rank, citation correctness and groundedness as release gates.', l: [['V5.05 §37', '/problem/federated-rag#fr-37'], ['V3 ch.10', '/problem/10']] },
  { t: 'MCP tools and risky writes', v: ['V3', 'V5.02', 'V5.03'], a: 'Tools pinned at a reviewed revision, writes need approval bound to payload hash, idempotency and reconciliation.', l: [['V3 ch.7', '/problem/7'], ['V5.03 §34', '/problem/cell-execution#cell-34']] },
  { t: 'Multi-LLM and model routing', v: ['V3', 'V5.02', 'V5.04'], a: 'Available is not approved. Route to the cheapest approved model that meets security and accuracy gates.', l: [['V3 ch.8', '/problem/8'], ['V5.04 §31', '/problem/gateway-routing#gw-31']] },
  { t: 'Ingestion pipeline consistency', v: ['V5.06'], a: 'Outbox for atomic state plus event, idempotent stages, fencing against stale workers, DLQ and reconciliation.', l: [['V5.06 §14-18', '/problem/knowledge-ingestion#ing-14']] },
  { t: 'Versioning, ACL sync and deletion', v: ['V5.05', 'V5.06'], a: 'Immutable versions with effective dates, permissions synced apart from content, atomic publication, erasure proven by a ledger.', l: [['V5.06 §26-29', '/problem/knowledge-ingestion#ing-26'], ['V5.05 §30', '/problem/federated-rag#fr-30']] },
  { t: 'Observability and SLOs', v: ['V3', 'V5.03', 'V5.04', 'V5.05'], a: 'Telemetry without confidential content, per-cell and per-stage SLOs, and an audit record for every decision.', l: [['V3 ch.11', '/problem/11'], ['V5.04 §32', '/problem/gateway-routing#gw-32']] },
  { t: 'Resilience and disaster recovery', v: ['V3', 'V5.03', 'V5.05', 'V5.06'], a: 'Fail closed on security, degrade on convenience, reconcile the uncertain. Plan failback as carefully as failover.', l: [['V3 ch.12', '/problem/12'], ['V5.03 §35', '/problem/cell-execution#cell-35']] },
  { t: 'Capacity and cost', v: ['V5.02', 'V5.03', 'V5.04', 'V5.06'], a: 'Derive peak load from users, then tokens per minute, then leases and replicas. Cells and OCR cost real money.', l: [['V5.03 §28', '/problem/cell-execution#cell-28'], ['V5.06 §43', '/problem/knowledge-ingestion#ing-43']] },
  { t: 'Trade-offs and decision records', v: ['V3', 'V5.02', 'V5.03', 'V5.04', 'V5.05', 'V5.06'], a: 'Every version ends with trade-offs, ADR status and acceptance criteria. All decisions are still proposals.', l: [['V3 ch.17', '/problem/17']] },
];

// What is actually used, and where it first matters.
export const stack = [
  ['React portal', 'Copilot UI, streaming answers, admin consoles', 'V3, V5.04', 'Never holds a raw token; the BFF owns the session.'],
  ['API gateway and WAF', 'Perimeter, token validation, coarse limits', 'V5.04', 'Do the cheap checks first; it does not decide business authorization.'],
  ['Java Spring Boot', 'BFF, router, gateways, ingestion services', 'V5.03, V5.04, V5.06', 'Modular first; split only on evidence.'],
  ['Spring AI and Python LangGraph', 'Simple flows and bounded agentic workflows', 'V5.03, V5.05', 'LangGraph for durable checkpoints and multi-step control.'],
  ['OIDC, OAuth2, JWT, mTLS', 'Identity, delegated access, service-to-service trust', 'V5.04', 'Workload identity plus short-lived, audience-specific tokens.'],
  ['PostgreSQL', 'Control plane data, cell state, ledgers, document metadata', 'V5.02, V5.03, V5.06', 'One logical database per concern, not a free-for-all.'],
  ['Kafka', 'Config notifications, usage events, ingestion events', 'V5.02, V5.06', 'Notifies; pull and polling cover missed messages.'],
  ['OpenSearch (candidate)', 'Hybrid keyword plus vector retrieval', 'V5.05', 'Alternatives compared: pgvector, Qdrant, Milvus, a managed service, FAISS.'],
  ['Artifact store and KMS', 'Immutable signed configuration bundles', 'V5.02', 'Cells verify a signature and expiry before use.'],
  ['Kubernetes', 'Cell isolation, autoscaling, disruption budgets, multi-AZ', 'V5.03', 'Scale on queue depth, in-flight work and token rate, not CPU alone.'],
  ['OCR and document parsers', 'Scans, PDF, Word, Excel to one normalized model', 'V5.06', 'OCR only where needed; low confidence goes to review.'],
];

export const requestPath = [
  ['V5.04', 'Browser to BFF', 'Session cookie reaches the gateway, token validated, coarse limits applied, conversation ownership and idempotency key set.'],
  ['V5.04', 'Admission', 'Router resolves the domain, estimates token cost, checks quota and cell health, sets an absolute deadline.'],
  ['V5.03', 'Route to the cell', 'The owning cell is chosen with a short-lived, audience-specific identity; the simplest eligible strategy is picked.'],
  ['V5.02', 'Local policy', 'The cell reads its signed, unexpired snapshot; the manifest records the exact config, prompt and policy revisions.'],
  ['V5.05', 'Retrieval', 'G02 pre-filters by permission, merges keyword and vector results, reranks, and checks each passage is allowed and effective.'],
  ['V3', 'Live data', 'G03 calls the business service for exact figures, computed by deterministic code rather than guessed by the model.'],
  ['V5.02', 'Generation', 'G04 uses an approved model profile and spends from a local quota lease.'],
  ['V3', 'Verify and release', 'Claims checked against citations, numbers against the calculator, output against data-loss rules; abstain if evidence is missing.'],
  ['V5.04', 'Stream', 'Released answer streams over SSE with resumable event IDs.'],
  ['V5.02', 'Audit and settle', 'Usage settled against the lease, telemetry emitted without confidential content, audit record stored.'],
];

export const documentPath = [
  ['V5.06', 'Discover', 'Delta query or change token finds the change; metadata and an outbox event are written in one transaction.'],
  ['V5.06', 'Acquire', 'A worker takes the event idempotently with a fence token and downloads to quarantine; type and malware checks run.'],
  ['V5.06', 'Parse', 'OCR only for scans; everything becomes a normalized document with headings, tables, dates and inherited ACL.'],
  ['V5.05', 'Chunk and embed', 'Structure-aware chunks, deduplicated, embedded with the current embedding profile.'],
  ['V5.06', 'Map permissions', 'Source groups map to enterprise identities; the ACL version is recorded separately from content.'],
  ['V5.06', 'Publish atomically', 'The publication pointer flips only when every chunk is written and validated; older versions stay as history.'],
  ['V5.06', 'Change access', 'A revocation changes only the ACL; retrieval notices and the answer path rechecks anyway.'],
  ['V5.06', 'Delete', 'A ledger tracks removal from chunks, embeddings, indexes, caches and backups; reconciliation proves it.'],
];

export const failures = [
  ['Control plane down', 'Cells keep working on valid, unexpired policy; sensitive writes stop.', 'V5.02'],
  ['Kafka down', 'Cells poll for desired state; the outbox retains events.', 'V5.02, V5.06'],
  ['One cell fails', 'Other cells carry on; data is never quietly moved to another cell.', 'V5.03'],
  ['Provider limit or outage', 'Circuit breaker, bounded retry with jitter, an approved fallback only.', 'V5.04'],
  ['Tool call times out', 'Look up status and reconcile; never repeat the write blindly.', 'V5.03'],
  ['Search unavailable', 'Abstain or escalate; never unrestricted search or model memory as policy.', 'V5.05'],
  ['Stale worker', 'Fencing rejects its write so it cannot overwrite a newer version.', 'V5.06'],
  ['Partial indexing', 'The new version stays invisible until the set is complete.', 'V5.06'],
];

export const numbers = [
  ['100,000', 'registered users; 30% active daily, 10 queries each'],
  ['300,000', 'requests a day, about 8.3 per second average and 41.7 at 5x peak'],
  ['about 23M', 'raw tokens per minute at peak, against a 21.6M allocatable quota'],
  ['99.99%', 'target API availability; eight 99.99% dependencies in a chain give about 99.92%'],
  ['30 min / 5 min', 'illustrative recovery time and recovery point'],
  ['500 / 100', 'default chunk size and overlap in tokens; RRF constant about 60'],
  ['about 286 h', 'backfill of 2.4B tokens at 140K effective tokens per minute'],
  ['35 / 65', 'V3 decision records, and the wider V5 catalogue; all proposed'],
];

export const drill = [
  ['Why a control plane, and why not on the request path?', 'Governance must be consistent and auditable, but a central call per request adds latency and a global failure point. So it publishes signed snapshots, events and leases that cells apply locally.'],
  ['How do you roll back safely?', 'Configuration is immutable and versioned. Rollback restores safe preferences but keeps emergency revocations, and kill switches exist from model to platform level.'],
  ['Why quota leases?', 'Cells spend from bounded, expiring local counters, reserve estimated tokens and settle afterwards. No central check per call, and unknown usage is never treated as zero.'],
  ['What makes a cell real?', 'Its own runtime, state, credentials, network rules and capacity, proven by negative security tests and fault injection, not by a namespace name.'],
  ['What is the difference between gateway, BFF and router?', 'The gateway guards the perimeter, the BFF owns the browser session and API contract, and the router picks domain, cell and strategy after admission checks.'],
  ['Is a valid JWT enough?', 'No. It proves identity and integrity. Each resource and action still needs an RBAC and ABAC decision, rechecked near the data.'],
  ['How does retrieval stay permission-safe?', 'Pre-filter inside the search, recheck authoritatively at answer time, scope caches by cell, domain and knowledge base, and treat retrieved text as data, never instructions.'],
  ['What if the search service is down?', 'Abstain or escalate. Availability fallback must not become a security fallback.'],
  ['How do you stop a half-indexed document being served?', 'Atomic publication: a pointer flips only when the whole version is complete, validated and authorized.'],
  ['How do you prove a document was deleted?', 'Track every derivative in a deletion ledger (chunks, embeddings, indexes, caches, backups) and verify with reconciliation.'],
  ['How do you change the embedding model?', 'Build a new index beside the old one and switch by alias. Never mix vector spaces.'],
  ['What is the one-line design principle?', 'Centralize governance, distribute execution, isolate failures, and never let convenience weaken security.'],
];

export const sections = [
  ['ev-glance', 'The whole thing at a glance'],
  ['ev-map', 'Architecture map'],
  ['ev-versions', 'What changed in each version'],
  ['ev-topics', 'Most-asked topics'],
  ['ev-lens', 'Topics through an architect\'s lens'],
  ['ev-request', 'One request, end to end'],
  ['ev-document', 'One document, end to end'],
  ['ev-stack', 'What is used in the system'],
  ['ev-failures', 'When things go wrong'],
  ['ev-numbers', 'Numbers worth remembering'],
  ['ev-drill', 'Interview drill'],
  ['ev-index', 'Section essence index'],
  ['ev-pages', 'Go deeper: version pages'],
];

// The system as clickable blocks for the /problem page. Every most-asked topic sits under exactly one block.
export const explorer = [
  { id: 'experience', name: 'Experience', ver: 'V3, V5.04', what: 'The React copilot. The browser holds a session cookie, never a raw token, and receives released answers as a stream.', topics: ['Streaming and deadlines'] },
  { id: 'entry', name: 'Entry and routing', ver: 'V5.04', what: 'Gateway for the perimeter, BFF for the session and API contract, router for domain, cell and strategy after admission checks.', topics: ['API gateway vs BFF vs router', 'Authentication and authorization', 'Rate limiting vs admission control'] },
  { id: 'cells', name: 'Execution cells', ver: 'V5.03', what: 'Three independent failure and security boundaries: Risk and Compliance, Protection, Support and Feedback. Each owns its state, credentials and capacity.', topics: ['Cells and blast radius', 'Cell routing and affinity', 'Capacity and cost'] },
  { id: 'rag', name: 'G02 RAG and knowledge', ver: 'V5.05', what: 'Evidence the caller may see, from six domain-owned knowledge bases, through hybrid search with permission checks on every answer.', topics: ['Federated RAG', 'Hybrid search, RRF, reranking', 'Document-level authorization'] },
  { id: 'mcp', name: 'G03 MCP tools', ver: 'V3, V5.03', what: 'Business actions behind reviewed tools. Reads are cheap; writes need approval, idempotency and reconciliation.', topics: ['MCP tools and risky writes'] },
  { id: 'llm', name: 'G04 LLM', ver: 'V3, V5.04', what: 'Approved model profiles chosen from a local snapshot, spending from a local quota lease.', topics: ['Multi-LLM and model routing'] },
  { id: 'ingest', name: 'Ingestion', ver: 'V5.06', what: 'The offline half of RAG: connectors, events, quarantine, OCR, versions, permissions and provable deletion.', topics: ['Ingestion pipeline consistency', 'Versioning, ACL sync and deletion'] },
  { id: 'control', name: 'Control plane', ver: 'V5.02', what: 'Registries, policy, approved configuration and quota leases published as signed snapshots. Never on the request path.', topics: ['Control plane vs data plane', 'Policy: PAP, PDP, PIP, PEP', 'Safe configuration change', 'Quota without a bottleneck'] },
  { id: 'cross', name: 'Across everything', ver: 'V3 to V5.06', what: 'Quality, visibility, recovery and the honest list of trade-offs that every layer shares.', topics: ['RAG evaluation', 'Observability and SLOs', 'Resilience and disaster recovery', 'Trade-offs and decision records'] },
];

// The topics to learn first, in order, each with the sentence to say.
export const essentials = [
  ['Control plane vs data plane', 'A control plane decides and distributes; the data plane executes. The request path never calls head office.'],
  ['Cells and blast radius', 'A cell is a proven security and failure boundary, not a namespace. Three balances isolation against fixed cost.'],
  ['API gateway vs BFF vs router', 'Perimeter, session and contract, and cell choice are three jobs. Admission is token-aware.'],
  ['Authentication and authorization', 'A valid JWT is not permission. Check each resource and action, and recheck near the data.'],
  ['Federated RAG', 'Domain-owned knowledge, shared standards, one gateway. Similarity finds candidates; it never grants access.'],
  ['Ingestion pipeline consistency', 'Outbox, idempotent stages, fencing and atomic publication, so a half-written version is never visible.'],
  ['Resilience and disaster recovery', 'Fail closed on security, degrade on convenience, reconcile whatever is uncertain.'],
  ['Trade-offs and decision records', 'Everything here is a proposal with illustrative numbers. Production approval needs evidence.'],
];

export const routes = [
  { name: '30 minutes', for: 'The night before', steps: [['The map and the formula', '/problem/evolution#ev-glance'], ['What changed in each version', '/problem/evolution#ev-versions'], ['The most-asked topics', '/problem/evolution#ev-topics'], ['Interview drill', '/problem/evolution#ev-drill']] },
  { name: '2 hours', for: 'A week to go', steps: [['Read the story', '/problem/story'], ['One request, one document', '/problem/evolution#ev-request'], ['Every section in one line', '/problem/evolution#ev-index'], ['Failures and numbers', '/problem/evolution#ev-failures']] },
  { name: 'Deep dive', for: 'Full preparation', steps: [['V3 design and decisions', '/problem/overview'], ['V5.02 control plane', '/problem/control-plane'], ['V5.03 to V5.04 cells and entry', '/problem/cell-execution'], ['V5.05 to V5.06 knowledge', '/problem/federated-rag']] },
];
