# Enterprise Architecture — Patterns & Decision Playbook

**L2 | Principal / GenAI Solution Architect | 30-minute revision**  
This is a decision-oriented reference, not a list to memorize. Use with 01, 03 and 04; see 05 for full HLD/LLD, code, math, ADRs and acceptance criteria.

## Decision-first interview method

For each pattern, answer **when would I use it and what problem does it solve?** before giving a definition. Explain: trigger/business impact → decision and placement → mechanism/benefit → when not to use it (alternative or safety limit) → trade-off → measurable validation. Do not assume a more complex pattern is always better.

Hinglish: pehle problem aur failure condition batao; phir pattern kyun choose karoge, kis situation mein nahi, aur kaise prove karoge ki design kaam karta hai.

## 1. Decision framework

For every decision: identify the business failure or risk → establish required SLO/security/consistency → select mechanism and location → explain what it cannot guarantee → define fallback and verification → document ADR/owner. Threat model and workload shape choices. Values in examples are illustrative, not verified bank production data.

## 2. When should you choose each enterprise security control?

| Decision question / triggering condition | Pattern/control and placement | Trade-off / failure behavior | Verification |
|---|---|---|---|
| When is JWT validation insufficient to contain stolen-token access, and how should current permissions be verified? | IdP/MFA, valid issuer/signature/audience/expiry, current authorization | JWT expiry alone cannot guarantee immediate revocation | Reject invalid/audience and revoked access |
| When must service and database boundaries enforce permissions independently of the gateway? | Independent PEP at service and data boundaries, network isolation | Extra checks and policy consistency | Direct request must fail |
| When should ABAC and ACL complement RBAC rather than create more roles? | RBAC + ABAC + resource ACL | Attribute quality/freshness complexity | Department/role/resource negative tests |
| When should policy evaluation move closer to the service, and when must it fail closed? | Central PAP; authorized local PDP, trusted PIP, distributed PEP | Drift/revocation; LKG only approved/fresh; otherwise fail closed | Inject policy dependency outage |
| When are workload identity, mTLS and scoped tokens required? | Workload identity/mTLS, audience-scoped short-lived tokens | Credential lifecycle | Wrong service identity denied |
| When should a RAG ACL prefilter be backed by authoritative candidate authorization? | Trusted tenant/domain, prefilter, authoritative candidate ACL before context | Additional latency, separate namespaces or physical isolation as necessary | Stale index ACL cannot expose content |
| When should an AI agent require tool-level authorization and human approval? | Tool allowlist, scoped credentials, argument authorization, approval | More policy integration | Model cannot grant permission |
| When are prompt detectors insufficient, and where should deterministic controls enforce policy? | Treat prompts/documents/tool results as untrusted; enforce deterministic security outside LLM | Detection imperfect; cannot solely rely on prompt filter | Adversarial retrieval/tool validation |
| When should mandatory guardrail failure block protected execution? | Mandatory fail-closed or approved equivalent | Controlled availability loss | No protected information transfer |
| When should approval and authorization be revalidated before a sensitive action? | Exact-action approval, expiry, version-bound authorization/revalidation | Latency and coordination | Revoke during long workflow |
| When should audit persistence failure block a write instead of allowing asynchronous logging? | Durable audit journal/outbox; refuse operation if required persistence fails | Storage, backpressure, privacy | Audit outage recovery/no unlogged sensitive writes |

Hinglish: security ek gateway check nahi, multiple independent boundaries par enforce hoti hai. PEP guard, PDP decision engine, PIP trusted information, PAP policy administrator.

## 3. When should you choose each traditional resiliency pattern?

### Decision comparison: choosing between overlapping patterns

| Architectural decision | When to use and problem solved | When not / trade-off |
|---|---|---|
| Timeout | Slow/hanging dependency; bound caller waiting and resources | Does not prove remote execution stopped. |
| Retry + backoff/jitter | Transient, safely repeatable error; recover without synchronized retry storm | Don't retry auth/validation errors, persistent outage or unknown write blindly; deadline/cost. |
| Circuit breaker | Sustained health failures or slow dependency; stop calls, contain cascading failures; limited recovery probes | Not substitute for timeout or quota controls; individual transient errors may only need bounded retry. |
| Bulkhead | Shared pool noisy neighbor; isolate threads/semaphores/queues/cells | Reserved resource overhead; not substitute for independent dependency quotas. |
| Fallback | Approved compatible alternative or optional data unavailable | Do not invent success, circumvent mandatory evidence/security or send protected data to ineligible model. |
| Rate limit vs concurrency | Arrival bursts vs active slow/exhausting work | Rate alone cannot protect long-running active work; add admission/backpressure. |
| Admission/backpressure/load shedding | Work cannot safely fit capacity/budget; slow producers or reject/defer optional load | Bounded queues only; assess priority, latency, reservation reconciliation. |
| Idempotency + reconciliation | Duplicate events or ambiguous side effects | Exactly-once transport not exactly-once external effect; original key plus authoritative status. |
| Saga/outbox | Independent service changes and partial failure | Local ACID still required; compensation may not be possible, use forward recovery. |
| Zero Trust + Defense in Depth | Identity/resource boundaries and possibility of bypass | Network trust or JWT alone insufficient. Independent controls must actually protect distinct boundaries. |
| RBAC/ABAC/ACL | Stable role, context, or per-resource rights | Don't grant blanket role access; trusted attributes and freshness required. |
| PEP/PDP/PIP/PAP | Policy change and many service boundaries; enforce/decide/inform/administer independently | Local decision needs freshness, central call adds latency/outage; fail closed if mandatory permission unknown. |
| Cache | Repeated eligible work; lower latency and cost | Permission/version-sensitive caching can leak; do not cache when fresh required. |
| Durable checkpoint | Long-running interruptible workflow | External effect may occur before checkpoint; add idempotency/status/fencing. |
| Cell design and quotas | Noisy-neighbor risk and differing criticality | Higher ops cost, shared dependency may still fail, protect within-cell departments. |
| Model routing | Different quality, cost, capability or availability requirements | Not cheapest-only; approved provider/quality/data restrictions. |
| Quality gate | Semantic failure despite HTTP success | Added latency and false block risk; use authoritative rules for critical decisions. |
| Secure SSE replay | Client disconnect during durable execution | Replay delivery not failed inference; reauthorize and bound retention. |
| Human approval / fail-closed | High-risk action or mandatory control unavailable | Availability loss preferable to unapproved action or protected data leak. |
| HA and DR | Component/AZ vs regional disaster | Redundancy and state replication costs; define/test RTO/RPO rather than assume. |

### Pattern placement and failure mechanisms

| Decision question / triggering condition | Correct pattern | Design and trade-off |
|---|---|---|
| When should you use timeout and deadline propagation to release waiting resources? | Timeout + deadline propagation | Connect/read/execute caps within overall budget. Timeout is not proof remote work stopped. |
| When is bounded retry with backoff and jitter preferable to failover? | Bounded retry + exponential backoff/jitter | Retry safe classified failures; respect Retry-After and deadline. No unlimited or nested retries. |
| When should you use a circuit breaker rather than keep retrying? | Circuit breaker | CLOSED normal, OPEN fast fail, HALF_OPEN limited probes; scope per dependency. |
| When should you use a bulkhead to isolate an unhealthy dependency? | Bulkhead | Separate threads/semaphores, pools, queues and cells; extra reserved capacity. |
| When does approved fallback or graceful degradation solve an optional dependency outage? | Fallback/graceful degradation | Honest partial output only if business rules/security allow. |
| When do arrival-rate and active-concurrency limits solve different overload problems? | Rate/concurrency limit | Arrival frequency distinct from active work; return controlled 429. |
| When should admission control reject or defer requests that cannot meet a budget? | Admission control | Reserve capacity/time/cost; reconcile usage. Reject/defer excess. |
| When should backpressure slow producers rather than grow queues? | Backpressure | Bound buffers and queues, throttle ingestion; monitor lag. |
| When should load shedding preserve critical service capacity? | Load shedding | Shed/defer optional work, preserve critical quota and fair scheduling. |
| When does idempotency prevent duplicate business effects after redelivery? | Idempotency | Stable subject/action/key + canonical payload fingerprint + durable result. Reject conflicting key. |
| When must an uncertain write be reconciled rather than retried? | Status inquiry/reconciliation | Query authoritative record; don't blindly retry. |
| When is Saga plus outbox/inbox needed instead of relying on local ACID alone? | Saga + outbox/inbox | Local ACID, forward recovery or approved compensation; no distributed ACID illusion. |
| When do HA replicas and fault-domain-aware failover protect against AZ loss? | HA replicas, health checks, load balancer, fenced failover | Replicas cost; benchmark capacity after zone loss. |
| When should a worker resume a durable checkpoint instead of restart? | Durable checkpoint and ownership lease | Checkpoint plus idempotency/fencing, not exactly-once alone. |
| When should single-flight and staggered TTL protect an overloaded origin? | Single-flight, stagger TTL/jitter, bounded load | Cache authorization and freshness matter; stale sensitive data denied. |
| When can bounded hedged reads improve tail latency, and what extra load do they create? | Bounded hedged read | Extra load; never hedge side effects without safe contract. |
| When do you need regional DR rather than multi-AZ HA? | DR, backups, approved recovery targets | Define RTO/RPO, restore and failback drills. |

```mermaid
flowchart TD
 A[Authorized request] --> Q[Rate and admission control]
 Q --> B[Bulkhead]
 B --> C{Circuit permits call?}
 C -->|No| F[Approved fallback or controlled rejection]
 C -->|Yes| T[Call within remaining deadline]
 T --> R{Outcome}
 R -->|Success| V[Validate]
 R -->|Safe transient failure| J{Retry budget available?}
 J -->|Yes| W[Backoff and jitter]
 W --> C
 J -->|No| F
 R -->|Ambiguous write| S[Status inquiry and reconcile]
 R -->|Permanent failure| E[Controlled error]
```

## 4. When do distributed data failures require versioning, idempotency or reconciliation?

| Decision question / triggering condition | Decision | Key risk / test |
|---|---|---|
| When do Kafka redeliveries require deterministic operation/chunk identity? | Inbox/event ID, unique job identity, deterministic chunks/upserts, commit after durable handoff | Kill after index write before offset; no duplicates |
| When is partition ordering insufficient without a source revision guard? | Partition by tenant/doc + authoritative revision + CAS active pointer | V2 cannot overwrite V3 |
| When must a deletion tombstone prevent stale work from resurrecting a document? | Durable tombstone, suppress access immediately if required | Stale job must not resurrect content |
| When should current authoritative ACL override stale indexed ACL metadata? | Search prefilter + authoritative candidate permission check, revoke invalid caches | Revoked doc never reaches reranker/model |
| When does a publication barrier prevent inconsistent retrieval? | Staged vector + lexical indexes, publication barrier, forward recovery/compensation | Don't expose partial revision |
| When should a restarted worker process only missing chunks rather than all 100? | Per-chunk manifest/checkpoint, verify existing IDs, retry missing 30, fence stale worker | Embedding result not persisted may need paid repetition |
| When does a new embedding model require a separate blue-green index? | Blue-green model/index pairs, snapshot + watermark, dual apply live changes, shadow/canary | Larger storage/cost; no incompatible embedding space mixing |
| When should you isolate database connections and reconcile an uncertain commit? | Pool isolation, local ACID, operation IDs and outbox | Replica lag and uncertain transaction outcome |
| When is partial hybrid evidence sufficient, and when must RAG abstain? | Parallel independent retrieval, rank fusion/reranking, quality gate and abstention | Partial success does not imply evidence sufficiency |

## 5. When should you route, scale, optimize or bound GenAI execution?

| Decision question / triggering condition | Design decision | Trade-off / measurement |
|---|---|---|
| When should a deterministic API replace an LLM call to improve correctness and cost? | Router chooses deterministic API when sufficient and authorized | Validate intent and data correctness; track strategy mix and cost/success |
| When does approved model failover help, and when should quotas or backoff govern routing? | G04 eligible model routing, circuit and bounded retries, token/concurrency reservation | Provider/data eligibility, model quality and price differences |
| When should adaptive top-K, reranking or compression reduce context cost? | Adaptive top-K, reranking, compression with provenance | Low K misses evidence; high K adds noise/cost; eval recall and grounding |
| When is exact or semantic caching safe given ACL, freshness and collision risks? | Scoped/versioned exact or semantic cache, current access check and invalidation | Stale/collision risk; no cross-tenant reuse without explicit authorization |
| When should execution budgets and checkpoints constrain an expensive agent? | External bounded workflow budgets, checkpoint progress | Potential abstention; track tokens/time/cost |
| When should schema, business and grounding gates trigger bounded regeneration or abstention? | Schema + domain rules + evidence/citations; bounded regeneration | Extra latency/cost; measure false pass and false reject |
| When do execution cells plus intra-cell quotas prevent noisy neighbors? | V5 cells and per-department quotas; reserved critical capacity + safe borrowing | Cell A shares Compliance/Risk; protect within-cell and shared provider/Kafka/DB |
| When should delivery reconnect independently of durable workflow execution? | Durable execution separate from transport, event replay + heartbeat/backpressure | Buffer retention, reauthorization, no unverified high-risk stream |
| When should an approval-required workflow suspend and release compute? | Durable suspension, release compute, exact approval and revalidation | Longer business completion time |
| When should horizontal scaling and partitioning be chosen over larger instances? | Stateless horizontal scale, partition stores, bounded async workers, multi-AZ headroom | Capacity reserve vs cost, scale from measured bottleneck |
| When should caching, pooling, indexing and bounded parallelism address latency rather than scaling? | Indexing, pooling, bounded parallel branches, caching, code splitting, CDN for public static assets | Parallelism consumes capacity; TTFT not same as completed latency |
| When should per-domain cost per verified outcome trigger optimization? | Attribute actual model/input/output, embedding, tools, infra/audit/network by verified business outcome | Usage estimation, reservations vs actual reconciliation |

## 6. When do measured workload and unit economics justify scaling or optimization?

- V5 illustrative workload: 100,000 registered, 30,000 daily active ×10 requests = 300k/day; 10 active hours → 8.33 avg RPS; 5x peak → 41.67 RPS. 8s mean execution → ~334 in-flight. 10s SSE → ~417 mean connections. 22 business days → 6.6M requests/month.
- Separate 50,000-employee interview scenario is not the same V5 sizing baseline.
- 42 streams/s ×10s = 420; 200 tested streams/pod at 70% = 140; 3 base pods; evenly spread across 3 AZs, 2/AZ = 6 to survive one AZ under assumptions. Benchmark CPU/memory/network/FD/bursts.
- 10k RPS ×4 checks=40k policy decisions/s; 60% eligible cache hit → 16k uncached; 2k/pod at 70% → 12 base pods, additional failure/burst margin.
- Backlog: 200 chunks/s ×30 min =360k; recover at 500/s, net 300/s →20 minutes drain.
- Retry amplification: 3 layers ×3 total attempts = up to 27; at 1,000 requests ×$0.02 per billable attempt → $20 vs up to $540.
- Model avoidance: 6.6M requests ×20% ×hypothetical $0.02 → $26,400 gross monthly avoided inference; subtract deterministic handling/control overhead.
- 100M chunks ×500 tokens=50B; illustrative $0.13/M = $6,500 embedding cost; 1000 chunks/s ideal ~1.16d; 3072-dimension float32 raw vectors ~1.2288 TB, excluding ANN/metadata/replicas.
- Availability 99.99% ≈ 52.56 min/year time-based; RTO restoration target, RPO tolerated data loss. SLI measured, SLO target, SLA agreement. Quality and abstention separately tracked.

All sizing and prices are hypothetical, not measured outcomes or verified prices.

## 7. When do telemetry, governance and fault tests demonstrate a valid decision?

| Signal | Why |
|---|---|
| Gateway RPS, response classes, deadline misses | Traffic and service SLO |
| Search branch failure, retrieval recall, freshness, ACL lag | Evidence adequacy and security |
| DLQ, processing lag, manifest mismatch | Knowledge recovery |
| MCP uncertain writes and reconciliation age | Business integrity |
| Provider 429/503, fallback, tokens, cost | Provider saturation and FinOps |
| Agent checkpoints, loop/budget exhaustion | Bounded execution |
| SSE reconnect, event lag | Delivery recovery |
| Grounding/citations, schema/business error | Semantic outcome quality |
| Guardrail bypass, cross-tenant access, audit errors | Mandatory security |
| Department quotas, cell saturation | Noisy-neighbor protection |

Use OpenTelemetry correlation across G01/BFF/cells/AI gateways, restricted logs, separately durable audit, alert on SLO burn rate. Never put secrets/raw sensitive prompts in arbitrary telemetry. Test actual failures: fault injection, stress/spike/endurance, AZ failover, backups/restore, policy rollback, representative domain evaluations, adversarial tests. Require business risk/security review and measured acceptance before production.

## 8. Interview answer structure

"I would first establish the business requirements and classify the data and risk. I would select the simplest eligible architecture, enforce security at resource boundaries, isolate dependencies and define recovery for ambiguous outcomes. I would size for peak traffic and failure headroom, bound cost, instrument end-to-end verified outcomes, document trade-offs through ADRs, and validate with failure and security testing."

Use 03 for exact GenAI failures and 04 for complete interview answers.
