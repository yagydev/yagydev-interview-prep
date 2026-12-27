# Enterprise GenAI Failure Playbook — 16 banking scenarios

**L2 | Principal Architect interview | Scenario-based revision**  
Reference: 05 complete master notes. Values and stories are hypothetical engineering examples, not actual bank data or approved production settings.

## Decision-first interview method

For each pattern, answer **when would I use it and what problem does it solve?** before giving a definition. Explain: trigger/business impact → decision and placement → mechanism/benefit → when not to use it (alternative or safety limit) → trade-off → measurable validation. Do not assume a more complex pattern is always better.

Hinglish: pehle problem aur failure condition batao; phir pattern kyun choose karoge, kis situation mein nahi, aur kaise prove karoge ki design kaam karta hai.

## 1. One story, multiple failure points

Rahul, a Risk Analyst, asks Banking Copilot to retrieve current policy, analyze customer C1001's transaction history, recommend a risk action and initiate an update only with required approval. Five departments use four logical gateways (G01 API, G02 RAG, G03 MCP, G04 LLM); V5 cells A Compliance+Risk, B Protection, C Support+Feedback.

```mermaid
flowchart TD
 U[React and BFF] --> A[G01 API / admission / router]
 A --> O[Cell-local durable orchestrator]
 O --> R[G02 RAG / authorized evidence]
 O --> M[G03 MCP / authorized tools]
 O --> L[G04 LLM / approved model]
 O <--> C[(Checkpoints)]
 O --> H[Approval when required]
 H --> M
 O --> Q[Quality and output guardrails]
 Q --> S[Verified events / SSE]
 K[Kafka] --> I[Ingestion and staged indexes]
 I --> R
```

Interpret each story independently. RAG/MCP/LLM calls can iterate or run in parallel; approvals must precede protected actions. Security and business correctness constrain every fallback.

## 2. Dependency and retrieval failures

### S01 — When should G04 activate an approved secondary LLM instead of retrying the primary?

**Decision trigger:** A transient safe 503 may deserve a bounded retry; sustained dependency failures justify opening its breaker and eligible failover.
**When not / safety limit:** Decline if alternative capability, residency, data policy, quality, quota or deadline is not suitable.

**Story:** RAG and MCP have succeeded; primary model returns 503.  
**Recovery:** G04 classifies failure, performs bounded safe retry, isolates provider via breaker, selects an eligible secondary based on capability, data classification/residency, quality, cost and deadline. Validate response; if no eligible provider, controlled failure.  
**Never:** send protected data to arbitrary backup model or repeat completed business actions.  
**Verify:** inject 503; check fallback eligibility, provider isolation, cost/quality.

### S02 — When should 429 trigger backoff, adaptive routing or admission rejection?

**Decision trigger:** Respect provider retry guidance when remaining time permits; choose eligible alternate capacity or bounded queue/reject if quota cannot support work.
**When not / safety limit:** A 429 is not automatically a provider outage; do not open a global breaker indiscriminately or amplify retries.

**Story:** Quarter-end compliance reports exhaust RPM, TPM or concurrency.  
**Recovery:** hierarchical request/token/concurrency quotas, capacity reservation, bounded backoff+jitter, respect Retry-After, eligible routing, bounded async queue or reject. Separate quota exhaustion from health failure.  
**Never:** unbounded retries at orchestrator, gateway and SDK simultaneously.  
**Verify:** provider 429 test; measure retry amplification, queue age and protected capacity.

### S03 — When can RAG degrade to keyword evidence rather than fail over its vector database?

**Decision trigger:** Try compatible healthy replicas first; if authorized and current lexical evidence suffices for this risk tier, proceed in degraded mode.
**When not / safety limit:** Abstain if required policy evidence, citation, freshness or permissions cannot be verified.

**Story:** Policy question requires current bank-specific evidence; semantic search fails.  
**Recovery:** compatible replica/index failover; if policy permits, authorized keyword evidence or fresh correctly scoped cache. Check active revision, ACL, evidence sufficiency/citations; abstain if insufficient.  
**Never:** answer specific banking policy from model memory to appear available.  
**Verify:** disable store, confirm authorized and sufficient degraded response or abstention.

### S04 — When should embedding failures use an asynchronous durable queue instead of synchronous retries?

**Decision trigger:** If ingestion can be deferred within freshness constraints, persist parsed/chunked work, throttle and process only missing embeddings after recovery.
**When not / safety limit:** Do not defer urgent revocations/deletions behind bulk embedding; don't mix incompatible model spaces or publish incomplete knowledge.

**Story:** Compliance uploads documents; parsing/chunking works but embedding service fails.  
**Recovery:** durable stage artifacts and embedding queue, bounded backoff, backpressure, DLQ/quarantine; process missing work and publish only fully verified required indexes and active versions. Respect source revocation and freshness.
**Never:** blindly switch model into incompatible vector space, lose durable progress or publish incomplete data.  
**Verify:** stop provider, check backlog age and recovery; 200 incoming chunks/s ×30 min=360k; 500/s service after recovery means 20min ideal drain.

### S05 — When should hybrid retrieval accept a single successful branch instead of requiring both?

**Decision trigger:** At bounded deadline, evaluate the available authorized results for task-specific sufficiency. Standard low-risk use may permit one branch; protected workflows may require both.
**When not / safety limit:** Do not pretend the result is full hybrid retrieval or conflate query degradation with ingestion publication.

**Story:** Parallel hybrid search returns keyword hits; vector branch times out.  
**Recovery:** independent branch deadlines, combine successes (RRF and rerank where appropriate); single-mode retrieval only if policy permits and authorized sufficient evidence passes quality gate.  
**Never:** label partial evidence as complete. Query-time degraded retrieval is different from ingestion-time partial index publication.  
**Verify:** fail one branch, compare evidence quality and abstention.

### S06 — When should an ingestion job use per-chunk checkpoints, fencing and a publication barrier rather than restart?

**Decision trigger:** Partial writes may already exist; durable manifest plus deterministic upsert and lease fencing allow safe resume of missing work and version-bound activation.
**When not / safety limit:** A numeric progress count alone is unsafe for parallel completion; stale/deleted revisions must not become active.

**Story:** Version 3 has 1,000 chunks; worker dies after 600.  
**Recovery:** durable job generation, per-chunk completion manifest, deterministic IDs, idempotent upserts, lease/fencing; verify persisted work, resume missing 400; validate vector/keyword index visibility and ACL/source revision, then atomically activate version pointer.  
**Never:** blindly regenerate all, overwrite newer V4 or resurrect deleted document. Checkpoint cannot guarantee no repeated provider call if result was not persisted.  
**Verify:** kill before offset commit or checkpoint; no duplicate active entries, no incomplete publication.

## 3. Tool and workflow failures

### S07 — When should an MCP tool outage be isolated, skipped or stop the whole workflow?

**Decision trigger:** Isolate the failing tool; omit only optional data when quality/business policy permits. Mandatory evidence/action requires authorized equivalent or controlled stop.
**When not / safety limit:** Global breaker is too broad; a fallback is not equivalent just because its endpoint is available.

**Story:** Mandatory customer profile and transactions healthy, optional feedback tool unavailable.  
**Recovery:** tool/server-specific breaker, timeout, bulkhead, criticality-aware fallback. Continue without optional source, explicit gap. Missing mandatory evidence requires approved alternative or stop.  
**Never:** use one global breaker blocking all tools.  
**Verify:** disable optional server, check mandatory path continues; simulate mandatory failure separately.

### S08 — When must a timed-out side-effecting MCP call be reconciled instead of retried?

**Decision trigger:** If outcome is ambiguous, query authoritative operation status using the same operation ID and canonical action. Retry only if idempotency contract makes it safe.
**When not / safety limit:** Timeout is not transaction failure; no blind repeat, invented success or blanket compensation.

**Story:** Risk-score update commits but response is lost. Caller sees timeout, not certain failure.  
**Recovery:** stable operation ID bound to exact actor/action/args; authoritative status inquiry and bounded reconciliation. Persist operation/business write/outbox in local transaction when feasible. Retry original key only under safe idempotency contract.
**Never:** submit duplicate mutation or claim success on unknown outcome.  
**Verify:** drop response after DB commit; one business effect and original response via status.

```mermaid
sequenceDiagram
 participant O as Agent
 participant G as MCP Gateway
 participant D as Authoritative service
 O->>G: Execute OP-9001 (authorized)
 G->>D: Stable operation ID and exact args
 D->>D: Commit business write + operation/outbox
 D--xG: Response lost
 G-->>O: Outcome UNKNOWN
 O->>G: Status OP-9001
 G->>D: Authoritative status inquiry
 D-->>G: SUCCEEDED original result
 G-->>O: Existing result, do not repeat
```

| Status | Recovery |
|---|---|
| SUCCEEDED | Return existing result |
| IN_PROGRESS | Poll within budget |
| FAILED_RETRYABLE | Retry same key only if contract permits |
| FAILED_PERMANENT | Stop/report |
| NOT_FOUND | Retry only if authoritative and known safe contract |
| UNKNOWN | Reconcile or escalate |

### S09 — When should a crashed agent resume from a durable checkpoint instead of restarting?

**Decision trigger:** Resume safe persisted state with a new ownership lease and epoch, preserving budgets and revalidating authorization; reconcile uncertain in-flight operations.
**When not / safety limit:** Do not resume stale workflow state blindly; checkpoint alone cannot ensure exactly-once external effects.

**Story:** Intent/RAG/customer profile/transactions/analysis complete, agent pod dies before approval.  
**Recovery:** restore durable checkpoint with workflow version/next step, operation IDs, lease and fencing, consumed budgets, approval status; resolve uncertain side effects and revalidate auth, evidence and approvals.  
**Never:** restart all work blindly or assume checkpoint guarantees exactly-once tool writes.  
**Verify:** kill at each boundary including after side effect but before checkpoint.

### S10 — When should a deterministic controller stop a looping agent or authorize one more step?

**Decision trigger:** Before every action verify time, steps, calls, cost/tokens and progress; replan only in remaining budget when progress is plausible.
**When not / safety limit:** Do not trust the LLM to enforce its own cap or reset consumption on restart.

**Story:** Agent repeatedly reformulates same query without evidence progress.  
**Recovery:** deterministic external max steps, LLM/tool calls, retrieval attempts, tokens, time, estimated cost; reserve/reconcile, persist counters, detect repeated action fingerprints and lack of progress; abstain/escalate.  
**Never:** let model control its own budget or reset counters on resume.  
**Verify:** force cycle and ensure no more calls after cap; track budget exhaustion.

## 4. AI response and delivery failures

### S11 — When should malformed structured output be regenerated, rejected or passed to business validation?

**Decision trigger:** Attempt bounded repair/regeneration when recoverable; parse/schema is only first stage, then exact-resource/business authorization and quality checks.
**When not / safety limit:** Valid JSON can be malicious or wrong; do not execute unvalidated tool calls.

**Story:** Expected integer risk score and approved enum; model returns descriptive string or malformed structure.  
**Recovery:** structured generation if supported, syntax/schema/business/resource/authorization/evidence validation, bounded regeneration. Approval and business action are determined by policy, not generated flags.  
**Never:** execute a tool using unvalidated parameters.  
**Verify:** inject wrong types, invalid customer ID, unsupported operation.

### S12 — When should an apparently successful LLM answer be withheld for semantic failure?

**Decision trigger:** Reject unsupported or contradictory claims; use current evidence, citations and deterministic critical rules, then bounded recovery/abstention.
**When not / safety limit:** A fluent HTTP 200 is not a verified answer; LLM-as-judge alone is insufficient for critical financial facts.

**Story:** Hypothetical current policy says ₹10 crore, model says ₹15 crore. HTTP 200 and valid schema do not establish correctness.  
**Recovery:** compare claims to authorized current evidence and citations; deterministic authoritative rules for key financial values; bounded re-retrieval/regeneration, abstain/human review. Evaluate false pass/reject.  
**Never:** use only a model judge for critical rules or stream unverified high-risk claims.
**Verify:** inject contradiction; block or correct as evidence permits.

### S13 — When can SSE reconnect replay the same execution, and when is separate workflow recovery needed?

**Decision trigger:** For transport loss alone, authorized replay retained events from cursor in same execution. For workflow/generation failure, recover that independently from safe state.
**When not / safety limit:** Retrying start may duplicate costly actions; replay cannot recreate lost generation or retract leaked raw tokens.

**Story:** Frontend receives progress events 101–102, disconnects while workflow continues.  
**Recovery:** idempotent execution ID separate from connection, durable safe events, per-workflow sequence/cursor, reauthorize on reconnect, replay retained events after 102, dedup UI; heartbeat, bounded retention, expired-cursor status snapshot, cancellation reconciliation.  
**Never:** start duplicate execution or claim replay can resume failed upstream model generation.  
**Verify:** disconnect/reconnect and revoke access during stream; protected events not leaked.

### S14 — When should approval outage suspend a workflow rather than allow it to proceed?

**Decision trigger:** Approval-required action must suspend durably and release active resources; resume only after exact authorized unexpired approval and current revalidation.
**When not / safety limit:** No bypass, automatic approval, or reusing approval for changed arguments.

**Story:** Risk analysis complete; update requires Risk Manager approval; approval service down.  
**Recovery:** persist proposal and approval-pending status, release compute, reconcile/resubmit same approval ID. Resume with exact action/parameters, valid authorized approver, expiry and current permission/business data; reapprove material changes.  
**Never:** bypass approval or report banking action completed.
**Verify:** disable approval service, expire/revoke approval and prove no mutation.

## 5. Platform and security failures

### S15 — When are cells and reserved department quotas necessary rather than one shared pool?

**Decision trigger:** When noisy-neighbor load threatens critical SLOs, isolate both cells and departments, reserve capacity and control shared bottlenecks.
**When not / safety limit:** Cells alone don't remove provider, IdP or Kafka contention; cross-cell failover requires approved target and ownership.

**Story:** Compliance report burst harms Risk sharing cell A and may starve Protection through shared dependencies.  
**Recovery:** three cells (A Compliance+Risk, B Protection, C Support+Feedback), intra-cell department bulkheads, reserved critical quotas, weighted fair scheduling, bounded borrowing, separate batch pools, provider/DB/Kafka/network capacity checks; load shed low-priority work.
**Never:** assume cells inherently remove shared bottlenecks or arbitrary cross-cell failover.
**Verify:** overload Compliance while checking Risk/Protection SLO and reserved capacity.

### S16 — When must mandatory guardrail failure fail closed, and which fallback is acceptable?

**Decision trigger:** When mandatory protection cannot verify data/action/output, block or suspend. Only explicitly approved equivalent control can preserve required guarantee; optional formatting may degrade.
**When not / safety limit:** Never bypass DLP/resource authorization/approval to maintain uptime.

**Story:** PII/DLP verification down before transferring protected prompt to an external provider.
**Recovery:** mandatory security must fail closed unless an approved equivalent control maintains guarantees. Optional styling may degrade if permitted; approved distinct local model path still requires applicable controls.
**Never:** catch validation failure and continue insecurely, even for availability.
**Verify:** disable guardrail; no protected outbound transfer, durable audit and safe status.

## 6. Five related RAG ingestion follow-ups

| Interview decision question | When to choose this recovery and why |
|---|---|
| When is Kafka redelivery a duplicate-effect risk? | Durable inbox/job ID, deterministic chunks/upserts, verify and commit offset only after durable completion or handoff |
| When is partition ordering insufficient for document versions? | Partition key + authoritative revision + compare-and-set publish, reject stale work |
| When must indexed ACL be revalidated authoritatively? | Authoritative current entitlement and candidate ACL before exposing content, fail closed for restricted docs |
| When should partial indexing block publish? | Durable staged manifests; retry only failed steps, reconcile; atomic logical active version after all required validations |
| When does a new embedding model require blue-green indexing? | Blue-green model-index pair, snapshot+watermark, dual live changes, checkpoints, shadow/canary, switch and rollback |

## 7. Compact interview answer

"I would design resiliency at every boundary. I would protect the platform with admission control, quotas and isolated cells; implement gateway-owned bounded retries, provider-specific breakers and policy-approved failover; use evidence-aware partial RAG, durable idempotent ingestion, tool-specific isolation and reconciliation for uncertain side effects. Agents must have durable checkpoints, fenced ownership, bounded execution and approval suspension. AI responses require schema and semantic verification, and SSE reconnects to the same authorized execution. Mandatory guardrails fail closed. I would validate these mechanisms through fault injection, SLO monitoring, data-integrity tests, and cost/quality metrics."

**Hinglish:** infrastructure down hona sirf ek failure hai. AI mein wrong answer, runaway agent, uncertain tool execution aur unauthorized access bhi failures hain. Correct answer, safe action aur measurable recovery sab zaroori hain.
