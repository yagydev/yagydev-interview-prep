// Architect's view for each KisaanMela story chapter: the scale, the room in the memory palace,
// the crisis in one line, constraints, decisions (ADR style), proof metrics and follow-up questions.
export const ACTS = [
  { name: 'Act I · Build and scale the platform', ids: ['1', '2', '3', '4', '5'], color: '#5ec8f2' },
  { name: 'Act II · Add AI that farmers can trust', ids: ['6', '7', '8', '9'], color: '#c9a7ff' },
  { name: 'Act III · The team, the code and the client', ids: ['10', '11'], color: '#7ee2a8' },
];

export const STORY_ARCH = {
  '1': {
    icon: '🚪', room: 'Front gate and trading floor', scale: '1 server · 50 farmers',
    crisis: 'Farmers lose two-thirds of the price to middlemen; there is no direct market.',
    takeaway: 'Start with the simplest design that is correct: a modular monolith, one database, clear contracts. Split only when a real problem forces it.',
    nfr: ['Correctness of orders and money over raw speed', 'Small team: one codebase, cheap to run', 'Secure by default: every object checked for ownership'],
    decisions: [
      { d: 'Modular monolith, not microservices', alt: 'Microservices from day one', why: 'One team, unknown domain boundaries; a monolith ships faster and modules can be extracted later.', revisit: 'When teams block each other or parts need different scaling.' },
      { d: 'PostgreSQL with constraints and transactions', alt: 'NoSQL document store', why: 'Orders, lots and payments need strong consistency and relational integrity.', revisit: 'When one writer becomes the bottleneck (Chapter 5).' },
      { d: 'OIDC login with short-lived JWTs and per-object authorisation', alt: 'Session cookies only, role checks only', why: 'Mobile and web clients share one API; ownership checks stop users editing others’ listings.', revisit: 'When partners and agents call on a user’s behalf (Chapter 8).' },
    ],
    metrics: ['p95 API latency for search and order', 'Zero double-sold lots (lock conflicts handled)', 'Authorisation failures logged and reviewed'],
    followups: [
      { q: 'Why not microservices from the start?', a: 'They add network calls, distributed data and operational load before you know where the boundaries are. I build a modular monolith with clean module interfaces, then extract services when team or scaling pressure justifies it.' },
      { q: 'Two buyers click “buy” on the last lot. What happens?', a: 'The purchase runs in a transaction that locks the lot row, or uses optimistic locking with a version column. The second buyer gets a clear “sold out” response instead of a double sale.' },
      { q: 'How do you stop a user editing someone else’s listing?', a: 'Authentication proves who they are; every write also checks that the listing’s owner ID matches the token’s subject, enforced in the service layer, not only the UI.' },
    ],
  },
  '2': {
    icon: '🏪', room: 'Trading floor at rush hour', scale: '10,000 farmers · 8–10 am peak',
    crisis: 'A TV story brings 10,000 sign-ups; the single server hits 100% CPU every morning.',
    takeaway: 'Scale out, not up: stateless services, caching for reads, and a gateway that protects the system from abuse.',
    nfr: ['Survive a 20× morning peak', 'Prices must look fresh to the farmer who changed them', 'Honest heavy users must not be blocked'],
    decisions: [
      { d: 'Stateless app behind a load balancer with autoscaling', alt: 'Bigger single server', why: 'Vertical scaling hits a ceiling and is a single point of failure; stateless copies scale and survive instance loss.', revisit: 'When the database, not the app, becomes the limit.' },
      { d: 'Cache-aside in Redis with TTL, plus read replicas', alt: 'Query the primary for everything', why: 'Most traffic is reads of the same prices; caching removes repeated load.', revisit: 'If stale data causes real harm; then delete keys on write and read-your-writes.' },
      { d: 'API gateway with token-bucket rate limits and WAF', alt: 'Rate limiting inside each service', why: 'One consistent place to stop scrapers and abuse before they reach services.', revisit: 'When per-tenant limits are needed (Chapter 5).' },
    ],
    metrics: ['p95 latency at peak versus normal', 'Cache hit ratio and replica lag', 'Share of 429 responses by client'],
    followups: [
      { q: 'How do you avoid farmers seeing stale prices?', a: 'Delete the cache key when a price changes, route that farmer’s reads to the primary for a short time (read-your-writes), and keep TTLs short for volatile data.' },
      { q: 'What is a cache stampede and how do you prevent it?', a: 'Many requests miss at once when a hot key expires and all hit the database. Prevent with request coalescing, jittered TTLs and refreshing hot keys before expiry.' },
      { q: 'Why is “stateless” so important?', a: 'Any instance can serve any request, so you can add, remove or replace instances freely; sessions live in Redis or tokens instead of server memory.' },
    ],
  },
  '3': {
    icon: '🚚', room: 'Loading dock with conveyor belts', scale: 'Payments, trucks, SMS · thousands of orders/hour',
    crisis: 'A slow SMS provider blocks every order, and app retries charge buyers twice.',
    takeaway: 'Make slow work asynchronous, make every handler idempotent, and keep data consistent across services with outbox and sagas.',
    nfr: ['Never charge twice', 'Orders accepted even when a partner is slow', 'Per-order event ordering'],
    decisions: [
      { d: 'Queue the slow side effects (SMS, analytics)', alt: 'Do everything in one request', why: 'The order request only does what the buyer must wait for; the rest is retried by workers.', revisit: 'If users need instant confirmation of a side effect.' },
      { d: 'Kafka keyed by order ID, with transactional outbox', alt: 'Publish events directly after the DB commit', why: 'Ordering per order and no lost events: the event is written in the same transaction as the order.', revisit: 'If volume is small enough for a simpler queue.' },
      { d: 'Orchestrated saga for pay → book truck → notify', alt: 'Distributed transaction (2PC)', why: '2PC does not work across external partners; compensations (refund, cancel truck) are explicit and visible.', revisit: 'For flows with only two local steps, choreography is enough.' },
    ],
    metrics: ['Duplicate charge count (target zero)', 'Consumer lag and dead-letter queue size', 'Saga completion and compensation rate'],
    followups: [
      { q: 'How do you stop double charges on retries?', a: 'Clients send an Idempotency-Key; the payment service stores key, request hash and result, so a retry returns the stored result instead of charging again. Consumers also de-duplicate by event ID.' },
      { q: 'Why a saga instead of a distributed transaction?', a: 'Services own separate databases and partners are external, so locking all of them is impossible. A saga runs local transactions with compensating actions when a later step fails.' },
      { q: 'What does the outbox actually solve?', a: 'The dual write: saving the order and publishing the event are separate. Writing the event to an outbox table in the same transaction, then relaying it, means the event cannot be lost.' },
    ],
  },
  '4': {
    icon: '🚨', room: 'Generator room and fire-alarm panel', scale: 'Diwali week · first major outage',
    crisis: 'One partner API slows to 30 seconds and the whole platform, even login, goes down.',
    takeaway: 'Design for failure: bound every dependency, see everything, and release in small reversible steps.',
    nfr: ['A failing partner must degrade one feature, not the platform', 'Find the cause of an incident in minutes', 'Releases reversible in one step'],
    decisions: [
      { d: 'Timeouts, circuit breakers and bulkheads per dependency', alt: 'Default client settings', why: 'Default timeouts are long or infinite; isolation stops one slow call exhausting all threads.', revisit: 'Tune thresholds from real latency data.' },
      { d: 'OpenTelemetry traces, metrics and logs with SLO alerts', alt: 'Logs only, CPU alerts', why: 'Traces show which hop is slow; SLO alerts fire on user pain, not machine noise.', revisit: 'Sample traces when volume and cost grow.' },
      { d: 'Canary releases with feature flags and automatic rollback', alt: 'Big-bang deploys', why: 'Problems hit a small share of users and roll back without a redeploy.', revisit: 'Needs good metrics to judge the canary.' },
    ],
    metrics: ['SLO: availability and p95 latency per user journey', 'Mean time to detect and to recover', 'Change failure rate of releases'],
    followups: [
      { q: 'Explain a circuit breaker in one minute.', a: 'It tracks failures to a dependency; after a threshold it opens and fails fast or serves a fallback, then after a cooldown lets a few trial calls through and closes again if they succeed.' },
      { q: 'When are retries dangerous?', a: 'When they are uncapped or immediate, causing retry storms, or when the operation is not idempotent. Use capped exponential backoff with jitter, and only retry safe operations.' },
      { q: 'What would you alert on?', a: 'Symptoms users feel: error rate and latency against SLOs per journey, with burn-rate alerts, rather than CPU or memory, which go on dashboards.' },
    ],
  },
  '5': {
    icon: '🗺️', room: 'Warehouse branches in every state', scale: '18 states · millions of users',
    crisis: 'National growth needs managed infrastructure, disaster recovery and isolated tenants.',
    takeaway: 'Use managed cloud building blocks, plan for zone and region failure, partition data, and make tenant isolation impossible to forget.',
    nfr: ['RTO and RPO agreed per service', 'Tenant data never mixes', 'Data residency for government tenants'],
    decisions: [
      { d: 'Multi-AZ by default; active-passive DR for core, later active-active', alt: 'Single AZ', why: 'Zone failures are common; region failure needs an agreed RTO/RPO and drills.', revisit: 'Active-active only for journeys that justify the cost.' },
      { d: 'Shard orders by state', alt: 'One bigger database', why: 'Writes scale with states; most queries stay within one state.', revisit: 'Cross-state analytics move to a warehouse.' },
      { d: 'Pooled multi-tenancy with row-level security; silo for large government tenants', alt: 'Separate stack for everyone', why: 'Pooling is cheap; silo gives isolation and residency where contracts demand it.', revisit: 'When a tenant’s scale or compliance needs change.' },
    ],
    metrics: ['RTO/RPO achieved in failover drills', 'Shard hotspots and skew', 'Zero cross-tenant access findings in tests'],
    followups: [
      { q: 'What are RTO and RPO?', a: 'RTO is how long recovery may take; RPO is how much data you may lose, measured in time. They decide the DR pattern: backups, pilot light, warm standby or active-active.' },
      { q: 'How do you guarantee tenant isolation in a shared database?', a: 'Tenant ID on every row, row-level security enforced by the database, tenant taken from the token not the request body, and automated tests that try cross-tenant access.' },
      { q: 'How do you handle a hot shard?', a: 'Split it further, move large tenants to their own shard, cache hot reads, and choose shard keys that spread load evenly.' },
    ],
  },
  '6': {
    icon: '📚', room: 'Library upstairs with a librarian', scale: '40,000 support calls a month',
    crisis: 'Support is drowning in repetitive questions; a plain LLM invents subsidy amounts.',
    takeaway: 'Ground the model in your own documents with a well-run ingestion pipeline and permission-aware hybrid retrieval.',
    nfr: ['Answers must cite sources', 'Private co-op data visible only to members', 'Hindi, Marathi and voice support'],
    decisions: [
      { d: 'RAG for knowledge, not fine-tuning', alt: 'Fine-tune on policies', why: 'Rules change monthly, answers need citations and permissions; RAG updates by re-indexing.', revisit: 'Fine-tune for language behaviour (Chapter 9).' },
      { d: 'Hybrid search (BM25 + vectors) with reranking', alt: 'Vector search only', why: 'Scheme names and numbers need exact matching; the reranker fixes ordering.', revisit: 'If latency budget is tight, rerank fewer candidates.' },
      { d: 'ACL metadata filtered inside the search', alt: 'Filter after generation', why: 'Filtering later risks leaking private text into the prompt.', revisit: 'Never; sync ACLs when membership changes.' },
    ],
    metrics: ['Recall@5 on the golden set', 'Share of answers with valid citations', 'Deflected support calls per month'],
    followups: [
      { q: 'How do you choose chunk size?', a: 'Start with 300–800 tokens split by structure, with small overlap, then measure recall@k and answer quality on the golden set and adjust; tables stay whole.' },
      { q: 'Why hybrid search for Indian agriculture content?', a: 'Farmers ask about exact scheme names, numbers and crop varieties, which keyword search finds, while paraphrased Hindi and English questions need semantic search.' },
      { q: 'What happens when a circular is updated?', a: 'The pipeline detects the change by hash, re-chunks and re-embeds it, upserts new chunks and deletes the old version’s chunks, with nightly reconciliation.' },
    ],
  },
  '7': {
    icon: '🔍', room: 'Inspector’s desk', scale: 'Live assistant · first safety incident',
    crisis: 'Kisaan Mitra suggests a pesticide dose ten times the label amount.',
    takeaway: 'Nothing ships without evidence: golden-set evaluation in CI, layered guardrails, and cost and latency under control.',
    nfr: ['No unsupported dosage or money claims', 'Cost per answer within budget', 'Time to first token under 2 seconds'],
    decisions: [
      { d: 'Golden set with expert labels as a CI gate', alt: 'Manual spot checks', why: 'Every prompt, model or retrieval change is measured before release.', revisit: 'Grow the set with every production failure.' },
      { d: 'Exact quotes and grounding check for doses and money', alt: 'Trust the model’s wording', why: 'High-risk facts must match the source exactly or be refused.', revisit: 'Extend to any new high-risk topic.' },
      { d: 'Route easy questions to a small model, cache repeats', alt: 'Largest model for everything', why: 'The bill tripled; most questions are simple and repeated.', revisit: 'Check quality per route on the golden set.' },
    ],
    metrics: ['Faithfulness and correctness scores in CI', 'Guardrail block and false-positive rates', 'Cost per answer and p95 time to first token'],
    followups: [
      { q: 'How do you trust an LLM-as-judge?', a: 'Give it a clear rubric, compare its scores with expert labels on a sample, track agreement over time, and use exact checks for anything that can be checked deterministically.' },
      { q: 'Where do the guardrails sit?', a: 'Input checks for injection, PII and topic before retrieval; permission filters in retrieval; grounding, PII and format checks on output; approvals for actions.' },
      { q: 'How did you cut cost without hurting quality?', a: 'Measured cost per feature, routed simple questions to a smaller model, cached repeated answers and prompt prefixes, trimmed context to fewer chunks, and verified on the golden set.' },
    ],
  },
  '8': {
    icon: '🔑', room: 'Errand runner with a key ring', scale: 'Bookings, complaints and insurance claims',
    crisis: 'Farmers want Kisaan Mitra to do things, not just answer: book trucks, raise complaints, file claims.',
    takeaway: 'Use workflows for routine paths and bounded agents for messy ones, with durable state, approvals and least-privilege tools.',
    nfr: ['No action without the farmer’s authority', 'Claims survive network drops and resume', 'Every step traceable for audit'],
    decisions: [
      { d: 'Router plus fixed workflows; agent only for messy cases', alt: 'One general agent for everything', why: 'Routine requests are predictable and cheaper as workflows; agents handle the rest.', revisit: 'Promote common agent paths into workflows.' },
      { d: 'LangGraph with Postgres checkpoints and human approval', alt: 'Simple in-memory agent loop', why: 'Long claims must pause, resume and wait for an officer’s approval.', revisit: 'If a managed agent runtime meets the same needs.' },
      { d: 'MCP servers with OAuth on behalf of the farmer', alt: 'Shared service account keys', why: 'Tools act with the farmer’s own scoped permissions and are reusable across apps.', revisit: 'Add A2A when partners bring their own agents.' },
    ],
    metrics: ['Task success rate on scenario evals', 'Human intervention rate', 'Cost and steps per completed task'],
    followups: [
      { q: 'How do you stop an agent double-booking a truck?', a: 'Idempotent tools with idempotency keys, step and cost limits, confirmation before booking, and checkpoints so a resumed run does not repeat completed steps.' },
      { q: 'Workflow or agent: how do you decide?', a: 'If the steps are known, a workflow; if the next step depends on what is found, an agent, bounded with limits and approvals.' },
      { q: 'How does the agent get permission to act?', a: 'Through OAuth token exchange on behalf of the farmer, with narrow scopes and short lifetimes; tokens stay in the tool layer, never in the prompt.' },
    ],
  },
  '9': {
    icon: '🗣️', room: 'Language school', scale: 'Bhojpuri voice notes · eastern UP and Bihar',
    crisis: 'Speech-to-text fails on Bhojpuri, answers sound stiff, and the router confuses intents.',
    takeaway: 'Fix behaviour with data and small fine-tunes, measure with the right metrics, and keep knowledge in RAG.',
    nfr: ['Understand dialect voice notes', 'Natural, simple language', 'No regression in safety after tuning'],
    decisions: [
      { d: 'Supervised intent classifier with better labels', alt: 'LLM prompt routing only', why: 'A small classifier is fast, cheap and measurable with precision and recall.', revisit: 'Monitor drift and relabel regularly.' },
      { d: 'LoRA adapters per dialect', alt: 'Full fine-tuning', why: 'Much cheaper to train and store, and adapters swap per region.', revisit: 'If quality gaps remain, try larger rank or full tuning.' },
      { d: 'Before/after evaluation including safety', alt: 'Trust training loss', why: 'Fine-tunes can forget or regress; the golden set proves the change.', revisit: 'Repeat on every base-model update.' },
    ],
    metrics: ['Word error rate on dialect audio', 'Intent precision, recall and F1', 'Golden-set quality and safety before vs after'],
    followups: [
      { q: 'Why not fine-tune facts into the model?', a: 'Facts change and need citations and permissions, so they stay in RAG; fine-tuning teaches style, dialect and format.' },
      { q: 'Why is accuracy misleading here?', a: 'With imbalanced classes a model can be highly accurate while missing rare but important cases like fraud; precision and recall per class show the truth.' },
      { q: 'What is LoRA, briefly?', a: 'It freezes the base model and trains small low-rank adapter matrices, so training is cheap and adapters can be swapped per dialect.' },
    ],
  },
  '10': {
    icon: '🛠️', room: 'Workshop in the basement', scale: '60 engineers · 4 languages · 40 legacy services',
    crisis: 'Memory leaks, silent non-rollbacks, frozen event loops and 40 services to modernise.',
    takeaway: 'Know each runtime’s failure modes, and use AI-assisted migration with tests, small changes and gates.',
    nfr: ['Money paths must be correct', 'Services stay responsive under load', 'Modernise without freezing feature work'],
    decisions: [
      { d: 'Java 21 virtual threads for I/O-bound services', alt: 'Bigger thread pools or reactive rewrite', why: 'Simple blocking code with high concurrency and easy debugging.', revisit: 'Watch for pinning and connection-pool limits.' },
      { d: 'Async discipline in FastAPI and Node; CPU work offloaded', alt: 'Mixing blocking calls in async code', why: 'One blocking call freezes every request on that worker or event loop.', revisit: 'Monitor event-loop lag continuously.' },
      { d: 'AI-assisted migration with CLAUDE.md, skills, hooks and small PRs', alt: 'Manual rewrite or big-bang AI change', why: 'Agents handle volume; tests, gates and review keep it safe.', revisit: 'Turn each manual fix into a new automated check.' },
    ],
    metrics: ['Heap and GC health after fixes', 'p95 latency and event-loop lag', 'Hours and defects per migrated service'],
    followups: [
      { q: 'How did you find the memory leak?', a: 'Heap after GC kept climbing, so we took a heap dump, found a static map caching buyer objects forever in the dominator tree, and replaced it with a bounded cache.' },
      { q: 'Why didn’t the refund roll back?', a: 'The @Transactional method was called from inside the same class, bypassing Spring’s proxy, so no transaction existed; calling it through the bean fixed it.' },
      { q: 'How do you keep AI-written code safe?', a: 'Tests first, one service per pull request, hooks running build, tests and scans after edits, no access to secrets or main, and human review of every change.' },
    ],
  },
  '11': {
    icon: '🤝', room: 'Meeting room with the government officer', scale: '2 million farmers · 90 days · client cloud',
    crisis: 'A state department wants Kisaan Mitra for 2 million farmers, in their cloud, in 90 days.',
    takeaway: 'Discover before you build, measure a baseline, start security early, ship a thin slice, and leave the client able to run it.',
    nfr: ['Data stays in the state’s cloud tenancy', 'Measurable reduction in call-centre load', 'Client team owns it after handover'],
    decisions: [
      { d: 'Discover in the call centre before designing', alt: 'Pitch the existing product', why: 'The real pain was different from the brief; shadowing found it.', revisit: 'Re-check with users at every phase.' },
      { d: 'Thin end-to-end slice on real data, measured against a baseline', alt: 'Full build before user contact', why: 'Proves value early and builds trust with the sponsor.', revisit: 'Expand scope only when the metric moves.' },
      { d: 'Deploy in the client’s tenancy with their identity and security review started in week one', alt: 'Run it in our cloud', why: 'Residency and approvals are the longest path; starting early protects the 90 days.', revisit: 'Never skip; plan for it.' },
    ],
    metrics: ['Call-centre volume and handling time versus baseline', 'Answer quality on the client’s golden set', 'Client team running releases independently'],
    followups: [
      { q: 'How do you start a client engagement?', a: 'Shadow users, map the process, agree one measurable outcome and baseline, start data and security access at once, then ship a thin slice on real data.' },
      { q: 'The sponsor wants the biggest model. What do you do?', a: 'Agree on outcomes, then show a benchmark on their data comparing quality, latency and cost; usually a routed design meets the bar for far less.' },
      { q: 'How do you hand over?', a: 'Runbooks, decision records, training and pairing with their engineers, and having them run releases before we leave, with metrics they own.' },
    ],
  },
};
