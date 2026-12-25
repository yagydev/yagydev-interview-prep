## The one-minute version

A bank wants one AI assistant for five departments: Compliance, Risk, Protection, Customer Support and Customer Feedback. Each department has different data, different rules and a different cost of being wrong. The design is a story told in layers, and each layer answers one question the previous layer left open.

- **V3 asks: what is the whole shape?** Four gateways, three execution cells, six knowledge bases, a handful of agents and MCP tool servers, and a control plane above them.
- **V5.02 asks: who sets the rules?** A centralized control plane publishes models, policies, tools and quotas. It is never on the request path.
- **V5.03 asks: where does the work run, and how far can a failure spread?** In execution cells, which are independent failure and security boundaries.
- **V5.04 asks: how does a request get in and find the right cell?** Through the API gateway, a backend-for-frontend (BFF) and a router that checks identity, limits and capacity first.
- **V5.05 asks: how does the assistant find knowledge it is allowed to see?** Federated RAG, where each domain owns its knowledge and permission checks run on every answer.
- **V5.06 asks: how does knowledge get into the index safely and stay correct?** An event-driven ingestion pipeline with versions, permission sync and proper deletion.

The formula that ties it together: **centralize governance, distribute execution, isolate failures, and never let convenience weaken security.**

```mermaid
flowchart TB
    CP["Control plane: registries, policy, approvals, signed config, quota leases"]
    CP -. signed snapshots and leases .-> A["Cell A: Compliance + Risk"]
    CP -. signed snapshots and leases .-> B["Cell B: Protection"]
    CP -. signed snapshots and leases .-> C["Cell C: Support + Feedback"]
    U["Employees in the Banking Copilot"] --> G1["G01 API gateway + BFF + router"]
    G1 --> A
    G1 --> B
    G1 --> C
    A --> G2["G02 RAG"]
    A --> G3["G03 MCP"]
    A --> G4["G04 LLM"]
    ING["Ingestion pipeline"] --> G2
```

## Chapter 1 · The cast and the problem (Enterprise AI Platform V3)

Picture a large bank. Compliance needs current regulatory policy and evidence. Risk needs exposure and risk status, with exact numbers. Protection investigates fraud and security cases. Support answers customers and resolves complaints. Feedback turns surveys and complaints into trends. Everyone wants "the AI assistant", but the rules differ sharply: Protection data must never reach an unapproved external model, Risk tools must not become reachable from other departments by accident, and a Feedback batch job must not slow down a live support agent.

V3 starts by saying what the assistant is **not**: not a replacement for the core banking system, not an autonomous credit or fraud decider, not a tool with broad cross-domain access, and not an unrestricted agent. The goal is a governed staff assistant that answers knowledge questions, reads live business data and performs approved actions.

**The inventory, in plain words**

| Piece | Count | Meaning |
|---|---|---|
| Control plane | 1 | One governance model, deployed for high availability |
| Execution cells | 3 | A: Risk and Compliance. B: Protection. C: Support and Feedback |
| Gateways | 4 | API (G01), RAG (G02), MCP (G03), LLM (G04). These are functions, not four mandatory network hops |
| Knowledge bases | 6 | Five domains plus shared enterprise knowledge. Six logical bases are not six mandatory databases |
| Agents | 5 | Logical domain roles, not five services |
| MCP servers | 5 or more | Grouped by capability and trust boundary |

**Twelve layers, each with one job.** Business, experience, perimeter, security, routing, execution, inter-cell exchange, release, control plane, ingestion, quality and infrastructure. The key idea is separation of duties: request entry, the authoritative access check, the business action and the release of an answer are four different responsibilities. Screening input is not authorization, and a signed-in user still needs a policy decision for every resource and action.

**The memory aid:** API is Access. RAG is Knowledge. MCP is Business Action. LLM is Intelligence. Orchestration chooses a path, policy authorizes each step and verification decides what may be released.

**Honesty built in.** All 35 V3 decisions are marked *proposed*, numbers are illustrative, and open questions are listed: how many cells, how to reuse the existing Risk solution through an anti-corruption adapter, which cloud and models, and what the real workload is. It is a design for review, not a certified system.

## Chapter 2 · Act one: who sets the rules? (V5.02 Centralized AI control plane)

**The problem.** If every application hardcodes its own rules, you get duplicated governance, inconsistent answers, slow upgrades, runaway cost and an audit nightmare. And if one central service approves every request, you get a bottleneck and a global outage waiting to happen.

**The idea: head office and branches.** The control plane is head office. It decides policy, which models are approved, which tools exist and how much each department may spend. The data plane is the branches, which do the real work: inference, retrieval, tool calls. A normal user request never travels to head office. Head office sends down **signed snapshots, events and bounded leases**, and the branches apply them locally.

**Eighteen logical components, not eighteen microservices.** Registries for domains, models, RAG, MCP, agents, prompts, workflows, policies and evaluations. Then a configuration manager, approval manager, policy compiler, publisher, quota coordinator, budget manager, cell registry, audit manager and incident manager. Start as one modular application and split out only the quota coordinator and configuration distribution if scale or availability demands it.

**Registries are catalogues, not permissions.** A domain registry entry says who owns a domain, which cell runs it and what it may use. It does not grant access. The model registry separates *available* from *approved*: a model passes security and residency review, then domain evaluation, then approval. A RAG registry entry records the embedding model, so a new embedding model means a new, compatible index and never a mix of vector spaces. An MCP registry pins each tool at a reviewed revision; a newly discovered tool is quarantined, and write tools need approval, idempotency and reconciliation. An agent registry is a capability contract with step, token and deadline limits.

**Immutable execution manifests.** At the start of each request, the exact configuration, agent, prompt, workflow and policy revisions are recorded. Months later you can say precisely which versions produced an answer.

**Policy: author centrally, decide locally.** Four parts: the administration point (authoring and publishing), the decision point (local decision), the information point (trusted attributes) and the enforcement point (at the gateway or service). Each stage has its own control: authentication at the gateway, data-loss checks on input, document permissions in RAG, tool access in MCP, model and region in the LLM gateway, leakage checks on output. Emergency deny wins first, and the default is deny.

**Changes are never edited live.** A change moves from draft to validation, approval (maker-checker, with the approver signing off an exact artifact hash), publishing, canary and finally active. Risk-tiered approval means a label change is light, a provider change needs security and model-risk review, and a consequential tool needs business-risk sign-off too.

**Distribution: push and pull together.** Push alone misses messages and pull alone is slow, so Kafka only *notifies*, signed bundles are pulled from an immutable artifact store, and conditional polling catches any missed event.

**Rollback never lifts a revocation.** If version 43 turned on an expensive model and an incident revoked a model, version 44 restores the safe preferences but keeps the revocation. Kill switches exist at every level: model, MCP server, tool, agent, domain, cell and, as a last resort, the platform. Disable is fast; re-enabling needs stronger approval.

**Quota without a bottleneck.** Three cells share one provider quota, arranged as a hierarchy from enterprise to provider pool, cell, domain, agent and user, with a separate batch sub-quota so Feedback jobs cannot starve live work. Asking a central service on every inference adds latency and a single point of failure. Instead the coordinator hands out **bounded, expiring leases**; cells spend from local counters, reserve estimated tokens, settle after the call and send idempotent usage checkpoints. Unknown usage is never treated as zero.

**When head office is unreachable.** Rule one is fail closed. Cells keep working only with valid, unexpired policy and fresh enough authorization; sensitive writes stop. Different data has different freshness: emergency revocation in seconds, policy snapshots in tens of minutes, quota leases in tens of seconds. Remember the arithmetic: two synchronous 99.99% components in a row give only about 99.98%.

**Release by evidence.** A cheaper model is not released because it is technically valid. It must pass golden-dataset, accuracy, citation, cost and regression gates, and one critical policy violation blocks it even with a 50% saving.

**The trade-offs.** Central governance gives consistency but creates a high-impact trust boundary, so it gets MFA, maker-checker, signed artifacts and KMS-held keys. Local policy gives speed but raises a freshness question. Leases avoid a central coordinator but can strand capacity. Not all metadata needs strong consistency: configuration approval and quota grants do, propagation and dashboards do not.

## Chapter 3 · Act two: where does the work run? (V5.03 Cell-based execution)

**The problem.** In a traditional shared platform, one noisy neighbour, one bad deployment or one compromised credential can hurt every department. A bank cannot let a Feedback batch job or a Support bug affect Protection investigations.

**The idea: an execution cell** is an independently managed, bounded environment with its own runtime, state, credentials, network rules, capacity and, where required, encryption keys. Three namespaces that share the same database credentials, cache keys and network are not cells; isolation has to be proven with negative security tests and fault injection.

**Why three cells, not five?** The mapping groups domains by sensitivity and failure behaviour: Risk and Compliance in A, Protection alone in B, Support and Feedback in C. Three balances isolation against the fixed cost of each cell. It is a starting count, not a law; if Support grows, split cell C after evaluation.

**Blast radius.** The point of cells is to *quantify* damage. A failure in cell B affects only Protection. Shared dependencies (identity provider, DNS, the gateway tier) are listed honestly because they are correlated failure sources, and each needs its own safeguards.

**Routing and affinity.** The cell router is more than a load balancer: it enforces data and workflow ownership. A Risk conversation that started in cell A must stay in A, because C does not own that state. Cross-cell questions go through approved inter-cell APIs. Support asking whether a customer account has a restriction cannot query Protection's investigation database; it calls a narrow service that returns only permitted fields.

**Inside one cell.** Java Spring Boot handles execution and Spring AI for simple flows; Python LangGraph handles complex bounded workflows, with durable checkpoints. A cell has its own PostgreSQL schemas for conversations, execution state, workflow checkpoints, an MCP operation ledger, approvals and a usage ledger. Kubernetes gives default-deny network policy, namespace quotas and pod disruption budgets across three availability zones.

**Scaling is AI-shaped.** From 100,000 users the design derives peak requests per second and raw tokens per minute, then autoscales on AI signals such as queue depth, in-flight requests and token rate, not CPU alone. Each cell receives its own slice of the quota lease.

**Transactions and recovery.** A tool that moves money or changes a record must survive crashes. The operation is recorded before it runs, state moves through proposed, authorized, executing and succeeded, failed or unknown, and an unknown outcome is reconciled by status lookup, never blindly retried. Disaster recovery covers failover and, just as carefully, *failback*, so two cells never believe they own the same state.

**Cost honesty.** Every cell adds fixed compute, database, search, cache, monitoring and operations cost. The decision is a comparison of that cost with reduced business impact and independent scaling. The rule: do not over-engineer every workload; classification, criticality, capacity and business loss decide where the boundary goes.

## Chapter 4 · Act three: how does a request get in? (V5.04 API gateway, BFF and intelligent routing)

**The problem.** Five teams use the same React copilot, yet their data access, priority, cost and risk differ. One HTTP request might trigger four model calls, five tool calls and three retrievals, so "100 requests" does not mean 100 equal units of work.

**Three roles, not one.** The **API gateway (G01)** authenticates, validates tokens, applies WAF and coarse limits. The **BFF** owns the browser session, the HTTP contract, conversation ownership and streaming. The **intelligent request router** picks the authorized domain, the cell and a bounded strategy. Start as a modular BFF with a routing module; split only when evidence demands it. These are not extra "AI gateway types" and ten deployment groups are not ten single processes.

**Identity, step by step.** OIDC authenticates the person, OAuth2 grants delegated access, a JWT proves its own integrity under trusted issuer keys, and RBAC and ABAC decide the specific action on the specific resource. A valid signature is not bank-wide permission. The browser holds a secure session cookie with the BFF, never a raw token. Between cells, identity travels as workload identity plus a short-lived, audience-specific delegated token; raw tokens are never forwarded to unrelated services, and mTLS protects the hops.

**Four different protections that are often confused.** Rate limiting caps requests over time. Throttling slows them. Concurrency control caps work in flight. **Admission control** is token-aware: before accepting a request it estimates token cost, checks the hierarchical quota and the cell's health, and may queue, degrade or reject. A token bucket explains the burst allowance, and idempotency keys make sure a browser retry never starts a second execution.

**Choosing the route.** The simulator walks through a decision: an authorized Compliance user asks a policy question, the cell is healthy and capacity exists, so the route is cell A with the simplest eligible strategy. Candidate strategies range from a plain RAG answer to bounded agentic workflows and approval-gated actions. The principle is *simplest eligible strategy wins*, and an LLM never makes authorization decisions. Routing can also cut cost, because many requests can use a cheaper approved model once security and accuracy are satisfied.

**Streaming with SSE.** For a text copilot the user sends once and the server streams updates, so server-sent events are the simplest fit, with event IDs for resume. Reconnect cannot guarantee replay unless the server kept authorized events, and nothing sensitive is streamed before it is released. If the user disconnects, safe work is cancelled and any committed operation is reconciled.

**Deadlines, not just timeouts.** An absolute deadline travels with the request so every hop knows how much time is left; a 6-second standard RAG target is split across gateway, retrieval, model and verification. Errors follow a safe contract that never leaks internal detail.

**Correlated failures.** Cell isolation does not remove shared gateway, DNS, identity provider or network risk, so those get multi-AZ pods, bulkheads, bounded retries with jitter, circuit breakers, graceful drain and chaos drills. Availability never justifies unauthorized cross-cell access or unverified high-risk output.

## Chapter 5 · Act four: how does it find knowledge it may see? (V5.05 Enterprise federated RAG)

**The problem.** Five departments, many sources, different owners and classifications. A single central search system would be simple but would concentrate sensitive data and blur ownership. Fully independent systems would duplicate effort and make cross-domain questions impossible.

**Three styles compared.** Centralized RAG is easy but pools risk. Decentralized RAG gives ownership but fragments quality. **Federated RAG** keeps each domain's knowledge where its owner controls it, with shared standards and a common gateway. Six logical knowledge bases, five domains plus shared enterprise, can share infrastructure when isolation requirements allow.

**G02, the RAG gateway.** An agent never talks to the vector database. It calls the local G02, which applies the registry's retrieval configuration, routes to the approved knowledge bases, checks permissions and returns evidence with provenance. A **knowledge-base router** avoids searching all six every time: querying everything is expensive and risky, and "optional" bases are searched only if resource policy explicitly allows.

**Cross-domain questions.** A Risk analyst asks how current KYC policy relates to an approved counterparty methodology. Even inside cell A, Compliance documents that are physically reachable are not automatically authorized. The system retrieves from each domain under that domain's own rules and merges only what is allowed.

**Which type of RAG?** The default is hybrid retrieval, permission-aware, selective reranking and evidence verification. Agentic multi-step retrieval is used only when several steps are truly needed; five agents and ten searches per question is not a goal.

**Retrieval the grown-up way.**
- *Hybrid search* combines keyword search, strong for exact policy codes, with vector search, strong for meaning.
- *Reciprocal rank fusion* merges the rankings: each list contributes 1 divided by (k plus rank), commonly with k around 60.
- *Reranking* has a model read query and passage together to reorder a wide candidate set.
- *HNSW, IVFFlat and exact search* trade recall, speed and memory in different ways.
- *Context packing* fits maybe twelve chunks of about 500 tokens into a window that also needs instructions, history, evidence IDs and an output reserve.

**Security is the heart of this chapter.** Similarity finds candidates; it does not grant access. Document-level authorization is applied by **pre-filtering** inside the search, which is safer than post-filtering that may already have scored forbidden text. If the index was stale at 10:02, authoritative validation still blocks disclosure at answer time. ACLs synchronize separately from content. Retrieved text is data, never instructions: a prompt-injection detector helps but is not complete, and tool permission is decided outside the model. Caches are **permission-aware** and keyed by cell, tenant, domain and knowledge base.

**Time matters.** "Which policy applied on 1 July 2025?" cannot be answered with the latest document. Records distinguish upload date, publication, effective-from and effective-until, approval, superseded status and the business date being asked about.

**Proving it works.** Golden datasets per domain, retrieval metrics (for five relevant passages with four in the top ten, recall at 10 is 80% and precision at 10 is 40%), reciprocal rank and answer metrics such as citation correctness and groundedness, run as release gates.

**Degrading safely.** Availability fallback must never become a security fallback: no unrestricted search when authorization is unavailable and no pretending a general model answer is authoritative policy. When evidence is missing, the system abstains or escalates. Because the vector index is derived data, disaster recovery protects the real assets: originals, immutable versions, lineage, ACL history, the deletion ledger and the embedding configuration. The advice is to start with strong governance, hybrid retrieval, domain ownership and measurable quality, and to add graph RAG, new databases or per-domain agents only when evaluation justifies them.

## Chapter 6 · Act five: how does knowledge get in and stay right? (V5.06 Knowledge ingestion and document lifecycle)

**The problem.** The best retrieval cannot rescue bad ingestion. Sources differ: PDFs, Word, Excel, SharePoint, Google Drive, databases, CRM. Scanned legacy policies have no text layer. Permissions change. Documents get updated while a job is running. Deleted documents must really disappear.

**Where ingestion sits.** It is the offline, asynchronous half of RAG. Governance (policies, standards, registries) is central, but sensitive processing stays domain-owned: Protection data does not move into a shared pipeline for convenience. The code is reused, while deployments, credentials, queues, storage, network and capacity stay separate.

**Getting changes in cheaply.** Downloading 50,000 policies every five minutes is wasteful. Use full sync once, then incremental sync: SharePoint delta queries, Drive change tokens, and change data capture for databases. A source connector registry records onboarding configuration, never raw secrets, and all connectors share one interface.

**Reliable, repeatable stages.** Events flow through Kafka topics. The **transactional outbox** writes the metadata change and the event in one local transaction, so a crash between "saved" and "published" cannot lose a document. **Idempotent ingestion** means three duplicate discovery events create one document, one set of embeddings and one bill. A **lifecycle state machine** moves a document from discovered through acquired, quarantined, validated, parsed, classified, chunked, embedded and indexed, to active; later it can become superseded, blocked and purged, with failures and rejections handled explicitly. **Fencing tokens** stop a slow old worker from overwriting a newer update. Transient errors retry; stuck or inconsistent states go to a **dead-letter queue** and a **reconciliation** job that finds expired leases, missing events, abnormal chunk counts, missing embeddings and cleanup that never finished.

**Processing with suspicion.** Files are validated by content, not extension, and quarantined for malware and size checks before use. OCR only runs on scanned pages, and low-confidence results go to review. Everything is normalized into one document model that keeps headings, pages, table structure, effective dates, footnotes, source version, OCR confidence, ACL inheritance and language. Excel needs special care: flattening a row to "Entity A Corporate 25" loses the headers that give it meaning. Chunking follows structure (500 tokens with 100 overlap as a starting point, tuned per document type). Embeddings are deduplicated and versioned.

**Permissions are a first-class stream.** Source users and groups are mapped to enterprise identities. Content synchronization and **ACL synchronization** are separate: if content stays at version 12 and the ACL moves from 8 to 9 because access was revoked, nothing needs re-embedding, but the permission change must propagate fast.

**Versions and visibility.** Knowledge history is immutable: V1 (January to June) and V2 (July to December) both remain, with effective dates. **Atomic publication** means that if 100 chunks were expected and 80 written before an indexing failure, the version is *not* visible. A publication pointer flips only when the set is complete, validated and authorized.

**Deleting for real.** A right-to-erasure request is more than deleting a row. Derived chunks, embeddings, index entries, caches, replicas and backups all need handling, tracked in a deletion ledger and verified by reconciliation. Re-indexing for a new embedding model builds the new index beside the old one and switches by alias, never mixing vector spaces.

**Capacity, in numbers.** Using an example of 2.4 billion embedding tokens with 200K tokens per minute allocated at 70% utilization (140K effective), the backfill takes about 285.7 hours, roughly 12 days of continuous running or 28.6 ten-hour windows. Queue-based autoscaling follows backlog, not CPU.

**Avoid the traps.** No microservice per stage, no database per file type, no agents for deterministic ETL, no global credentials, no daily full re-index, no ingesting arbitrary public URLs, no unlimited OCR or embedding spend. Start with a modular deterministic pipeline and keep cell boundaries. And never mark a document successful before lifecycle, completeness and security checks pass; eventual consistency is never an excuse for disclosure.

## Chapter 7 · One request, end to end

Asha, a Risk analyst, types a question about a counterparty's exposure and the relevant methodology.

1. **Browser to BFF.** Her session cookie reaches G01. The token is validated and coarse limits apply. The BFF confirms the conversation is hers and attaches an idempotency key.
2. **Admission.** The router resolves her domain, estimates token cost, checks her quota and the cell's health, and sets an absolute deadline.
3. **Route.** Risk lives in cell A, so the request goes there with a short-lived, audience-specific identity. The simplest eligible strategy is chosen: retrieval plus a deterministic exposure calculation.
4. **Local policy.** The cell reads its signed, unexpired policy snapshot. The manifest records which configuration, prompt and policy revisions apply.
5. **Retrieval.** G02 searches the Risk knowledge base with permission pre-filters, merges keyword and vector results with rank fusion, reranks, and checks that each passage is currently allowed and effective.
6. **Live data.** The exposure figure comes from G03 calling the business service, not from an old index. The number is computed by deterministic code, not guessed by the model.
7. **Generation.** G04 picks an approved model profile from its local snapshot, spends from a local quota lease and generates a cited answer.
8. **Verification and release.** Claims are checked against citations, numbers against the calculator and output against data-loss rules. If evidence is missing, the answer abstains or escalates.
9. **Streaming.** The answer streams over SSE only after release checks, with resumable event IDs.
10. **Audit and settle.** Usage is settled against the lease, telemetry is emitted without confidential content, and the audit record is stored.

If she then asks to unblock a restricted account, that would be a write: it needs approval bound to her identity, the resource, the canonical payload hash and a deadline, a fresh authorization check just before execution, an idempotent call and reconciliation if the result is unknown.

## Chapter 8 · One document, end to end

A Compliance policy is updated in SharePoint.

1. A delta query discovers the change. The connector writes the metadata and an outbox event in one transaction.
2. A worker takes the event idempotently, with a fence token, and downloads the file to quarantine.
3. Type and malware checks pass; because it is a scan, OCR runs and low-confidence pages are flagged.
4. The file becomes a normalized document with headings, tables, effective dates and ACL inheritance.
5. It is chunked, deduplicated and embedded with the current embedding profile.
6. Source groups are mapped to enterprise identities and the ACL version is recorded.
7. Only when every chunk is written and validated does the publication pointer flip. The older version remains as history with its effective dates.
8. Later the source revokes access for a group. Only the ACL changes. Retrieval notices the new ACL version, and the answer path rechecks authorization anyway.
9. Eventually a deletion request arrives: the ledger tracks removal from chunks, embeddings, indexes, caches and backups, and reconciliation proves it.

## Chapter 9 · When things go wrong

| What fails | What should happen | What must never happen |
|---|---|---|
| Control plane is down | Cells continue with valid, unexpired policy and fresh authorization; sensitive writes stop | New uncontrolled configuration, or work that needs fresh authorization it cannot get |
| Kafka is down | Cells poll for desired state; the outbox retains events | Assuming every cell received an emergency revocation |
| Config expired | Restrict workloads that depend on it | New execution on expired authorization |
| Quota coordinator is down | Spend only the valid, unexhausted lease | Inventing unlimited capacity |
| Invalid signature | Quarantine the candidate; keep the last valid config | Activating an untrusted artifact |
| One cell fails | Other cells keep working if shared dependencies are healthy | Quietly moving that department's data to another cell |
| Model provider fails or returns 429 | Circuit breaker, bounded retry with jitter, an *approved* fallback | An unapproved fallback endpoint |
| Tool call times out | Look up status, reconcile | Blindly repeating the write |
| Agent crashes | Resume from a durable checkpoint after reauthorizing | Duplicating a side effect |
| Search is unavailable | Abstain or escalate | Unrestricted search, or presenting model memory as policy |
| A worker is slow and stale | Fencing rejects its write | Overwriting a newer version |

The common principle: **fail closed on security, degrade on convenience, and reconcile anything uncertain.**

## Chapter 10 · Concept cheat sheet

| Concept | One line | Lives in |
|---|---|---|
| Control plane vs data plane | Head office decides, branches execute; requests never go to head office | V5.02 |
| Registry | A catalogue of approved things; an entry is not access | V5.02 |
| Maker-checker | One person proposes, another approves the exact artifact | V5.02 |
| Signed immutable config | Versioned, signed bundles with expiry, so cells can verify and recover | V5.02 |
| PAP, PDP, PIP, PEP | Author, decide, supply attributes, enforce | V5.02 |
| Quota lease | Bounded, expiring capacity spent from local counters | V5.02, V5.03 |
| Kill switch | Emergency disable at model, tool, agent, domain, cell or platform level | V5.02 |
| Execution cell | An independent security and failure boundary | V5.03 |
| Blast radius | How far a failure or compromise can spread | V5.03 |
| Cell affinity | A conversation stays in the cell that owns its state | V5.03 |
| Durable workflow state | Checkpoints let an agent resume safely | V5.03 |
| Transaction reconciliation | Unknown outcomes are looked up, not retried blindly | V5.03, V3 |
| API gateway, BFF, router | Perimeter, session and contract, and cell choice are three jobs | V5.04 |
| OIDC, OAuth2, JWT | Who you are, delegated access, a verifiable token | V5.04 |
| Admission control | Token-aware decision to accept, queue, degrade or reject | V5.04 |
| Idempotency key | Retries never start a second execution | V5.04, V5.06 |
| Absolute deadline | Every hop knows the remaining time | V5.04 |
| SSE | Simple one-way streaming with resumable event IDs | V5.04 |
| Federated RAG | Domain-owned knowledge, shared standards, one gateway | V5.05 |
| Hybrid search and RRF | Keyword plus vector, merged by rank | V5.05 |
| Reranking | A model reorders a candidate set by reading query and passage together | V5.05 |
| Pre-filtering | Apply permissions inside the search | V5.05 |
| Permission-aware cache | Cache keys include cell, tenant, domain and knowledge base | V5.05 |
| Temporal RAG | Answer from the version effective at the asked date | V5.05 |
| Abstention | Saying "insufficient evidence" is a valid, safe answer | V3, V5.05 |
| CDC and delta sync | Ingest only what changed | V5.06 |
| Transactional outbox | State change and event commit together | V5.06 |
| Idempotent stage | Duplicates create one result | V5.06 |
| Fencing token | A stale worker cannot overwrite newer work | V5.06 |
| DLQ and reconciliation | Park failures; repair uncertain states | V5.06 |
| Atomic publication | A version is visible only when complete and validated | V5.06 |
| ACL sync | Permissions move separately from content | V5.06 |
| Right to erasure | Delete every derivative and prove it | V5.06 |
| Embedding migration | Build a new index beside the old one and switch by alias | V5.05, V5.06 |

## Chapter 11 · Numbers worth remembering

These are the illustrative figures used throughout the pages. They are teaching numbers, not quotes or measurements.

- **Workload:** 100,000 registered users, 30% active daily, 10 queries each is 300,000 requests a day. Over 10 hours that is about 8.33 requests per second on average and about 41.67 at 5 times peak.
- **Model calls:** 2 calls per request is about 83 calls per second at peak. With an 8-second mean request, about 333 requests are in flight.
- **Tokens and cost:** about 4,600 tokens per call gives roughly 23 million raw tokens per minute at peak. At the example prices, one call is about $0.021 and one request $0.042, so roughly $277,200 a month for inference alone.
- **Quota:** an example 24M tokens-per-minute provider quota with a 10% reserve leaves 21.6M to allocate, against 23M raw peak demand, which is why hierarchical leases and admission control matter.
- **Availability:** eight independent 99.99% dependencies in a chain give about 99.92%. Two give about 99.98%.
- **Freshness:** revocation in seconds, policy snapshots in 15 to 60 minutes, quota leases in 10 to 30 seconds.
- **Targets:** API availability 99.99%, p95 latency about 3 seconds simple, 6 seconds RAG, 15 seconds complex; recovery time 30 minutes and recovery point 5 minutes.
- **Retrieval:** chunks of 400 to 800 tokens (500 with 100 overlap as a default), RRF constant about 60, top-K tuned per domain.
- **Control plane cost:** about $3,500 a month illustrative, valuable for governance, not for being cheap.
- **Ingestion backfill:** 2.4 billion tokens at 140K effective tokens per minute is about 286 hours.
- **Decisions:** 35 proposed V3 decisions; the wider V5 catalogue has 65, with 20 elaborated in the control plane and 26 in the cell, RAG and ingestion chapters. All are still *proposed*.

## Chapter 12 · Say it in the interview

1. "A control plane decides and distributes; the data plane executes. The request path never calls head office."
2. "Configuration is immutable, versioned, approved on an exact hash, signed, canaried and rollback-safe. Rollback never lifts a revocation."
3. "I use quota leases instead of a central check on every inference, and I never treat unknown usage as zero."
4. "A cell is a proven security and failure boundary, not just a namespace. Three cells balance isolation against fixed cost."
5. "Gateway, BFF and router are three jobs. Admission control is token-aware because requests are not equal."
6. "Authentication says who; authorization is checked again for each resource and action. A valid JWT is not permission."
7. "Similarity finds candidates; it never grants access. I pre-filter by permission and recheck at answer time."
8. "Availability fallback must never become a security fallback. If evidence is missing, abstain or escalate."
9. "Ingestion uses an outbox, idempotent stages, fencing and atomic publication, so a half-written version is never visible."
10. "Deletion means every derivative, with a ledger and a reconciliation to prove it."
11. "Fail closed on security, degrade on convenience, reconcile whatever is uncertain."
12. "Everything here is a proposal with illustrative numbers. Production approval needs evidence."
