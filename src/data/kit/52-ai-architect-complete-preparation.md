---
title: AI Architect: complete interview preparation
group: Question bank
summary: A production-focused architect handbook spanning LLMs, RAG, agents, multimodal systems, enterprise security, evaluation, reliability, cloud architecture, design scenarios, and interview preparation.
---

## A practical handbook for enterprise AI architecture, delivery, and leadership

### Explore the related chapters in this guide

- [AI Architect study guide with 40 practice answers and follow-ups](/kit/54-ai-architect-study-guide)
- [GenAI system design and production](/kit/14-qb-genai-system-design)
- [RAG and retrieval](/kit/12-qb-rag)
- [Agents, tools and MCP](/kit/13-qb-agents-and-mcp)
- [LLM basics](/kit/19-llm-quick-notes)
- [System design patterns](/book/14-system-design)


This guide prepares you to design, explain, and defend production AI systems. It treats AI as part of a larger product and operating environment: models matter, but so do data rights, identity, workflows, reliability, cost, evaluation, and organizational readiness.

### Intended roles

- AI / Generative AI Solution Architect
- Enterprise or Principal AI Architect
- AI Platform Architect
- Agentic AI Architect
- Principal Full Stack AI Architect

### How to use this guide

For each chapter, learn the concepts, sketch the architecture without notes, state the trade-offs, and practice answering the interview prompts aloud. Use the capstone and scenarios to connect the chapters into complete designs. Treat named products as examples; choose technology only after requirements, constraints, and operating skills are understood.

---

## Contents

1. The AI Architect’s role and architecture method
2. AI, ML, deep learning, and LLM foundations
3. LLM internals and inference
4. Choosing models and adaptation methods
5. AI product and application architecture
6. Data foundations and knowledge engineering
7. Retrieval-augmented generation
8. Agents, tools, workflows, and protocols
9. Multimodal AI
10. Enterprise integration and application engineering
11. Security, privacy, safety, and governance
12. Evaluation, testing, and observability
13. Reliability, scalability, and cost engineering
14. Cloud, deployment, and AI platform architecture
15. Architecture artifacts and decision records
16. System-design interview method and scenarios
17. Leadership, delivery, and operating model
18. Capstone: enterprise banking AI platform
19. Sixteen-week learning plan
20. Readiness checklist and master interview questions

---

## 1. The AI Architect’s Role and Architecture Method

An AI Architect turns a business outcome into a governed, secure, measurable system that uses AI where it adds value. The role spans product discovery, data feasibility, model and platform choices, integration, risk controls, delivery, and production ownership.

### Responsibilities

1. Frame the user problem and measurable outcome.
2. Determine whether AI is appropriate; compare with rules, search, workflow, or conventional ML.
3. Translate requirements into functional behavior and non-functional requirements (NFRs).
4. Assess data quality, access rights, sensitivity, freshness, and availability.
5. Select model, retrieval, orchestration, and hosting patterns.
6. Integrate AI with identity, systems of record, and business workflows.
7. Define security, evaluation, human oversight, reliability, and cost controls.
8. Establish a delivery path from prototype to supported production service.

### Architect vs. traditional solution architect

Traditional architecture often assumes deterministic application behavior. AI architecture adds probabilistic outputs, prompt and model versioning, retrieval quality, model-provider dependencies, data leakage risks, and evaluation against distributions of inputs. Most successful systems combine probabilistic language capabilities with deterministic policy and transaction services.

### A repeatable design sequence

```text
Business outcome → users and workflow → requirements and constraints
→ data and risk assessment → simplest viable AI pattern
→ architecture and controls → evaluation plan → rollout and operations
```

Start by defining success and failure. For example, “answer questions” is not an acceptance criterion; “reduce policy lookup time by 30% while citing approved sources and preserving document permissions” is testable.

### Decide whether to use AI

Use LLMs for language understanding, synthesis, extraction, conversational interfaces, and flexible interaction with unstructured material. Use ordinary code and databases for authorization, accounting, exact calculations, state transitions, and critical business rules. For each proposed use case, assess value, data readiness, error impact, user recourse, and ongoing cost.

### Interview prompts

- How do you turn an ambiguous AI idea into an architecture?
- When would you advise against using an LLM?
- How do AI and conventional solution architecture differ?
- How do you define production readiness for an AI feature?

---

## 2. AI, ML, Deep Learning, and LLM Foundations

Know where generative AI fits in the broader AI landscape. Machine learning learns patterns from examples; deep learning uses neural networks; foundation models are trained on broad data and adapted to many tasks. Generative models produce new content. Discriminative models estimate labels or scores. Retrieval and rules can be valuable without model generation.

### Core vocabulary

- **Training:** adjusting model parameters from data.
- **Inference:** using a trained model to produce an output.
- **Token:** a unit in the model’s encoded input/output vocabulary; not necessarily a word.
- **Embedding:** a numeric representation used to compare semantic or learned relationships.
- **Context window:** the maximum input and generated content the model can handle in one request.
- **Prompt:** instructions, examples, context, and user input provided for a task.
- **Grounding:** conditioning a response on approved evidence or structured data.
- **Hallucination:** unsupported or fabricated output presented as if factual.

### Transformer overview

```text
Text → tokenizer → token IDs → embeddings + position information
     → attention and feed-forward layers → output scores
     → sampling/decoding → generated tokens
```

Self-attention lets each token representation incorporate information from other positions. In simplified form:

`Attention(Q,K,V) = softmax(QKᵀ / √dₖ)V`

Queries represent what a position is looking for, keys represent what positions offer, and values carry the information combined into the result. Multi-head attention learns several relation patterns. Positional information provides order. Feed-forward layers transform representations between attention operations.

### Model families

| Family | Common uses | Design consideration |
|---|---|---|
| Encoder-only | Classification, embeddings, semantic understanding | Usually not a general response generator |
| Decoder-only | Chat, generation, tool selection | Autoregressive token generation |
| Encoder-decoder | Translation, transformation, sequence tasks | Encodes input then generates output |
| Vision/audio/multimodal | Image, speech, video, mixed inputs | Modality-specific data and safety controls |

### Interview prompts

- Explain tokens, embeddings, attention, and context windows to a product leader.
- How does an LLM produce its next token?
- Why is an LLM answer probabilistic?
- What can an embedding tell you, and what can it not tell you?

---

## 3. LLM Internals and Inference

At inference time, input is tokenized and processed by model layers. The model returns a distribution over possible next tokens; decoding selects one token, appends it, and repeats until a stop condition. The prompt-processing stage is commonly called **prefill**; sequential generation is **decode**.

### Performance concepts

- **Time to first token (TTFT):** time until the first generated token is available.
- **Time per output token (TPOT):** average interval between generated tokens.
- **Throughput:** requests or tokens served over time.
- **KV cache:** reuses attention key/value tensors for prior tokens during generation; reduces repeated computation, but consumes memory.
- **Batching:** serves multiple sequences together to improve accelerator utilization, often with latency trade-offs.
- **Quantization:** represents model weights with fewer bits to reduce memory and potentially improve speed, with quality trade-offs.
- **Context pressure:** longer prompts increase prefill work and memory use, and may reduce the space available for output.

### Sampling controls

Temperature changes how concentrated or varied token selection is. Top-p and top-k constrain candidate tokens. These controls do not make a model factual. For extraction and structured tasks, use constrained output formats and validation where supported, then validate the result in application code.

### Latency decomposition

Measure the full request path, not just model time:

`client + auth + queue + retrieval + reranking + prompt assembly + model + tools + validation + network`

Stream when it improves perceived responsiveness. Use asynchronous jobs when work is long-running, requires retries, or should survive a disconnected client.

### Interview prompts

- Explain prefill, decode, KV cache, TTFT, and TPOT.
- What drives latency and throughput for hosted and self-hosted inference?
- How would you reduce latency without silently reducing answer quality?
- What are the operational trade-offs of quantization?

---

## 4. Choosing Models and Adaptation Methods

Choose models using representative tasks and a fixed evaluation set. Compare quality, latency, context, tool behavior, structured output, modalities, availability, privacy terms, region, operational effort, and total cost. Benchmark the end-to-end application, since retrieval and orchestration can dominate the result.

### Adaptation options

| Method | Use when | Limits / costs |
|---|---|---|
| Prompting and examples | Task can be specified clearly | Prompt drift and context overhead |
| RAG | Answers depend on private, changing, attributable knowledge | Retrieval and permissions must be engineered |
| Fine-tuning | Repeated behavior/style or domain patterns need adaptation | Requires curated data, evaluation, and lifecycle management; does not automatically provide current facts |
| Continued pretraining | Specialized domain language or knowledge is central and data is substantial | High data, compute, and governance burden |
| Distillation | A smaller model should imitate a validated task behavior | Student must be evaluated for failures and drift |
| Tool use | Current, exact, or transactional data/actions are needed | Tools require strict authorization and validation |

RAG and fine-tuning solve different problems and can coexist. RAG supplies current evidence; fine-tuning can shape behavior. Neither eliminates evaluation.

### Model routing

Route by task, risk, modality, and budget. Use a strong model for high-complexity reasoning only when evaluation justifies it; use a smaller model for bounded, high-volume tasks. Apply routing policies centrally, record the selected model and version, and test fallback behavior for quality as well as availability.

### Build vs. buy vs. host

Compare data handling, compliance, quality, latency, availability, portability, customization, operational staffing, accelerator supply, and cost at expected utilization. Include exit and migration plans for critical provider dependencies.

### Interview prompts

- When would you use RAG, fine-tuning, tools, or a combination?
- How do you select a model for a regulated enterprise use case?
- What belongs in a model gateway?
- How do you avoid model lock-in while using provider-specific capabilities?

---

## 5. AI Product and Application Architecture

### Reference pattern

```text
React / web / mobile client
        ↓
API gateway → identity, authorization, quotas
        ↓
application and domain services (for policy and transactions)
        ↓
AI orchestration: prompt, retrieval, tools, validation
        ├── model gateway → hosted or self-hosted models
        ├── knowledge and search services
        └── approved business tools
        ↓
response shaping, citations, audit, feedback, telemetry
```

Keep domain rules outside the prompt. Treat the orchestration layer as application code with version control, testing, access boundaries, and ownership. A model gateway can centralize provider adapters, routing, quotas, retries, usage metering, and policy enforcement; it should not become a place where authorization is delegated to a model.

### API and interaction choices

- **Synchronous request:** short, bounded tasks with immediate response.
- **Streaming (SSE or WebSocket):** interactive generation where partial output helps.
- **Asynchronous job:** long workflows, bulk processing, or work needing durable retries.
- **Event-driven ingestion:** document and data processing decoupled from user requests.

Design APIs with request IDs, tenant/user context, explicit timeouts, cancellation, idempotency for actions, typed response fields, citations, and safe error states. Streaming text is provisional until validated; do not perform a consequential action based on unvalidated partial output.

### Multi-tenant platform decisions

Define isolation across identity, data, indexes, caches, logs, quotas, encryption keys, prompts, and model usage. Choose logical versus physical isolation according to risk, scale, and regulatory requirements. Ensure cache keys include all relevant user and permission context.

### Interview prompts

- Design a shared GenAI platform for multiple product teams.
- Where should the model gateway sit, and what should it own?
- How do you design streaming and cancellation?
- How do you isolate tenants across retrieval and caching?

---

## 6. Data Foundations and Knowledge Engineering

AI quality is constrained by the source data. Before building retrieval, identify owners, authoritative sources, licenses and usage rights, freshness requirements, classification, lineage, deletion rules, and access controls.

### Knowledge pipeline

```text
Connectors → ingest/change detection → malware and type checks
→ parse/OCR → normalize and enrich → classify and attach ACL metadata
→ chunk or structure → index/embed → quality checks → publish/version
```

Track source ID, version, timestamp, owner, sensitivity, access policy, parser version, and embedding/model version. Define how updates, removals, and permission changes propagate to every index and cache. Support reprocessing and backfills.

### Data quality questions

- Is this the authoritative and current source?
- Are tables, headings, footnotes, and document hierarchy preserved?
- Are scanned pages OCRed accurately and checked?
- Can each retrieved fragment be traced to its source and version?
- Can a deletion request remove derived chunks and embeddings?

For structured data, prefer typed APIs or database queries with bounded schemas over embedding entire tables. For knowledge graphs, define entities, relations, provenance, and update semantics; graph retrieval can complement keyword and vector search when relationships matter.

### Interview prompts

- How do you build a trustworthy enterprise knowledge layer?
- How do you handle stale and conflicting source documents?
- How do you propagate deletion and ACL changes to derived indexes?
- When is a knowledge graph useful alongside vector search?

---

## 7. Retrieval-Augmented Generation

RAG retrieves relevant, authorized evidence at request time and supplies it to a model to support a grounded answer. It improves access to current private information but does not guarantee correctness.

### End-to-end flow

```text
Ingestion: source → parse → normalize → chunk → metadata/ACL → embeddings/index
Query: user identity → query rewrite (if useful) → filters + lexical/vector search
→ fusion → rerank → authorization recheck → context assembly → generation
→ citation validation → response / abstention → feedback and telemetry
```

### Retrieval design

- Chunk by document structure and task; tune overlap and size empirically.
- Keep metadata that supports filtering, provenance, versioning, and permissions.
- Combine lexical search for exact terms with vector retrieval for semantic similarity when both are useful.
- Use rank fusion or reranking where relevance gains justify latency and cost.
- Consider parent-child retrieval, query expansion, contextual compression, and multiple query strategies only when evaluation shows a benefit.
- Enforce access controls before context reaches the model; authorize every source using trusted identity and policy services.
- Return citations tied to exact source spans or stable identifiers and validate that cited evidence supports the response.

### Failure modes

Poor parsing, bad chunk boundaries, stale indexes, semantic mismatch, overly broad context, missing ACL filters, prompt injection inside source text, and fabricated citations. Mitigate with ingestion quality checks, retrieval evaluation, source trust labels, explicit untrusted-content handling, policy checks, and abstention when evidence is insufficient.

### Evaluate retrieval separately

Measure recall@k, precision@k, reciprocal rank or nDCG, coverage, ACL correctness, freshness, and citation accuracy. Then measure answer faithfulness, relevance, completeness, and abstention. Tune retrieval and generation independently where possible.

### Interview prompts

- Design permission-aware RAG for 100,000 documents and many departments.
- How do you choose chunking and search parameters?
- What does hybrid retrieval add?
- How do you debug a wrong answer: retrieval, prompt, model, or source?
- How do you prevent cross-tenant and stale-cache leakage?

---

## 8. Agents, Tools, Workflows, and Protocols

An agent uses a model to select or sequence actions within an application-defined boundary. Use an agent when flexible language-based decisions among bounded tools provide value. Prefer a deterministic workflow when steps and transitions are known.

### Controlled execution loop

```text
request → classify and authorize → plan/choose an allowed tool
→ validate arguments → execute through tool service → observe result
→ continue, ask user, escalate, or stop → validate final response
```

The application owns identity, permissions, budgets, maximum steps, timeouts, retries, and stop conditions. Tools should be narrow, typed, auditable, idempotent where feasible, and protected by independent authorization. Require confirmation or human review for consequential actions. Treat tool output and retrieved content as untrusted input.

### Common patterns

- Tool-using assistant
- ReAct-style observe/act loop
- Planner and bounded executor
- Deterministic workflow with LLM steps
- Supervisor and specialist workers
- Parallel independent tasks with merge and validation
- Human-in-the-loop review and escalation

Multi-agent design introduces coordination, shared-state, security, latency, and debugging costs. Use it only where separation of expertise or parallelism shows measurable benefit. Define typed handoffs and explicit state; do not let agents share unrestricted credentials.

### Memory and state

Separate current request state, durable workflow state, conversation history, and approved user preferences. Set retention and deletion rules. Do not treat model-generated memory as a trusted profile or authorization record.

### MCP and tool connectivity

Model Context Protocol (MCP) is a standardized protocol pattern for exposing tools and context to AI applications. Understand the host, client, server, tool/resource/prompt concepts, transport, authentication, authorization, and trust boundaries. Protocol discovery does not imply permission: validate server identity, tool schemas, arguments, scopes, and outputs. Keep secrets out of model-visible context.

### Interview prompts

- When should a workflow become an agent?
- How do you prevent loops, duplicate actions, and unsafe tool calls?
- How do you design human approval and recovery?
- What are the trade-offs of multi-agent systems?
- How do you secure external tool servers and protocol integrations?

---

## 9. Multimodal AI

Multimodal systems accept or produce combinations of text, images, audio, and video. Architecture must include modality-specific ingestion, privacy, content safety, storage, latency, and evaluation.

### Patterns

- Image understanding: upload validation, image resizing, metadata removal, sensitive-content checks, question grounding.
- Speech interface: speech-to-text, turn detection, optional text reasoning, response generation, text-to-speech; consider interruption and streaming.
- Audio analysis: diarization, transcription confidence, timestamps, retention, and consent.
- Video: sampling strategy, timestamped frames, transcript alignment, indexing, and storage cost.
- Document vision: OCR/layout extraction, table handling, page-level provenance, confidence checks.

Do not assume a text-only safety or evaluation pipeline covers the input modality. Preserve references to original media and extracted evidence, and apply access controls consistently to both.

### Interview prompts

- Design a voice support assistant with human handoff.
- How would you process scanned forms and preserve provenance?
- How do you manage video indexing cost and evidence timestamps?

---

## 10. Enterprise Integration and Application Engineering

An enterprise pattern may use React/TypeScript for the interface, Java/Spring Boot for identity-aware domain APIs and transactions, and Python/FastAPI for model orchestration and data-science libraries. This is an option, not a requirement; avoid a separate AI service if it adds unnecessary operational boundaries.

### Responsibilities by layer

| Layer | Typical responsibilities |
|---|---|
| React client | Conversation UX, streaming, cancellation, citations, feedback, accessibility |
| Spring Boot/domain API | Identity, authorization, business rules, transactions, API contracts |
| Python AI service (optional) | RAG/agent orchestration, model adapters, evaluation integration |
| Platform services | Queue, search, object storage, secrets, policy, observability |

Use typed schemas between services, OpenAPI or equivalent contracts, backward-compatible evolution, correlation IDs, deadlines, and clear ownership of retries. Do not retry a non-idempotent business action blindly. Keep the user experience explicit about pending, partial, failed, and human-review states.

### Interview prompts

- Where would you place orchestration in a Java-heavy organization?
- How does a React client handle SSE reconnects and cancellation?
- How would you integrate AI into a legacy workflow safely?
- What should an AI API return beyond generated text?

---

## 11. Security, Privacy, Safety, and Governance

Threat-model the full system: users, prompts, documents, models, providers, tools, logs, caches, indexes, and deployment pipeline. Security and authorization must be enforced by application services; the model is not an authority.

### Threats and controls

| Threat | Architectural controls |
|---|---|
| Direct or indirect prompt injection | Treat input/retrieved content as untrusted; isolate instructions/data; constrain tools; test adversarial cases |
| Sensitive data exposure | Data minimization, classification, redaction where appropriate, provider policy review, output checks |
| Cross-tenant access | Trusted identity propagation, ACL-aware retrieval, isolation-aware caches, negative tests |
| Unsafe tool action | Narrow allowlists, schema validation, separate authorization, quotas, confirmation, audit |
| Supply-chain risk | Approved model/tool registries, dependency scanning, version pinning, provenance |
| Inaccurate high-impact output | Scope limits, evidence, confidence/abstention policy, human review and recourse |
| Abuse and denial of service | Rate limits, token budgets, concurrency limits, anomaly detection |

### Governance lifecycle

Maintain use-case inventory, data/model lineage, risk tier, owners, approved purposes, retention, evaluation results, change history, incident process, and periodic review. Define who can approve models, prompts, tools, and datasets. Keep audit events useful without retaining unnecessary sensitive content.

Responsible AI should be translated into controls that can be tested: intended use, prohibited use, fairness assessment where relevant, accessibility, transparency, contestability, human oversight, and monitoring for drift or harm.

### Interview prompts

- How do you threat-model an enterprise RAG and agent system?
- What can and cannot be solved by prompt injection filtering?
- How do you enforce privacy and retention across derived data?
- How do you set risk tiers and human review requirements?

---

## 12. Evaluation, Testing, and Observability

AI evaluation is a product quality discipline. A single judge score is not proof of correctness. Use curated examples, representative production-like distributions, explicit rubrics, automated metrics, human review, and adversarial cases.

### Quality dimensions

- Task success, accuracy, completeness, and relevance
- Groundedness/faithfulness and citation support
- Retrieval recall and precision
- Structured output validity
- Safety, policy compliance, and appropriate refusal
- Tool selection, argument validity, and action success
- Latency, availability, and cost
- User satisfaction and successful escalation

### Test layers

1. Unit tests for deterministic code and schema validation.
2. Component tests for retrieval, prompt assembly, and tool boundaries.
3. Golden-set evaluation with versioned inputs, expected evidence, and rubrics.
4. Adversarial and red-team tests, including indirect injection and permission cases.
5. Integration, load, resilience, and provider failure tests.
6. Shadow/canary rollout and post-release monitoring.

Use LLM-as-judge as one signal, calibrated against expert labels and checked for bias. Track confidence intervals and slices by task, tenant, language, risk, and source type. Regression gates should detect meaningful quality loss, not only code changes.

### Observability

Record request ID, tenant-safe identifiers, model/provider/version, prompt and retrieval configuration versions, token counts, timings, status, tool names/outcomes, citations, and evaluation/feedback signals. Apply data minimization and access controls to traces; avoid raw prompt/document capture unless a reviewed purpose and retention policy justify it.

### Interview prompts

- How do you evaluate RAG and agents end to end?
- How do you build a reliable golden dataset?
- How do you monitor a prompt or model upgrade?
- What should be logged, and what should not?

---

## 13. Reliability, Scalability, and Cost Engineering

Design around explicit SLOs: availability, latency percentiles, quality thresholds, freshness, and cost per successful task. Model-provider uptime alone is not the user’s service SLO.

### Reliability patterns

- Deadlines, bounded retries with jitter, circuit breakers, and bulkheads
- Queueing and back-pressure for bursty workloads
- Idempotency keys for side effects
- Provider/model fallback with tested behavior
- Graceful degradation: search-only response, queued job, or human handoff
- Timeouts and step budgets for agents
- Disaster recovery for data, indexes, configuration, and audit records

### Scale and cost controls

- Horizontal scale stateless API/orchestration tiers; scale indexes and workers independently.
- Bound input/output tokens and retrieved context.
- Route by task/risk; cache only when identity, freshness, and safety permit.
- Batch offline workloads; reserve interactive capacity for latency-sensitive traffic.
- Track cost by application, tenant, model, task, and successful outcome.
- Include storage, embeddings, reranking, network, observability, and human review in unit economics.

Estimate cost using measured token distributions and traffic profiles, including peak concurrency and retries. Set budgets, alerts, quotas, and owner-visible dashboards. Semantic caching requires careful privacy and freshness analysis; similarity alone is not sufficient to reuse an answer safely.

### Interview prompts

- Design for 100,000 users with peak traffic and provider quotas.
- What happens during a model provider outage?
- How do you optimize cost without harming critical tasks?
- What do you measure in an AI service-level objective?

---

## 14. Cloud, Deployment, and AI Platform Architecture

Choose managed services or self-hosting by data controls, model choice, performance, scale, region, operational capability, and cost. Cloud products change; design around portable interfaces and verify service capabilities against current requirements during implementation.

### Example AWS building blocks

- Models: Amazon Bedrock, SageMaker or containerized inference
- Storage/data: S3, RDS, OpenSearch, ElastiCache
- Integration: API Gateway, SQS/SNS, event services
- Compute: Lambda, ECS, EKS
- Identity/security: IAM, KMS, Secrets Manager, private networking
- Operations: CloudWatch and OpenTelemetry-compatible instrumentation

Equivalent services exist on other clouds. Keep a vendor-neutral capability view and a concrete deployment view. Avoid assuming every service is available in every region or suitable for every data classification.

### Delivery lifecycle

```text
source + tests → build → security checks → deploy to test
→ evaluation gates → canary/shadow → approval → production
→ monitor → rollback or promote
```

Version prompts, model configuration, retrieval settings, index schema, and evaluation datasets. Infrastructure as code, environment separation, secret management, reproducible ingestion, and rollback are core production practices. Model changes should pass evaluation and safety gates like software releases.

### Interview prompts

- Design a private-network cloud AI platform.
- Managed model API or self-hosted model: how do you decide?
- How do you deploy an embedding model/index change safely?
- What is your disaster-recovery strategy for a RAG service?

---

## 15. Architecture Artifacts and Decision Records

Produce enough documentation for stakeholders to build, review, operate, and govern the system.

| Artifact | Contents |
|---|---|
| Product/requirements brief | User problem, workflow, success metrics, scope |
| NFRs | SLOs, throughput, latency, privacy, recovery, accessibility |
| C4 diagrams | Context, containers, components, trust boundaries |
| Sequence diagrams | Retrieval, tool use, streaming, failure, approval flows |
| API/data contracts | Schemas, identity propagation, errors, versioning |
| Threat model | Assets, actors, trust boundaries, abuse cases, mitigations |
| ADRs | Decision, options, trade-offs, consequences, revisit triggers |
| Evaluation plan | Datasets, metrics, thresholds, owners, release gates |
| Operations guide | Dashboards, alerts, runbooks, escalation, rollback |
| Cost model | Workload assumptions, unit cost, budgets, sensitivity |

Make decisions traceable to requirements. Record assumptions and open risks instead of hiding them in diagrams.

---

## 16. System-Design Interview Method and Scenarios

### Interview structure

1. Clarify users, task, volume, regions, data classes, and business impact.
2. State measurable success, failure, and human fallback.
3. Identify constraints and NFRs; separate hard requirements from preferences.
4. Propose a simple baseline and explain why AI is needed.
5. Draw the data path and online request path, including identity and trust boundaries.
6. Deep-dive on retrieval/model/tool choices and key trade-offs.
7. Cover security, evaluation, failure modes, rollout, and cost.
8. Summarize decisions, risks, and what you would validate in a prototype.

### Scenario A: Enterprise knowledge assistant

10,000 employees, 100,000 documents, department-level access, citations, and current answers. Design connectors and ingestion, ACL metadata, hybrid retrieval, authorization checks, citations, index freshness, deletion propagation, evaluation slices, and audit. Clarify whether users may see cross-department documents and how source conflicts are resolved.

### Scenario B: Banking onboarding assistant

Employees review client onboarding material, retrieve policy, identify missing documents, and initiate workflow actions. Use document extraction and policy RAG; keep business decisions and transaction rules in domain services; require employee approval; validate every action against current client/workflow state; retain evidence and audit events.

### Scenario C: Multi-agent workflow

Research, analysis, validation, and workflow tasks. First test whether a deterministic graph with bounded model steps suffices. If multiple agents are justified, define typed state, scoped tools, budgets, timeouts, recovery, supervisor boundaries, and a human escalation path.

### Scenario D: Shared AI platform

Multiple product teams require providers, prompt control, budgets, central evaluation, and observability. Define a gateway/API contract, identity propagation, model registry, routing policy, prompt/config versioning, usage allocation, tenant isolation, exception process, and platform SLOs. Keep teams accountable for domain correctness.

### Scenario E: Customer support assistant

High volume, low latency, knowledge lookup, CRM access, and human handoff. Design streaming, conversation state, permission-aware RAG, bounded CRM tools, cancellation, queue fallback, redaction, quality review, and escalation context for the human agent.

### Scenario F: Multimodal claims intake

Users submit images, forms, and spoken descriptions. Include malware/type checks, consent and retention, OCR/vision extraction with confidence, provenance at page/region/time, fraud/risk review boundaries, human correction, and modality-specific evaluation.

---

## 17. Leadership, Delivery, and Operating Model

An architect aligns stakeholders on value, risk, and ownership. Prioritize use cases by business value, feasibility, data readiness, risk, reuse, and time to learn. Avoid pilots with no named owner, adoption plan, evaluation baseline, or path to operations.

### Moving from prototype to production

- Confirm product owner, users, and measurable outcome.
- Validate data rights and access controls.
- Build an evaluation set before optimizing prompts.
- Identify workflow integration and human responsibilities.
- Assign service, data, model, and incident owners.
- Plan rollout, training, support, rollback, and change communications.
- Track adoption and business outcomes in addition to model metrics.

### Communicating trade-offs

Explain options in terms of user impact, risk, cost, delivery time, reversibility, and operational burden. State the assumption that would change the decision. Separate a prototype choice from a long-term platform commitment.

### Interview prompts

- How do you prioritize a portfolio of AI use cases?
- How do you estimate total cost of ownership?
- How do you resolve disagreement between product, security, and engineering?
- What is your approach to build vs. buy and vendor exit planning?
- How do you establish enterprise AI governance without blocking delivery?

---

## 18. Capstone: Enterprise Banking AI Platform

Build a reference solution for internal banking employees. The capstone is a design and implementation exercise, not a mandate to use every listed technology.

### Capabilities

1. Employee authentication and authorization.
2. Secure ingestion of approved policy and onboarding documents.
3. Permission-aware retrieval with citations.
4. Structured extraction with confidence and human correction.
5. Bounded workflow tools with independent authorization.
6. Human approval for consequential steps.
7. Durable workflow state, audit, and recovery.
8. Evaluation, monitoring, cost allocation, and feedback.

### Example stack

React/TypeScript; Spring Boot domain APIs; optional Python/FastAPI orchestration; managed or self-hosted model endpoint; OpenSearch or PostgreSQL/pgvector; PostgreSQL; object storage; queue; Redis where justified; containers and cloud deployment.

### Required design pack

- Business requirements and measurable acceptance criteria
- C4 context/container diagrams and key sequences
- API contracts and state/data model
- Threat model and permission model
- RAG and agent/tool design with failure paths
- Evaluation dataset, metrics, and release gates
- Cost assumptions and capacity estimate
- Deployment, rollback, incident, and recovery plans
- ADRs for model, retrieval, orchestration, and hosting choices

### Definition of done

The system demonstrates grounded responses with validated citations, permission enforcement, controlled tool execution, safe abstention/escalation, repeatable quality evaluation, observable operations, cost visibility, recovery, and documented decisions.

---

## 19. Sixteen-Week Learning Plan

| Weeks | Focus | Evidence of learning |
|---:|---|---|
| 1–2 | AI/LLM foundations and inference | Explain model flow, latency, and adaptation options |
| 3–4 | Application and platform architecture | Draw request, streaming, gateway, and tenant flows |
| 5–6 | Data engineering and RAG | Build/evaluate ingestion and retrieval design |
| 7–8 | Agents, tools, workflows | Design bounded execution and approval/recovery |
| 9–10 | Security, privacy, governance | Threat model and implementable control plan |
| 11–12 | Evaluation and observability | Golden set, release gate, dashboard/runbook outline |
| 13–14 | Scale, cloud, reliability, cost | Capacity/cost estimate and failure design |
| 15–16 | Capstone and interview practice | Complete design pack and defend trade-offs |

Each week, practice one system-design prompt, one failure-analysis exercise, and one concise executive explanation.

---

## 20. Readiness Checklist and Master Interview Questions

### Readiness checklist

- [ ] Translate a business objective into measurable requirements and NFRs.
- [ ] Explain transformer inference, tokens, attention, context, and KV cache.
- [ ] Compare prompting, RAG, fine-tuning, tools, and conventional code.
- [ ] Design a model gateway and explain routing, quotas, and fallback.
- [ ] Design secure ingestion and permission-aware RAG.
- [ ] Evaluate retrieval separately from generated answers.
- [ ] Design agent tools with authorization, budgets, state, and human review.
- [ ] Explain when deterministic workflows are preferable to agents.
- [ ] Design multimodal ingestion with provenance and modality-specific controls.
- [ ] Integrate AI with enterprise APIs and transaction systems.
- [ ] Threat-model prompt injection, data leakage, and cross-tenant access.
- [ ] Define evaluation, release gates, monitoring, and incident response.
- [ ] Estimate capacity and total cost for realistic traffic.
- [ ] Produce diagrams, contracts, threat models, ADRs, and runbooks.
- [ ] Defend trade-offs and describe how assumptions could change them.

### Master questions

**Architecture and product**

1. How do you decide whether a use case needs generative AI?
2. Design a production enterprise assistant from requirements to operations.
3. What does production readiness mean for an AI feature?
4. How do you structure a shared AI platform without centralizing every decision?

**LLMs and models**

5. Explain transformer inference, attention, prefill, decode, and KV cache.
6. How do context size and output limits affect quality, latency, and cost?
7. How do you select and route models for different tasks?
8. When are fine-tuning and quantization appropriate?

**Data and RAG**

9. Design end-to-end RAG for changing enterprise content.
10. How do you enforce document-level access and propagate deletion?
11. How do you choose chunking, hybrid search, and reranking?
12. How do you diagnose unsupported answers and bad citations?

**Agents and integration**

13. When is an agent useful, and when is a workflow better?
14. How do you prevent an agent from exceeding its authority?
15. How do you handle retries, duplicate actions, and partial completion?
16. How would you integrate React, Spring Boot, and an AI service?

**Security and governance**

17. Threat-model direct and indirect prompt injection.
18. How do you prevent cross-tenant leakage through retrieval, cache, or logs?
19. How do you choose human review and abstention requirements?
20. What governance records and owners are necessary?

**Evaluation and operations**

21. How do you build and maintain a representative evaluation set?
22. How do you measure retrieval, groundedness, safety, and task success?
23. How do you roll out a new model or prompt safely?
24. How do you handle provider outage, rate limits, and degradation?
25. How do you estimate cost per successful task and control spend?

**Leadership**

26. How do you move a prototype into an owned production service?
27. How do you prioritize AI opportunities across an organization?
28. How do you explain architecture trade-offs to executives?
29. How do you decide build, buy, or host?
30. Describe a decision you would revisit if scale, risk, or data changed.

## Final objective

Be able to take an enterprise requirement from discovery to production: explain why AI belongs in the solution, design the data and application paths, enforce authorization outside the model, prove quality with representative evaluation, operate within reliability and cost targets, and communicate the remaining risks and trade-offs clearly.
