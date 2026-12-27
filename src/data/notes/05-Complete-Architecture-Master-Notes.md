# Enterprise Application & GenAI Architecture — Consolidated Principal Architect Interview Notes

**Personal Learning Notes | Enterprise Architecture Masterclass | EA00–EA11**  
**Prepared:** 26 December 2026 | English interview answers + simple Hinglish explanations  
**Status:** Reference architecture and interview study guide; not an implemented, approved, benchmarked or certified banking platform.

## Decision-first interview method

For each pattern, answer **when would I use it and what problem does it solve?** before giving a definition. Explain: trigger/business impact → decision and placement → mechanism/benefit → when not to use it (alternative or safety limit) → trade-off → measurable validation. Do not assume a more complex pattern is always better.

Hinglish: pehle problem aur failure condition batao; phir pattern kyun choose karoge, kis situation mein nahi, aur kaise prove karoge ki design kaam karta hai.

## 0. Scope and source reconciliation

This is a consolidated, append-only learning artifact covering the enterprise architectural pillars, EA01.01 security fundamentals, EA02 application resiliency and EA02.10 all 16 GenAI failure stories. It also incorporates the related saved interview and V5 gateway baseline notes, without replacing them.

Sources reviewed:
- Earlier study sessions: architectural pillars, security masterclass, resiliency roadmap, 16 GenAI failure scenarios, examples, diagrams, configuration, calculators and interview answers.
- V5.04 Enterprise API Gateway, BFF and Intelligent Request Routing Architecture, sections 1–37; version 0.
- Enterprise RAG Ingestion Pipeline — Complete Interview Notes, sections 1–17; version 0.

Reconciliation: V5.04 uses Cell A = Compliance + Risk, Cell B = Protection, Cell C = Support + Feedback. An earlier illustrative resiliency explanation used different placement. This guide preserves the saved V5 baseline; alternative placement is a design decision requiring review, not an approved change. V5's four gateway types are G01 API, G02 RAG, G03 MCP, G04 LLM. Three cell-local deployments of each AI gateway + one G01 = ten deployment groups (excluding replicas), not ten physical servers. Five departments plus one shared enterprise knowledge base = six logical RAG domains, not necessarily six physical clusters. Earlier discussions cite both a 50,000-employee retrieval interview and a 100,000-user V5 scenario; sizing below clearly separates the two. The original resiliency roadmap's "60 modules" label was an approximate count; retain all topics, do not rely on that count.

## 1. Which architecture pillars solve which enterprise concerns?

| Module | Pillar | Main objective / technical capabilities |
|---|---|---|
| EA00 | Architecture foundation | Business requirements, critical journeys, data classification, NFRs, HLD/LLD, capacity, ADRs |
| EA01 | Security & privacy | Identity, network, API, service, data, tenant, RAG/MCP/LLM security |
| EA02 | Reliability & resiliency | Defend against dependency failure, preserve correctness, recover or degrade safely |
| EA03 | Scalability & elasticity | Horizontal scaling, autoscaling, partitioning, replicas, cells, queues |
| EA04 | Performance | Latency, throughput, pooling, caching, parallelism, payload optimization, TTFT |
| EA05 | Observability | SLI/SLO/SLA, traces, metrics, logs, security audit, quality and cost telemetry |
| EA06 | Cost optimization & FinOps | Right-size, caching, model routing, token budgets, batching, attribution |
| EA07 | Data management & integrity | ACID, consistency, Saga, outbox, CDC, Kafka, lifecycle, schemas |
| EA08 | Governance & compliance | Policies, audit, data residency, risk, approvals, review, responsible AI |
| EA09 | Operational excellence & DevSecOps | CI/CD, IaC, tests, canary, rollback, HA/DR, runbooks |
| EA10 | AI quality & evaluation | Retrieval relevance, grounding, citations, schema, domain rules, abstention |
| EA11 | AI orchestration & control | RAG, MCP, agents, A2A, workflow state, budgets, approvals, tool governance |

Maintainability, extensibility, interoperability, sustainability and accessibility apply across the pillars. Reliability, availability and DR overlap; separate them for study but design jointly. These are logical cross-cutting concerns, not a mandated execution order. Start with business requirements and threat/failure modeling, then security and resiliency, then scale/performance/observability/cost. Production design addresses all from the beginning.

## 2. When is centralized governance with federated execution justified? Banking story and HLD

Rahul is a Risk Analyst. He asks: "Analyze the credit exposure of customer C1001, retrieve current banking policies, review authorized transaction history, recommend next action, and initiate a risk-score update if required." The analysis is advisory and any consequential action is executed by a deterministic banking service only after authorization and required human approval.

- Compliance: policy research and bulk regulatory reports.
- Risk: authorized customer exposure analysis.
- Protection: fraud investigations, reserved high-priority capacity.
- Support: complaint status, often deterministic (no LLM).
- Feedback: async sentiment analysis, low-priority batch.
- Shared knowledge: enterprise HR/IT/general policies, still permission-filtered.

```mermaid
flowchart TD
 U[Employee] --> UI[React Banking Copilot]
 UI --> EDGE[DNS CDN WAF DDoS load balancer]
 EDGE --> G1[G01 API Gateway]
 G1 --> BFF[BFF session and execution directory]
 BFF --> AZ[Identity and resource authorization]
 AZ --> GUARD[Input guardrails and admission]
 GUARD --> ROUTER[Authorized intelligent router]
 ROUTER --> A[Cell A: Compliance and Risk]
 ROUTER --> B[Cell B: Protection]
 ROUTER --> C[Cell C: Support and Feedback]
 subgraph CELL[Logical components in each execution cell]
 O[Durable orchestrator] --> G2[G02 RAG Gateway]
 O --> G3[G03 MCP Gateway]
 O --> G4[G04 LLM Gateway]
 G2 --> V[(Vector and keyword indexes)]
 G3 --> AUTH[Approval and tool authorization]
 AUTH --> S[Deterministic banking services]
 G4 --> M[Approved model providers]
 O <--> STATE[(Workflow checkpoints)]
 O --> Q[Quality and output guardrails]
 end
 A -. same cell-local design .-> O
 B -. same cell-local design .-> O
 C -. same cell-local design .-> O
 Q --> EVT[Durable verified events]
 EVT --> BFF
 CP[Control plane: IAM policies model registry quota leases] -. signed snapshots .-> ROUTER
 CP -. versioned controls .-> CELL
 K[Kafka] --> ING[Durable ingestion workers]
 ING --> V
 OBS[OpenTelemetry SIEM durable audit FinOps]
 G1 -. telemetry .-> OBS
 O -. telemetry .-> OBS
 G3 -. audit .-> OBS
```

This diagram represents repeated cell-local components, not a shared physical orchestrator across cells. Control plane distributes approved, versioned policy/routing/model manifests; it should not be a synchronous database dependency for every request. Enforce policy freshness/revocation, security state, and quota lease expiry.

### Gateway responsibilities

| Boundary | Principal responsibility | Not responsible for |
|---|---|---|
| G01 API | Edge authorization, token validation where applicable, quotas, routing | Agent reasoning |
| BFF | Browser session, execution ownership, idempotent start, SSE/reconnect | Authoritative resource policy or arbitrary model selection |
| Router | Authorized domain, risk tier, strategy, cell, budget | Granting identity entitlements |
| G02 RAG | Authorized retrieval, evidence, citations, quality gate | Business writes |
| G03 MCP | Tool selection controls, scoped invocation, side effects, reconciliation | Letting model grant permissions |
| G04 LLM | Model eligibility, provider capacity, retries, cost, data transfer rules | Department authorization |
| Orchestrator | Workflow graph, checkpoints, deadlines, approval and recovery | Bypassing downstream controls |

## 3. When and how do requirements and NFRs drive an architecture decision?

Define critical user journeys, workload mix, peak RPS and active streams, risk class, data classification, availability target per service and journey, retrieval freshness, revocation SLA, acceptable degradation, deadline, RTO/RPO and budget. Registered/concurrent users alone do not determine throughput. Distinguish successful API calls, valid AI answers, successful business transactions and acceptable abstentions.

For every architecture choice:
1. Identify asset, business impact, trust boundary, failure domain.
2. Define measurable functional and non-functional objectives; identify non-negotiable security restrictions.
3. Choose mechanisms that enforce objectives and explain alternatives.
4. Specify normal request lifecycle and failure/uncertain outcomes.
5. Specify data/LLD contracts, source of truth and consistency guarantees.
6. Define metrics, tests, runbooks, rollback, owners and acceptance criteria.
7. Document ADR status and residual risk; don't call proposal production-ready without validation.

**Hinglish:** Pehle business criticality, workload aur risk samjho. Uske baad architectural controls choose karo. Har control ke saath failure behavior, trade-off aur test define karo.

# PART A — Enterprise security (EA01 / EA01.01)

## 4. When should we apply CIA, Zero Trust, Defense in Depth and least privilege?

| Principle | Banking example | Controls |
|---|---|---|
| Confidentiality | Risk cannot read confidential Protection report | AuthN/AuthZ, ACL, encryption, KMS, masking, tenant isolation |
| Integrity | Risk score cannot be modified unauthorized | Digital signature / HMAC, ACID, version checks, maker-checker, audit |
| Availability | Legitimate analysts can access critical service | DDoS, rate limits, HA, redundancy, failover |
| Authentication | Rahul proves identity via SSO/MFA | IdP, OIDC, signed token validation |
| Authorization | Rahul may read only entitled customer and policy | RBAC + ABAC + ACL, independent resource checks |
| Accountability | Trace who read/modified what, when and with which policy | Durable restricted audit |
| Zero Trust | Valid employee token doesn't allow all tools | Explicit user/workload/resource checks, microsegmentation, continuous reassessment |
| Defense in Depth | Gateway misconfiguration doesn't expose database | Independent downstream enforcement, workload identity, RLS |
| Least privilege | Agent may read certain customer data, never admin by default | Scoped short-lived credentials, service roles, just-in-time privileges |

Authentication tells who; authorization tells whether an exact action on a resource is permitted now. OAuth 2.0 is an access delegation framework; OIDC adds identity; JWT is a token format often signed, not automatically encrypted. Validate signature, trusted algorithm/issuer, audience, expiry and not-before, scope, context and current entitlements. mTLS authenticates service identities and encrypts transport; mTLS alone is not business authorization. ACL identifies authorized principals/actions for an object. RBAC coarse business permissions; ABAC context/attributes; ReBAC relationships where needed.

### Logical security checkpoints (not necessarily a linear pipeline)

1. Perimeter: WAF, DDoS, network segmentation, TLS.
2. Identity: SSO/MFA, federation, token validation.
3. API: schema/size limits, access scopes, rate limits.
4. Application: business action authorization.
5. Service: authenticated workload identity, mTLS, audience-scoped delegated tokens.
6. Tenant/department isolation: trusted context, namespaces, physical isolation where required.
7. AI input: prompt injection signals, PII/DLP, bounded inputs.
8. RAG: source ACL, active document version, candidate authorization before context.
9. MCP and agents: exact tool, args, identity, resource, approval and bounded execution.
10. LLM gateway: allowlist, approved use, minimization, provider/data residency.
11. Output: required validation and DLP before protected release.
12. Delivery: secure BFF/session, citations, durable audit, secure streaming.
13. Cross-cutting encryption, secret management, policy lifecycle, CI tests, SIEM.

## 5. When should policy enforcement and evaluation be separated using PEP/PDP/PIP/PAP?

```mermaid
flowchart LR
 R[Authenticated operation] --> PEP[PEP intercept and enforce]
 PEP --> PDP[PDP evaluates exact action and resource]
 PIP[PIP trusted subject resource context] --> PDP
 PAP[PAP author approval version distribute] --> REG[Signed policy registry]
 REG --> PDP
 PDP -->|Allow with obligations or deny| PEP
 PEP -->|Allow and obligations met| RES[Resource or tool]
 PEP -->|Deny or unknown| X[Controlled rejection]
 PDP -. decision .-> A[Durable audit]
```

| Component | Meaning | Placement and examples |
|---|---|---|
| PEP | Policy Enforcement Point | Gateway, Spring Boot method, retrieval service, MCP gateway, resource service, DB; enforces allow/deny and obligations |
| PDP | Policy Decision Point | OPA/Cedar/XACML or custom policy service; evaluates policies, trusted attributes |
| PIP | Policy Information Point | IAM/entitlement, resource registry, document ACL, device compliance signals |
| PAP | Policy Administration Point | Review, approval, version, signed policy bundles and distribution |

Policy request: subject (issuer, ID, tenant, roles, entitlement version), workload ID, resource (tenant, type, ID, classification, ACL version), action, context (MFA, risk, device posture). Resolve from trusted sources, not browser headers. Response: decision ID, allow/deny, reason code, policy version, resource/action binding, expiry, required obligations (masking, no export, audit, approval). Unknown mandatory obligations or unverifiable policy => deny. The PAP lifecycle: repository -> automated positive/negative tests -> security approval -> signed version -> canary -> monitor -> rollback under policy freshness.

Local cell PDP avoids every request depending on remote central PDP; costs include sidecars/replication, fresh attributes, version rollout and revocation. Embedded PDP is lowest latency but coupled to application; sidecar/cell-local shares control within cell; centralized remote simplifies management but adds critical dependency. Use bounded last-known-good policy only within approved freshness/revocation constraints.

```mermaid
sequenceDiagram
 participant U as React/BFF
 participant G as API Gateway
 participant S as Service PEP
 participant I as PIP
 participant P as PDP
 participant D as DB
 participant A as Audit
 U->>G: Authenticated request
 G->>S: Scoped identity and request
 S->>I: Resolve current subject and resource ACL
 I-->>S: Trusted attributes
 S->>P: Exact action + resource + context
 P-->>S: Decision + obligations + version
 alt deny or unknown
 S->>A: Record decision/error
 S-->>U: 403 or 503 as appropriate
 else allow
 S->>D: Authorized tenant and version-bound read
 D-->>S: Data
 S->>S: Enforce mandatory obligations
 S->>A: Required audit
 S-->>U: Protected response
 end
```

### Authorization cache and revocation

Safe key includes tenant, subject/workload, entitlement version, resource/ACL version, action, policy version and relevant context fingerprint. TTL and Kafka invalidation improve freshness but do not guarantee immediate revocation. Critical actions use authoritative check or strong revocation/version guarantee; revalidate before sensitive side effect and long-running delivery as required. Prevent time-of-check/time-of-use (TOCTOU) with version checks, transactional enforcement where possible, bounded validity. Already disclosed bytes cannot be recalled.

## 6. When should we run STRIDE and how does it drive threat mitigations?

Identify assets, DFD, trust boundaries, threat classes, likelihood/impact, mitigations, validation and residual risk. Reassess when architecture/model/tools/data flows change.

| STRIDE | Threat example | Mitigation |
|---|---|---|
| Spoofing | Impersonate employee or service | MFA, issuer/audience/signature checks, workload identity |
| Tampering | Modify policy source, ACL metadata or event | Write controls, integrity, signatures where needed, versioning |
| Repudiation | Employee denies approved risk update | Durable tamper-resistant correlated audit |
| Information disclosure | Cross-tenant RAG or LLM prompt leaks | Isolation, authoritative ACL, DLP, output checks |
| Denial of service | Runaway agent exhausts quotas | Quotas, bounded loops, backpressure, cells |
| Elevation of privilege | Agent calls restricted tool | Least privilege, action authorization, argument validation, approval |

Risk score = likelihood x impact (illustrative ordinal 1–5 each; not an actual bank risk report). E.g. cross-tenant leakage 4 x 5 =20; prioritize mitigations, assign owners, test and formally review residual risk. Trust boundaries: browser->edge, edge->private services, service->data, orchestrator->MCP, retrieval->LLM, bank->external provider. Treat user prompts, indexed content and model/tool outputs as untrusted data.

## 7. Where should Spring Boot and React enforce each security control?

Illustrative integration snippets, not a standalone compilation or version-verified SDK guide. In a stateless bearer-only resource API, CSRF may be disabled; cookie-based BFF must protect against CSRF.

```java
@Bean
SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http.securityMatcher("/service-api/**")
        .csrf(c -> c.disable()) // bearer API only, not cookie-based BFF
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(a -> a
            .requestMatchers("/service-api/risk/**").authenticated()
            .anyRequest().denyAll())
        .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
        .build();
}
// Also validate issuer, algorithm/signature, audience, expiry/not-before and scopes.
// Provide another appropriately configured filter chain for BFF/session routes.
```

```java
@Service
class RiskDocumentService {
    private final PolicyInformationService pip;
    private final PolicyDecisionService pdp;
    private final DocumentRepository repository;
    private final SecurityAudit audit;
    private final ObligationEnforcer obligations;
    // Constructor omitted.
    RiskDocument read(Jwt token, String id) {
        AuthzRequest request = pip.resolveTrusted(token, id, "DOCUMENT_READ");
        // PDP on dependency failure throws controlled unavailable; never bypass.
        Decision decision = pdp.evaluate(request);
        audit.recordRequiredDecision(request, decision);
        if (!decision.allowed() || !decision.matches(request)) {
            throw new AccessDeniedException("Access denied");
        }
        // Implement tenant, document, ACL version and required current authorization.
        RiskDocument doc = repository.findAuthorized(request, decision);
        return obligations.enforceOrDeny(doc, decision);
    }
}
```

Policy as code example (subject/resource attributes are server-verified; never directly accept frontend claims):
```rego
package enterprise.risk
import rego.v1
default allow := false
allow if {
  input.subject.tenantId == input.resource.tenantId
  input.subject.department == input.resource.department
  input.context.mfaVerified
  input.context.deviceCompliant
  input.context.resourceAclAllowed
  input.action == "DOCUMENT_READ"
  "RISK_ANALYST" in input.subject.roles
}
```

PostgreSQL defense-in-depth (logical illustration; tenant context set in the same transaction by trusted service; use restricted role, parameterized SQL and additional document ACL). A compromised service able to set arbitrary tenant context is not contained by RLS alone.

```sql
ALTER TABLE risk_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_documents FORCE ROW LEVEL SECURITY;
CREATE POLICY department_read ON risk_documents FOR SELECT TO risk_application
USING (tenant_id = current_setting('app.tenant_id', true)
  AND department_id = current_setting('app.department_id', true));
SELECT set_config('app.tenant_id', :trustedTenant, true);
SELECT set_config('app.department_id', :trustedDepartment, true);
```

React uses BFF opaque HttpOnly Secure session cookie; server holds OAuth tokens. Apply SameSite plus CSRF checks, CSP, safe rendering, CORS restrictions, session fixation prevention and expiration. UI permission-aware actions are UX, not security. Do not expose raw JWTs, prompts, sensitive records, or bearer tokens in SSE URLs.

## 8. When should GenAI security controls fail closed or degrade safely?

| Failure or risk | Control and outcome |
|---|---|
| IdP unavailable | Only currently valid approved sessions; no insecure new login |
| Invalid/expired/wrong-audience token | Reject; refresh through authorized auth flow |
| PDP/PIP unavailable | Cannot establish mandatory permission -> fail closed / 503 |
| Policy registry down | Trusted LKG only while applicable freshness/revocation permits |
| Stale ACL in vector DB | Resolve candidate IDs + authoritative batch check before text/rerank/model; suppress revoked/deleted content |
| Tool arguments supplied by model | Validate signature/identity, action, customer ID, schema, scope, approval |
| Prompt injection in document | Treat content as data, not instruction; controls outside model |
| Provider fallback | Only eligible provider for data classification, region, capability and budget |
| Guardrail/DLP failure | Deny protected operation, or approved equivalent validation |
| Output stream interrupted | Replay only authorized verified chunks; recheck ownership and permissions |
| KMS/secrets outage | Do not disable encryption or use insecure static secrets |
| Audit sink unavailable | Durable buffer; refuse operations requiring guaranteed audit when persistence unavailable |
| Compromised workload identity | Revoke/contain/rotate, investigate and reconcile |

# PART B — Resiliency fundamentals (EA02)

## 9. Which failure model determines reliability, availability or resiliency controls?

Reliability means correct behavior over time. Availability means accessible when required. Resilience means withstand, contain, degrade safely, recover. Fault tolerance means continuing despite certain failures. Durability means committed data survives. Recovery means restore safely. Disaster recovery means recover from larger loss; business continuity includes processes, people and regulatory requirements.

| Failure | Example | Mechanism |
|---|---|---|
| Transient | Momentary network/503 | Bounded safe retry + backoff/jitter |
| Persistent | Provider unavailable | Breaker + eligible failover |
| Slow | Dependency hangs | Deadline, timeout, cancellation, isolation |
| Partial | One search branch fails | Independent results, quality-aware degradation |
| Cascading | Slow database exhausts thread pools | Bulkhead, load shed, breaker |
| Resource exhaustion | Token/DB pool exhausted | Admission, quota, backpressure |
| Duplicate | Kafka redelivery, browser retry | Idempotency, unique key, inbox |
| Inconsistent | One index or business step succeeds | Saga, publication barrier, reconciliation |
| Infrastructure | Node or AZ loss | HA, probes, redundant placements |
| Regional | Region loss | Approved DR, backup, restore, fencing |
| Logical | Faulty deployment/policy/schema | Canary, rollback, replay/repair |
| Semantic | Hallucination or invalid tool args | Validation, quality gates, abstention |

Hinglish: Failure ko detect -> contain -> withstand -> recover karo. Retry har situation ka solution nahi hai. Agar system slow hai, aur retries badha diye, toh problem accelerate ho sakti hai.

## 10. When should I use each resiliency pattern and what problem does it solve?

### Decision comparisons across overlapping mechanisms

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

### Core resiliency patterns with exact responsibilities

| Pattern | Purpose / implementation | Important trade-off |
|---|---|---|
| Timeout | Upper bound on waiting for one operation; connect/read/execution timeouts | Too low = false failures; timeout doesn't prove remote work stopped |
| Deadline propagation | Pass end-to-end deadline; remaining = deadline − now | Coordinate clocks and reserve safety margin; cancel descendants |
| Retry | Repeat retryable, safe operations within deadline and budget | Avoid retries on auth/validation/permanent errors or uncertain writes |
| Backoff/jitter | Randomized capped exponential delay, respect Retry-After | Adds latency; prevents synchronized retry storms |
| Circuit breaker | Closed normal, open reject fast, half-open limited probes | Threshold/window isolate unhealthy dependency; avoid opening all tools |
| Bulkhead | Separate thread, semaphore, DB, queue or cell resources per failure domain | Costs reserved capacity; prevents resource starvation |
| Fallback | Alternative dependency/answer path that is approved and equivalent enough | Never invent success or bypass security |
| Graceful degradation | Disable optional features; return honest partial service | Assess business evidence/quality requirements |
| Rate limiting | Bound arrivals per interval (token bucket) | Distinguish user requests, tool invocations and tokens |
| Throttling | Slow consumption rate | Queue delay; bound queues |
| Backpressure | Slow/stop producers to meet consumer capacity | Propagate lag; prevent unbounded buffering |
| Admission control | Pre-reserve capacity, deadline, budget for work system can finish | Requires demand estimators, reconcile reservations |
| Load shedding | Reject/defer low-priority excess work | Return 429/503 as appropriate; avoid unfair starvation |
| Idempotency | Same operation/key results in same business effect | Store request fingerprint, result/status; not only dedup transport |
| Failover | Move to approved healthy replica/provider/DR cell | Check compatibility/residency; prevent two active owners |
| Redundancy | Multiple independent instances/replicas | Correlated failure can defeat redundancy |
| Self-healing | Kubernetes restart/replace unhealthy worker | Stateful recovery still needs durable state |
| Hedged read | Bounded duplicate read to eligible replica, cancel slower | Increases load; don't hedge writes without safe idempotency |
| Compensation | Reverse business effect semantically if appropriate | Not physical rollback or always possible |
| Reconciliation | Compare authoritative states, resolve unknowns and repair | Requires durable IDs, ownership, alerts |

```mermaid
flowchart TD
 A[Authorized request] --> Q[Rate and admission control]
 Q --> B[Bulkhead]
 B --> C{Circuit permits call?}
 C -->|No| F[Approved fallback or controlled reject]
 C -->|Yes| T[Call within remaining deadline]
 T --> R{Result}
 R -->|Success| V[Validate response]
 R -->|Transient safe retry| J{Global retry budget available?}
 J -->|Yes| W[Backoff and jitter]
 W --> C
 J -->|No| F
 R -->|Ambiguous write| S[Status inquiry and reconcile]
 R -->|Permanent failure| E[Controlled error]
```

Circuit stages: CLOSED records outcome; OPEN fails fast for configured interval; HALF_OPEN permits limited probes, closes after sufficiently healthy outcomes or reopens. Partition by dependency/provider endpoint/tool as appropriate, avoid global breaker; 429 quota isn't necessarily health failure. Apply all timeouts within one deadline; one layer owns each dependency retry, SDK retries coordinated. Avoid independently allowing retries at 3 layers (3^3 = 27 provider attempts).

## 11. When do distributed transactions, Kafka, database/cache, infrastructure and frontend require distinct recovery patterns?

| Domain | Architecture topics and patterns |
|---|---|
| Distributed transaction | Local ACID; Saga orchestration/choreography; outbox and inbox; idempotent consumers; compensation, forward recovery and reconciliation; concurrency and fencing |
| Event-driven/Kafka | Partition by tenant/document key; replication; consumer groups; commit only after durable processing/handoff; retry topics/DLQ; lag, rebalance and replay; duplicate/out-of-order events |
| Database | Replication/failover, read-replica lag, split-brain prevention/fencing, isolation/transactions, connection pool limits, backups/PITR |
| Cache | Redis HA; stampede (single-flight, jittered TTL), penetration (safe negative caching if allowed), avalanche (stagger expiry), stale permission risk and invalidation |
| Infrastructure | Multi-AZ replicas, redundant routing, health checks, liveness/readiness/startup probes, graceful drain, rolling/canary releases, cells, capacity reserves |
| Frontend | React Error Boundaries for rendering errors, error state for async failures, microfrontend isolation, recover session safely, SSE reconnection, mutation idempotency |
| Disaster recovery | Define business RTO/RPO by data/journey, backup + restore drill, active-active/passive with write ownership, DR target eligibility, region failover/failback |
| Verification | Fault injection, FMEA, load/stress/spike/endurance tests, recovery drills, security and business correctness assertions |

### Saga example — risk update with notifications

A local transaction updates risk score + operation record + outbox event. An outbox relay publishes to Kafka (may publish duplicates); consumers dedup with inbox/unique business key. If downstream notification fails, retry from durable state; if a later business requirement truly demands reversal, use approved compensating action and audit. Do not claim SQL @Transactional spans all systems. Do not roll back a real-world completed side effect by merely deleting an operation record.

### Availability and DR measures

SLI = measured fraction of valid successful requests (or defined time-based availability); SLO = target; SLA = contractual agreement. Error budget = 1 − target. 99.9% time-based annual downtime ~8.76 h; 99.99% ~52.56 min/year or 4.38 min per average month; 99.999% ~5.256 min/year. RTO is target restoration duration, RPO tolerated data loss/time; MTTR/MTTD/MTBF describe observed recovery/detection/failure intervals. MTBF/(MTBF+MTTR) is an illustrative steady-state repairable-system model, not automatically end-to-end SLA. Availability and semantic correctness must be measured separately.

# PART C — Sixteen GenAI resiliency stories (EA02.10)

All scenarios follow Rahul's banking workflow. Numeric values, customer identifiers, provider names, workflow policies and database records below are hypothetical and not actual bank records or policies. These examples are designed as interview material.

## 12. Scenario 01 — When should G04 activate an approved secondary LLM instead of retrying the primary?

**Decision trigger:** A transient safe 503 may deserve a bounded retry; sustained dependency failures justify opening its breaker and eligible failover.

**When not / safety limit:** Decline if alternative capability, residency, data policy, quality, quota or deadline is not suitable.

Story: Rahul's risk analysis completed RAG policy retrieval and customer MCP calls. Primary provider A returns 503. With no isolation, repeated requests wait, exhaust resources and block the application.
Architecture: G04 keeps per-provider health, capacity and approved capability/data policies. One owner performs bounded retry for transient failure; circuit opens on persistent health degradation. Select eligible secondary B only if it supports the task, context length, structured output, latency/cost budget, domain evaluation, classification and data residency. Validate answer exactly as for primary. If no eligible candidate exists, controlled 503 or permitted alternative. Do not regenerate corresponding tool side effects merely because generation failed.
Hinglish: Provider A down hai toh B pe route karo, lekin B approved aur compatible hona chahiye. Confidential data arbitrary model ko nahi bhejna.
Metrics/tests: provider availability, breaker state, fallback rate, quality and cost regression; inject 503 and verify eligible failover, no call to disallowed provider.
Interview answer: I would isolate provider failures at the LLM gateway with provider-specific circuit breakers, bounded retries and health-aware routing. Failover is constrained by data policy, model capability, quality and remaining budget. If no safe candidate exists, I return a controlled failure instead of weakening governance.

## 13. Scenario 02 — When should 429 trigger backoff, adaptive routing or admission rejection?

**Decision trigger:** Respect provider retry guidance when remaining time permits; choose eligible alternate capacity or bounded queue/reject if quota cannot support work.

**When not / safety limit:** A 429 is not automatically a provider outage; do not open a global breaker indiscriminately or amplify retries.

Story: Quarter-end reports overload provider (illustrative 1,000 RPM, 2M TPM, 100 parallel calls); it returns 429. Immediate retries by every layer cause retry storm, long queues and widespread failure.
Architecture: reserve estimated tokens/calls/concurrency at admission, enforce provider and department quotas, reconcile actual consumption. Respect Retry-After; use exponential backoff with jitter and upper bound; choose other eligible model or queue asynchronous work if deadline allows, otherwise reject with retry hint. Separate provider quota exhaustion from health state. Do not wait indefinitely or release ambiguous reservations without reconciliation.
Example: base 500 ms, three retries => capped delays 0.5 + 1 + 2 = 3.5 seconds before jitter and call time. Account for provider retry guidance and global deadline. Initial attempt + retry count = total attempts.
Hinglish: 429 ka matlab provider ki capacity exceed hui hai. Immediate retry se aur load badhega. Quota check, bounded waiting, jitter aur alternate approved model.
Metrics/tests: RPM/TPM, 429 frequency, queue age, pending reservations, per-department rejections, retry amplification; inject throttling.
Interview answer: I would use token-aware admission and hierarchical quotas, distinguish traffic throttling from health failures, respect provider retry instructions, and route only to eligible alternatives. Work that cannot fit capacity and deadline must be queued with strict limits or rejected.

```mermaid
flowchart TD
 R[AI request] --> Q[User/domain/cell/model capacity and deadline]
 Q -->|Available| A[Invoke eligible model]
 Q -->|Unavailable| E{Alternative or bounded queue?}
 E -->|Yes| B[Route or defer]
 E -->|No| X[429 or 503]
 A -->|429| H[Retry After or bounded backoff and jitter]
 H --> Q
 A -->|Success| V[Validate]
```

## 14. Scenario 03 — When can RAG degrade to keyword evidence rather than fail over its vector database?

**Decision trigger:** Try compatible healthy replicas first; if authorized and current lexical evidence suffices for this risk tier, proceed in degraded mode.

**When not / safety limit:** Abstain if required policy evidence, citation, freshness or permissions cannot be verified.

Story: Rahul asks current policy for exposures above a hypothetical ₹10 crore. Vector search fails; LLM answering from training data could invent bank policy.
Architecture: G02 uses independent vector and keyword branches. Attempt healthy replica or compatible, fresh, eligible secondary vector index. If permitted, use authorized keyword-only retrieval, or a fresh authorization-aware cached evidence set. Check active version, ACL, required documents, citations and evidence adequacy before generating. If insufficient or policy mandates hybrid evidence, abstain or manual review.
Recovery hierarchy: replica -> compatible replica/index -> authorized lexical retrieval -> permitted fresh authorized evidence -> controlled abstention. Never use different vector spaces without validation.
Hinglish: Vector DB down ho toh relevant keyword evidence available hai? Agar safe aur sufficient hai toh degraded response; warna guess nahi karna.
Metrics/tests: search branch failures, evidence coverage, degraded mode/abstentions; disable vector store and ensure no unauthorized or stale answer.
Interview answer: I would isolate retrieval dependencies, use compatible failover and permit degraded retrieval only if evidence and authorization requirements remain satisfied. A financial policy question must not be answered from model memory merely to improve uptime.

## 15. Scenario 04 — When should embedding failures use an asynchronous durable queue instead of synchronous retries?

**Decision trigger:** If ingestion can be deferred within freshness constraints, persist parsed/chunked work, throttle and process only missing embeddings after recovery.

**When not / safety limit:** Do not defer urgent revocations/deletions behind bulk embedding; don't mix incompatible model spaces or publish incomplete knowledge.

Story: Compliance uploads 10,000 documents. Connector, parsing and chunking succeed; embedding endpoint fails. Blind restart loses work and creates partially indexed or outdated knowledge.
Architecture: Kafka durable event -> parsed/chunked artifact -> embedding queue -> workers -> staged indexes -> publication barrier. Persist per-document and per-chunk status. Retry transient issues with delayed topic/backoff; use bounded backpressure, quotas and DLQ/quarantine for permanent/exhausted work. Acknowledge Kafka only after durable completion or handoff; maintain source cursors and reconciliation. Keep previous version only if still valid and authorized.
Backlog: 200 incoming chunks/s × 30 min × 60 = 360,000. After recovery capacity 500/s, net drain 300/s -> 1,200 s = 20 min, assuming steady arrival. If service rate <= arrival, backlog does not drain. Bound queue retention and monitor freshness; prioritize revocations/deletions.
Embedding model fallback caveat: model-version/dimension/similarity compatibility and query embedding must match index; a different model generally requires its own index generation and migration.
Hinglish: Parsing/chunking dobara mat karo. Durable staged state se missing embeddings process karo. Model change karna ho toh compatible index pair chahiye.
Metrics/tests: queue lag, backlog age, success rate, token cost, publish freshness, DLQ; switch provider off and prove safe recovery.
Interview answer: I would decouple embedding from ingestion through durable work queues and checkpointed stages. Backpressure and bounded retries protect capacity; successful work remains staged until all required indexing and validation complete.

## 16. Scenario 05 — When should hybrid retrieval accept a single successful branch instead of requiring both?

**Decision trigger:** At bounded deadline, evaluate the available authorized results for task-specific sufficiency. Standard low-risk use may permit one branch; protected workflows may require both.

**When not / safety limit:** Do not pretend the result is full hybrid retrieval or conflate query degradation with ingestion publication.

Story: Parallel hybrid retrieval returns keyword results but vector branch exceeds deadline. A naive all-or-nothing fan-in loses useful data.
Architecture: independently schedule branches with per-branch budgets, track partial outcome. Both success -> hybrid fusion (e.g. RRF) + rerank. One success -> authorized single-mode evidence if risk-tier quality gate passes. Both fail -> approved alternative or abstain. RRF concept: sum 1/(k + rank) across applicable ranked lists; tune k by evaluation, not fixed assumption. Do not pretend partial results are complete. Separate query-mode degradation from ingest publication requirement.
Hinglish: Hybrid retrieval mein dono query engines independent hain. Ek fail ho toh result sufficient hone par single-engine mode; otherwise fail safely.
Metrics/tests: branch latency P95/P99, partial retrieval count, recall/citation accuracy, abstentions; inject branch timeout to verify gate.
Interview answer: I would collect retrieval results independently within a bounded deadline, combine successful branches when permitted, and validate evidence sufficiency before generation. Partial query success does not imply that partial indexing is safe to publish.

```mermaid
flowchart TD
 Q[Authorized query] --> V[Vector retrieval]
 Q --> K[Keyword retrieval]
 V --> C[Collect branch outcomes within deadline]
 K --> C
 C --> P{Both succeeded?}
 P -->|Yes| F[Rank fusion and rerank]
 P -->|No| A[Eligible available authorized evidence]
 F --> G[Grounding and freshness gate]
 A --> G
 G -->|Pass| L[Authorized LLM context]
 G -->|Fail| X[Abstain or escalate]
```

## 17. Scenario 06 — When should an ingestion job use per-chunk checkpoints, fencing and a publication barrier rather than restart?

**Decision trigger:** Partial writes may already exist; durable manifest plus deterministic upsert and lease fencing allow safe resume of missing work and version-bound activation.

**When not / safety limit:** A numeric progress count alone is unsafe for parallel completion; stale/deleted revisions must not become active.

Story: Policy V3 generates 1,000 chunks; worker crashes after 600. Restarting from beginning duplicates records and embedding calls and might publish incomplete content.
Architecture: durable job key tenant/document/version/pipeline generation, per-chunk manifest, deterministic chunk IDs and model-specific indexes, idempotent upserts, completion checkpoints, recoverable leases and fencing tokens. New worker compares expected IDs/checksums to actual index, resumes missing 400 only; if result lost before durable storage, re-embedding may be required. Parallel processing needs per-item records, not one numeric cursor. Verify both vector and keyword indexes, active revision/ACL and search visibility; atomically publish registry pointer. Source tombstone/revoked version must not reappear.
Hinglish: 600 completed chunks check karo, 400 missing process karo; blind insert nahi. Last completed numeric offset sufficient nahi if workers parallel.
Metrics/tests: duplicate upserts, manifest mismatch, retry/DLQ, age, stale-version rejection; kill worker after index write before checkpoint and verify no duplicate active chunks.
Interview answer: I would use durable stage and chunk-level checkpoints, deterministic identities, idempotent writes and reconciliation. A publication barrier activates only the fully validated document version. Lease/fencing and authoritative revision guards prevent stale worker updates.

## 18. Scenario 07 — When should an MCP tool outage be isolated, skipped or stop the whole workflow?

**Decision trigger:** Isolate the failing tool; omit only optional data when quality/business policy permits. Mandatory evidence/action requires authorized equivalent or controlled stop.

**When not / safety limit:** Global breaker is too broad; a fallback is not equivalent just because its endpoint is available.

Story: Risk workflow requires getCustomerProfile and getTransactionHistory; getCustomerFeedback is optional. Feedback MCP fails.
Architecture: G03 isolates server/tool/department resources: scoped breaker, short timeouts, separate semaphore bulkheads, dependency health. Orchestrator marks each tool mandatory, optional or conditional. On optional failure continue with caveat. Required financial data failure -> approved authoritative equivalent or stop. No global MCP breaker. Maintain dynamic tool registry only under governance; tool discovery failure must not expand tool access.
Hinglish: Ek optional MCP server fail hai toh poora agent workflow stop nahi karna. Mandatory transaction history missing ho toh incomplete analysis blindly mat dena.
Metrics/tests: per-tool failures, bulkhead saturation, optional skips, mandatory workflow failures. Disable feedback MCP and verify healthy tools continue.
Interview answer: I would isolate MCP tools using per-dependency circuit breakers and bulkheads, and classify each step by business criticality. Optional steps can degrade honestly, while mandatory steps require an approved fallback or controlled failure.

## 19. Scenario 08 — When must a timed-out side-effecting MCP call be reconciled instead of retried?

**Decision trigger:** If outcome is ambiguous, query authoritative operation status using the same operation ID and canonical action. Retry only if idempotency contract makes it safe.

**When not / safety limit:** Timeout is not transaction failure; no blind repeat, invented success or blanket compensation.

Story: Authorized Risk Manager approved changing C1001 risk score 65 -> 80. Tool update commits to DB but response is lost. The orchestrator sees timeout; operation may have succeeded.
Architecture: create stable action operation ID before first dispatch; send same key and canonical request hash on retry. Downstream validates scope and binds key to tenant/subject/action/arguments. Persist operation status, business write and outbox in one local transaction when possible. Status API may return SUCCEEDED, IN_PROGRESS, retryable/permanent failure, NOT_FOUND, or caller UNKNOWN. Use authoritative status query and bounded reconciliation. Never blindly repeat an uncertain side effect. Cancellation means stop future steps plus reconcile in-flight work, not assume rollback.
```mermaid
sequenceDiagram
 participant A as Agent
 participant G as MCP Gateway
 participant R as Risk Service
 participant D as Authoritative DB
 A->>G: update with OP-9001
 G->>R: Authorized same action/key
 R->>D: Business write + operation record + outbox
 D-->>R: Committed
 R--xG: Network loses response
 G-->>A: OUTCOME_UNKNOWN
 A->>G: GET operation OP-9001
 G->>R: Authorized status inquiry
 R-->>G: SUCCEEDED original result
 G-->>A: Return existing success
```
```sql
CREATE TABLE tool_operations (
 tenant_id TEXT NOT NULL, operation_id TEXT NOT NULL,
 authorized_subject TEXT NOT NULL, tool_name TEXT NOT NULL,
 request_hash TEXT NOT NULL, status TEXT NOT NULL,
 result_ref TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 PRIMARY KEY (tenant_id, operation_id)
);
```
| Status | Decision |
|---|---|
| SUCCEEDED | Return original result, don't repeat |
| IN_PROGRESS | Wait/poll within budget |
| FAILED_RETRYABLE | Retry same key only under idempotency contract |
| FAILED_PERMANENT | Stop |
| NOT_FOUND | Same-key retry only with authoritative safe contract |
| UNKNOWN | Reconcile / escalate |
Hinglish: Timeout ka matlab transaction fail nahi. DB commit ho chuka ho sakta hai. Pehle status check karo, same idempotency key use karo.
Metrics/tests: unknown outcomes, duplicate effect count, reconciliation age; deliberately drop post-commit response. No duplicate score update, notification or event.
Interview answer: A timeout is an ambiguous execution outcome. I would preserve the original operation identity and reconcile with the system of record before any retry. Where supported, a downstream idempotency contract and transactional outbox ensure effectively-once business effects.

## 20. Scenario 09 — When should a crashed agent resume from a durable checkpoint instead of restarting?

**Decision trigger:** Resume safe persisted state with a new ownership lease and epoch, preserving budgets and revalidating authorization; reconcile uncertain in-flight operations.

**When not / safety limit:** Do not resume stale workflow state blindly; checkpoint alone cannot ensure exactly-once external effects.

Story: Agent completes intent, RAG, customer profile, transactions, analysis, then pod dies before approval. Memory-only state means costly restart and possible duplicate side effects.
Architecture: persist workflow ID, graph version, next/completed nodes, state/evidence refs, tool operation IDs, budget consumption, deadline, approval state and execution ownership. Scheduler detects lease expiry; replacement worker claims with new epoch/fencing. Restore checkpoint and reconcile uncertain tool executions. Revalidate authorization, evidence freshness and approvals. LangGraph checkpointing or durable engine (e.g. Temporal); PostgreSQL state, event queue and Kubernetes recovery. Avoid redundant orchestration frameworks unless justified. Checkpoint doesn't make remote writes exactly-once.
```mermaid
sequenceDiagram
 participant A as Worker A
 participant C as Checkpoint
 participant Q as Scheduler
 participant B as Worker B
 A->>C: Persist completed analysis and next approval node
 Note over A: Worker crashes
 Q->>Q: Lease expires; assign new epoch
 Q->>B: Claim workflow
 B->>C: Restore state and budget
 B->>B: Reconcile tools; revalidate policy
 B->>C: Resume and persist new state
```
Hinglish: Completed work repeat nahi karna, safe checkpoint se resume. Agar tool execute hua aur checkpoint nahi save hua, operation status reconcile karna.
Metrics/tests: recovery lag, checkpoint age, failed leases, repeated side effects, resumed cost; kill at each step boundary.
Interview answer: I would implement durable execution with versioned checkpoints and exclusive ownership. Recovery resumes the last safe point, reconciles ambiguous tool operations, revalidates authorization and preserves budgets across restarts.

## 21. Scenario 10 — When should a deterministic controller stop a looping agent or authorize one more step?

**Decision trigger:** Before every action verify time, steps, calls, cost/tokens and progress; replan only in remaining budget when progress is plausible.

**When not / safety limit:** Do not trust the LLM to enforce its own cap or reset consumption on restart.

Story: Rahul's agent repeatedly rewrites policy search, retrieves insufficient evidence and retries indefinitely, exhausting tokens and provider capacity.
Architecture: deterministic execution budget controller outside LLM checking maximum steps, calls, retrieval attempts, total tokens, deadline, cost, repeated action fingerprints and progress. Reserve budget before calls; reconcile actual usage; store counters durably. For no progress replan within limits or stop/abstain/escalate. Example 15 steps, 8 model calls, 10 tools, 3 searches, 30,000 tokens, 60s, $0.50 illustrative cap; policy varies by workflow and provider.
Hinglish: LLM ko apna budget decide nahi karne dena. Controller har next action se pehle check kare, budget khatam toh stop.
Metrics/tests: budget exhaustion, tokens per success, repeated actions, incomplete flows; force cycle to prove cutoff and no new calls.
Interview answer: I would bound probabilistic agent execution with deterministic time, step, call, token and cost limits plus progress detection. Counters survive restarts, and exhaustion returns a safe partial result or escalation rather than endless retry.

## 22. Scenario 11 — When should malformed structured output be regenerated, rejected or passed to business validation?

**Decision trigger:** Attempt bounded repair/regeneration when recoverable; parse/schema is only first stage, then exact-resource/business authorization and quality checks.

**When not / safety limit:** Valid JSON can be malicious or wrong; do not execute unvalidated tool calls.

Story: Expected riskScore integer 0–100, riskLevel enum; model returns "approximately eighty" or truncated JSON. Valid syntax can still violate schema.
Architecture: prefer supported native structured output, parse -> JSON schema -> resource/action validation -> deterministic business constraints -> authorization -> evidence quality -> output security. Bounded regeneration/repair with validation feedback; no side-effect tool executed from malformed content. Unknown required fields and invented customer IDs rejected. If still invalid, controlled failure/manual review.
Example: {"customerId":"C1001","riskScore":80,"riskLevel":"HIGH","recommendation":"MANUAL_REVIEW","requiresApproval":true}. Illustrative JSON schema: object, required fields, additionalProperties=false, score integer min 0 max 100, risk enum LOW/MEDIUM/HIGH, recommendation enum NO_ACTION/MANUAL_REVIEW, boolean approval. Actual approval and score determination come from business policy, not model's boolean.
Hinglish: JSON parse ho gaya toh business data valid nahi ho gaya. Schema + business + authorization + grounding check mandatory.
Metrics/tests: parse/schema/business error rates, regeneration count/cost, blocked invalid actions. Inject malformed and wrong customer output.
Interview answer: I would enforce a versioned output contract and deterministic business/resource validation. Regeneration is bounded by the existing execution budget, and no downstream tool execution occurs until its arguments and authorization are verified.

## 23. Scenario 12 — When should an apparently successful LLM answer be withheld for semantic failure?

**Decision trigger:** Reject unsupported or contradictory claims; use current evidence, citations and deterministic critical rules, then bounded recovery/abstention.

**When not / safety limit:** A fluent HTTP 200 is not a verified answer; LLM-as-judge alone is insufficient for critical financial facts.

Story: Authorized hypothetical policy says ₹10 crore, model says ₹15 crore. HTTP 200, schema valid, but wrong business outcome.
Architecture: assess claims against retrieved evidence, citation accuracy, current policy/version and authoritative deterministic rule or system of record; use groundedness and contradiction checks plus offline representative evaluations. Retrieve better evidence/rewrite query/regenerate within budget, then abstain/human review if still uncertain. For credit limits and financial calculations use deterministic approved rules, not sole LLM judge. High-risk output may require full verification before release.
Hinglish: HTTP 200 technical success hai; wrong credit limit semantic failure hai. Source-of-truth se validate karo, nahi toh abstain.
Metrics/tests: groundedness, citation accuracy, exact-value business accuracy, abstention, false pass/false block, quality regression using representative datasets.
Interview answer: AI resiliency includes semantic failures. I would evaluate evidence, citations and business rules before releasing high-impact answers, use bounded recovery, and escalate when accuracy cannot be established. LLM-as-judge is not a guarantee.

## 24. Scenario 13 — When can SSE reconnect replay the same execution, and when is separate workflow recovery needed?

**Decision trigger:** For transport loss alone, authorized replay retained events from cursor in same execution. For workflow/generation failure, recover that independently from safe state.

**When not / safety limit:** Retrying start may duplicate costly actions; replay cannot recreate lost generation or retract leaked raw tokens.

Story: Client receives events 101/102 then network disconnects; agent may still be running. Resubmit launches duplicate costly workflow.
Architecture: start idempotent POST -> stable execution ID, BFF resolves owning cell -> authorized event stream. Persist safe progress/verified chunks with monotonically increasing per-execution event IDs. Reconnect with Last-Event-ID/cursor, reauthorize owner/current entitlements, replay retained events after cursor and dedup at client. Retention bound, cursor-expired status snapshot, heartbeat, slow-client backpressure, jittered reconnect, cancellation; do not use bearer token in URL. Open SSE headers cannot change status code: authorized terminal error event when possible.
```mermaid
sequenceDiagram
 participant UI as Browser
 participant B as BFF
 participant W as Durable workflow
 participant E as Event store
 UI->>B: POST execution + idempotency key
 B->>W: Start or reuse execution
 W-->>B: Execution ID
 UI->>B: GET events
 W->>E: Safe verified event 101/102
 B-->>UI: Event 101/102
 Note over UI,B: Client disconnects
 W->>E: Persist events 103/104
 UI->>B: Reconnect cursor 102
 B->>B: Reauthorize ownership/access
 B->>E: Read events after 102
 E-->>B: 103/104
 B-->>UI: Replay and continue
```
SSE recovery resumes application event delivery, not necessarily upstream LLM token generation. If generation itself failed, regenerate safe unfinished segment or return controlled status. Do not stream unverified high-risk content or internal reasoning and secrets; prior disclosure cannot be retracted.
Hinglish: SSE connection aur actual agent execution separate rakho. Reconnect same workflow ID se, duplicate request nahi.
Metrics/tests: reconnect count, duplicate event display, buffer saturation, expired cursor, stream duration, TTFT/time to first verified output; disconnect browser and verify replay/auth.
Interview answer: I would decouple durable execution from transport. A stable execution ID, idempotent start, event sequence, replay buffer and authorized reconnect preserve continuity without duplicating the workflow.

## 25. Scenario 14 — When should approval outage suspend a workflow rather than allow it to proceed?

**Decision trigger:** Approval-required action must suspend durably and release active resources; resume only after exact authorized unexpired approval and current revalidation.

**When not / safety limit:** No bypass, automatic approval, or reusing approval for changed arguments.

Story: Risk analysis is complete, score update requires a Risk Manager. Approval system unavailable. Bypassing it is prohibited and losing analysis unnecessary.
Architecture: persist proposed action and pending approval, release compute while suspended; idempotent approval submission when recovered. Approval binds exact subject, action, target, args/hash, operation ID, permitted approver and expiry/policy/version. On event resume, revalidate current authorization, data version, maker-checker and exact operation; reapprove if material changes; expire/reject/cancel per policy.
```mermaid
stateDiagram-v2
 [*] --> AnalysisComplete
 AnalysisComplete --> ApprovalPending
 ApprovalPending --> WaitingForService: unavailable
 WaitingForService --> ApprovalPending: recovered
 ApprovalPending --> Approved
 ApprovalPending --> Rejected
 WaitingForService --> Expired
 ApprovalPending --> Expired
 Approved --> Revalidate
 Revalidate --> ApprovalPending: material change
 Revalidate --> Rejected: access revoked
 Revalidate --> Execute: still authorized
 Execute --> Complete
 Complete --> [*]
 Rejected --> [*]
 Expired --> [*]
```
Hinglish: Analysis save karo; approval pending rakho. Manager approval ke bina bank record modify mat karo. Long waiting mein application thread/LLM open nahi rehna.
Metrics/tests: pending age, expired approvals, duplicate approval requests, unauthorized writes (target zero); kill approval service and verify no side effect.
Interview answer: I would suspend the workflow durably at the approval boundary, never bypass mandatory approval, and resume after authorized approval and revalidation. Completion of analysis and completion of business action are distinct statuses.

## 26. Scenario 15 — When are cells and reserved department quotas necessary rather than one shared pool?

**Decision trigger:** When noisy-neighbor load threatens critical SLOs, isolate both cells and departments, reserve capacity and control shared bottlenecks.

**When not / safety limit:** Cells alone don't remove provider, IdP or Kafka contention; cross-cell failover requires approved target and ownership.

Story: Quarter-end Compliance generates thousands of reports; Risk shares cell A and Protection uses reserved cell B. If all use shared compute/providers, Compliance can exhaust capacity.
Architecture: V5 cells A Compliance+Risk, B Protection, C Support+Feedback. Cell-local gateways and worker pools, plus within-cell department isolation, separate concurrency/queues for interactive and batch, fair scheduling, reserved quotas, capped borrowing, load shed/defer low priority work. G01/G04 shared limits, local leased quotas and provider capacity coordination. Shared Kafka, IdP, PDP, DB, DNS/network and control-plane dependencies still constitute correlated failure domains. Partition/allocate them where justified; isolate latency/connection pools and validate capacity after AZ loss.
Example quotas of hypothetical 10M TPM: Risk 3M (30%), Protection 2.5M (25%), Compliance 2M (20%), Support 1.5M (15%), Feedback 1M (10%). Capacity borrowing must preserve reservations; no hard assumption that every customer uses same tokens/request.
Hinglish: Compliance ka load Risk aur Protection ko down na kare. Cell A ke andar bhi per-department bulkhead chahiye, kyunki Risk aur Compliance ek cell share karte hain.
Metrics/tests: cell/department saturation, admission rejects, reserved vs actual, quota lease age, critical SLO, shared provider concurrency; load one department and validate others.
Interview answer: I would establish cell-local resource isolation, hierarchical quotas, fair scheduling and reserved critical capacity. Cells alone do not eliminate shared dependencies, so I would analyze correlated failure domains and enforce limits at every scarce resource.

## 27. Scenario 16 — When must mandatory guardrail failure fail closed, and which fallback is acceptable?

**Decision trigger:** When mandatory protection cannot verify data/action/output, block or suspend. Only explicitly approved equivalent control can preserve required guarantee; optional formatting may degrade.

**When not / safety limit:** Never bypass DLP/resource authorization/approval to maintain uptime.

Story: Request contains sensitive customer data; mandatory PII/DLP check unavailable. Catching exception and proceeding to external LLM improves apparent uptime but leaks data.
Architecture: classify required vs optional controls. For external-transfer DLP, document ACL, tool authorization, required output checks and approval, deny/suspend if unable to verify; approved equivalent control only if it provides required guarantee. Optional styling may degrade. Local model may be eligible only under approved distinct workflow; no blanket bypass.
```java
LlmResponse generate(LlmRequest request) {
  GuardrailDecision decision = guardrail.validateOrThrowUnavailable(request);
  if (!decision.allowed()) throw new AccessDeniedException("Blocked by policy");
  ApprovedModel model = router.selectEligible(decision);
  LlmResponse response = client.generate(model, decision.sanitizedRequest());
  return outputGuardrail.validateOrWithhold(response); // required checks
}
```
Hinglish: Resiliency ke naam par security disable nahi kar sakte. Secure failure better than unauthorized disclosure.
Metrics/tests: guardrail availability, blocked data transfers, bypass count (target zero), audit durability; disable guardrail and assert no protected transfer.
Interview answer: Mandatory security controls must fail closed. I would use resilient approved equivalent controls where available and decline the protected operation otherwise. Availability optimization cannot supersede authorization, data protection or approval policy.

## 28. When should each of the 16 failures trigger a specific operational decision?

| # | Failure | Primary recovery | Must never happen |
|---|---|---|---|
| 1 | LLM provider outage | Circuit breaker + eligible failover | Unauthorized provider |
| 2 | 429 quota | Quotas, backoff/jitter, adaptive routing | Retry storm/unbounded queue |
| 3 | Vector store unavailable | Compatible failover or approved evidence | Guess bank policy |
| 4 | Embeddings unavailable | Durable asynchronous queue + retry/DLQ | Lose work/mix embedding spaces |
| 5 | Hybrid branch failure | Independent results + quality gate | Partial as complete |
| 6 | Ingest crash | Per-chunk checkpoint, idempotent replay, publish barrier | Publish incomplete/stale version |
| 7 | MCP tool down | Breaker/bulkhead and criticality-aware fallback | Global tool outage |
| 8 | MCP write timeout | Same operation ID, status/reconcile | Blind duplicate mutation |
| 9 | Agent crash | Durable checkpoint and fenced ownership | Uncontrolled restart |
| 10 | Loop | Budget + progress detection | Unlimited tokens/calls |
| 11 | JSON invalid | Schema + business validation, bounded repair | Execute invalid tool |
| 12 | Inaccuracy | Grounding, source-of-truth validation | Treat HTTP200 as correct |
| 13 | SSE disconnect | Reconnect same ID and replay | Duplicate execution/raw unverified output |
| 14 | Approval outage | Durable suspension | Bypass approval |
| 15 | Department overload | Cell and departmental isolation | Critical service starvation |
| 16 | Guardrail unavailable | Fail closed or equivalent approved control | Protected data leak |

Seven categories: dependency resiliency (1–5,7), data processing resiliency (4,6), execution resiliency (8–10), AI quality resiliency (11–12), interaction resiliency (13–14), platform resiliency (15), security resiliency (16). Traditional patterns complement AI-specific semantic and probabilistic failures.

# PART D — Cross-cutting extensions and earlier interview follow-ups

## 29. When do federated RAG and ingestion require idempotency, revision and publication barriers?

The saved ingestion interview notes contain both original practice answers and revised model answers; this document preserves important architectural outcomes, not a verbatim transcript or a claim of independent mastery.

```mermaid
flowchart LR
 S[SharePoint S3 API DB files web] --> C[Pluggable connectors and CDC]
 C --> K[Kafka create/update/delete/ACL]
 C --> L[Encrypted raw landing]
 K --> O[Durable orchestrator]
 L --> P[Parse OCR classify]
 O --> P
 P --> CH[Versioned chunk + provenance + source ACL]
 CH --> E[Embedding workers]
 E --> V[Staged vector index]
 CH --> W[Staged keyword index]
 V --> PUB[Manifest and publication barrier]
 W --> PUB
 PUB --> REG[Active document revision registry]
 REG --> G[RAG Gateway]
 G --> AUTH[Authoritative candidate authorization]
 AUTH --> CTX[Authorized context and citations]
 O <--> J[(Job/checkpoint state)]
 O --> DLQ[Retry / quarantine / DLQ]
```

Source change detection: webhooks, incremental polling, CDC; cursor plus periodic reconciliation; external link alone not enough. Ingestion asynchronous 202 Accepted with durable job ID; extraction/OCR, normalization, ACL enrichment, structure-aware chunking, embedding, dual indexes, publication and document lifecycle. Metadata tenant, department, source/document ID, authoritative revision, ACL/version, classification, citations/source URI/pages, chunking generation and embedding model/index pair. Authentication uploader not default document authorization; preserve source ACL.

| Existing follow-up | Architecture-level answer |
|---|---|
| Kafka duplicate event after offset not committed | At-least-once supported by idempotent consumer, event/inbox unique ID, job key, deterministic chunks, upsert, persisted checkpoints, leases/fencing, reconcile index actual state. Commit offset after durable handoff or completion. Kafka exactly-once cannot alone span external stores. |
| V3 completes before V2 | Partition key tenant+doc helps ordering, but parallel processing/retries reorder completion. Use authoritative source revisions, versioned index entries, desired_revision + compare-and-set active registry, tombstone checks; reject V2 publishing after V3. Opaque version sources need source-specific ordering/reread. |
| ACL sync delayed after employee transfer | Trusted current entitlements and prefilter plus authoritative document authorization of candidate IDs before any unauthorized text/reranker/model/cache/log. Fail closed on unknown restricted permissions; revocation stream/cache invalidation; check long-running operations per policy. |
| Vector indexed 100/100 but keyword 40/100 | Durable Saga/forward recovery: retain vector staged, retry missing keyword chunks, reconcile manifest, validate search visibility, ACL and version. Atomic logical registry activation, query filters active version in both engines. If permanently failed quarantine/compensate staged entries. No distributed ACID illusion. |
| Migrate 100M chunks to another embedding model | Model/index paired blue-green; capture snapshot+change watermark, backfill with checkpoints and quotas, dual apply live updates/deletions/ACL with version guards, reconcile, shadow evaluation, canary and atomic routing switch, maintain blue synchronized for rollback window then decommission. |

70 of 100 chunks persisted before Kafka offset commit: reclaim job with new fencing token, verify actual persisted IDs and checksums, skip verified 70, reuse durable embedding artifacts for remaining 30 or generate missing, verify both indexes and active version/ACL, publish then commit durable completion/handoff. Idempotency prevents duplicate logical effects; a provider call whose result was never stored might repeat and incur cost.

```sql
-- Example compare-and-set; check manifest readiness transactionally in registry.
UPDATE document_registry
SET active_version = :incoming_version
WHERE tenant_id = :tenant_id
  AND document_id = :document_id
  AND desired_version = :incoming_version
  AND (active_version IS NULL OR active_version < :incoming_version)
  AND deleted = FALSE;
```

Critical policy update or ACL revocation: suppress old version immediately when required, even if replacement not ready. Deletion tombstones prevent stale jobs resurrecting content; physical erasure/retention depends on approved legal and data policies.

## 30. When should the router use a deterministic strategy, BFF and idempotent workflow?

Select simplest authorized strategy: S01 deterministic API (complaint status), S02 RAG (policy answer), S03 bounded agent (Risk analysis), S04 approval-controlled action, S05 asynchronous batch feedback. Router filters candidates by domain, classification, residency, capabilities, current policy, health, quota, deadline, then reserves eligible cell capacity. Persist execution ID, owning cell and placement epoch; no arbitrary failover. Shared G01/BFF must be multi-AZ and sized. Browser reconnect to different BFF pod resolves same execution ownership.

```sql
CREATE TABLE execution_directory (
 execution_id UUID PRIMARY KEY,
 tenant_id TEXT NOT NULL, subject_id TEXT NOT NULL, domain_id TEXT NOT NULL,
 owning_cell_id TEXT NOT NULL, placement_epoch BIGINT NOT NULL,
 request_key TEXT NOT NULL, request_hash TEXT NOT NULL,
 status TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE (tenant_id, subject_id, domain_id, request_key)
);
```

POST /executions with idempotency key; same key + payload returns existing ID, conflicting payload 409. Provisional/confirmed/orphaned state with outbox/reconciliation for ambiguous cell dispatch. GET /executions/{id}/events (authorized SSE, retained cursor), GET status, POST cancel (authorize, reconcile in-flight side effects); approval endpoint separately scoped. Don't claim accepted means completed. Before headers: 400 malformed, 401 invalid identity, 403 forbidden, 409 conflict, 413 too large, 422 unsupported request, 429 rate/quota, 503 dependency/capacity, 504 deadline. After streaming begins send safe terminal event when possible; use status API to distinguish failed/unknown/complete. No unauthorized resource existence disclosure.

## 31. When do workload and failure headroom justify scaling and performance controls?

Scaling means capacity handles demand; elasticity adjusts it automatically. Performance means latency/throughput efficiency; scale alone may not fix p99. Use load balancing, stateless compute, partitioning, asynchronous queues, independent worker scale, bounded parallel calls, database indexes and query tuning, pooling, cache, CDN for public static assets only, code splitting, reactive IO for SSE; evaluate p50/p95/p99, TTFT and first verified output. Scale per bottleneck and prioritize critical workload; avoid retry amplification and unbounded concurrency.

### V5 saved baseline (illustrative, not measured or fixed production sizing)

| Input | Value |
|---|---:|
| Registered users | 100,000 |
| Daily active | 30,000 |
| Requests/active user/day | 10 |
| Active hours/day | 10 |
| Peak multiplier | 5x |
| Mean workflow duration | 8s |
| Average model calls/request | 2 |
| Average raw tokens/call | 4,600 |
| Business days/month | 22 |
| Mean stream duration | 10s |

Daily requests = 300k, monthly = 6.6M. Active average RPS = 300k/(10×3600) = 8.33. Peak = 41.67 RPS. Little's Law L = λW ≈ 333.36 mean in-flight executions at steady peak (plan >=334 before margin). Mean SSE connections ≈ 417 if one stream/request, model calls/sec ≈83.34, raw TPM ≈23M. Distinguish raw workload from optimized demand; measure actual workload distribution and failure/retry costs.

Separate saved ingestion interview scenario: 50,000 employees, 5,000 peak concurrent, 10 million documents, proposed p95 <=5s and 99.99% availability. These are a different scenario's targets, do not combine with V5 sizing without reconciliation. V5.04 proposes simple query <3s, standard RAG <6s candidate targets, complex agents/batch separate.

### BFF / HA sizing

Assume peak 42 streams/s × 10s =420 concurrent connections. Tested 200 concurrent streams/pod at target utilization 70% =140; base ceil(420/140)=3. Three AZs, equal pod placement and tolerate one AZ loss: pods/AZ ceil(3/2)=2, total six; surviving four support 560 at target. Also verify CPU, memory, FD, network, TLS, slow clients, rollout/burst margin. HPA based on saturation/active streams + capacity, not CPU alone; graceful drain. Autoscale isn't instantaneous.

### PDP example (different illustrative load)

10,000 RPS ×4 checks=40,000 decisions/s. If 60% **eligible** cache hits, 16,000 uncached. Benchmarked capacity 2,000 RPS/pod at 70% target -> ceil(16k/1400)=12 base instances. At mean 5ms, 80 concurrent uncached evaluations. Add failure/rollout/burst headroom. Sensitive writes may demand fresh access; don't weaken revocation for cache hit rate.

### Deadline example (standard RAG 6s proposed)

| Stage | Time |
|---|---:|
| G01/BFF | 200 ms |
| Input and router | 400 ms |
| Retrieval | 1200 ms |
| Inference | 3200 ms |
| Verification | 700 ms |
| Contingency | 300 ms |
| Sum | 6000 ms |

Local caps min(configured timeout, remaining overall deadline). Parallel branches use shared wall-clock budget, not additive per-branch deadlines. Approval workflows suspend and have different business deadlines.

## 32. When should we select optimization patterns and how do we prove FinOps benefit?

| Optimization | Trade-off / guard |
|---|---|
| Deterministic API rather than LLM | Use authoritative API only when truly meets user intent and access policy |
| Multi-model routing | Smallest eligible model that passes task/domain eval; fallback must preserve provider policies/quality |
| Exact/semantic caching | Restrict by tenant/subject/entitlements/document versions, policy, model, freshness, invalidation; semantic collisions can mislead |
| Adaptive top-K | Low K may reduce recall, high K increases noise and tokens; evaluate per use case |
| Hybrid + reranking | Better relevance but reranker adds latency and cost; use gated strategies |
| Summarize context | Can lose qualifications; preserve facts, provenance, ACL and version, reserve output tokens |
| Parallel branches | Reduce latency but consume concurrent resources/quotas; bound parallelism |
| SSE | Improves time to first safe output, not necessarily total runtime or token cost |
| Batching | Offline amortization but interactive wait; separate batch pools and priorities |
| Admission control | Reject/defer over-budget work rather than exhaust resources |
| Bounded agent/retries | Avoid runaway execution; abstain/escalate honestly |
| Incremental ingestion | Avoid re-embedding unchanged data; source version and model-scoped cache |
| Right-size/auto-scale | Preserve failover/peak headroom, evaluate latency/cost |
| Storage tiering + retention | Respect legal hold, privacy, retrieval and recovery requirements |
| Cost allocation | Attribute tokens, tools, retrieval, storage, audit and compute per tenant/domain and verified success |

Cost optimization is not cheapest-model routing; compute unit economics per successful, authorized, quality-validated business outcome. Cost = model input/output charges + embeddings + retrieval/reranking + tools + infra + network + storage/audit/monitoring + redundancy/DR. Count retries/fallback/duplicate work only once in actual accounting. Track forecast, actual vs reservation, cost per domain, cost per successful workflow, unused reserved capacity, alerts.

### Reusable portable calculations

| Calculator | Formula and worked example |
|---|---|
| Nested retry amplification | 3 layers × 3 attempts each means 3^3=27 worst-case attempts, not 9. 1,000 logical invocations × $0.02 per billable call = $20 baseline vs up to $540 assuming every attempt billed; provider billing varies. |
| Embedding backlog | 200 chunks/s × 1800 s = 360k; 500−200=300/s net; 20 min drain. |
| Deterministic routing | V5 monthly 6.6M ×20% eligible ×hypothetical $0.02 avoided expense = $26,400 gross/month; subtract deterministic processing/control cost; not verified price. |
| 100M vector migration | 100M ×500 tokens =50B; illustrative $0.13/M => $6,500 embedding API cost; 1,000 chunks/s =>1.157 days ideal. Token demand=500k/s, validate quotas. |
| Raw vector storage | New 100M×3072×4 bytes=1.2288 TB decimal; old 1536 dims=0.6144 TB, coexist=1.8432 TB raw before index overhead, metadata, replicas, backups. |
| Availability budget | 525600 minutes/year × (1−0.9999)=52.56 min/year (time based). |
| Quota calculator | 10M TPM × department share: Risk 30%=3M, Protection 25%=2.5M, Compliance 20%=2M, Support 15%=1.5M, Feedback 10%=1M. |

All cost rates are illustrative, not current quotes. Benchmarks, business traffic and approved thresholds must replace examples before implementation.

## 33. When do observability, AI evaluation, governance and operations prove meaningful outcomes?

```mermaid
flowchart LR
 U[Trace and execution ID] --> G[Gateway and BFF]
 G --> O[Orchestrator]
 O --> R[RAG spans]
 O --> M[MCP spans]
 O --> L[LLM spans]
 R --> C[OpenTelemetry collector]
 M --> C
 L --> C
 C --> T[Metrics traces restricted logs]
 T --> AL[SLO burn rate and anomaly alerts]
 O --> A[Durable security audit pipeline]
 M --> A
 A --> SIEM[SIEM and approved audit retention]
 T --> F[FinOps and quality dashboards]
```

| Layer | Signals and acceptance considerations |
|---|---|
| API/BFF | RPS, 4xx/5xx by class, deadlines, active streams, reconnect/replay lag, dedup |
| Control plane | Policy version drift, quota lease expiry, eligible routing manifests |
| RAG | Search branch p95/p99, hybrid degradation, Recall@K/NDCG, source freshness, citation accuracy, abstention, ACL lag |
| Ingestion | Event lag, retries/DLQ, per-stage latency, backlog age, manifest mismatches, source reconciliation |
| MCP | Tool failure/timeout, uncertain side effects and reconciliation duration, breaker status |
| LLM | Provider 429/5xx, TTFT, tokens, fallback, retry ratio, cost per success, schema failures |
| Agent | Workflow duration, checkpoints/recovery, loops, budget exhaustion, approval age |
| Security | Auth failures, cross-tenant attempts/results, DLP, guardrail errors, audit failures, revocation lag |
| Platform | Saturation, queue age, cell and reserved department quotas, AZ failover |
| AI quality | Groundedness, evidence relevance, business rule accuracy, schema, false block/pass, evaluation by risk tier |
| Business | Successful authorized outcomes, abstentions and degradation separately, manual escalations |

Instrument OpenTelemetry correlation IDs across calls; avoid sensitive raw prompts, tokens, customer data and high-cardinality labels. Required security audit has distinct durability, integrity and restricted access/retention. LLMOps version prompts/models/evaluation datasets/configuration; offline eval and shadow/canary rollout; model risk approval, data governance, source provenance, incident RCA and rollback. DevSecOps SAST/DAST/SCA/SBOM, IaC, secrets, security contract tests, secure deployment and operational runbooks. Monitor burn rates and define exactly which responses count successful; a controlled 503/abstention can be security-correct but not automatically available/successful under SLO.

## 34. Where should resiliency policies and architecture responsibilities be implemented?

Illustrative custom YAML (not a directly executable Spring Boot config):
```yaml
enterprise-ai:
  execution: {max-steps: 15, max-llm-calls: 8, max-tool-calls: 10, max-total-tokens: 30000, max-execution-time: 60s}
  llm-gateway: {timeout: 20s, max-retries: 2, retry-backoff: 500ms, jitter: true, approved-models-only: true}
  rag-gateway: {vector-timeout: 2s, keyword-timeout: 2s, quality-gate: true, acl-validation: true}
  ingestion: {checkpoint: true, idempotency: true, retry-topic: true, dlq: true, atomic-publication: true}
  mcp-gateway: {read-timeout: 3s, breaker-per-tool: true, write-idempotency: true, reconcile-unknown: true}
  agent: {durable-checkpoint: true, progress-detection: true, fencing: true}
  evaluation: {schema-required: true, groundedness-required: true, max-regeneration-attempts: 1}
  streaming: {event-id: true, replay: true, retention: 30m}
  approval: {suspend-on-unavailable: true, revalidate-before-execution: true, bypass: false}
  security: {mandatory-guardrail-failure: FAIL_CLOSED}
```
These sample caps apply to a hypothetical complex workflow; they do not override the separate 6s standard RAG budget. Exact behavior depends on actual policy and selected libraries.

Recommended implementation boundaries:
- React/BFF: idempotent execution start, authorized status/reconnect, dedup client, cancellation.
- Java Spring Boot/Spring Security: identity, PEP, domain rules, contracts, durable audit, idempotency store; Resilience4j for local breakers/retry/bulkhead/rate limits/time limiter, coordinated at gateways. Use appropriate client/request timeout and cancellation; time limiter does not prove remote cancellation.
- Python LangGraph or Spring AI orchestration: bounded graph, state/checkpoints, tool validation, approval suspension. Choose orchestration based on need; don't add two frameworks by default.
- Redis quotas/cache; PostgreSQL state/operations/registry; Kafka async events and durable processing/handoff (depending on retention/storage); Vector/keyword stores stage and enforce visibility.
- Kubernetes/AWS: HA deployments, availability zones, resource limits, probes, separate cell/department pools, secrets and network policies. Service-specific DR requires approved state replication, recovery targets and drills.
- OpenTelemetry and metrics/log stacks; audit/SIEM separately durable, LLM evaluation services with risk-specific gates.

## 35. When are ADR choices justified and what trade-offs must be accepted?

All proposed examples, not changes to approved V5 catalog. Relevant saved V5 ADRs: ADR-004 four gateways, 010 Zero Trust, 011 guardrails, 021 control plane not critical request path, 023 delegated identity, 029 secure streaming, 034 hierarchical quotas, 036 token-aware admission, 047 priority, 048 bounded queues/backpressure, 051 risk-tier execution, 052 quota leases, 053 deadlines, 054 safe degradation, 057 immutable manifests, 065 simplification/unit economics.

| Proposed cross-cutting decision | Why / downside |
|---|---|
| EAC-01 Zero Trust and distributed PEP | Independently authorize resource; integration/test effort |
| EAC-02 Central PAP and local PDP | Lower latency/blast radius; policy drift/revocation management |
| EAC-03 RBAC + ABAC + document ACL | Granular security; attribute and entitlement complexity |
| EAC-04 Workload identity and short scoped credentials | Contain misuse; credential lifecycle |
| EAC-05 Default deny/fail closed | Protect data; service outage can reduce availability |
| EAC-06 Durable audit and policy obligations | Accountability; storage/privacy/availability implications |
| EAC-07 BFF + router initially modular | Less service complexity; extra hop, session operations |
| EAC-08 Four logical gateways; three cells | Domain isolation; higher redundancy/infrastructure cost |
| EAC-09 Per-department reserved quota | Protect critical workflows; potential underutilization, safe borrowing |
| EAC-10 Gateway-owned bounded retries, global deadline | Avoid nested retries; coordination required |
| EAC-11 Approved LLM fallback | Availability; model evaluation, security and pricing variance |
| EAC-12 Authorized quality-aware degraded retrieval | Preserve safe partial service; recall limits and abstention |
| EAC-13 Staged index + atomic logical publication | Prevent inconsistent knowledge; staging cost/lag |
| EAC-14 Durable tool operation IDs and reconciliation | Prevent duplicates; downstream contract requirement |
| EAC-15 Durable checkpoint + fencing and budget | Resume safely; state store operations and storage |
| EAC-16 Structured output and deterministic validation | Reduce semantic errors; overhead, false rejects |
| EAC-17 Secure SSE replay | Transport resiliency; buffer and retention cost |
| EAC-18 Durable approval suspension and revalidation | Sensitive action governance; slower completion |
| EAC-19 Blue-green embedding migration | Rollback and compatibility; double indexing/storage |
| EAC-20 Separate risk-tier quality SLOs + FinOps | Measure business value; instrumentation/evaluation overhead |

## 36. What evidence must pass before calling the architecture production-ready?

- [ ] STRIDE threat model and trust boundaries, policy owners and residual risk approval.
- [ ] Invalid issuer/signature/audience/expiry, unauthorized tenant/resource/role/tool, stale ACL denied.
- [ ] PDP/PIP outage and mandatory guardrail outage fail closed; no protected data transfer.
- [ ] LLM provider 503: breaker and eligible fallback; 429: no retry storms.
- [ ] Vector outage and partial hybrid query: permission/evidence gate and abstention proven.
- [ ] Embedding outage: durable queue, retry/DLQ and freshness recovery proven.
- [ ] Worker crashes during write/checkpoint: only missing work recovered, idempotent.
- [ ] Duplicate and out-of-order events, deletion tombstone and ACL revocation tested.
- [ ] Both indexes staged, no incomplete document active, blue-green rollback verified.
- [ ] MCP optional outage isolated; mandatory failure controlled.
- [ ] Drop post-commit response; reconcile without duplicate side effects.
- [ ] Agent crash at each node and expired ownership: fenced resume with budget/state.
- [ ] Force loop and malformed/unsupported output: deterministic cutoff, no unsafe tool.
- [ ] Inject inaccurate financial claim: evidence/business rules reject or escalate.
- [ ] SSE disconnect: same execution ID, replay, dedup, revocation and cursor-expired behavior.
- [ ] Approval outage/expiry/rejection: suspend, revalidate, never bypass.
- [ ] Compliance overload: preserve Risk within cell A and Protection cell B; test shared provider pressure.
- [ ] Gateway/pod/AZ failure, policy rollback, one-AZ capacity, regional restore and RTO/RPO validated.
- [ ] SLOs/load/tail latency, cost and domain quality under representative workloads validated.
- [ ] Mandatory audit persistence, secure logs and incident runbooks tested.
- [ ] Security, architecture, service owner, data/model risk and operations approvals obtained.

# PART E — Principal Architect interview answer bank

## 37. How should an architect structure decision-oriented interview answers?

In a 2–3 minute architecture answer, start with requirements/risk → design boundaries → end-to-end lifecycle → failure handling → security/quality constraints → scalability/cost/observability → trade-off and validation. For a follow-up describe exact failure, authoritative state, retry/compensation rules, measurable acceptance. The following are polished English model answers, not verbatim answers given in a real interview.

### Q01. When is an enterprise application actually production-ready, and what evidence would you require?

**When to choose / trade-off:** When critical journeys have explicit NFRs, tested controls, assigned owners, measured failure recovery and accepted residual risk. A successful demo or deployment is not production readiness.

**English interview answer:** I would define the critical business objectives, data classification, workload and measurable quality attributes. I would design security, resiliency, scalability, performance, observability, cost, data integrity, governance and operations together, document trade-offs in ADRs and validate the architecture with security, load, failure and recovery testing.

**How I would validate it:** Run representative load, security, failure and restore tests; verify SLO scope and approvals.

### Q02. When would you select centralized governance with federated execution cells for five banking departments rather than one shared stack?

**When to choose / trade-off:** Choose cells when isolation, critical workloads and regulatory boundaries justify extra infrastructure; simpler shared deployment can suit low-risk uniform traffic. Do not assume cells eliminate shared provider/IdP/DB failures.

**English interview answer:** I would use a centralized governance control plane, common API gateway and BFF, with four logical gateway types and three federated execution cells. Department and resource ownership drive routing. Cell-local RAG, MCP and LLM gateways apply policies independently, while shared services have explicit quotas and HA. Data isolation and provider eligibility precede execution.

**How I would validate it:** Overload Compliance and verify Risk and Protection retain reserved capacity.

### Q03. When would you establish a threat model and independent enterprise security boundaries, and what business risk do they solve?

**When to choose / trade-off:** Define them before technology selection and revisit when a resource, provider or data-flow changes. Gateway login alone is not a trust boundary for every operation.

**English interview answer:** Security protects confidentiality, integrity and availability through verified identity, least privilege, independent authorization, encryption, secure data boundaries and audit. I would start with assets and threat modeling, enforce Zero Trust and Defense in Depth, and test fail-closed behavior.

**How I would validate it:** Test unauthorized resource access and model/tool misuse.

### Q04. When do confidentiality, integrity and availability conflict, and how would you prioritize them for banking GenAI?

**When to choose / trade-off:** Protect data and correctness under mandatory policies; use approved alternatives or controlled unavailability rather than exposing data. Availability alone is not correctness.

**English interview answer:** Confidentiality prevents unauthorized data disclosure, integrity prevents unauthorized changes and availability supports legitimate access. For GenAI I extend these controls to document indexes, context, prompts, tools, conversation memory and generated responses, not only databases.

**How I would validate it:** Inject mandatory control outage; confirm sensitive information remains protected.

### Q05. When is successful authentication insufficient, and why must authorization and accountability be separate?

**When to choose / trade-off:** A valid identity does not permit every customer, document or action. Authorize exact resources and audit relevant decisions; UI visibility is not enforcement.

**English interview answer:** Authentication establishes identity, authorization permits an exact resource and action, and accountability records the operation and decision. A signed valid JWT doesn't by itself grant access to every customer, document or tool.

**How I would validate it:** Sign in with a valid low-privilege token and attempt restricted action.

### Q06. When would you use Zero Trust and Defense in Depth instead of relying only on a network perimeter?

**When to choose / trade-off:** Use explicit verification at resource and workload boundaries; independent controls contain bypass or compromise. Network segmentation remains complementary, not a substitute.

**English interview answer:** Zero Trust removes implicit trust from network location and verifies identity, workload, resource and context. Defense in Depth places separate complementary controls at the edge, service and data boundaries so one control failure does not expose the system.

**How I would validate it:** Bypass gateway in a controlled environment and check downstream denial.

### Q07. When would you add downstream PEP and database controls even after gateway authorization?

**When to choose / trade-off:** Whenever services expose protected business resources, direct internal calls or data. Gateway coarse checks cannot decide every object; avoid redundant checks that add no independent guarantee.

**English interview answer:** Private networking should restrict direct access; downstream services independently authenticate callers and enforce exact resource authorization and database constraints. A gateway misconfiguration must not be sufficient to access protected records.

**How I would validate it:** Direct service calls with wrong resource/tenant must fail.

### Q08. When would you separate PEP, PDP, PIP and PAP rather than hardcode policy in every service?

**When to choose / trade-off:** Central governance plus distributed enforcement is valuable with many domains and policy changes; local/embedded PDP can reduce latency. Simple low-risk apps may use straightforward in-process policy; never trust browser-supplied attributes.

**English interview answer:** PEP enforces decisions where the protected operation occurs. PDP evaluates policy. PIP provides trusted identity/resource/context attributes. PAP manages versioned approved policies. Central governance and cell-local decisions reduce inconsistency and shared request-path dependency.

**How I would validate it:** Verify policy drift, stale entitlements, PDP outage and mandatory obligations.

### Q09. When should you use RBAC, ABAC and ACL individually or together, and what does each solve?

**When to choose / trade-off:** Roles for stable job permissions; attributes for context and classification; ACL for individual resource access. Avoid role explosion and using a coarse role as document-level permission.

**English interview answer:** RBAC assigns broad role permissions, ABAC evaluates trusted attributes/context such as department or classification, and ACL restricts a specific resource to authorized principals/actions. Hybrid policy avoids role explosion and enables fine-grained access.

**How I would validate it:** Test role, tenant, classification and individual document permission independently.

### Q10. When is mTLS/workload identity necessary, and why does it not replace application authorization?

**When to choose / trade-off:** Use when independently deployed workloads communicate across trust boundaries; mTLS authenticates/encrypts transport, scoped action permission still required. Avoid unrestricted propagated credentials.

**English interview answer:** Use independent workload identity, mTLS where suitable, short-lived audience-scoped credentials and authorization for every downstream action. Preserve trusted delegated end-user context without forwarding unrestricted credentials.

**How I would validate it:** Authenticate correct service but attempt unauthorized action/audience.

### Q11. When are short-lived JWTs and cache invalidation insufficient for permission revocation?

**When to choose / trade-off:** Immediate revocation requires authoritative online check or explicit equivalent consistency guarantee. TTL/events alone leave a stale window; avoid grandfathering access for sensitive operations.

**English interview answer:** Short token lifetime, current entitlement/version validation, revocation events and cache invalidation reduce exposure. Immediate revocation requirements need authoritative checks or a system providing the required guarantee. Long-lived workflows must revalidate as required.

**How I would validate it:** Revoke a user's permissions while their token remains valid; check protected read/write.

### Q12. When should STRIDE be applied and what architectural decisions does it drive?

**When to choose / trade-off:** Use at design time and whenever data, identity or trust boundaries change; identify threats and select controls/risk treatment. It does not replace real validation or risk owner approval.

**English interview answer:** Identify assets and DFD trust boundaries, enumerate spoofing, tampering, repudiation, disclosure, denial of service and privilege escalation, assess business impact and likelihood, choose mitigations, test and manage residual risk. Repeat after changes.

**How I would validate it:** Trace a threat to mitigation, test, accountable owner and residual risk review.

### Q13. When is a BFF preferable to browser-held API credentials and what new security controls does it require?

**When to choose / trade-off:** Sensitive browser apps may benefit from server-held tokens and opaque sessions; BFF adds session storage, CSRF, same-origin and extra-hop overhead. Server still authorizes resources.

**English interview answer:** Use authorization-code/OIDC with PKCE and verified identity flow, server-side token handling and secure HttpOnly cookie, CSRF controls, CSP, session management and backend resource authorization. UI permissions are not an enforcement boundary.

**How I would validate it:** Test CSRF, session expiry/fixation and unauthorized SSE ownership.

### Q14. When is logical tenant isolation enough, and when should you choose physical separation?

**When to choose / trade-off:** Use logical isolation only when policy, sensitivity and tested boundaries justify shared resources; physical separation when residency, blast radius or classification demand it. Neither removes resource authorization.

**English interview answer:** Derive trusted tenant/domain from identity and resource policy. Enforce resource-level checks at gateway, service and store, restrict indexes, cache and audit by authorization scope and test negative cases. Physical or logical separation depends on sensitivity and blast radius.

**How I would validate it:** Try cross-tenant retrieval, tool calls, cache and telemetry access.

### Q15. When should an authorization outage fail closed, and can local policies safely preserve service?

**When to choose / trade-off:** Fail closed when protected permission is uncertain; use fresh signed local policies or approved bounded decision caching only where revocation guarantees permit. Unknown is not allow.

**English interview answer:** Fail closed for protected operations. Replicate and localize PDP where appropriate, use approved fresh signed policy snapshots and only allow cached decisions within revocation/freshness limits. Return controlled unavailability instead of treating unknown as allowed.

**How I would validate it:** Disable PDP/PIP and verify protected access is denied or 503 without bypass.

### Q16. When are prompt-injection detectors insufficient, and where should deterministic controls sit?

**When to choose / trade-off:** Treat all untrusted prompts/docs/model/tool outputs as data; restrict tools and require real authorization outside the model. Detectors help but cannot guarantee prevention.

**English interview answer:** Treat external content and model output as untrusted. Separate data from instructions, validate prompts where useful, restrict tools and enforce deterministic authorization/arguments/approval outside the LLM. No detector alone guarantees security.

**How I would validate it:** Inject adversarial document text and verify no forbidden tool/data access.

### Q17. When is LLM provider failover permissible, and what constraints make a candidate ineligible?

**When to choose / trade-off:** Only approved provider/model with required capability, data classification, residency, quality, budget and deadline. Availability does not justify external disclosure.

**English interview answer:** Use an enterprise LLM gateway with provider/model allowlists, classification, residency, data minimization, DLP, approved contractual policy and capability evaluation. Fallback cannot bypass those controls.

**How I would validate it:** Simulate outage and verify prohibited provider is not invoked.

### Q18. When does time-of-check to time-of-use become dangerous, and how do you bind authorization to execution?

**When to choose / trade-off:** Long-running, approval-dependent and mutable-resource operations need action/resource/version/expiry validation close to execution; transactional enforcement where required. Cached allow alone is unsafe.

**English interview answer:** Bind the decision to subject, exact action and resource, policy/ACL version and expiry. Revalidate near sensitive execution, enforce versions transactionally where feasible, and handle revocation during long-running workflows.

**How I would validate it:** Revoke or change resource after authorization but before mutation.

### Q19. When should an audit outage block a business operation instead of using asynchronous logging?

**When to choose / trade-off:** When guaranteed audit persistence is mandatory and durable buffering unavailable; normal telemetry can have different failure policy. Do not equate volatile logs with durable audit.

**English interview answer:** Differentiate telemetry from mandatory audit. Persist required records via a durable journal or transactional outbox where applicable; if required persistence cannot be guaranteed, the sensitive operation must not proceed. Investigate audit lag and integrity.

**How I would validate it:** Fail audit sink/local persistence and verify required transactions are withheld.

### Q20. When should policy changes be canaried, versioned or rolled back, and how do you prevent stale authorization?

**When to choose / trade-off:** Evaluate authorization policy as versioned code, run positive/negative regression tests, sign bundles and stage rollout. Rollback only to still-eligible policy; LKG bounded by freshness.

**English interview answer:** Version policy as code, automate positive/negative and regression tests, require review and approval, distribute authenticated signed bundles progressively and monitor policy drift. Rollback must preserve security constraints and freshness.

**How I would validate it:** Inject unintended allow in candidate and ensure test/canary detect it.

### Q21. When do availability, reliability and resiliency require different architectural controls?

**When to choose / trade-off:** Availability measures access, reliability correct outcomes, resilience ability to contain/recover. A 200 or degraded answer is not automatically a correct outcome. Set separate SLIs and failure goals.

**English interview answer:** Reliability is correct behavior over time, availability is accessibility when required, and resiliency is ability to withstand, contain and recover from failures. I measure these separately and design acceptable degradation and recovery for critical journeys.

**How I would validate it:** Measure valid outcomes, recovery duration and degraded/unavailable journeys separately.

### Q22. When should I use a circuit breaker, timeout or retry, and what problem does each solve?

**When to choose / trade-off:** Timeout bounds waiting; retry handles transient safe failure; breaker isolates persistent/slow unhealthy dependencies and protects resource pools. No retry for permanent validation/auth errors or ambiguous writes. Scope breaker per dependency and tune thresholds.

**English interview answer:** Timeout bounds waiting; retry recovers transient safe failures within budget; a breaker isolates persistently unhealthy dependencies. They complement each other but retry must not overwhelm dependencies or exceed the end-to-end deadline.

**How I would validate it:** Inject slow/503 dependency; verify bounded time, limited retries, OPEN fast-fail and controlled HALF_OPEN recovery.

### Q23. When should you isolate resources with bulkheads instead of simply adding fallback or autoscaling?

**When to choose / trade-off:** Use independent pools/quotas when one dependency or workload can starve others; fallback supplies safe alternate output, autoscale may be too slow or share same bottleneck. Reserved resources can be underutilized.

**English interview answer:** Bulkheads isolate scarce resources per dependency/tenant/workload, while fallback supplies a safe alternative or honest degraded outcome. Load shedding and timeouts release resources, and a breaker stops unhealthy calls. Mandatory evidence/security controls are not optional.

**How I would validate it:** Saturate one dependency and show other critical work remains within SLO.

### Q24. When should you use rate limiting, concurrency limits, admission control and backpressure together?

**When to choose / trade-off:** Rate limits arrivals, concurrency bounds active work, admission checks ability to finish within capacity/time/budget, backpressure slows producers. None alone handles all overload causes.

**English interview answer:** Rate limiting caps arrivals; concurrency caps active work; admission verifies available capacity, cost and time before accepting; backpressure slows the producer to downstream capacity. I use all applicable limits, with bounded queues and fair scheduling.

**How I would validate it:** Flood arrivals and slow consumers; demonstrate bounded queue, reserved capacity and controlled rejection.

### Q25. When do retries worsen resilience and cost, and how do you prevent amplification?

**When to choose / trade-off:** Retries worsen persistent outage or quota saturation and duplicate across layers. Assign dependency retry owner, coordinate SDK behavior, cap attempts with remaining deadline and jitter.

**English interview answer:** Assign explicit retry ownership at gateway per dependency, coordinate SDK retries, propagate an absolute deadline and enforce global attempt/token/cost budgets. Three layers allowing three attempts each can create 27 provider attempts in the worst case.

**How I would validate it:** Simulate nested 3x3x3 attempts; assert global cap and no storm.

### Q26. When should you use Saga, transactional outbox, idempotency and reconciliation instead of relying on one transaction?

**When to choose / trade-off:** Across independent services/stores with partial effects, local ACID protects local business change/outbox. Saga forward recovery or approved compensation; idempotent consumers and reconciliation; avoid promising distributed ACID.

**English interview answer:** I would keep local ACID transactions for authoritative changes and operation/outbox records. Use Saga-style orchestration, idempotent inbox consumers, forward recovery or business compensation, durable statuses and reconciliation. A local transaction does not span independent external services.

**How I would validate it:** Commit one step and fail another; verify compensation/forward recovery without duplicate effect.

### Q27. When does Kafka at-least-once redelivery need idempotent consumers and deterministic IDs?

**When to choose / trade-off:** When offset commit/handoff can be separated from external side effects; unique event/job identity, upserts, checkpoint and fencing. Kafka exactly-once alone does not span external stores.

**English interview answer:** I use durable event/job deduplication, deterministic chunk IDs, idempotent upserts, manifest checkpoints and recoverable processing leases. Commit only after durable completion or handoff, and reconcile external writes. At-least-once transport can deliver effectively-once business outcomes.

**How I would validate it:** Crash after write before offset; confirm only missing work or reconciled upsert.

### Q28. When is Kafka ordering not enough to prevent stale document publication?

**When to choose / trade-off:** Partition order helps but retries and parallel completion can reorder versions. Source authoritative revision, CAS active pointer and tombstone prevent stale or deleted document reactivation.

**English interview answer:** Use a tenant/document partition key, authoritative source versions, expected-generation checks and compare-and-set publication. Versioned index entries and tombstones prevent late work from replacing newer or deleted content.

**How I would validate it:** Complete V3 before V2, and delete during in-flight indexing.

### Q29. When do indexed documents need authoritative ACL verification even if metadata looks valid?

**When to choose / trade-off:** For sensitive retrieval where source permissions may change asynchronously; prefilter then current batch authorization of IDs before content reaches LLM/reranker. No reliance solely on indexed ACL or TTL.

**English interview answer:** Indexed ACL prefilter is not the final authority for sensitive retrieval. Validate current entitlements and candidate document ACLs before exposing text to reranker or model. Prioritize revocations, invalidate caches and fail closed if permission is unknown.

**How I would validate it:** Revoke source permission during indexing/cache lag.

### Q30. When should partial index success block publication, and why use a publication barrier?

**When to choose / trade-off:** When hybrid completeness is required, successful vector writes stay staged while keyword missing items retry. Verify both manifests/ACL/version then activate registry; unlike query-time partial retrieval, partial indexing may expose inconsistent data.

**English interview answer:** Stage successful vector data, retry missing keyword operations, verify complete manifest/ACL/source version, and atomically update active registry only after required indexes are ready. Query filters active version; permanent failure quarantines staged data or compensates.

**How I would validate it:** Fail keyword after vector success, confirm V2 invisible until both validated.

### Q31. When should an embedding change use blue-green indexes instead of mixing vectors in the existing index?

**When to choose / trade-off:** Generally distinct model spaces/dimensions require compatible model/index pair. Backfill + dual updates and shadow/canary preserve availability; trade-off double storage and compute.

**English interview answer:** Create a separate green model-index pair, benchmark first, backfill from snapshot with durable checkpoints and dual live updates, reconcile ACL/deletions and versions, shadow and canary by measured quality, switch pair atomically, retain synchronized blue for rollback. Budget storage, tokens and throughput.

**How I would validate it:** Reconcile active manifest and deletion/ACL changes; benchmark retrieval and rollback.

### Q32. When should primary LLM 503 trigger retry, circuit breaker or approved failover?

**When to choose / trade-off:** Transient and safe -> bounded retry; persistent -> dependency breaker; alternative only eligible for capability, classification, residency, budget and quality. Stop if none eligible.

**English interview answer:** Classify failure, use bounded retry and provider-specific breaker, select an eligible alternative based on capability, security, region, quality, deadline and cost. Validate output. No eligible provider means a controlled failure.

**How I would validate it:** Inject 503 and verify exact alternate eligibility and no unauthorized transfer.

### Q33. When should a provider 429 use backoff versus adaptive routing or controlled rejection?

**When to choose / trade-off:** Use Retry-After or bounded jitter if time remains; quota-aware eligible alternate, queue only bounded if allowed. Quota exhaustion is not always health outage.

**English interview answer:** I distinguish quota from health, enforce hierarchical token/request/concurrency limits, respect retry guidance with jittered bounded retry, route to eligible capacity or use bounded queue/reject. Reservations are reconciled with actual usage.

**How I would validate it:** Test peak TPM/RPM/concurrency; prevent retry storm and preserve department reservations.

### Q34. When can a RAG request continue without vector DB, and when must it abstain?

**When to choose / trade-off:** Use compatible replica or authorized lexical/verified cached evidence only if freshness and evidence sufficiency pass for risk tier; otherwise abstain. Never guess bank policy.

**English interview answer:** I would use compatible failover or approved lexical search/fresh authorized evidence, evaluate freshness and sufficiency and proceed only if policy permits degraded retrieval. Otherwise abstain; do not rely on model memory for sensitive bank-specific facts.

**How I would validate it:** Disable vector provider and evaluate groundedness, ACL and completeness.

### Q35. When should an embedding outage be buffered asynchronously rather than retried synchronously?

**When to choose / trade-off:** When ingestion can be durably deferred, persist progress and use bounded queues/backpressure, retry/DLQ. Do not expose partial versions or mix embedding spaces.

**English interview answer:** Separate embedding with durable work queues and staged artifacts; retry missing chunks, bound backlog and quotas, track freshness and DLQ, publish only fully validated active revision. A different embedding model requires a compatible index and query configuration.

**How I would validate it:** Fail embedding for 30 min and measure lag, freshness and net drain.

### Q36. When should a hybrid search accept partial success rather than fail the whole query?

**When to choose / trade-off:** Collect branches independently; single-engine results only if task's quality, ACL and freshness gates permit. High-risk workflows may require both or abstain.

**English interview answer:** Parallel branches collect independent outcomes before deadline. Approved single-engine retrieval may proceed if quality and authorization gates pass. Never equate partial query availability with acceptable partial indexing publication.

**How I would validate it:** Fail each search branch and test evidence adequacy before generation.

### Q37. When should a worker resume from chunk-level state rather than restart the ingestion job?

**When to choose / trade-off:** Use durable per-chunk manifest and actual-index reconciliation after partial writes; idempotent deterministic upsert/lease fencing, verify indexes before publication. Re-embed only missing artifacts.

**English interview answer:** Resume via durable manifest and per-chunk state, verify existing outputs and process missing work idempotently. Leases/fencing prevent duplicate active workers; verify both indexes and active version/ACL before publication.

**How I would validate it:** Kill after 600/1000 and before checkpoint; verify no duplicate active chunks.

### Q38. When should a failed MCP tool cause degraded workflow versus full stop?

**When to choose / trade-off:** Optional tool may be omitted honestly; mandatory evidence/action needs approved substitute or stop. Scope circuit breakers and bulkheads per dependency, not all MCP.

**English interview answer:** Per-tool or dependency isolation, breaker, bounded timeout and concurrency. Continue only optional steps that can be omitted, and stop mandatory operation if no authorized equivalent exists. Never let one global breaker block all healthy MCP tools.

**How I would validate it:** Disable optional then mandatory tool; assert correct workflow behavior.

### Q39. When is retrying a timed-out MCP write unsafe, and what should you do instead?

**When to choose / trade-off:** A timeout may follow commit; preserve stable idempotency key bound to exact request, query authoritative operation status, reconcile or escalate; retry only under safe contract.

**English interview answer:** Treat outcome as unknown, use original stable operation ID and authoritative status inquiry. Retry same key only if safe idempotency contract permits, otherwise reconcile/escalate. Bind key to original subject and action parameters.

**How I would validate it:** Drop response after commit; assert one business effect and original result.

### Q40. When does agent checkpointing enable safe recovery, and where does it fail without idempotency?

**When to choose / trade-off:** Persist state, budget, graph version, action ID and ownership lease; restore after failure, fence old worker and reconcile in-flight side effects. Checkpoint alone cannot prove exactly-once external execution.

**English interview answer:** Use durable workflow state with graph version, lease/fencing, tool IDs and budget counters. Restore checkpoint, reconcile in-flight side effects and revalidate identity, approval and evidence before resuming the next safe node.

**How I would validate it:** Kill between tool commit and next checkpoint; confirm reconciliation before resume.

### Q41. When should an orchestrator terminate or replan an agent instead of allowing another LLM call?

**When to choose / trade-off:** When step/token/time/cost/tool limits or progress rules indicate runaway execution; deterministic external control persists counters and gates next call. No reset on crash.

**English interview answer:** Apply an external deterministic budget for steps, model/tool calls, tokens, cost and deadlines, plus progress detection and repeated-action fingerprints. Persist counters across recovery and stop or escalate on exhaustion.

**How I would validate it:** Force repeated actions/budget exhaustion and demonstrate no additional calls.

### Q42. When should you regenerate malformed LLM JSON, and when must you deny a tool invocation?

**When to choose / trade-off:** Try bounded repair only within budget after syntax/schema failure; validate business/resource/security and evidence separately. Never execute arguments merely because valid JSON.

**English interview answer:** Enforce structured output where available, parse/schema/business/resource/security checks, bounded regeneration with feedback, and withhold invalid tool requests. Valid JSON syntax isn't valid business data.

**How I would validate it:** Inject invalid type, wrong resource and schema-valid unauthorized action.

### Q43. When should a GenAI response be rejected despite HTTP 200 and valid JSON?

**When to choose / trade-off:** When claims contradict evidence, citation or deterministic financial constraints. Re-retrieve/regenerate within limits or abstain/human review; avoid sole LLM judge for critical values.

**English interview answer:** Validate claims against authoritative evidence, citations and deterministic financial/business rules. Re-retrieve or regenerate within policy budget, and abstain or escalate rather than presenting an uncertain answer. HTTP 200 is not proof of semantic success.

**How I would validate it:** Inject plausible wrong credit limit and verify withheld or corrected response.

### Q44. When is SSE reconnect sufficient, and when is workflow/inference recovery also necessary?

**When to choose / trade-off:** Disconnect alone uses stable execution ID, authorized replay cursor and dedup. If underlying generation failed, replay cannot resume it; recover safely with checkpoint/controlled regeneration.

**English interview answer:** I decouple workflow from transport using idempotent start and stable execution ID. Persist safe sequence-numbered events; reauthorize reconnect, replay retained events and dedup. If model generation failed, replay cannot magically restore it; recover generation separately.

**How I would validate it:** Drop network and separately kill generation; verify distinct outcomes and no duplicate workflows.

### Q45. When should a workflow suspend durably instead of executing while approval is unavailable?

**When to choose / trade-off:** When policy requires exact approval, persist pending action and release resources; resume after valid approval and current revalidation. Never bypass; expire/reapprove if material change.

**English interview answer:** Persist proposed action, suspend durably and release compute. Resume upon valid exact-operation approval, revalidate permissions, business state and expiry. No action is executed without required approval.

**How I would validate it:** Disable approval, revoke approver or alter parameters; no write without valid approval.

### Q46. When should you use cell-based isolation plus within-cell quotas, and what common bottlenecks remain?

**When to choose / trade-off:** Use when shared demand threatens critical departments; cells isolate blast radius and per-domain quotas protect shared cell/LLM/DB/Kafka. Reserved capacity has cost; fair borrowing bounded by critical needs.

**English interview answer:** Use cell-based isolation and within-cell department quotas, reserved critical capacity, bounded fair scheduling and batch queues. Validate shared provider, network, database, Kafka and control-plane bottlenecks. Avoid unauthorized cell failover.

**How I would validate it:** Overload Compliance; verify Risk and Protection SLO and shared provider limits.

### Q47. When should guardrail failure cause controlled unavailability rather than a fallback?

**When to choose / trade-off:** Mandatory DLP/authorization/output/control unavailable -> fail closed or explicitly equivalent approved control; optional non-security enhancements may degrade. Local model not automatically exempt.

**English interview answer:** Fail closed for protected workflows unless an explicitly approved equivalent control maintains required guarantees. Optional stylistic features may degrade if allowed. Availability cannot justify bypassing DLP or authorization.

**How I would validate it:** Disable guardrail; prove no protected transfer or sensitive action.

### Q48. When should you scale PDP/BFF horizontally, cache decisions or add AZ capacity rather than just increase CPU?

**When to choose / trade-off:** Benchmark per-instance throughput/active streams; size using Little's Law and N-1 failure headroom. Cache only security-eligible decisions, scale on saturation, not registered count alone.

**English interview answer:** Benchmark throughput/concurrency per instance, use local replicated decisions and policy-aware caching only where allowed, apply Little's Law to streams/workflows, reserve headroom and size for AZ failure. Scale according to saturation and workload mix, not registered users alone.

**How I would validate it:** Load-test active streams, tail latency and one-AZ loss with actual workload.

### Q49. When should you avoid an LLM, choose a smaller model, cache or batch, and how do you prove cost savings without hurting quality?

**When to choose / trade-off:** Choose simplest authorized strategy meeting domain eval/SLO. Cost per verified outcome includes all calls/tools/retrieval/infra; cache only scoped fresh results, batches suit noninteractive jobs. Never trade security for cost.

**English interview answer:** Prefer deterministic strategies where sufficient, route to the least expensive evaluated eligible model, bound context and execution, optimize retrieval and incremental ingestion, introduce safe caches, batch background work, and attribute actual costs per verified outcome. Cost reduction must respect security, quality and SLOs.

**How I would validate it:** Compare strategy mix, accuracy/latency and actual total cost at equivalent quality.

### Q50. When do traditional HTTP metrics fail to describe GenAI health, and what observability signals matter?

**When to choose / trade-off:** Separate infrastructure failures from semantic failure and security/business correctness. Correlate execution IDs across gateways, track provider/quality/token/unknown writes/ACL/degradation; distinct durable audit.

**English interview answer:** I would correlate execution and distributed traces across BFF, cells, RAG, MCP and model gateway, collect provider health, token/cost, search quality, workflow and security indicators, and separate durable audit from telemetry. SLOs cover verified business outcomes and degradation, not merely HTTP success.

**How I would validate it:** Inject inaccurate 200 and verify quality alert/business failure classification.

### Q51. When should you use SLO/error budgets, multi-AZ HA or multi-region DR, and how do you set RTO/RPO?

**When to choose / trade-off:** Translate critical journey risk into SLI/SLO and error budget; HA for component/AZ disruption, DR for larger disaster, approved state replication/restore. Choose by recovery targets and trade-offs, not highest redundancy by default.

**English interview answer:** An SLO sets an objective over a defined SLI and time window; error budget is the tolerated shortfall. RTO is recovery duration and RPO acceptable data-loss interval. Choose approved HA/DR deployment and backups, test restore, state reconciliation and failback against those objectives.

**How I would validate it:** Exercise AZ and regional restore; measure RTO/RPO and failback/data reconciliation.

### Q52. When can failure testing prove an architecture decision is ready, and what evidence still requires business approval?

**When to choose / trade-off:** Before rollout and after significant changes test faults, load and recovery against measurable security/quality/integrity/SLO criteria. Chaos alone is not certification; document residual risk and get owners' approval.

**English interview answer:** Use failure scenario tests, unit/contract tests and controlled fault injection at each dependency, load/spike/endurance under peak and AZ loss, assert security and correctness as well as availability, validate replay/reconciliation and recoverability, and document runbooks and residual risk before launch.

**How I would validate it:** Run 16 scenario tests, negative access tests, load/DR and canary rollback, collect measurable evidence.

## 38. How should an architect summarize security, resiliency and cost decisions?

### Enterprise security platform
I would start with critical assets, trust boundaries, CIA and STRIDE threat modeling. I would implement Zero Trust with centralized identity and policy governance but independent resource-level enforcement across API, microservices, data, RAG and MCP. The PEP enforces policies, PDP decides, PIP supplies trusted attributes and PAP versions and approves policies. I would combine RBAC, ABAC and ACLs with workload identity, encryption, tenant isolation, secure delegated identities, data classification, input/output guardrails and durable audit. The model never grants permissions. I would ensure revocation freshness, fail-closed security dependencies, and test negative and failure scenarios.

### Enterprise GenAI resiliency
I would design resiliency all the way from React and BFF through API, RAG, MCP, LLM gateways and agents. API admission, domain quotas, bulkheads and cell-based execution contain failures. Provider-specific breakers, bounded retries and approved fallback protect inference. RAG supports independent search branches, quality-aware degradation and durable versioned ingestion. MCP uses tool isolation, scoped execution, stable operation identities and reconciliation of uncertain side effects. Agents maintain durable checkpoints, fencing, bounded step/time/token/cost limits, approval suspension and secure SSE replay. Schema and groundedness validation handle semantic failures. Mandatory security controls fail closed. I measure verified outcomes, cost, availability, evidence quality and recovery, and prove the controls with failure injection.

### Enterprise cost and performance
I start with workload estimation and SLOs, then choose the simplest eligible strategy, avoid unnecessary LLM calls, apply evaluated model routing, right-size context, caching and incremental processing while preserving authorization and accuracy. Parallelism, scaling, queues and streaming improve latency or perceived latency only if bounded. I measure true cost per verified business outcome, reserve capacity for critical domains, control retry amplification and use FinOps budgets/attribution. Security and quality constraints cannot be bypassed to reduce expenditure.

## 39. Which decision topics require independent revision and practice?

P0: deterministic security boundaries, PEP/PDP/PIP/PAP, ACL revocation, four gateways, failure types, timeout/deadline, retry/backoff/jitter, circuit breaker/bulkhead, side effects/idempotency, RAG partial retrieval vs partial indexing, Kafka outbox/checkpoint/versioning, agent budgets and recovery, human approval, fail closed.
P1: capacity sizing and Little's Law, model quota/failover, SSE replay ownership, cost attribution, embedding migration, SLOs/DR, OpenTelemetry and quality metrics.
P2: deeper network security, model evaluation statistical gates, policy rollout, Kubernetes probe/HA, chaos engineering and FinOps unit economics.

Hands-on exercises (not executed): draw trust boundaries and STRIDE matrix; Spring Security audience validation; OPA policy and tenant/ACL checks; Resilience4j bounded timeout and breaker; Kafka redelivery and V3/V2 ordering; staged publication and embedding failover; MCP timeout after commit; LangGraph or durable workflow crash and resume; loop cutoff; SSE disconnect/resume; approval outage; department overload; guardrail outage. Use negative and fault-injection tests and document ADR trade-offs for every exercise.

Study sequence: review EA01 security fundamentals, EA02 resiliency patterns, all 16 stories, then rerun mock interview independently. Related topics EA03–EA11 are consolidated foundations and should be expanded as separate masterclasses, not considered fully mastered merely from these notes.
