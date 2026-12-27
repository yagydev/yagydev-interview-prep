# Enterprise Application & GenAI Architecture — Cheat Sheet

**L1 | Principal Architect interview | 5-minute revision**  
Companion to the complete master notes (05). Reference learning architecture; not a certified production deployment.

## Decision-first interview method

For each pattern, answer **when would I use it and what problem does it solve?** before giving a definition. Explain: trigger/business impact → decision and placement → mechanism/benefit → when not to use it (alternative or safety limit) → trade-off → measurable validation. Do not assume a more complex pattern is always better.

Hinglish: pehle problem aur failure condition batao; phir pattern kyun choose karoge, kis situation mein nahi, aur kaise prove karoge ki design kaam karta hai.

## 1. Which architectural concern solves which business problem? Eleven pillars plus foundation

| Pillar | Architect-level question | Key controls |
|---|---|---|
| Foundation | What does the business need? | Critical journeys, workload, risk, NFRs, HLD/LLD, ADRs |
| Security | Can only authorized identities access and act? | CIA, STRIDE, Zero Trust, IAM/OIDC, RBAC, ABAC, ACL, mTLS, PEP/PDP |
| Resiliency | Can failures be isolated and recovered safely? | Deadline, retry, breaker, bulkhead, fallback, idempotency, reconciliation |
| Scalability | Can capacity handle increasing demand? | Horizontal scaling, partitioning, auto-scale, cells, queues |
| Performance | Can we meet latency and throughput objectives? | Caching, pooling, indexing, bounded parallelism, async |
| Cost | Are we delivering business value efficiently? | FinOps, model routing, token limits, context, batching, right-sizing |
| Observability | Can we detect, explain and respond to failures? | Logs, metrics, traces, SLI/SLO, audit, alerts |
| Data integrity | Is information correct and recoverable? | ACID, Saga, outbox, Kafka, CDC, versioning |
| Governance | Are decisions and actions compliant with policy? | Policy version, audit, residency, human approval |
| Operations | Can we deploy and recover safely? | CI/CD, DevSecOps, HA/DR, rollback, chaos tests |
| AI quality | Is the model output valid and supported? | Groundedness, citations, schema and business validation |
| Orchestration | Can agents execute within controlled limits? | RAG, MCP, A2A, checkpoints, budgets, approvals |

These are cross-cutting concerns, not sequential middleware layers. Maintainability, accessibility, interoperability and sustainability also matter.

## 2. When is a federated architecture justified? Memory diagram — five departments, four logical gateways, three cells

```mermaid
flowchart TD
 U[React Banking Copilot] --> G1[G01 API Gateway]
 G1 --> B[BFF: session / execution ID]
 B --> R[Authorization / input guardrails / admission / router]
 R --> A[Cell A: Compliance + Risk]
 R --> P[Cell B: Protection]
 R --> C[Cell C: Support + Feedback]
 subgraph LOCAL[Logical components repeated within cells]
 O[Durable AI Orchestrator]
 O --> G2[G02 RAG: ACL / hybrid / evidence]
 O --> G3[G03 MCP: tool permission / idempotency]
 O --> G4[G04 LLM: model eligibility / retry / budget]
 O --> V[Verified output or approved action]
 end
 A -.-> O
 P -.-> O
 C -.-> O
 V --> S[Secure SSE / status]
 CP[Central control plane: policy / registry / quotas] -. versioned config .-> R
 CP -. versioned config .-> LOCAL
```

The cell-local design is repeated; not a shared physical orchestrator. Shared enterprise RAG plus five departmental knowledge domains = six logical RAGs, not necessarily six clusters. Four gateway types = ten deployment groups under V5 (one G01 and three groups each of G02–G04, before HA replicas).

**G01:** identity/traffic. **G02:** authorized evidence. **G03:** authorized tools/side effects. **G04:** approved models and provider calls. BFF handles session, idempotent start, SSE and status. Orchestrator handles workflow state, deadlines, approval, recovery. Model cannot grant permission.

### Quick decision comparisons (use before memorizing definitions)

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

## 3. When would you choose independent security controls? Mental model

- CIA: confidentiality, integrity, availability.
- STRIDE: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege.
- Zero Trust: no implicit identity/network trust. Defense in Depth: independent controls at multiple boundaries. Least privilege: minimum scoped permissions.
- AuthN = who; AuthZ = which exact resource/action; accountability = who did what.
- PEP enforces; PDP decides; PIP supplies trusted attributes; PAP authors, approves and distributes policy.
- RBAC role permissions + ABAC contextual attributes + ACL resource permissions. mTLS authenticates workloads; not sufficient for business authorization.
- RAG: filter candidates by tenant/ACL, validate current permissions before model context. MCP: validate exact tool/arguments and approval. LLM: DLP, eligible provider and output verification.
- Mandatory control unavailable? Fail closed or approved equivalent; never bypass.

## 4. When should you prevent, detect, isolate, recover, degrade or reconcile?

| Strategy | Patterns | Question |
|---|---|---|
| Prevent | Rate limit, admission, backpressure | Can we safely accept this work? |
| Detect | Health, timeout, metrics | What failed or became slow? |
| Isolate | Breaker, bulkhead, cell | How do we contain impact? |
| Recover | Retry, failover, checkpoint | Can safe work resume? |
| Degrade | Fallback, partial evidence, abstention | What can we safely complete? |
| Reconcile | Idempotency, status inquiry, Saga, outbox | Did business effects occur correctly? |

**Hinglish:** Failure ko prevent, detect, isolate, recover karo. Recovery possible nahi toh safely degrade. Unknown operation/data inconsistency ho toh reconcile karo.

## 5. When should each GenAI failure trigger a different recovery decision?

| Failure | Recovery |
|---|---|
| LLM provider down | Circuit breaker → approved alternate |
| Provider 429 | Quota + backoff/jitter + eligible routing |
| Vector DB outage | Compatible failover or authorized alternative; abstain if inadequate |
| Embeddings outage | Durable queue + bounded retry/DLQ |
| Hybrid search partial | Independent branches + evidence gate |
| Ingestion crash | Manifest checkpoints + idempotent replay + publish barrier |
| MCP server outage | Tool-level bulkhead/breaker; distinguish mandatory/optional |
| MCP write timeout | Stable operation ID + status/reconciliation |
| Agent crash | Durable checkpoint, fenced ownership, revalidation |
| Agent loop | External step/time/token/cost budgets |
| Invalid JSON | Schema and business validation + bounded regeneration |
| Inaccuracy | Evidence/citations + authoritative business rules |
| SSE disconnect | Same execution ID, reauthorize and replay cursor |
| Approval service down | Suspend durably; never bypass |
| Department overload | Cells + quotas/bulkheads within and across cells |
| Guardrail unavailable | Fail closed or approved equivalent |

## 6. Why architecture decisions must obey these ten golden rules

1. Never trust users or workloads implicitly.
2. Never assume a timeout means the transaction failed.
3. Never blindly retry uncertain side effects.
4. Never publish incomplete, revoked or stale RAG knowledge.
5. Never treat HTTP 200 as evidence of AI correctness.
6. Never allow unrestricted agent execution.
7. Never bypass mandatory authorization, guardrails or approval.
8. Never permit one tenant to exhaust shared critical capacity.
9. Never optimize cost at the expense of mandatory security or quality.
10. Never claim production readiness without tests and measured recovery.

## 7. Universal decision-first answer framework

Requirements → architecture → security → resiliency → scale/performance → cost/observability → trade-offs and validation.

In simple Hinglish: pehle problem aur NFRs, then design boundaries; failure aur authorization explicitly explain karo. End with measurable SLOs and trade-offs.

**Key formulas** (illustrative):
- Peak RPS = requests / active seconds × peak multiplier.
- Mean in-flight = arrival rate × mean duration (Little's Law, steady state).
- Retry multiplication: 3 independent layers × 3 attempts each = up to 3³ = 27 calls.
- Backlog drain = backlog / (processing rate − incoming rate), when processing exceeds arrivals.
- 99.99% time-based availability = ~52.56 min/year unavailable.
- Cost/verified outcome = attributable actual cost / successful authorized quality-validated outcomes.

**Revision path:** 01 before each interview, 02 for decision reasoning, 03 for failure stories, 04 for mock Q&A, 05 for deep technical details.
