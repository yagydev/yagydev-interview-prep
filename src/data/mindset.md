## The shift: from building components to owning decisions

An AI solution architect starts from a business problem, never from a technology. RAG, MCP, vector databases and agents are options to be compared, not starting points. A principal architect goes one step further: they own the quality of the decisions, including what happens when the system fails, what it costs and how it changes over the next few years.

Each question below has a developer version and an architect version. The architect version asks for a constraint, a guarantee or a measurement.

| Developer asks | Architect asks |
|---|---|
| How do I implement RAG? | Why is RAG the right tool here, and what are the alternatives? |
| Which LLM should I use? | Which model meets the measured quality, security, latency and cost limits? |
| How do I build an agent? | Does this task need dynamic planning at all, or is a fixed workflow enough? |
| Which vector database is best? | What isolation, lifecycle and availability guarantees does retrieval need? |
| How do I connect MCP? | How does AI reach governed enterprise tools without extra privilege? |
| How do I improve accuracy? | Which pipeline stage loses quality, and how will I measure it? |
| How do I add a cache? | Can the cache keep authorization, freshness and correctness intact? |
| How do I scale it? | What is the peak workload, the bottleneck and the headroom? |
| How do I handle the exception? | How does the business keep operating safely during a partial failure? |
| How do I deploy it? | How will it be evaluated, operated, governed and evolved? |

The goal is not to add AI. The goal is to solve the business problem with the simplest solution that holds up, and to be able to say why.

## The problem-solving loop

Every design follows the same loop, and evidence can send you back to an earlier step.

```mermaid
flowchart TD
    A[Discover the business problem] --> B[Requirements and constraints]
    B --> C[Break into capabilities]
    C --> D[Compare software, ML and GenAI]
    D --> E[Choose patterns, record ADRs]
    E --> F[Design the quality attributes]
    F --> G[Validate: POC, evaluation, load test]
    G --> H[Roll out and operate]
    H --> I[Measure outcomes and improve]
    G -->|assumption broken| B
    I -->|new evidence| D
```

### Discovery questions

- Who has the problem, how often, and what does the current process cost?
- What outcome do the business, users and regulators want? What is explicitly out of scope?
- What evidence backs the assumptions, and who owns the process, the data, the risk and the budget?
- What is the baseline today, the improvement wanted, the measurement window and the acceptance threshold?
- Which constraints are hard limits (authorization, safety, data residency) and which can be traded (latency, cost, convenience)?
- What is known, what is unknown, and what is only an assumption that a POC must test?
- How do we avoid needless complexity and decisions that cannot be undone?

### Six questions for every component

| Question | What it forces you to define |
|---|---|
| Why | The business outcome that justifies the work |
| What | The capabilities and requirements |
| How | The design and the contracts between parts |
| What if | Failure, misuse and unexpected state |
| How much | Capacity, performance and cost |
| How well | Evaluation, governance and measured outcomes |

## Fifteen ways an architect thinks

Each capability is shown as the question it asks, the habit that follows, and the trap it avoids.

### 1. Business-first

**Ask:** what is the real need behind the request? A "banking AI assistant" may hide policy search, complaint summaries, case investigation and app navigation, each with a different answer.
**Do:** measure a baseline before choosing anything. For example: finding a policy takes 20 minutes today, target 2; support escalations 40%, target 15%; grounded-answer correctness not yet measured, target set on a defined test set.
**Avoid:** treating a leader's proposed solution as the requirement. All figures here are illustrative; real targets need business agreement.

### 2. First principles

**Ask:** what is the simplest tool that is correct for this sub-problem?

| Problem | Fitting solution |
|---|---|
| Fee calculation | Deterministic business rules |
| Account number validation | Ordinary validation code |
| Exact transaction status | An authorized database or API |
| Fraud classification | Rules and, if needed, classic ML |
| Unstructured policy questions | Search, or a grounded LLM with RAG |
| Complaint summaries | An LLM with validation |
| A fixed approval flow | A deterministic workflow engine |
| Open-ended, variable investigations | A bounded agent, only if justified |

**Avoid:** letting a language model be the source of truth for balances, permissions, transaction states or policy validity.

### 3. Decomposition

**Ask:** which capabilities exist, and who owns each? For a banking assistant: understanding, knowledge, reasoning, execution, security and operations.
**Do:** split by ownership, contract, risk, failure domain and scaling profile.
**Avoid:** turning every capability into its own microservice by reflex.

### 4. Data-centric

**Ask:** where does the data come from, who owns it, how fresh is it, who may see it, and how is it versioned and deleted?
**Do:** name the authoritative policy owner, the jurisdiction, the effective date, the approved version and the source-system permissions before any text reaches an employee.
**Avoid:** expecting a stronger model to repair poor retrieval or stale permissions. It cannot.

### 5. Probabilistic

**Ask:** which parts of this system can give different answers to the same input?
**Do:** wrap the model in a deterministic envelope: bounded input, grounding, structured validation, an evidence check, and a path to abstain or escalate.

```mermaid
flowchart LR
    I[Authorized input] --> M[Probabilistic model]
    M --> V[Deterministic validation and evidence check]
    V -->|valid| R[Approved response]
    V -->|not enough evidence| A[Abstain or escalate]
```

**Avoid:** letting generated text authorize a money movement or any other high-risk action.

### 6. Pattern

**Ask:** which known pattern fits the requirement, and which one is merely fashionable?

| Requirement | Candidate pattern |
|---|---|
| General text generation | Direct LLM call |
| Enterprise knowledge | RAG |
| Exact, live information | Authorized API or tool |
| Knowledge owned by different domains | Federated RAG |
| Complex discovery | Adaptive or agentic RAG |
| Predictable multi-step work | Deterministic workflow |
| Variable planning | Bounded agent |
| Standard tool integration | MCP |
| Specialist collaboration | Multi-agent or A2A, only when justified |
| Several model providers | A multi-LLM gateway |
| Isolated failure domains | Cell-based architecture |
| Large document volumes | Event-driven ingestion |

### 7. Trade-off

**Ask:** what do I gain, and what does it cost?

| Choice | Gain | Cost or risk |
|---|---|---|
| Hybrid search | Better coverage | More infrastructure to keep in sync |
| Reranking | Better relevance | Latency and compute |
| Larger model | Possibly better reasoning | Cost and latency |
| Smaller model | Efficiency | Possible quality loss |
| Multi-agent design | Specialization | Coordination and harder debugging |
| Semantic cache | Fewer model calls | Authorization and staleness risk |
| Centralized RAG | Shared operations | A wider failure domain |
| Federated RAG | Ownership and isolation | Operational complexity |
| Human approval | Lower execution risk | Slower completion |

**Do:** settle trade-offs with benchmarks, experiments and ADRs, not opinion.

### 8. Security-first

**Ask:** what stops a wrong action at each layer, with the model assumed to be fooled?

| Layer | Example controls |
|---|---|
| Identity | SSO, OAuth 2 and OIDC, MFA |
| Network | Private networking, TLS, mTLS |
| Application | RBAC, ABAC, authorization checks |
| Data | Encryption, PII handling, tenant isolation |
| Retrieval | Permission pre-filter plus a current check for sensitive content |
| AI input | Separate untrusted content, detect injection, enforce policy |
| Tool execution | Least privilege, schema validation, approval, idempotency |
| Output | Data-loss checks, grounding and structure validation |

**Avoid:** relying on the prompt for security. Prompts and retrieved documents are untrusted input; enforcement belongs in infrastructure and application policy.

### 9. Failure-oriented

**Ask:** what happens on the unhappy path? The happy path is easy; safe behavior during failure is the architect's real work.

| Failure | Safe recovery |
|---|---|
| Model provider down | A policy-approved equivalent, or a controlled failure |
| Provider rate limit | Admission control, bounded retries with jitter |
| Vector search down | Approved degraded retrieval, or abstain |
| Duplicate Kafka event | Idempotent consumer with durable state |
| Permission sync delayed | Check current rights; fail closed when unknown |
| MCP server down | Timeout and circuit breaker; report the capability as unavailable |
| Agent loop | Budgets for steps, tokens, time and cost |
| Side-effect call times out | Reconcile before retrying; never assume it failed |
| Wrong generated answer | Validate, abstain or escalate |
| Regional outage | A tested DR plan with set RTO and RPO |

### 10. Scale and performance

**Ask:** what is the workload, and where will it break first?
**Do:** model requests, concurrency, tokens, search rate, event throughput, quotas, connection pools and p95/p99 latency. A worked example with made-up numbers:

- 10,000 daily users, 10 requests each: 100,000 requests a day.
- 4,000 tokens per request: 400 million tokens a day.
- Spread over 24 hours that is 1.16 requests per second; with a 5x peak, 5.8 requests per second and about 23,000 tokens per second.
- If the load really sits in an 8-hour business window, the average is 3.47 requests per second. Use the real distribution, not a 24-hour average.
- Little's Law gives work in flight: arrival rate times average time in the system.

**Avoid:** treating total token demand as GPU sizing. Input and output capacity, fan-out, retries and provider limits all matter.

### 11. Cost and FinOps

**Ask:** what does one successfully completed task cost, not one token?
**Do:** add model charges, embeddings, retrieval, reranking, compute, storage, network, monitoring, evaluation and support, then divide by successful tasks. An illustrative split of total cost: inference 45%, application infrastructure 15%, vector and keyword stores 12%, ingestion and embeddings 10%, monitoring and evaluation 8%, security and governance 5%, other 5%.
**Avoid:** cutting cost with routing, caching or compression that has no quality or security gate.

### 12. Evaluation-driven

**Ask:** how will I know it works, and that a change did not make it worse?

| Layer | What to measure |
|---|---|
| Retrieval | Recall@K, Precision@K, MRR, NDCG |
| Generation | Correctness, relevance, groundedness |
| Citations | Validity and coverage |
| Security | Unauthorized disclosure and injection test results |
| Tool selection | Right tool and right parameters |
| Agent execution | Task success and side-effect correctness |
| Performance | Time to first token, p95/p99, throughput |
| Business | Time saved, adoption, resolution rate |
| FinOps | Cost per successful task |

**Do:** build representative golden datasets, split them by risk, domain and language, record a baseline and run regressions before every release.

### 13. Observability

**Ask:** if an answer is wrong, can I find the stage that caused it?
**Do:** carry a trace ID through every call; record stage outcomes, versions and counts; log in a policy-safe way. An illustrative trace of one request: gateway 50 ms, authentication 100, intent 150, hybrid retrieval 250, reranking 200, context assembly 50, model 900, output checks 150, for about 1.85 seconds in total.
**Avoid:** adding up spans that overlap in a real system and calling it end-to-end time.

### 14. Governance and risk

**Ask:** who is accountable, and how much human control does this risk level need?

| Risk | Example | Policy |
|---|---|---|
| Low | Summarize public text | Automated, with basic validation |
| Medium | Retrieve an internal policy | Authorized, grounded answer |
| High | Recommend a compliance outcome | Human review |
| Critical | Execute a financial transaction | Authoritative rules and explicit approval |

**Do:** name business and technology owners, model approvals, audit retention, residency, access reviews and escalation. Legal obligations must be checked with the bank's own experts for each jurisdiction.

### 15. Evolutionary

**Ask:** what is the smallest stage that proves value, and how does it grow?

| Stage | Purpose |
|---|---|
| POC | Prove feasibility, value and quality |
| MVP | A narrow domain with security and evaluation |
| Production | SLOs, resilience, operations, governance |
| Enterprise platform | Shared capabilities, domain isolation, onboarding |
| Agentic enterprise | Controlled execution with human approval |
| Continuous optimization | LLMOps, FinOps, evaluation, lifecycle |

**Avoid:** premature complexity. Keep options open with explicit contracts, standards and clear ownership.

## Twelve pillars, each with the evidence it needs

A pillar is only covered when there is an artifact that shows it.

| Pillar | Core question | Evidence |
|---|---|---|
| Business value | Why build it? | KPI baseline, ROI hypothesis |
| Functional design | Does it solve the problem? | Workflows, acceptance criteria |
| Data architecture | Is the data trustworthy and authorized? | Catalog, lineage, lifecycle |
| AI quality | Are answers correct and grounded? | Evaluation report |
| Security | Are data and execution protected? | Threat model, tests |
| Resiliency | Can it survive failure? | Failure matrix, recovery drills |
| Scalability | Can it grow? | Capacity model, load tests |
| Performance | Does it meet its SLOs? | Latency budget, measurements |
| FinOps | Is it sustainable? | TCO, unit economics |
| Observability | Can we explain its behavior? | Traces, dashboards, alerts |
| Governance | Is it accountable? | Policies, approvals, audit |
| Maintainability | Can teams run and change it? | Ownership, runbooks, contracts, ADRs |

## Worked case: five departments, one assistant

Five departments (compliance, risk, protection, customer support and customer feedback) want one AI assistant. Do not start from a gateway count. Start from the questions, and let each answer suggest a decision.

| Discovery question | Possible decision |
|---|---|
| What is common, what differs? | Shared platform, per-domain configuration |
| Can departments share data? | Explicit authorization and isolation |
| Where does the knowledge live? | Governed multi-source ingestion |
| How accurate must retrieval be? | Hybrid search and reranking, if validated |
| How do we get live data? | Authorized APIs and MCP |
| Does one model fit every task? | Quality- and policy-aware routing |
| Which tasks need planning? | Selective agentic orchestration |
| How do we stop one department overloading the rest? | Quotas, bulkheads, cells |
| What if the model hallucinates? | Grounding, verification, abstention |
| What if an action is not allowed? | Tool policy and approvals |
| How do we control cost? | Attribution, budgets, admission control |
| How do we diagnose failures? | End-to-end traces and metrics |
| Who can audit a decision? | Versioning and audit evidence |
| How does a new department join? | A reusable onboarding contract |

```mermaid
flowchart TD
    subgraph Departments
      C[Compliance]
      R[Risk]
      P[Protection]
      S[Support]
      F[Feedback]
    end
    C & R & P & S & F --> API[API gateway and BFF]
    API --> O[Orchestration and policy-aware routing]
    O --> RG[RAG gateway]
    O --> LG[LLM gateway]
    O --> MG[MCP gateway]
    RG --> K[Authorized federated RAG]
    LG --> M[Approved models]
    MG --> T[Governed enterprise tools]
    CP[Control plane: security, policy, guardrails, evaluation, observability, FinOps]
    CP -.-> O
    CP -.-> RG
    CP -.-> LG
    CP -.-> MG
```

This is a conceptual picture, not a validated deployment. Decide the physical gateways, services and cells after the evidence is in.

One request, end to end, with the safe exits marked:

```mermaid
sequenceDiagram
    actor User as Employee
    participant B as Gateway and BFF
    participant O as Orchestrator
    participant K as Authorized RAG
    participant L as LLM gateway
    participant V as Output validation
    User->>B: Ask a policy question
    B->>B: Verify identity and authorization
    B->>O: Authorized request
    O->>K: Search with policy constraints
    K->>K: Check current permissions and versions
    K-->>O: Authorized evidence, or none
    alt Enough evidence
      O->>L: Bounded, grounded prompt
      L-->>O: Candidate answer
      O->>V: Check claims, citations, output policy
      V-->>O: Validated answer, or escalate
    else Not enough evidence
      O->>O: Abstain or escalate
    end
    O-->>B: Safe response with citations and status
    B-->>User: Answer or escalation
```

## Decision tools

### 5W2H

| Question | What it settles |
|---|---|
| Why | The business value of the capability |
| What | The problem, scope and outcome |
| Who | Users, owners, operators, who is accountable |
| Where | The component boundary and placement |
| When | When to use the pattern, and when to avoid it |
| How | Implementation, security, operations |
| How much | Capacity, cost and resources |

Example, reranking: first-pass retrieval can miss the best candidates, so rerank after candidate generation and authorization, before the context is assembled. The retrieval platform owns it. Use it only if a controlled evaluation beats the baseline, and put numbers on its latency and cost.

### Decision record template

```text
ADR ID and title:
Status: proposed / accepted / superseded
Context, stakeholders, problem:
Requirements and hard constraints:
Assumptions and evidence:
Alternatives (include the simplest feasible baseline):
Decision and rationale:
Consequences and trade-offs:
Security, quality, failure, capacity and cost impact:
Validation experiment and acceptance criteria:
Owner and review trigger:
```

### Architecture review worksheet

| Question | Answer and evidence |
|---|---|
| Business outcome and measurable baseline | |
| Stakeholders and scope | |
| Functional requirements and NFRs | |
| Constraints, dependencies, assumptions | |
| Alternatives and why they were rejected | |
| High-level boundaries and low-level contracts | |
| Data authorization and lifecycle | |
| Failure scenarios and degraded behavior | |
| Latency, throughput and cost model | |
| Evaluation gates and observability | |
| Governance, ownership and ADRs | |
| Rollout, rollback and next steps | |

## How to answer a broad design question

Use the same order every time, so nothing important is skipped under pressure.

1. Business problem and outcomes.
2. Functional and non-functional requirements.
3. Constraints, assumptions and data.
4. Software, ML and GenAI alternatives.
5. High-level design and component boundaries.
6. Low-level contracts, schemas and flows.
7. Identity, data, retrieval and execution security.
8. Failure handling and resilience.
9. Capacity, scale and performance.
10. Cost.
11. Evaluation and acceptance criteria.
12. Observability and operations.
13. Trade-offs and ADRs.
14. Rollout and evolution.

A model answer to "How do you design an enterprise AI solution?": I take a business-first, data-centric, risk-aware approach. I clarify measurable outcomes and constraints, decompose the problem, and separate deterministic software, classic ML and generative AI. I compare RAG, tool calling, workflows and agents, and use the more complex ones only when the requirements justify them. Security, scale, resilience, observability, evaluation and cost are first-class from the start. I test the riskiest assumptions with a POC, record trade-offs in ADRs, and set acceptance criteria before scaling. The result should be a secure, reliable, measurable and sustainable business capability, not just an AI application.

### Ask problem questions, not definition questions

| Instead of | Ask |
|---|---|
| What is RAG? | When is RAG needed, and when is it not? |
| What is inference? | How do I balance quality, latency and cost? |
| What is Kafka? | Why is asynchronous delivery needed, and how are retries handled? |
| What is MCP? | How are enterprise tools exposed and controlled safely? |
| What is LangGraph? | When is durable, stateful orchestration justified? |
| What is a vector database? | How do I design authorized retrieval across 100 million chunks? |
| What is a circuit breaker? | How do I stop a failure from cascading? |
| What is a guardrail? | Where must enforcement block an unauthorized action? |
| What is observability? | How do I diagnose a wrong AI answer end to end? |

**The core mindset.** A senior engineer knows how to build components. A solution architect combines them to solve a business problem. A principal architect knows which components should and should not exist, why each decision was made, what happens when the system fails, and how the design can evolve over the next three to five years.
