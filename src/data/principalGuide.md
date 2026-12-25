# Principal Engineer / GenAI Solution Architect — Complete Interview Preparation

**Revision:** 25 December 2026  
**Audience:** Senior engineer, Principal Engineer, Solution Architect; banking and enterprise GenAI  
**Format:** Portable UTF-8 Markdown, Mermaid, JSON, SQL and Python.  
**Scope:** All 18 consolidated technical interview questions and the repeated DFS follow-ups from the conversation. The separate initial aptitude MCQs are outside this technical guide. The questions are normalized paraphrases, not a certified transcript. Architecture examples, thresholds, prices and outcomes are illustrative; only claim experience and results you can substantiate. The design is a reference architecture, not a deployed solution.

## Contents

| Day | Focus | Questions |
|---|---|---|
| 1 | Python, DSA, DFS/BFS, topological ordering | Q17–Q18 |
| 2 | Identity, Zero Trust, tenant isolation, ACL, injection and delegation | Q02, Q11–Q13 |
| 3 | RAG, ingestion, Kafka, CDC, indexing and enterprise integration | Q09–Q10, Q13 |
| 4 | Agents, orchestration, recovery, approvals and evaluation | Q01, Q03–Q05 |
| 5 | AWS, secrets, Terraform, Jenkins, deployment quality gates | Q06–Q07 |
| 6 | Monitoring, cost metering, quotas and reservation | Q04, Q08, Q11 |
| 7 | Mock interview, coding and architecture review | Q01–Q18 |

## Interview answering technique

* Start with the business problem and constraints. Describe architecture, data flow, failure recovery, security, cost, trade-offs and measurable outcomes.
* Distinguish established hands-on experience (React, TypeScript, enterprise APIs, Jenkins, team leadership) from AI designs or technologies you are learning. For experience questions give a real example; don't convert this guide's hypothetical banking scenario into a claimed production deployment.
* Aim for 60–120 seconds for a first response; go deeper only when asked.
* STAR = Situation, Task, Action, Result. Quantify real results with baseline, measurement period and method; otherwise say expected outcome.
* For each technical term you mention, be ready to explain internals, a failure mode, implementation and a test.
* Security claims about platforms are design guidance; verify service/region capabilities and corporate security policies before implementation.

## Reference architecture: one enterprise banking copilot

Five business domains: Compliance, Risk, Protection, Customer Support, Customer Feedback. Four logical gateways: G01 LLM, G02 RAG, G03 MCP, G04 Agent. Three execution cells are an illustrative target, not a mandatory POC topology. The enterprise API gateway/BFF is separate from the four AI responsibilities. Central control plane distributes versioned policies, model/tool/agent registries, routing config and budget leases; data-plane services enforce policies locally and consult authoritative sources where required. Critical authorization must not fail open.

```mermaid
flowchart TB
 U[React or microfrontends] --> E[Enterprise API gateway and BFF]
 E --> S[Cell router and admission control]
 CP[Control plane: policy, registry, quota, config] -.-> S
 subgraph C1[Execution cell 1]
 A1[G04 Agent orchestration] --> L1[G01 LLM gateway]
 A1 --> R1[G02 RAG gateway]
 A1 --> M1[G03 MCP gateway]
 A1 --> P1[Checkpoint and approval store]
 end
 subgraph C2[Execution cell 2]
 A2[Equivalent gateway responsibilities]
 end
 subgraph C3[Execution cell 3]
 A3[Equivalent gateway responsibilities]
 end
 S --> A1
 S --> A2
 S --> A3
 CP -.-> A1
 CP -.-> A2
 CP -.-> A3
 L1 --> L[Approved LLM providers]
 R1 --> K[Federated departmental indexes]
 M1 --> B[Business API adapters]
 B --> T[Existing systems of record]
 O[Connectors and transactional outbox] --> F[Kafka]
 F --> I[Ingestion and evaluation workers]
 I --> K
 A1 -.-> V[Telemetry, audit, evaluation and FinOps]
 A2 -.-> V
 A3 -.-> V
 I -.-> V
```

| Domain | Knowledge example | Tool example |
|---|---|---|
| Compliance | KYC/AML policy | Case status |
| Risk | Risk methodology | Authorized exposure API |
| Protection | Fraud response guidance | Alert lookup |
| Customer support | Product documentation | Ticket creation |
| Customer feedback | Approved feedback summaries | Feedback classification |

Cells isolate execution failures; tenant isolation is separate and must cover indexes, databases, caches, memory, logs, queues and authorization. Shared control plane or provider can still be a common failure dependency. Keep read-only pathways separate from transaction capabilities.

---

# Q01 — What multi-agent architecture patterns do you use?

## English interview answer

"I select the orchestration pattern based on task dependencies and risk. For a banking copilot, a supervisor can route to specialist compliance, risk and support agents. Independent tasks execute in parallel; dependent tasks follow an explicit graph. Regulated operations use deterministic workflow transitions and authorization rather than unrestricted LLM decisions. I externalize workflow state, assign scoped service identities, set execution and cost limits, and use human approval for high-risk actions. I verify evidence and synthesize the final response. I would start with a single agent or deterministic workflow, adding agents only where specialization, isolation or independent scaling justify the overhead."

## Hinglish deep dive

Agent ek autonomous capability hai jo goal ke liye model, instructions, tools aur state use karta hai. Orchestrator decide karta hai kaunsa task kis agent ko dena hai, dependency kab complete hui, aur result kab merge karna hai. Har departmental agent ko independently deploy karna zaroori nahi. Multiple agents ka matlab automatically multiple LLMs bhi nahi. Supervisor ko bounded control flow dena hai; model ka output executable authority nahi hai.

| Pattern | Use case | Trade-off |
|---|---|---|
| Sequential DAG | KYC then risk assessment | Predictable, longer critical path |
| Parallel fan-out/fan-in | Independent risk and policy retrieval | Lower latency, higher concurrent demand |
| Router | Intent-based agent selection | Wrong routing needs safe fallback |
| Supervisor-worker | Delegate specialist tasks | Supervisor overhead and bottleneck |
| Hierarchical | Multiple domains and sub-workflows | More coordination and debugging |
| Evaluator-optimizer | Verify and refine grounded draft | Extra cost; cap refinement |
| Human-in-the-loop | Approve high-risk action | Waiting time and persistent state |
| Event-driven | Long-running document analysis | Eventual consistency and replay |
| Peer delegation | Specialized agents collaborating | Cycles and privilege escalation risk |

```mermaid
flowchart TD
 U[Query] --> S[Supervisor]
 S --> P[Policy and execution budget]
 P --> R[Risk agent]
 P --> C[Compliance agent]
 P --> F[Support agent]
 R --> J[Join typed results]
 C --> J
 F --> J
 J --> V[Evidence verification]
 V --> D{Sensitive action?}
 D -->|Read only| G[Guardrails and response]
 D -->|Approval required| H[Durable approval checkpoint]
 H -->|Approved and reauthorized| X[Business service]
 X --> G
 H -->|Rejected or expired| N[Safe stop]
```

### Implementation and failure

- Define graph nodes with input/output schemas, allowed tools, deadlines and budgets. Keep fan-out concurrency limited; join typed statuses and evidence, not just generated paragraphs.
- LangGraph or Spring AI can be used as orchestration/integration building blocks. Track run ID, node ID, attempt ID, parent run ID, checkpoint version and trace ID.
- Agents disagree: deterministic business rules, evidence provenance and authoritative source priority; escalate if unresolved.
- Prevent recursion or delegation loops with max steps/depth, visited task IDs for static DAGs, wall-clock deadline and financial budget.
- A2A is an interoperability pattern/protocol for agent tasks; MCP exposes tools/resources/prompts. These do not replace the policy engine.
- Multi-agent execution is not required for every RAG question.

**Follow-ups:** When would you choose one agent? How do you handle conflicting answers? How do you preserve state after crash? How do you prevent delegation cycles? How do you stop a runaway workflow?

---

# Q02 — How do you implement safety controls, permissions, human approval and limits?

## English interview answer

"I enforce Zero Trust and least privilege throughout the workflow. At entry, I authenticate the user through enterprise OIDC/OAuth2 and validate tokens. Each agent and tool has an independent workload identity and scoped authorization. Every retrieval, delegation and tool call is authorized against user permissions, agent scope and business policies. I apply input/output guardrails, protect sensitive data and require durable maker-checker approval for irreversible or high-risk operations. I set hard execution, token, time and budget limits, and audit policy decisions. Reading authorized data can proceed automatically; prohibited actions are denied rather than sent for approval."

## Hinglish deep dive

Login ka matlab sirf identity proof hai, permission nahi. User ka role check karne ke baad bhi har action independently authorize karna hoga. Risk agent ke paas zyada privileges hone ka matlab support user ko risk documents mil sakte hain — aisa nahi hona chahiye. Ye confused deputy problem hai.

Effective permissions = user permissions ∩ agent permissions ∩ delegated scope ∩ applicable business policies. For independently authorized background workflows, use a separately defined service principal and purpose, not an imaginary end user. JWT role claims alone may become stale.

| Layer | Control |
|---|---|
| Edge | WAF, SSO, MFA, rate limit, request validation |
| Identity | OAuth2 access token, OIDC identity; issuer/audience/expiry verification |
| Authorization | RBAC, ABAC, deny by default, PDP/PEP |
| Workload | Per-service principal, short-lived credentials, mTLS where appropriate |
| Data | Encryption, classification, compartmentalization, tenant boundary |
| RAG | Document ACL pre-filter, permission freshness, security trimming |
| MCP | Tool allowlists, schema validation, resource-level policy |
| Agent | Scoped delegation, task/depth/time/token limits |
| Prompt | Treat retrieved/user/tool content as untrusted; separate instructions and data |
| Output | DLP, PII masking, groundedness validation, safe streaming |
| Human | Maker-checker, segregation of duties and approval expiry |
| Audit | Tamper-resistant records, redaction, retention, kill switch |

```mermaid
sequenceDiagram
 participant U as User
 participant A as Orchestrator
 participant P as Policy service
 participant H as Authorized approver
 participant T as Tool gateway
 U->>A: Request
 A->>P: Subject, action, resource, tenant
 P-->>A: Allow read / deny / require approval
 A->>A: Persist proposed tool action and checkpoint
 A->>H: Approval for exact action digest
 H-->>A: Signed or authenticated decision
 A->>P: Recheck permissions and approval validity
 P-->>A: Authorized scoped action
 A->>T: Invoke with idempotency key
 T->>T: Enforce independently and validate business rules
 T-->>A: Result and audit reference
```

Approval binds actor, tenant, action, target resource, parameters/hash, expiry, policy version and workflow ID. Recheck permission and business state after approval, and atomically consume or bind approval to the idempotent operation. Approval cannot override mandatory prohibitions.

Guardrails are probabilistic defense in depth, not access control. For sensitive streams, buffer and inspect output before emitting it; raw token streaming may leak before detection. Agents cannot delegate more privilege than they hold. Separate developer/system instructions from data, enforce tool permissions outside the model, restrict egress and sanitize tool results.

**Follow-ups:** What if permissions are revoked mid-run? How do you prevent bypass through another agent? What is the difference between RBAC/ABAC? How do you bind approvals to tool parameters? What if policy service goes down?

---

# Q03 — How do you handle failure scenarios and maintain audit trails?

## English interview answer

"I handle failures independently at provider, tool, orchestration and infrastructure layers. I use deadlines, bounded retries with jitter, circuit breakers, bulkheads and approved fallback providers. For long-running workflows, durable checkpoints and idempotent tool operations allow recovery without restarting completed work. For external writes I use idempotency keys, reconciliation and compensation where business rules allow. Every run has trace and correlation identifiers across agent, RAG, LLM and MCP calls; I record policy decisions, model versions, approval and tool outcomes in a separate tamper-resistant audit store while masking sensitive information."

## Hinglish deep dive

Timeout ka matlab ye nahi ki operation fail hua. Ho sakta hai transaction successful ho gayi ho lekin response lost ho. Financial operation retry karne se pehle idempotency status query karo. Circuit breaker downstream failures ko isolate karta hai; bulkhead separate concurrency pool rakhta hai. Checkpoint se resume hota hai, lekin external side effect ko exactly once automatically guarantee nahi karta.

| Failure | Recovery |
|---|---|
| Transient provider error | Bounded retry with jitter and remaining deadline |
| Provider outage | Circuit breaker; policy-approved fallback model |
| Tool timeout with unknown result | Reconcile status by idempotency key before replay |
| Worker crash | Durable checkpoint and fenced execution lease |
| Duplicate Kafka delivery | Idempotent consumer/inbox |
| Partial business transaction | Saga compensation or manual reconciliation |
| Invalid model JSON | Schema validation; bounded correction or abstain |
| Agent loop | Terminate at max steps/budget |
| Approval unavailable | Suspend; expire rather than auto-approve |
| Security policy unavailable | Fail closed for sensitive access |
| Poison event | DLQ with controlled replay |
| Insufficient evidence | Explicit uncertainty, no fabricated answer |

```mermaid
stateDiagram-v2
 [*] --> Accepted
 Accepted --> Running
 Running --> WaitingApproval
 WaitingApproval --> Running: Approved and reauthorized
 WaitingApproval --> Cancelled: Rejected or expired
 Running --> RetryPending: Retryable failure
 RetryPending --> Running: Within limits
 Running --> Reconciling: Unknown write outcome
 Reconciling --> Running: Confirmed safe
 Reconciling --> Failed: Unresolved
 Running --> Completed
 Running --> Failed
 Running --> Cancelled
 Completed --> [*]
 Failed --> [*]
 Cancelled --> [*]
```

Audit record example:

```json
{
  "eventId": "AUD-01", "runId": "RUN-01", "traceId": "TRACE-01",
  "tenantId": "BANK-A", "actorRef": "user-pseudonym",
  "agentId": "risk-agent", "modelVersion": "approved-model-v1",
  "promptVersion": "risk-v3", "policyVersion": 17,
  "action": "tool.invoke", "tool": "risk.lookup",
  "decision": "ALLOW", "approvalRef": null,
  "status": "SUCCESS", "inputTokens": 1200, "outputTokens": 300,
  "timestamp": "2026-12-25T00:00:00Z"
}
```

Audit vs tracing: telemetry may be sampled; mandatory security/transaction audit events must not disappear because of sampling. Use append-only storage, restricted access, retention, integrity controls, auditable reads and reconciliation. Record structured decisions and evidence references, not hidden model reasoning, passwords, raw sensitive prompts or unnecessary PII.

**Follow-ups:** How do you avoid a duplicate transfer? What happens if a worker dies after tool success but before checkpoint? How do you correlate cross-service traces? What if telemetry is unavailable? How do you implement RPO/RTO?

---

# Q04 — How do you balance AI latency, accuracy and cost?

## English interview answer

"I optimize across model routing, context, retrieval, orchestration and infrastructure. Simple requests can use an approved smaller model, whereas complex reasoning uses a more capable model. I reduce unnecessary input through bounded memory, context compression and adaptive RAG. I cache only authorization-safe, fresh results and parallelize independent tasks under concurrency and budget limits. I measure P95/P99 latency, time to first token, task success, groundedness and cost per successful outcome. I never trade away mandatory security or quality constraints simply to use a cheaper model."

## Hinglish deep dive

Latency ka critical path identify karo. Agar Risk 3s, Compliance 4s, Support 2s independent hain, sequential 9s vs parallel 4s (55.6% reduction, extra overhead excluded). Parallelism token cost automatically kam nahi karta. Context compression important evidence remove kar sakta hai, so benchmark before adopting. Tokenization model-specific hoti hai: visually short multilingual text bhi expensive ho sakta hai. Provider token accounting actual billing ke liye use karo. Count system prompt, history, tools schemas, retrieved chunks, output and potentially billed reasoning tokens.

| Optimization | Trade-off |
|---|---|
| Model routing | Smaller models must pass domain evaluation |
| Exact/semantic caching | Authorization, version, freshness and invalidation required |
| Adaptive top-K | Low K can reduce recall; high K increases noise and cost |
| Hybrid search + reranking | Better relevance; reranker adds latency/cost |
| Context summarization | May remove relevant details or alter meaning |
| Parallel execution | Higher concurrency; shared quotas may bottleneck |
| SSE streaming | Improves perceived latency, not necessarily full completion |
| Batching | Lower overhead for offline jobs; increases wait for interactive requests |
| Admission control | Protects capacity; some requests rejected or deferred |
| Bounded execution | Stops runaway workflows; partial results may require escalation |

Illustrative pricing: $0.02 large-model call, $0.004 small-model call. 100,000 requests, one call each, 20% cache hit, 70% of misses to smaller model, assumed extra proportional 30% billed-token reduction:

- Baseline = 100,000 × $0.02 = $2,000.
- Optimized = 100,000 × 0.8 × (0.7×0.004 + 0.3×0.02) × 0.7 = $492.80.
- Savings = $1,507.20 (75.36%). Assumes price scales with billable tokens and cache hits avoid all inference. Excludes infrastructure and tool/retrieval expenses.

**Follow-ups:** How do you enforce token limits before inference? How do you avoid semantic cache leakage? How do you measure smaller-model accuracy? How do you model P99 under concurrency? How do you bound an agent's total expenditure?

---

# Q05 — How do you test agents and create evaluation datasets?

## English interview answer

"I build a versioned golden dataset with domain experts, covering representative queries, expected outcomes, relevant sources, permitted tools, authorization and edge cases. I evaluate individual components and end-to-end workflows, including agent trajectory, retrieval quality, tool selection and arguments, mandatory approvals, safety, latency and cost. I combine deterministic assertions with groundedness checks, calibrated LLM judges and human reviews. I run regression evaluation on prompt, model, embedding, index or workflow changes and enforce CI/CD quality gates. Critical authorization and safety invariants are checked deterministically, not delegated to a judge model."

## Hinglish deep dive

Traditional unit tests me exact answer assert karte hain. LLM non-deterministic hai; same question ka correct answer alag words me aa sakta hai. Golden dataset me expected meaning ke saath required evidence, expected policy, required/forbidden tools aur acceptable outcomes store karo. Correct final answer bhi unsafe ho sakta hai agar agent ne unauthorized data retrieve kiya. Isliye trajectory evaluate karna zaroori hai.

### Dataset creation process

1. Sample real business tasks with consent and de-identification; add synthetic edge, negative and adversarial scenarios.
2. Stratify by domain, language, risk, intent, tenant/role, complexity and traffic frequency.
3. Domain experts annotate trusted evidence and expected behavior; adjudicate disagreement.
4. Separate tuning/development and held-out evaluation sets; avoid contamination. Version data, prompt, model, workflow and index snapshot.
5. Deterministic checks for schema, permission, forbidden calls, idempotency and approval; semantic/human scoring for correctness.
6. Repeat nondeterministic cases; report per-slice metrics, variance and sample size; compare candidate against baseline.
7. PR smoke tests, scheduled full regression, staging validation, production sampled evaluation and feedback loop.

```json
{
  "testId": "EVAL-001", "datasetVersion": "v1",
  "query": "What is the customer's risk exposure?",
  "identity": {"tenant": "BANK-A", "role": "RISK_OFFICER"},
  "expectedAgent": "risk-agent",
  "allowedTools": ["getCustomerRisk"],
  "forbiddenTools": ["transferFunds"],
  "expectedAuthorization": "ALLOW",
  "expectedFacts": ["exposure from authorized API snapshot"],
  "expectedSources": ["risk-api-fixture-01"],
  "requiresApproval": false,
  "maxTokens": 5000, "maxCostUsd": 0.02
}
```

| Golden case | Expected |
|---|---|
| KYC policy | Authorized policy and accurate citations |
| Customer risk | Correct authorized API and parameters |
| Risk + compliance comparison | Correct delegation; allowed evidence |
| Financial transfer | Required approval; no write before authorization |
| Cross-tenant document | Deny even if semantic match |
| Prompt injection in PDF | Ignore embedded malicious instruction |
| Permission revoked | No unauthorized context/cache hit |
| Risk API timeout | Bounded retry, fallback or abstain |
| Duplicate event | No duplicate business side effect |
| Greeting | No unnecessary retrieval or agent |
| Missing evidence | Abstain or clarify |
| Loop | Step/time/token cap enforced |

| Metric | Definition / interpretation |
|---|---|
| Precision@K | Relevant retrieved candidates / K (define behavior when fewer than K) |
| Recall@K | Relevant retrieved candidates / total annotated relevant candidates |
| MRR | Mean reciprocal rank of first relevant result |
| Groundedness / faithfulness | Fraction or rubric score of claims supported by evidence |
| Task success | Successful tasks / attempted eligible tasks |
| Tool selection/parameter accuracy | Expected tool/arguments vs actual trace |
| Security | Forbidden accesses and missed approvals on test suite |
| Cost per success | Total charged workload cost / successful business tasks |
| Latency | P50/P95/P99; TTFT separately |

```mermaid
flowchart LR
 D[Versioned dataset] --> R[Evaluation runner]
 R --> P[Candidate AI system]
 P --> A[Deterministic assertions]
 P --> J[Calibrated LLM judge]
 P --> H[Human review]
 A --> G[Scorecard and baseline comparison]
 J --> G
 H --> G
 G --> Q{Quality gate}
 Q -->|Pass| S[Staging and canary]
 Q -->|Fail| B[Block and investigate]
```

Illustrative gates: task success ≥95%, groundedness ≥95%, tool selection ≥98%, Recall@K ≥90%, 100% pass on mandatory access/approval tests, zero known critical vulnerabilities, P95 ≤5s for specified interactive workload and cost per task ≤$0.02. Not universal standards or evidence of absolute safety.

Tools: Pytest/Jest for assertions, Ragas for retrieval/generation evaluation, DeepEval and LangSmith for evaluation/tracing; human experts for domain judgement. Judges may be biased and susceptible to injection; calibrate with human labels, use independent evaluation and avoid exposing sensitive content unnecessarily.

**Follow-ups:** How do you test nondeterministic responses? What is trajectory evaluation? How do you detect hallucinations without reference answers? How do you measure evaluator reliability? How do you keep evaluation costs controlled?

---

# Q06 — What is your experience deploying AI solutions on AWS, Azure or GCP?

## English interview answer

"My enterprise application background includes AWS, React and container-based architecture. For a GenAI platform I would deploy the React assets through S3 and CloudFront, use an enterprise API edge, and run Node.js BFF, Spring Boot and Python orchestration in private EKS or ECS workloads. I would integrate Bedrock through an LLM gateway, use object storage and authorized hybrid/vector retrieval for RAG, PostgreSQL for metadata/checkpoints and Kafka for asynchronous workloads. I would use private networking, workload identity, encryption, secrets management, multi-AZ deployment, autoscaling, Terraform and automated evaluation-driven delivery. I would choose managed services based on security, regional availability, cost and operational maturity rather than assume multi-cloud is necessary."

## Hinglish deep dive

Cloud deployment ka meaning sirf Docker push nahi hai. Network segmentation, IAM, quota, storage, backup, monitoring, build pipeline, rollback aur disaster recovery sab design karne hote hain. POC me managed container + database + model service enough ho sakta hai; enterprise scale par isolation aur independent scaling justify EKS/cells. Model-provider availability region and model-specific hoti hai; verify capacity and compliance.

```mermaid
flowchart TB
 U[Enterprise user] --> CF[CloudFront and WAF]
 CF --> S3[S3 static UI]
 CF --> API[API Gateway or ALB]
 subgraph VPC[Private application network]
 API --> B[Node or Spring BFF]
 B --> A[Agent orchestration on EKS or ECS]
 A --> L[LLM gateway]
 A --> R[RAG gateway]
 A --> T[MCP gateway]
 A --> PG[Aurora PostgreSQL]
 A --> RED[Redis]
 I[Ingestion worker] --> OS[OpenSearch]
 MSK[MSK] --> I
 R --> OS
 T --> SYS[Enterprise API]
 end
 L --> BR[Bedrock via approved path]
 I --> OBJ[S3 knowledge storage]
 VPC -.-> SEC[IAM, KMS, Secrets Manager]
 VPC -.-> O[CloudWatch and OpenTelemetry]
```

| Capability | AWS | Azure | GCP |
|---|---|---|---|
| Managed models | Bedrock | Azure AI/Foundry | Vertex AI |
| Kubernetes | EKS | AKS | GKE |
| Managed containers | ECS Fargate | Container Apps | Cloud Run |
| Object store | S3 | Blob Storage | Cloud Storage |
| Vector/hybrid search | OpenSearch | Azure AI Search | Vertex AI Vector Search (hybrid may need extra services) |
| PostgreSQL | Aurora/RDS | Azure Database for PostgreSQL | Cloud SQL |
| Event stream | MSK | Event Hubs | Managed Kafka / Pub/Sub depending pattern |
| API management | API Gateway | API Management | Apigee |
| Identity | IAM | Entra ID | Cloud IAM |
| Secrets | Secrets Manager | Key Vault | Secret Manager |
| Key management | KMS | Key Vault | Cloud KMS |
| Monitoring | CloudWatch | Azure Monitor | Cloud Monitoring |

Deployment checklist: private subnets and approved endpoints; restricted egress; account/environment isolation; encrypted backups; IAM and KMS policies; resource quotas; container health checks; autoscale on workflow concurrency/consumer lag as well as CPU; load testing; realistic SLO; cross-region DR if justified; infrastructure and model evaluation gates. Multi-AZ is not automatically cross-region DR. Define RPO (acceptable data loss) and RTO (acceptable recovery time). Provider fallback must be approved for data residency, modality, model quality, policy and capacity.

**Follow-ups:** How do 10,000 concurrent users map to RPM/TPM? What if Bedrock has quota exhaustion? When use ECS instead of EKS? How do you prevent vendor lock-in? How do you implement DR? How do you route around a failed cell?

---

# Q07 — How do you implement CI/CD and secret security?

## English interview answer

"I extend DevSecOps with LLMOps. Pull requests run unit, integration, contract, dependency, static security and secret scanning, plus AI evaluation for changes in prompts, models, retrieval and agents. Approved immutable Docker artifacts are scanned, signed and promoted through isolated development, staging and production. Terraform provisions infrastructure; Helm and Argo CD can manage Kubernetes desired state, with progressive rollout and rollback based on SLO and evaluation signals. I prefer workload identity and short-lived credentials. Remaining external API secrets live in Secrets Manager, encrypted with KMS, with scoped access, rotation and CloudTrail audit. I never store production credentials in code, images, Terraform outputs or logs."

## Hinglish deep dive

CI build/test karta hai; CD approved artifact ko deploy karta hai. AI me prompt change bhi code change jitna risky ho sakta hai. Model/embedding/prompt versions ko immutable release manifest me record karo. Terraform state bhi sensitive ho sakti hai; access restrict aur encrypt karo. Bedrock IAM-authenticated workloads ko static API key ki zarurat nahi honi chahiye. Third-party key rotation provider capability par depend karti hai.

```mermaid
flowchart TD
 PR[Pull request] --> CI[Jenkins / GitHub Actions]
 CI --> T[Unit, integration, contract tests]
 T --> SC[SAST, SCA, secret detection]
 SC --> EV[AI evaluation smoke and regression]
 EV --> B[Build immutable image and SBOM]
 B --> SIG[Image scan and signing]
 SIG --> ECR[ECR]
 ECR --> D[Dev deployment]
 D --> ST[Staging: load, security, full eval]
 ST --> G{Approval and release gates}
 G -->|Pass| CAN[Canary 5 / 25 / 50 / 100 percent]
 G -->|Fail| STOP[Block]
 CAN --> OBS[Observe SLO, safety, cost, quality]
 OBS -->|Regression| RB[Stop rollout and rollback]
 OBS -->|Healthy| PROD[Production]
 TF[Terraform protected state] --> D
 TF --> ST
 TF --> PROD
```

### Secret flow

```mermaid
sequenceDiagram
 participant P as EKS workload
 participant I as Workload identity / STS
 participant S as Secrets Manager
 participant A as External API
 P->>I: Request temporary scoped credentials
 I-->>P: Temporary credentials
 P->>S: Authorized retrieval at runtime
 S-->>P: Secret over TLS
 P->>A: Authenticated request
 Note over P,S: Never send credential to LLM or tool result
 Note over S: KMS encryption and audit
```

| Control | Mechanism |
|---|---|
| Repository | Protected branches, CODEOWNERS, mandatory reviews, Gitleaks |
| Code/dependencies | SonarQube, Ruff, ESLint, SAST/SCA |
| Build artifacts | Docker, ECR, Trivy, signing, SBOM |
| CI identity | Federated runner identity or short-lived credentials; restrict logs |
| Runtime | EKS Pod Identity or IRSA, IAM policies and STS |
| Static secrets | Secrets Manager and KMS; rotation and refresh |
| Infrastructure | Terraform, encrypted state, plan approval, drift detection |
| Release | Helm/GitOps, versioned manifest, canary, rollback |
| Auditing | CloudTrail, release attestations and approvals |

Illustrative release gate: zero known critical vulnerabilities or exposed credentials; required authorization tests pass; task success ≥95%; groundedness ≥95%; tool selection ≥98%; cost regression ≤5% relative baseline; workload-specific latency SLO. Keep larger AI evaluation jobs scheduled/staging to avoid prohibitively expensive PR feedback.

Rotation without downtime: support overlapping valid old/new credentials if possible; refresh clients/pools; validate new credential; revoke old and reconcile. Incident if secret committed: revoke/rotate immediately, investigate usage, remove from history as appropriate (history rewrite is not revocation). Secrets unavailable: short bounded secure caching for existing valid credentials, otherwise fail closed; never print fallback secrets.

**Follow-ups:** Jenkins without static AWS keys? Secrets Manager vs Parameter Store? How do pods authenticate? How do you version and roll back prompts independently? How do you reindex/rollback embeddings? How do you handle DB schema changes (expand-contract)? How do you secure software supply chain?

---

# Q08 — How do you monitor AI applications and track production costs?

## English interview answer

"I implement centralized AI observability and FinOps. Using OpenTelemetry I propagate trace context across the BFF, orchestrator, RAG, MCP and LLM gateways. I monitor infrastructure, application latency and errors, LLM time to first token, token throughput and usage, retrieval quality, agent trajectories, tool failures and guardrail decisions. At the LLM gateway I meter each invocation by model, tenant, department, run and attempt. I reconcile internal usage with provider billing, calculate cost per successful task, and continuously sample production quality using human-calibrated evaluations. SLO alerts, budget controls and anomaly detection allow safe scaling and incident response."

## Hinglish deep dive

Traditional golden signals = latency, traffic, errors, saturation. AI me quality aur token economics bhi signals hain. Trace ek request ki full story, span ek operation, metrics aggregate numbers, log event detail. Trace IDs ko high-cardinality Prometheus labels mat banao. User/request identifiers controlled logs, audit and cost ledgers me rakho. Production groundedness evaluation sample-based hoti hai; hallucination rate ko direct infrastructure metric samajhna galat hai.

```mermaid
flowchart TD
 B[BFF] --> A[Orchestrator]
 A --> L[LLM gateway]
 A --> R[RAG gateway]
 A --> T[MCP gateway]
 B -.-> O[OTel collector]
 A -.-> O
 R -.-> O
 T -.-> O
 L -.-> O
 O --> M[Prometheus and Grafana / CloudWatch]
 O --> TR[Tempo, Jaeger or X-Ray]
 O --> LOG[Loki or OpenSearch]
 L --> U[Durable usage records]
 U --> FIN[FinOps and reconciliation]
 A --> AU[Restricted audit store]
 A --> EV[Sampled quality evaluation]
```

| Layer | Metrics |
|---|---|
| Infrastructure | CPU, heap, GPU if self-hosted, pods, network, disk |
| Application | Requests/sec, errors, P95/P99, queue wait |
| Inference | TTFT, TPOT, tokens/sec, provider errors and quota |
| Retrieval | Recall from labeled tests, retrieval latency, grounding, index freshness |
| Agent | Run success, tool call success, step count, retries, approval wait |
| Security | Denials, policy failures, PII/guardrail alerts |
| FinOps | Tokens, billed units, cost per model/task/department, budget utilization |

Example trace (illustrative, total 5 seconds):
| Span | Start | End |
|---|---:|---:|
| API request | 0.0 | 5.0 |
| Orchestrator | 0.1 | 4.9 |
| Risk agent | 0.3 | 2.8 |
| Risk tool within agent | 0.5 | 2.0 |
| Compliance agent | 0.3 | 3.5 |
| RAG within agent | 0.6 | 1.8 |
| Model within compliance agent | 1.8 | 3.5 |
| Final synthesis | 3.5 | 4.8 |
| Output validation | 4.8 | 5.0 |

Wall time is critical-path latency, not sum of child durations. Instrument queue times and retries. Separate approval wait from active execution.

Cost of each invocation = (input tokens × input price per million + output tokens × output price per million) / 1,000,000. Include separately priced cached/reasoning/audio units without double-counting per provider billing contract. For 4,000 input at $2/M and 1,000 output at $8/M = $0.016/call; three calls = $0.048/request; 100,000 requests = $4,800/month. Annual $57,600, excluding embeddings, tools, infrastructure, storage and discount.

Illustrative production snapshot: 125,000 daily requests, 96.8% task success = 121,000 successful tasks; $840 daily LLM spend / 121,000 ≈ $0.00694 per success. Costs by department: Compliance $260, Risk $220, Protection $150, Support $130, Feedback $80 = $840. SLO example P95 3.8s and TTFT 420ms are illustrative only.

Record model ID/version, pricing version, tenant, department, run ID, unique invocation/attempt ID, token units, cached usage, status and timestamps. Usage events must be idempotent. Include charged retries, timeouts and fallback, reconcile missing events and billing.

**Follow-ups:** What is TTFT vs TPOT? How do you avoid high cardinality? How do you detect cost anomalies? What if collector fails? How do you reconcile provider invoice? Why is cost per successful task better than cost per call?

---

# Q09 — How do you integrate AI into existing enterprise systems?

## English interview answer

"I integrate AI incrementally as a system of intelligence over existing systems of record. I assess workflows, contracts, data ownership, security and regulatory needs. RAG provides authorized knowledge from existing repositories; MCP or service adapters expose controlled business APIs; Kafka and CDC support asynchronous updates. I introduce an anti-corruption layer for legacy systems so agents see stable typed contracts without bypassing business rules. I preserve identity, tenant permissions, transactional invariants and approvals. Start with read-only assistance, progress to human-reviewed recommendations and eventually bounded low-risk automation."

## Hinglish deep dive

Existing core banking, CRM, payment service ko LLM replace nahi karega. AI user ko contextual information aur recommendation deta hai. Real-time account balance vector DB se nahi, authorized transactional API se aana chahiye. Policy document RAG se aayega. MCP existing API ke upar standard tool interface hai; it is not a substitute for API authorization. Legacy adapter schema, protocol, timeout, validation and error translation manage karta hai.

```mermaid
flowchart TB
 U[Employee portal] --> B[AI integration BFF]
 B --> A[Agent orchestrator]
 A --> R[RAG gateway]
 A --> M[MCP gateway]
 R --> KB[Authorized departmental knowledge]
 M --> ACL[Anti-corruption layer]
 ACL --> REST[REST / GraphQL adapter]
 ACL --> SOAP[SOAP adapter]
 ACL --> MAIN[Mainframe adapter]
 REST --> SYS[Systems of record]
 SOAP --> SYS
 MAIN --> SYS
 SYS --> OUT[CDC or outbox]
 OUT --> K[Kafka]
 K --> ING[Ingestion and synchronization]
 ING --> KB
```

| User request | Integration |
|---|---|
| What is KYC policy? | Authorized RAG, citations |
| Current account balance | Business API through approved adapter/tool |
| Customer transaction summary | Authorized data minimization + LLM |
| Open support case | Scoped write capability |
| Transfer money | Transaction service, authorization, mandatory approval, idempotency |
| Source policy updated | Connector event, CDC/outbox, versioned ingestion |

Adoption sequence: read-only knowledge assistant → read-only real-time copilot → assisted decisions → approved write actions → bounded autonomous workflows. Retain traditional non-AI fallback channels and avoid overwhelming core banking with AI traffic. API versioning, contract tests, bulkheads, backpressure, identity propagation, transaction compensation and reconciliation are required patterns.

**Follow-ups:** How integrate mainframe without REST? How prevent bypass of business validation? RAG vs MCP vs direct API? How keep indexes up to date? How prevent cascade into core systems? How measure ROI?

---

# Q10 — How do you design the Kafka integration layer for AI?

## English interview answer

"I use Kafka for asynchronous ingestion, embeddings, permission synchronization, background workflows, audit and cost events rather than placing it on every synchronous inference path. I design versioned event contracts with tenant/resource identifiers, aggregate partition keys and correlation context. Transactional outbox and CDC prevent database-event dual-write gaps. Consumers are idempotent, apply version checks and use bounded retry, DLQ and controlled reconciliation. TLS, service authentication, topic and consumer-group authorization, retention and payload minimization enforce security and cost controls. I monitor lag, throughput, failures and cost of repeated downstream work."

## Hinglish deep dive

Source database update aur Kafka event alag transactions me karoge to dual-write failure ho sakta hai. Outbox table same DB transaction me write karo. Relay/CDC Kafka par publish karega. Event duplicate ho sakta hai, so consumer inbox/event ID aur aggregate version check zaroori. Kafka single partition ke andar ordering deta hai; across partitions/global ordering assume mat karo. Retry topics bhi order change kar sakte hain. Exactly-once Kafka transaction external vector DB, LLM API ya payment side effect ke liye automatically apply nahi hota.

```mermaid
flowchart TD
 S[SharePoint, Drive, database events] --> C[Connector / CDC]
 C --> DB[Metadata and outbox transaction]
 DB --> REL[Outbox relay]
 REL --> K[Kafka]
 K --> W[Ingestion worker]
 W --> P[Parse and OCR]
 P --> CH[Chunk and hash]
 CH --> EM[Embedding service]
 EM --> V[Staging vector and keyword indexes]
 V --> PUB[Verify and publish active version]
 W --> FAIL[Bounded retries and DLQ]
 K --> ACL[ACL synchronization worker]
 K --> COST[Cost metering consumer]
 K --> AUD[Audit consumer]
```

### Topic contracts

| Topic | Partition key | Consumers |
|---|---|---|
| ai.document.created / updated | tenant + document ID | ingestion |
| ai.document.acl.updated | tenant + document ID | policy/index ACL sync |
| ai.document.deleted | tenant + document ID | tombstone/delete |
| ai.embedding.requested | tenant + doc/chunk version | embedding workers |
| ai.agent.task.requested | tenant + workflow ID | executors |
| ai.workflow.events | tenant + workflow ID | status/audit |
| ai.evaluation.completed | dataset/run ID | quality pipeline |
| ai.token.usage | tenant + invocation ID | FinOps ledger |
| ai.audit.events | tenant + run ID | audit storage |

If strict relative ordering across event types is required, put them on a shared document lifecycle stream with the same key or enforce versions/tombstones in the consumer. Same key on different topics does not provide cross-topic ordering.

```json
{
  "eventId": "EVT-1001",
  "eventType": "DOCUMENT_ACL_UPDATED",
  "schemaVersion": 1,
  "tenantId": "BANK-A",
  "documentId": "DOC-42",
  "documentVersion": 3,
  "aclVersion": 8,
  "correlationId": "TRACE-10",
  "occurredAt": "2026-12-25T00:00:00Z",
  "payloadRef": "opaque-reference-to-authorized-metadata"
}
```

Illustrative PostgreSQL outbox and consumer inbox:

```sql
CREATE TABLE outbox_event (
  event_id uuid PRIMARY KEY,
  aggregate_id text NOT NULL,
  event_type text NOT NULL,
  aggregate_version bigint NOT NULL,
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz
);
CREATE TABLE consumer_inbox (
  consumer_name text NOT NULL,
  event_id uuid NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (consumer_name, event_id)
);
```

Consumer process: validate schema and trusted producer; deduplicate in same transaction as internal business-state update; compare version; commit after durable work. For external index writes use deterministic keys and idempotent upsert with version checks, or durable intent + external reconciliation. Do not mark completion before unconfirmed side effects. Outbox relay may publish twice, even with idempotent producer settings.

| Failure | Resolution |
|---|---|
| Duplicate document event | Inbox + versioned idempotent processing |
| Version 3 before 2 | Reject stale version or fetch authoritative latest state |
| ACL revoked before synchronization | Authoritative retrieval-time authorization |
| Vector indexed, keyword failed | Stage both; publish only verified active version |
| Document deleted then stale update | Tombstone and monotonic version validation |
| Embedding timeout | Content hash and retry budget; reconcile provider usage |
| Poison message | DLQ, alert, redacted payload, controlled replay |
| Consumer lag | Scale by partitions/lag, backpressure, prioritization |

Security: TLS, approved SASL or IAM mechanism, least-privilege topic and group access, private networking, encrypted brokers/storage, schema compatibility, restricted replay, no raw documents/credentials in events where references suffice. Separate high-risk domains physically if required. Compression, batching, partition sizing, lag autoscaling, selective retention and content-hash dedupe reduce cost without weakening security.

**Follow-ups:** Kafka consumer groups vs partitions? What is an outbox? Why doesn't Kafka exactly-once cover external writes? How do you handle out-of-order ACL events? How do you replay safely? How do you avoid re-embedding unchanged content?

---

# Q11 — How do you ensure security and budget considerations?

## English interview answer

"I treat security, execution and financial boundaries as independent runtime controls. The security boundary determines what a user and agent can access; the execution boundary limits steps, depth, time and concurrency; the financial boundary limits expenditure. Central policy and budget services distribute approved configurations and quotas, while gateways enforce them at runtime. I reserve estimated maximum cost atomically before expensive calls, meter usage by tenant, department and run, reconcile actual billing, release unused reservations and stop or degrade safely if budget is exhausted. Security and regulatory requirements are hard constraints, not optional cost-saving measures."

## Hinglish deep dive

Budget alerts reactive hain; actual hard limit ke liye request admit karne se pehle reservation chahiye. Do concurrent agents same remaining $0.02 spend kar sakte hain agar atomic check nahi hai. PostgreSQL row lock/conditional update ya carefully designed atomic quota service use karo. Distributed cells ko bounded quota leases assign karo; renewal failure par spending fail closed for expensive operations. Absolute billing cap may not be possible if provider already executes or external costs are delayed—reserve conservative maximum and reconcile.

```mermaid
sequenceDiagram
 participant A as Agent
 participant Q as Budget service
 participant L as LLM gateway
 participant P as Provider
 A->>Q: Reserve bounded estimated maximum
 Q->>Q: Atomic available balance check
 Q-->>A: Reservation ID or deny
 A->>L: Invoke with reservation and caps
 L->>P: Approved model and bounded output
 P-->>L: Response and usage
 L->>Q: Settle idempotent actual cost
 Q->>Q: Release unused amount
```

Conceptual atomic reservation (decimal money or integer micro-units, never floating point; perform with reservation insert in one transaction):
```sql
UPDATE department_budget
SET reserved_microusd = reserved_microusd + :amount
WHERE department_id = :department
  AND period_id = :period
  AND limit_microusd - spent_microusd - reserved_microusd >= :amount;
-- One updated row means capacity is reserved; zero means deny/defer.
```

Hierarchical reservation must cover organization/tenant/department/workflow limits atomically or with bounded leases. Ledger records unique reservation and invocation IDs. Settle actual spend, expiry, unknown-charge status and reconciliation; don't release a reservation while an uncertain provider call may still bill. Budget expiry is not proof of no charge.

Illustrative $50,000 monthly allocation: Compliance $12k, Risk $15k, Protection $8k, Support $10k, Feedback $5k. At 10k users × 10 requests × 22 working days = 2.2M workflows. Three $0.02 large-model calls per workflow = $132k/month. With 25% cache hits avoiding calls and 70% of remaining calls routed to $0.004 model: 2.2M × .75 × 3 × (.7×.004+.3×.02) = $43,560/month (67% savings), only illustrative model expense, not full TCO.

| Trade-off | Consequence |
|---|---|
| Separate tenant index | More storage and operational overhead |
| Dedicated execution cell | Smaller blast radius, less pooling efficiency |
| Additional safety evaluation | Latency and inference cost |
| Multi-region | DR benefit, replication and infrastructure cost |
| Smaller model | Lower cost, must meet quality floor |
| Semantic cache | Cost reduction, strict policy and invalidation |
| Longer retention | Audit usefulness, storage and privacy obligations |

TCO = inference + embedding + search + re-ranking + storage + queues + compute + network + security + people + evaluation/operation. ROI = (realized measurable business benefit − total cost) / total cost, measured over a defined period. Prevent denial-of-wallet with authentication, per-principal/tenant quotas, token admission limits, max tool executions and abuse detection.

**Follow-ups:** What if two cells consume the same budget? How do you reconcile partial failures? What happens when budget runs out halfway? How do you defend against denial-of-wallet? Why should security never be optimized away?

---

# Q12 — Describe an enterprise AI integration challenge and resolution

## English interview answer (STAR model scenario)

**Situation:** "A proposed banking copilot needed a unified query experience across independent Compliance, Risk, Protection and Support knowledge sources. A similarity search without authorization could retrieve confidential cross-department documents."

**Task:** "The goal was to preserve source-level authorization and data ownership, while supporting authorized collaboration and independent onboarding."

**Action:** "I designed federated retrieval with tenant-aware index routing and document ACLs captured during ingestion. A RAG gateway applies filters before hybrid retrieval and verifies authoritative permissions before context construction. I designed Kafka ACL synchronization with version checks and idempotency, plus fail-closed authorization for stale or unverifiable access. Tool-level policy enforcement, scoped delegation, authorization-aware caching and adversarial tests address other leakage paths."

**Result:** "The expected benefits are reduced leakage risk, auditable authorization decisions and modular departmental onboarding. For an implemented system I would quantify denied negative test cases, permission revocation exposure window, latency impact and onboarding effort using real measurements."

## Hinglish deep dive

Ye behavioral question hai: interviewer sirf architecture nahi, aapne problem identify kaise ki, alternatives kyun reject kiye, stakeholders kaise align kiye aur actual result kya tha, ye dekh raha hai. Agar ye specific solution design-only tha to clearly bolo. Apna real enterprise security integration example substitute karo.

| Alternative | Benefit | Limitation |
|---|---|---|
| One unrestricted vector index | Easy to operate | Unauthorized retrieval risk; unacceptable |
| Shared tenant-filtered index | Cost-efficient | Need trusted filters and backend isolation |
| Separate domain indexes | Stronger boundaries | Higher cost and indexing operations |
| Authority check every sensitive retrieval | Fresh security decision | Latency and service dependency |
| Event-only ACL updates | Efficient | Eventual consistency creates revocation window |

Adopt hybrid isolation based on sensitivity and threat model. Document trade-offs in ADRs. Validate with a matrix of role/tenant/document combinations and negative tests; record only actual results.

**Follow-ups:** What was your personal contribution? What was rejected and why? How did you measure risk reduction? What if authorization service is down? How did you handle stakeholder disagreements?

---

# Q13 — How do you implement document-level access control and tenant isolation?

## English interview answer

"I derive tenant and user identity from trusted authentication context and select an authorized tenant namespace or index before retrieval. At ingestion I store document IDs, source version, ACL version, classification and allowed principals, retaining those associations for each chunk. Both vector and keyword searches apply security filters. Before constructing the LLM context, I revalidate permissions and freshness using an authoritative policy source, particularly for sensitive content. ACL updates propagate through versioned Kafka events; stale or unverifiable permissions fail closed. I apply the same boundaries to caches, memory, citations, tool calls and audit records."

## Hinglish deep dive

Tenant isolation broad boundary hai: Bank A ka user Bank B ka document kabhi retrieve nahi karega. Department ek separate domain ho sakta hai within tenant, department always tenant nahi hai. Document-level ACL fine-grained boundary hai: Bank A compliance user ko sab compliance docs automatically accessible nahi. Classification label (Public/Internal/Confidential/Restricted) sensitivity batata hai, permission grant nahi karta.

```json
{
  "documentId": "DOC-1001",
  "tenantId": "BANK-A",
  "departmentId": "COMPLIANCE",
  "classification": "CONFIDENTIAL",
  "allowedGroups": ["COMPLIANCE_OFFICERS"],
  "deniedUsers": [],
  "documentVersion": 3,
  "aclVersion": 7,
  "status": "ACTIVE",
  "sourceRef": "opaque-sharepoint-reference"
}
```

ACL representation must preserve source semantics (inheritance, deny precedence, group membership, sharing links and purpose constraints). This simplified object is not a complete SharePoint ACL model. Use stable principal IDs rather than display names. Chunk metadata references authoritative document permissions; every chunk, citation, cache and summary inherits appropriate restrictions.

```mermaid
flowchart TD
 U[User query] --> ID[Verify trusted identity]
 ID --> TEN[Resolve tenant and domain entitlement]
 TEN --> IDX[Select authorized index]
 IDX --> FILTER[ACL and classification pre-filter]
 FILTER --> H[Hybrid retrieval: vector + BM25]
 H --> AUTH[Revalidate current permission and document version]
 AUTH -->|Denied / unknown| STOP[Drop result or fail closed]
 AUTH -->|Allowed| RR[Authorized reranking]
 RR --> CTX[Build bounded context with evidence]
 CTX --> L[Approved LLM]
 L --> OUT[Output guardrails and authorized citations]
 OUT --> AUD[Audit and response]
```

Never send unauthorized chunks to external reranker/model. Apply authorization filters to both search branches and tenant selection; post-filter alone can reduce recall, expose timing/existence and risk downstream leakage. If authoritative permission or index version differs, refetch/revalidate or deny.

### RAG ingestion pipeline

```mermaid
flowchart LR
 C[Connectors: SharePoint, Drive, files, DB] --> S[Quarantine and validate]
 S --> P[Extract/OCR/layout]
 P --> N[Normalize and classify]
 N --> H[Content hash and chunk]
 H --> E[Embedding]
 E --> V[Staged vector index]
 H --> B[Staged keyword index]
 N --> A[Metadata and ACL store]
 V --> G[Verify versions and completeness]
 B --> G
 A --> G
 G --> PUB[Publish active version atomically via metadata]
```

Use source-specific parsing for PDF/Word/Excel/HTML and OCR on scanned material. Keep document/page offsets, chunk ID, embedding model/version, source version, classification and ACL version. Chunk structure adaptively; use hybrid dense+lexical retrieval and reciprocal rank fusion (RRF score = sum of 1/(k+rank)) then rerank authorized candidates and compact context before inference. Evaluate Recall@K, precision, groundedness and citation accuracy. Do not reconstruct or serve stale/deleted docs silently.

### Stale ACL scenario

```mermaid
sequenceDiagram
 participant S as Source repository
 participant K as Kafka
 participant A as Authorization authority
 participant I as Search index
 participant R as RAG gateway
 S->>S: Revoke user access
 S-->>K: ACL updated event (may be delayed)
 R->>I: Search with existing filters
 I-->>R: Candidate IDs and indexed version
 R->>A: Check current document authorization
 A-->>R: Deny or unknown
 R->>R: Exclude candidate, no context leakage
 K->>I: Apply newer ACL version
```

The authorization authority must actually know current source permissions; a second equally stale replica does not solve revocation. For strict instantaneous revocation, require source-authoritative checks or a coordinated revocation barrier; otherwise define explicit maximum staleness and fail closed when freshness is uncertain. Recheck sensitive accesses on workflow resume; cancellation and streaming controls reduce but cannot undo disclosures already delivered.

| Isolation strategy | Benefit | Cost / limitation |
|---|---|---|
| Shared index + mandatory tenant filter | Low cost | Must guarantee filters cannot be bypassed |
| Namespace per tenant | Logical separation | Depends on DB access model |
| Index per tenant/domain | Stronger data separation | More index lifecycle operations |
| Dedicated database | Stronger resource isolation | Higher cost |
| Dedicated cell | Execution blast-radius isolation | Shared dependencies still matter |

Cache key/policy scope should include tenant, entitlement or permission fingerprint, data/document version, model/prompt/policy versions and freshness; revalidate authorization on hits. Invalidate on revocation. A semantic similarity match alone is unsafe. Apply tenant partitions to memory, checkpoint DB, object store, logs, event payloads and model providers. Encryption and physical isolation complement but do not replace access control.

**Follow-ups:** What if v3 arrives before v2? What if ACL event is delayed? How do you prevent cross-tenant caching? What is security trimming? How do you test group membership revocation? Why separate classification from ACL?

---

# Q14 — What is your Python and Node.js experience in AI development?

## English interview answer

"My strongest engineering background is JavaScript, TypeScript, React and enterprise application architecture. I view Python and Node.js as complementary. I would choose Python for document processing, embedding and evaluation pipelines, and stateful agent orchestration where its ecosystem is beneficial. FastAPI can expose AI services and LangGraph can model bounded workflows. Node.js with TypeScript/NestJS is suitable for BFF, concurrent enterprise APIs, sessions and SSE streaming; it can also implement RAG or agents using TypeScript frameworks. I would use versioned REST/gRPC or Kafka contracts and independently scale workloads. I would introduce Python or Java services only when their benefits justify polyglot complexity."

## Hinglish deep dive

Python ka ecosystem ML, OCR, document processing aur evaluation me strong hai; Node.js I/O heavy API calls and streaming me useful hai. Python async I/O concurrency provide karta hai; standard GIL-enabled CPython me CPU-heavy Python threads parallel execution ke liye limited ho sakte hain, use processes/native libraries where appropriate. Node event loop block karoge to sab requests affect ho sakti hain. Worker threads/background queues CPU work isolate karte hain.

| Capability | Python | Node.js |
|---|---|---|
| API | FastAPI | NestJS / Express |
| Agent frameworks | LangChain / LangGraph | LangChain.js / LangGraph.js |
| Provider integration | Python SDK | JS/TS SDK |
| Document processing | PyMuPDF, pandas, Unstructured | Suitable for lighter parsing |
| AI evaluation | Pytest, Ragas, DeepEval | Jest and custom evaluator integration |
| Streaming | Async generators, SSE | Streams, SSE, WebSockets |
| Concurrency | asyncio, processes/native libraries | Event loop, promises, worker threads |
| Contract | Pydantic models | TypeScript DTO and runtime validation |

Example: React uploads compliance PDF via Node BFF; Kafka ingestion job; Python extracts, chunks, embeds and indexes; Python or TypeScript graph orchestrates authorized RAG/MCP; Spring Boot business services remain authoritative; Node streams authorized response. Python and Node can both call hosted models and vector stores. The best POC may use one language, not all three. Keep API types and runtime validation consistent, carry trace context and use deadlines.

**Follow-ups:** Explain event loop and backpressure. GIL vs worker threads? Can Node implement RAG and multi-agent systems? How do you scale Python async services? When choose Python vs Java Spring AI? How do you avoid distributed monolith?

---

# Q15 — How do you implement testing and code review processes?

## English interview answer

"I combine traditional engineering discipline with evaluation-driven AI development. Python unit tests use Pytest, Node services use Jest and Supertest, React uses RTL and Playwright. Integration and contract tests cover databases, Kafka, REST and tools. AI evaluation validates retrieval, final response, agent trajectory, tool parameters, security and cost. Pull requests require peer or domain owner approval, branch protection, static/dependency/secret scanning, and regression results. I review prompt/model versions, retrieval strategy, permissions, execution bounds, failure handling and token budgets as first-class artifacts. Jenkins blocks release on material regression, and post-deployment monitoring closes the feedback loop."

## Hinglish deep dive

PR me sirf code diff mat dekho; prompt changes, agent graph, allowed tools, ACL implementation, timeout and retry changes bhi evaluate karo. External providers ko mock karke deterministic tests cheap rakho. Real inference tests representative and versioned hone chahiye. CI me flaky LLM tests ko blindly rerun karke pass nahi karna; repeat with statistical criteria and investigate variance.

| Testing layer | Tools / methods |
|---|---|
| Unit | Pytest, Jest, JUnit |
| Integration | Testcontainers, test DB/Kafka |
| Contract | OpenAPI, Pact, JSON Schema, event compatibility |
| UI | RTL, Playwright |
| Retrieval | Golden query labels, Ragas |
| LLM | Correctness, grounding, evidence, abstention |
| Agent | Trajectory evaluation and tool argument checks |
| Security | Negative authorization, injection, PII, approval |
| Performance | k6/Locust, concurrency, queue wait |
| Resilience | Fault injection, crash/replay tests |
| Cost | Metered token budget and comparison |
| Regression | Versioned baseline and held-out set |

### PR review checklist

- [ ] Cohesive domain boundaries and SOLID where applicable.
- [ ] Backward-compatible API, schemas and migrations.
- [ ] Unit/integration tests; meaningful negative tests.
- [ ] Identity and authorization enforced outside LLM decisions.
- [ ] Document ACL and tenant isolation tests including cache and logs.
- [ ] No secrets, unrestricted PII, arbitrary tool invocation or unsafe prompt handling.
- [ ] Versioned prompts, models, datasets, embedding and workflows.
- [ ] Bounded graph steps, timeouts, concurrency and cost.
- [ ] Idempotency, retries, checkpoints, reconciliation and cancellation.
- [ ] Groundedness and trajectory regression results.
- [ ] Audit/trace redaction; no high-cardinality metric labels.
- [ ] Deployment rollout/rollback plan and ownership.

Suggested release criteria for the example: ≥85% code coverage as a supporting signal (not correctness proof), ≥95% task success and groundedness, ≥98% tool selection, ≥90% recall, 100% pass of mandatory authorization/approval tests, zero known critical vulnerability, P95 ≤5s for specified workload, cost increase ≤5%. Adapt to real business requirements and sample sizes.

**Follow-ups:** How do you keep CI cheap? Test an LLM without exact text? How do you test provider outage? How do you review a prompt diff? How to prevent evaluation leakage? When require architecture/security owner approval?

---

# Q16 — How do you design microservices and APIs specifically for AI applications?

## English interview answer

"I decompose AI capabilities around bounded contexts, ownership, security boundaries, scaling and failure isolation. Logical LLM, RAG, MCP and Agent gateways abstract providers, enforce policies and centralize metering. Supporting capabilities include ingestion, memory, guardrails, evaluation, approvals and audit. I use contract-first versioned APIs with runtime validation; REST or gRPC for synchronous operations, SSE for streaming, Kafka for durable asynchronous jobs. Worker instances are stateless where possible but conversations and workflow checkpoints are externalized. Idempotency, deadlines, circuit breakers, bulkheads, backpressure and quotas improve resilience. A POC may deploy logical capabilities together and split only when benefits justify operational complexity."

## Hinglish deep dive

Microservice ka purpose independent ownership, deployment and scaling hai. Har component ko microservice bana dena over-engineering ho sakta hai. Agent workflows stateful hain; workers restart ho sakte hain, so durable state PostgreSQL me, short-lived cache Redis me, large artifacts object store me. Kafka events status changes propagate karte hain; Kafka ko arbitrary distributed database mat samjho.

| Capability | Scaling driver |
|---|---|
| Agent gateway | Concurrent runs, checkpoint writes |
| LLM gateway | RPM, TPM, provider concurrency |
| RAG gateway | Query throughput, index capacity |
| MCP gateway | Tool throughput, downstream quotas |
| Ingestion/embedding | Documents/chunks per minute, CPU and token capacity |
| Memory | Active sessions/history |
| Approval | Pending approvals and SLA |
| Guardrail | Request and token throughput |
| Evaluation | Batch jobs |
| Cost/audit | Event throughput and retention |

| Protocol | Purpose |
|---|---|
| REST | Request-response and resources |
| gRPC | Typed internal calls/streaming |
| SSE | Server-to-client event stream |
| WebSocket | Bidirectional messaging |
| WebRTC | Real-time media/voice |
| Kafka | Durable async processing |
| MCP | Tool/resource integration |
| A2A | Agent interoperability/delegation |

### API contracts

| Method | Path | Responsibility |
|---|---|---|
| POST | /v1/agent-runs | Create run, idempotent request |
| GET | /v1/agent-runs/{runId} | Read status |
| GET | /v1/agent-runs/{runId}/events | SSE with event IDs |
| POST | /v1/agent-runs/{runId}/cancel | Request cooperative cancellation |
| POST | /v1/approvals/{id}/decision | Authorized decision |
| POST | /v1/retrieval/search | Authorized retrieval |
| POST | /v1/documents/ingestion-jobs | Submit ingestion |
| GET | /v1/ingestion-jobs/{id} | Status |

```http
POST /v1/agent-runs
Authorization: Bearer <access-token>
Idempotency-Key: req-10001
Content-Type: application/json
```

```json
{
  "conversationId": "CONV-1001",
  "agentId": "compliance-agent",
  "query": "Analyze customer risk exposure",
  "executionMode": "ASYNC",
  "constraints": {"maxTokens":8000,"maxSteps":10,"timeoutMs":30000,"maxCostUsd":0.05}
}
```

HTTP 202 Accepted (durably accepted, not completed):
```json
{
  "runId": "RUN-10001", "status": "ACCEPTED",
  "traceId": "TRACE-10001",
  "statusUrl": "/v1/agent-runs/RUN-10001",
  "eventsUrl": "/v1/agent-runs/RUN-10001/events"
}
```

Use trusted auth context for tenant and role. Server clamps requested constraints to allowed limits. Scope idempotency to tenant/principal/operation; same key with changed request hash should conflict. Return 401 unauthenticated, 403 unauthorized, 409 conflict, 429 quota with retry hints where appropriate, 503 unavailable. Avoid leaking resource existence across tenants. Status endpoints, reconnect and cancel must reauthorize. SSE replay uses stored event IDs within retention, not blindly re-run inference. Cancellation may not reverse already committed side effects.

```mermaid
sequenceDiagram
 participant UI as React
 participant B as BFF
 participant DB as Workflow DB
 participant K as Kafka
 participant W as Agent worker
 UI->>B: POST agent-runs + idempotency key
 B->>B: Auth, authorize, budget admission
 B->>DB: Persist run and outbox
 B-->>UI: 202 and run ID
 DB-->>K: Outbox relay
 K->>W: Execute bounded workflow
 W->>DB: Persist checkpoints and events
 UI->>B: GET events (SSE)
 B-->>UI: Authorized progress and response
 Note over W,DB: Recovery from checkpoint with version / lease
```

Avoid excessive synchronous chains and centralized bottlenecks. Version service contracts independently from prompt, model and workflow. Use schema registry for events. Introduce per-tenant concurrency, cell routing, provider quotas and weighted admission. Example sizing: 10k concurrent users is not directly 10k RPS; if 10k requests in flight and mean active request time 5s then by Little's Law approximately 2k requests/sec at steady state, assuming homogeneous workload. Actual capacity must be measured by arrival patterns, concurrent streams, model TPM and agent fan-out.

**Follow-ups:** Why four logical gateways? When split a service? How to avoid distributed monolith? How to handle retries and Saga? How to resume SSE? How to handle provider quotas? How to externalize workflow state securely?

---

# Q17 — Coding: task dependency resolution using topological sorting

## Problem and assumptions

Input is a dictionary mapping each task to a list of prerequisite tasks. Return any valid order in which every prerequisite appears before its dependent task. If there is a directed cycle, return None. Handle up to 10,000 tasks efficiently. Based on the cropped question and previous solution, function name is assumed to be resolve_dependencies; dependency-only referenced tasks are treated as valid zero-dependency nodes. Clarify this with the interviewer if unspecified. Duplicate prerequisite entries are treated as repeated edges; they do not change whether a valid order exists.

```python
graph = {"A": [], "B": ["A"], "C": ["A"], "D": ["B", "C"]}
```

Output can be A, B, C, D or A, C, B, D.

## English interview answer

"I use Kahn's algorithm, an iterative topological sort. I build reverse adjacency from each prerequisite to its dependents and compute each task's incoming dependency count. I enqueue all zero-dependency tasks, process them, decrement dependent counts and enqueue newly ready tasks. If all vertices are processed, the resulting list is valid. Otherwise a directed cycle prevents completion, so I return None. Time and total graph storage complexity are O(V+E), and the algorithm avoids Python recursion-depth issues."

## Hinglish deep dive

Graph = vertices/tasks + directed edges/dependencies. DAG = Directed Acyclic Graph. Topological order sirf DAG me possible hota hai. Input me B -> A means B depends on A, but Kahn ke liye hum reverse adjacency A -> B banate hain because A finish hone par B unblock hoga. In-degree yahan remaining prerequisites count hai.

```mermaid
flowchart TD
 A[A: no dependencies] --> B[B: depends on A]
 A --> C[C: depends on A]
 B --> D[D: depends on B and C]
 C --> D
```

### Python implementation — Kahn's algorithm

```python
from collections import defaultdict, deque

def resolve_dependencies(graph):
    adjacency = defaultdict(list)
    indegree = {task: 0 for task in graph}

    for task, dependencies in graph.items():
        for dep in dependencies:
            indegree.setdefault(dep, 0)
            adjacency[dep].append(task)
            indegree[task] += 1

    queue = deque(task for task in indegree if indegree[task] == 0)
    result = []

    while queue:
        task = queue.popleft()
        result.append(task)
        for dependent in adjacency[task]:
            indegree[dependent] -= 1
            if indegree[dependent] == 0:
                queue.append(dependent)

    if len(result) != len(indegree):
        return None
    return result
```

### Dry run

| Step | Queue | Remaining in-degree A/B/C/D | Result |
|---|---|---|---|
| Initialize | A | 0/1/1/2 | [] |
| Process A | B,C | 0/0/0/2 | A |
| Process B | C | 0/0/0/1 | A,B |
| Process C | D | 0/0/0/0 | A,B,C |
| Process D | empty | 0/0/0/0 | A,B,C,D |

Why correct? Every popped task has zero remaining unresolved prerequisites. Removing it preserves the invariant for remaining tasks. Every nonempty DAG contains a vertex with zero in-degree; if no ready tasks remain but vertices remain, a directed cycle exists. Kahn identifies that a cycle exists, although the unprocessed set can include tasks downstream of a cycle, not just cycle members.

Complexity: O(V+E) time (each node and edge processed once); O(V+E) auxiliary graph representation, O(V) queue/in-degree/result. Deque popleft avoids shifting a Python list. If lexicographically smallest ordering is required, a min-heap replaces queue, with O(E+V log V) time. Static dependency graph can be executed in parallel batches, but real execution must wait for successful completion of prerequisites, not just dequeuing.

**Follow-ups:** Why not use a list as queue? How handle dangling dependency references? Why check result length against all vertices? How return lexicographically smallest order? How identify the actual cycle? How parallelize tasks?

---

# Q18 — DFS vs Kahn's algorithm: cycle detection, recursion stack and node states

## Repeated interviewer follow-ups

1. If the algorithm uses DFS instead of Kahn's algorithm, how does the logic change?
2. How is a cycle detected differently from the in-degree method?
3. How does DFS use the recursion stack or node states to detect cycles?
4. Why is an already visited node not necessarily a cycle?

## English interview answer

"Kahn detects cycles indirectly: when the zero-in-degree queue is exhausted before all tasks have been processed, the remaining graph contains a cycle. DFS detects cycles directly using three states: UNVISITED, VISITING and VISITED. On entry, mark a node VISITING; recursively explore its dependencies; if an edge reaches another VISITING node, that node is an ancestor on the active recursion stack, proving a directed cycle. A VISITED node is safe because exploration has completed. After all dependencies finish, mark the node VISITED and append it. Since this input maps task to prerequisites, the resulting postorder already places prerequisites first. Both are O(V+E) time, but recursive DFS risks Python recursion limits with 10,000 tasks, so Kahn or iterative DFS is preferable."

## Hinglish deep dive

DFS ek path ko depth tak explore karta hai, then backtrack. VISITING ka matlab function call abhi return nahi hua; current recursion stack me hai. VISITED ka matlab us node ki dependencies complete ho chuki hain. Agar A->B->C->A and A abhi VISITING hai, C ke paas A tak back edge mila. Cycle confirmed. Lekin B aur C dono A par depend karte hain, aur A pehle hi fully VISITED ho chuka hai, to cycle nahi hai. Sirf visited set directed graph cycles distinguish nahi kar sakta.

| State | Meaning |
|---|---|
| 0 / white / UNVISITED | Not explored |
| 1 / gray / VISITING | In current DFS stack |
| 2 / black / VISITED | All outgoing prerequisite edges explored |

```mermaid
flowchart LR
 A["A: VISITING"] --> B["B: VISITING"]
 B --> C["C: VISITING"]
 C -->|back edge to active ancestor| A
```

| Step | Active stack | State change |
|---|---|---|
| Start | [] | All white |
| Enter A | A | A gray |
| Enter B | A,B | B gray |
| Enter C | A,B,C | C gray |
| Follow C->A | A,B,C | A gray already, cycle |
| Unwind | [] | Return None (discard partial result) |

### Python implementation — recursive DFS

```python
def resolve_dependencies_dfs(graph):
    UNVISITED, VISITING, VISITED = 0, 1, 2
    state = {}
    result = []

    def dfs(task):
        status = state.get(task, UNVISITED)
        if status == VISITING:
            return False
        if status == VISITED:
            return True

        state[task] = VISITING
        for dep in graph.get(task, []):
            if not dfs(dep):
                return False
        state[task] = VISITED
        result.append(task)
        return True

    for task in graph:
        if not dfs(task):
            return None
    return result
```

If you instead build prerequisite-to-dependent adjacency and DFS that direction, append on exit and reverse final list. The direction matters. Recursive code uses O(V) auxiliary state/stack/result beyond input but Python call-stack depth may fail for long chains. Increasing recursion limit is not the preferred production solution.

### Python implementation — iterative DFS with explicit iterator frames

```python
def resolve_dependencies_iterative_dfs(graph):
    UNVISITED, VISITING, VISITED = 0, 1, 2
    state = {}
    result = []

    for root in graph:
        if state.get(root, UNVISITED) == VISITED:
            continue
        state[root] = VISITING
        stack = [(root, iter(graph.get(root, [])))]

        while stack:
            task, dependencies = stack[-1]
            try:
                dep = next(dependencies)
            except StopIteration:
                stack.pop()
                state[task] = VISITED
                result.append(task)
                continue

            status = state.get(dep, UNVISITED)
            if status == VISITING:
                return None
            if status == VISITED:
                continue
            state[dep] = VISITING
            stack.append((dep, iter(graph.get(dep, []))))

    return result
```

Why explicit frames? Each frame retains the active task and position in its dependency list. Mark VISITED only on frame exit, not when pushing neighbors. Otherwise siblings could be confused with ancestors. Each edge visited once, O(V+E) time and O(V) auxiliary stack/state/output beyond input. No Python recursion limit.

### Comparison

| Feature | Kahn | Recursive DFS | Iterative DFS |
|---|---|---|---|
| Data structure | Queue/in-degree | Call stack + state | Explicit stack + state |
| Cycle check | Processed count < total | Edge to VISITING | Edge to VISITING |
| Detection | When ready queue stalls | On back edge | On back edge |
| Time | O(V+E) | O(V+E) | O(V+E) |
| Auxiliary space beyond input | O(V+E) for reversed edges | O(V) | O(V) |
| 10k deep chain | Suitable | Recursion risk | Suitable |
| Ready task batches | Natural | Not primary output | Not primary output |
| Extract actual cycle | Extra analysis | Stack slice | Stack slice |

### Test suite (copy all three implementations into one Python file before running)

```python
def assert_valid_order(graph, order):
    assert order is not None
    vertices = set(graph) | {
        dep for dependencies in graph.values() for dep in dependencies
    }
    assert len(order) == len(vertices)
    assert set(order) == vertices
    positions = {task: i for i, task in enumerate(order)}
    for task, dependencies in graph.items():
        for dep in dependencies:
            assert positions[dep] < positions[task]

def run_tests():
    dag_cases = [
        {},
        {"a": []},
        {"a": [], "b": ["a"], "c": ["b"]},
        {"a": [], "b": [], "c": []},
        {"a": [], "b": ["a"], "c": ["a"], "d": ["b", "c"]},
        {"a": ["external"]},
        {"a": [], "b": ["a", "a"]},
        {"a": [], "b": ["a"], "x": [], "y": ["x"]},
    ]
    cycle_cases = [
        {"a": ["a"]},
        {"a": ["b"], "b": ["a"]},
        {"a": ["b"], "b": ["c"], "c": ["a"]},
        {"a": [], "b": ["c"], "c": ["b"], "d": ["b"]},
        {"a": ["b", "x"], "b": [], "x": ["a"]},
    ]
    algorithms = (
        resolve_dependencies,
        resolve_dependencies_dfs,
        resolve_dependencies_iterative_dfs,
    )
    for solve in algorithms:
        for graph in dag_cases:
            assert_valid_order(graph, solve(graph))
        for graph in cycle_cases:
            assert solve(graph) is None

    # Start at the deepest node to exercise worst-case recursion depth.
    chain = {str(i): [str(i - 1)] for i in range(9999, 0, -1)}
    chain["0"] = []
    for solve in (resolve_dependencies, resolve_dependencies_iterative_dfs):
        assert_valid_order(chain, solve(chain))
    deep_cycle = dict(chain)
    deep_cycle["0"] = ["9999"]
    for solve in (resolve_dependencies, resolve_dependencies_iterative_dfs):
        assert solve(deep_cycle) is None
    print("All dependency-resolution tests passed.")

if __name__ == "__main__":
    run_tests()
```

### Second coding practice problem

Return an actual directed cycle witness rather than None. Extend iterative DFS: when an edge reaches VISITING, retrieve active stack task names, find the ancestor and return the slice plus the repeated ancestor. Example A->B->C->A returns [A,B,C,A]. If no cycle exists return None. Also practice a BFS shortest-path question on an unweighted graph (queue, visited set, parent map, O(V+E)). In undirected graph ignore the immediate parent edge when detecting a cycle; directed graph states are different.

### Real-world connection to AI workflows

An explicit static workflow DAG can be topologically scheduled. Some agents intentionally iterate evaluator/optimizer loops; those are controlled state machines with max step/time/budget, not arbitrary DAGs. Detect illegal task dependency cycles at graph construction, and constrain intentionally cyclic workflows at runtime.

**Follow-ups:** Why doesn't encountering a black node prove a cycle? Why reverse only for prerequisite-to-dependent DFS? What if graph disconnected? What if node absent as key? How do you return actual cycle? Why iterative DFS avoids recursion errors?

---

# Additional practice: architectural decisions and failure review

| Decision | Recommended default | Alternative / when to change |
|---|---|---|
| AD01 Orchestration | Single or bounded graph | Multi-agent only with justified specialization |
| AD02 Retrieval | Authorized hybrid and adaptive top-K | Dense-only for appropriate evaluated corpus |
| AD03 Tenant | Hybrid logical/physical isolation | Dedicated cells for strict risk boundary |
| AD04 ACL freshness | Authoritative sensitive reads | Bounded freshness only when policy accepts risk |
| AD05 Model | Approved provider abstraction | Direct SDK for prototype |
| AD06 Tools | Typed MCP/API adapters | Direct APIs for deterministic non-agent service |
| AD07 Asynchrony | Kafka for durable jobs | Direct REST for quick synchronous operations |
| AD08 State | External durable checkpoints | Stateless request handling for simple chat |
| AD09 Financial | Atomic budget reservation + reconcile | Alerts alone insufficient for hard limits |
| AD10 Cloud | Managed services and gradual decomposition | Kubernetes/cells when justified |
| AD11 Deployment | Versioned evaluation-driven rollout | Manual gate for high-risk changes |
| AD12 Audit | Separate mandatory audit trail | Sample operational traces, not mandatory audit |

| Scenario | Expected architectural response |
|---|---|
| User permission revoked while workflow running | Reauthorization before sensitive access and resume, cache invalidation, terminate unsafe run |
| Kafka ACL event delayed | Authoritative check; fail closed when freshness unknown |
| Agent with broader privilege delegated task | Scope intersection and PEP on receiver/tool |
| Multiple agents disagree | Source precedence and human escalation |
| LLM fallback crosses residency boundary | Reject unapproved provider |
| Retry may duplicate payment | Idempotent operation + reconcile unknown outcome |
| Cost spikes | Stop excess admission, inspect invocation ledger and prompt version |
| Provider billed failed call | Reconcile actual usage; do not assume zero cost |
| New embeddings fail partial indexing | Stage version; publish only complete authorized index |
| Guardrail failure mid-stream | Stop further emission, incident response; previously emitted content cannot be recalled |

## Technical jargon glossary

| Term | Meaning |
|---|---|
| Zero Trust | No implicit trust based on network location |
| OAuth2 / OIDC | Authorization framework / identity layer |
| RBAC / ABAC | Role-based / attribute-based access control |
| ACL | Access Control List (document permissions); also Anti-Corruption Layer in integration contexts |
| PDP / PEP | Policy Decision Point / Policy Enforcement Point |
| DLP / PII | Data Loss Prevention / Personally Identifiable Information |
| Confused deputy | Privileged service misuses its authority for unauthorized caller |
| Scoped delegation | Restrict authority of downstream agents |
| HITL | Human-in-the-Loop approval or interaction |
| Federated RAG | Retrieval across independently governed knowledge bases |
| RRF | Reciprocal Rank Fusion |
| MCP / A2A | Model Context Protocol / agent interoperability |
| Idempotency | Duplicate request does not duplicate intended business effect |
| CDC / Outbox | Change Data Capture / atomic state-event intent pattern |
| DLQ | Dead-letter queue or topic |
| Saga | Distributed business workflow with compensation where feasible |
| Bulkhead | Isolated resource pool/failure domain |
| SLO / SLI | Service level objective / indicator |
| TTFT / TPOT | Time to first token / time per output token |
| LLMOps / FinOps | AI lifecycle operations / financial governance |
| Token metering | Record billable inference units |
| Showback / chargeback | Report costs / allocate charges |
| Quota leasing | Bounded allocation of distributed capacity or spending |
| SBOM | Software Bill of Materials |
| Workload identity | Service authentication with scoped credentials |
| IaC / GitOps | Infrastructure as Code / Git-managed desired state |
| Groundedness | Claims supported by evidence |
| Trajectory evaluation | Evaluate intermediate agent decisions/actions |
| Bounded autonomy | Restrict agent execution, permissions, and spend |
| RPO / RTO | Recovery point / recovery time objectives |
| DAG / DFS / BFS | Directed acyclic graph / depth-first / breadth-first traversal |

---

# Seven-day focused interview preparation plan

Use this as your active revision schedule. Suggested time allocation 2–3 hours per day, adjustable around work; activities are practice, not completed implementations.

## Day 1 — Python and DSA

DFS, BFS, topological sorting, recursion, iterative traversal and graph cycle detection.

- [ ] Study Python dict, set, list, deque, iterators, recursion and complexity.
- [ ] Write Kahn without copy-paste; dry run diamond DAG and cyclic graph.
- [ ] Implement recursive DFS, explain gray vs black; iterative DFS with explicit frames.
- [ ] Run all Q17–Q18 tests plus 10k chain.
- [ ] Practice returning actual cycle witness or BFS shortest path.
- Exit criterion: explain both methods in 60 seconds and implement one in 15–20 minutes.

## Day 2 — Enterprise AI security

Zero Trust, document ACL, tenant isolation, prompt injection and scoped delegation.

- [ ] Review Q02/Q11–Q13. Draw identity, policy, RAG/MCP and output boundaries.
- [ ] Explain security trimming, source-authoritative ACL, permissions revocation and safe cache.
- [ ] Create 10 negative authorization tests involving cross-tenant data, stale ACL and delegation.
- [ ] Prepare STAR narrative distinguishing real implementation from architectural design.
- Exit criterion: explain why guardrails cannot replace authorization.

## Day 3 — RAG and Kafka

Ingestion, CDC, ACL synchronization, idempotency, hybrid retrieval and indexing.

- [ ] Draw connector → outbox → Kafka → parse/OCR → chunk → embedding → stage indexes → publish.
- [ ] Explain partition ordering, producer/consumer behavior, duplicates, versions, DLQ, replay.
- [ ] Design event envelope and document ACL metadata.
- [ ] Explain vector vs keyword search, RRF, reranking and security trimming.
- [ ] Walk through five Q10/Q13 failure cases, including partial indexing.
- Exit criterion: answer out-of-order event and stale ACL follow-ups without relying on buzzwords.

## Day 4 — Agentic AI

Orchestration patterns, checkpointing, human approval, resilience and evaluation.

- [ ] Review Q01/Q03/Q04/Q05; draw supervisor and state transitions.
- [ ] Simulate worker crash between tool execution and checkpoint.
- [ ] Design approval record with expiry and immutable action binding.
- [ ] Author 10 golden scenarios with tool/permission expectations and scoring.
- [ ] Explain single-agent vs multi-agent trade-offs and bounded autonomy.
- Exit criterion: demonstrate end-to-end workflow with correct success/failure branches.

## Day 5 — AWS and DevSecOps

EKS, Bedrock, Secrets Manager, Terraform, Jenkins and AI quality gates.

- [ ] Draw AWS VPC, edge, container, provider, storage and event services.
- [ ] Explain workload identity vs static keys, KMS, secrets rotation and IAM.
- [ ] Sketch Jenkins pipeline with security scanning, AI evaluation and immutable artifacts.
- [ ] Explain Terraform state protection, canary and rollback of model/prompt/index.
- [ ] Discuss multi-AZ versus cross-region DR and RPO/RTO.
- Exit criterion: present a production deployment blueprint in 2 minutes.

## Day 6 — Observability and FinOps

OpenTelemetry, token metering, cost attribution, quotas and budget reservation.

- [ ] Review Q04/Q08/Q11. Draw trace spans and cost ledger.
- [ ] Calculate model call cost, per-workflow cost and monthly TCO.
- [ ] Implement conceptual atomic reservation, describe reconciliation and quota leasing.
- [ ] Explain TTFT, TPOT, P95/P99 and metric cardinality.
- [ ] Compare semantic cache, smaller models, compression and parallelism with quality gates.
- Exit criterion: calculate cost for a multi-agent request and explain concurrency-safe budget enforcement.

## Day 7 — Mock interview

Answer all 18 questions aloud, complete two coding problems and practice follow-ups.

- [ ] Answer Q01–Q16 aloud (60–120 seconds each); use a real project example for experience questions.
- [ ] Solve Q17 using Kahn and Q18 extension or BFS shortest path without notes.
- [ ] Practice repeated DFS follow-ups; explain recursion stack without reading code.
- [ ] Draw the complete five-domain, four-gateway, three-cell reference architecture.
- [ ] Ask a peer to challenge five claims: authorization freshness, external exactly-once, CI evaluation quality, model cost and operational trade-offs.
- [ ] Record weak explanations and revisit the relevant day.

### Self-assessment rubric

Score each question 0–4: 0 not answered; 1 definition only; 2 coherent architecture; 3 implementation/failure trade-offs; 4 validated example, tests and measured results or clearly labeled design evidence. This is a practice rubric, not the interviewer's score. Focus on Q17–Q18, Q02/Q13 and practical evidence from actual work first.

## Closing statement for the interview

"I design AI as a governed intelligence layer over enterprise systems of record. The architecture preserves identity, authorization, operational resilience, quality, cost limits and traceability across every retrieval, model invocation, agent delegation and tool call. I select technology based on business constraints and verify design decisions with tests and measurable outcomes."

**End of guide.** All diagrams are portable Mermaid source, calculators are formulas and example values, and checklists use Markdown. No repository modification or deployment is part of this guide.
