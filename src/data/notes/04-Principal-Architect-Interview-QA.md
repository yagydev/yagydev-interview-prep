# Principal Architect Interview Questions & Answers

**L2 | 52 English scenario-based answers + 3 consolidated answers**

Aligned with the complete master notes (05), with all 52 questions reframed as architecture decisions. Original English answer content is retained. Use 01 for rapid revision, 02 for trade-offs and 03 for failure stories. These are reference responses, not verified mastery or production test results.

## Decision-first interview method

For each pattern, answer **when would I use it and what problem does it solve?** before giving a definition. Explain: trigger/business impact → decision and placement → mechanism/benefit → when not to use it (alternative or safety limit) → trade-off → measurable validation. Do not assume a more complex pattern is always better.

Hinglish: pehle problem aur failure condition batao; phir pattern kyun choose karoge, kis situation mein nahi, aur kaise prove karoge ki design kaam karta hai.

## Interview answer method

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

## Consolidated two-minute interview answers

### Enterprise security platform
I would start with critical assets, trust boundaries, CIA and STRIDE threat modeling. I would implement Zero Trust with centralized identity and policy governance but independent resource-level enforcement across API, microservices, data, RAG and MCP. The PEP enforces policies, PDP decides, PIP supplies trusted attributes and PAP versions and approves policies. I would combine RBAC, ABAC and ACLs with workload identity, encryption, tenant isolation, secure delegated identities, data classification, input/output guardrails and durable audit. The model never grants permissions. I would ensure revocation freshness, fail-closed security dependencies, and test negative and failure scenarios.

### Enterprise GenAI resiliency
I would design resiliency all the way from React and BFF through API, RAG, MCP, LLM gateways and agents. API admission, domain quotas, bulkheads and cell-based execution contain failures. Provider-specific breakers, bounded retries and approved fallback protect inference. RAG supports independent search branches, quality-aware degradation and durable versioned ingestion. MCP uses tool isolation, scoped execution, stable operation identities and reconciliation of uncertain side effects. Agents maintain durable checkpoints, fencing, bounded step/time/token/cost limits, approval suspension and secure SSE replay. Schema and groundedness validation handle semantic failures. Mandatory security controls fail closed. I measure verified outcomes, cost, availability, evidence quality and recovery, and prove the controls with failure injection.

### Enterprise cost and performance
I start with workload estimation and SLOs, then choose the simplest eligible strategy, avoid unnecessary LLM calls, apply evaluated model routing, right-size context, caching and incremental processing while preserving authorization and accuracy. Parallelism, scaling, queues and streaming improve latency or perceived latency only if bounded. I measure true cost per verified business outcome, reserve capacity for critical domains, control retry amplification and use FinOps budgets/attribution. Security and quality constraints cannot be bypassed to reduce expenditure.

