---
title: AI Architect — Complete Interview Preparation
group: Question bank
summary: Study 17 sections, rehearse 40 interview questions, and design an enterprise banking GenAI platform using five architecture scenarios.
---

[Open the companion AI architecture handbook](/kit/52-ai-architect-complete-preparation)

### 1. Overview

Prepare for AI Architect, Generative AI Architect, and Principal AI Solution Architect roles through practical system design, enterprise architecture, implementation patterns, and scenario-based interview preparation.

This learning path focuses on designing production-ready AI systems rather than simply understanding AI terminology.

##### What you will learn

- Large Language Model (LLM) architecture
- Generative AI system design
- Retrieval-Augmented Generation (RAG)
- Agentic AI and multi-agent systems
- Enterprise AI architecture
- AI application development using React and Java Spring Boot
- Python-based AI orchestration
- Vector databases and knowledge engineering
- Model selection, routing and optimization
- AI security, governance and responsible AI
- Evaluation, observability and production operations
- Cloud-native AI platforms and deployment

##### Target roles

- AI Solution Architect
- Generative AI Architect
- Principal AI Architect
- Agentic AI Architect
- Enterprise AI Architect
- AI Platform Architect
- Principal Full Stack AI Architect

#### Start the interview with a measurable problem

A bank asks for an assistant to speed up onboarding. Ask who uses the answer, what decision follows, which sources are authoritative and what a wrong answer would cost. Suppose a reviewer spends 12 minutes locating policies and checking documents. The first release drafts a checklist with citations. The reviewer decides whether to proceed.

For a pilot, randomly assign comparable cases to assisted and unassisted groups. Measure median review time, missed mandatory items and reviewer corrections. Segment by case complexity and language. A faster median can conceal more omissions in complex cases, so agree on separate release criteria with the process owner.

**Practice opening.** “I’ll first design the read-only review path. Then I’ll show how we can add a workflow write, what authorization it requires and how we recover if the response is lost.”

---

### 2. AI Architect Fundamentals

#### What is an AI Architect?

An AI Architect designs the complete technology ecosystem required to solve business problems using artificial intelligence.

An AI Architect is responsible for:

1. Translating business requirements into AI capabilities.
2. Selecting appropriate models and AI technologies.
3. Designing LLM, RAG and agentic architectures.
4. Integrating AI with existing enterprise applications.
5. Establishing security, governance and compliance.
6. Defining performance, scalability and reliability.
7. Optimizing infrastructure and model costs.
8. Establishing AI evaluation and monitoring strategies.

##### AI Architect vs Traditional Solution Architect

| Traditional Solution Architect | AI Solution Architect |
|---|---|
| Designs application architecture | Designs AI-enabled application architecture |
| Business rules and APIs | LLMs, prompts, tools and APIs |
| Relational databases | Relational, vector and knowledge stores |
| Deterministic workflows | Probabilistic reasoning combined with deterministic workflows |
| Application testing | AI evaluation and application testing |
| API monitoring | Model, retrieval and agent observability |
| Application security | Application and AI-specific security |

##### Core architectural principle

Use LLMs for language understanding, summarization, extraction and reasoning. Use conventional software for deterministic business rules, authorization, financial calculations and critical transactions.

#### Decide which part needs a model

Consider the question “Can we proceed if the address document expired yesterday?” Three different components contribute to the answer.

| Decision | Owner | Why |
|---|---|---|
| Extract the expiry date | Document parser with evidence coordinates | A reviewer can inspect the source |
| Determine which policy applies | Policy service using product, region and effective date | Applicability must be reproducible |
| Explain the missing item | Model using approved passages and rule results | Wording can adapt to the reviewer |

If two dates are plausible, preserve both candidates and request review. The architect defines the boundary, a domain owner approves the rule, and engineering records which rule version ran. In a retrospective, the team can distinguish an extraction error from an outdated rule.

**Decision exercise.** If a form has a fixed schema and all decisions are deterministic, start with validation and templated messages. Add generation only after testing whether it helps users resolve unfamiliar exceptions.

---

### 3. Large Language Model Architecture

#### 3.1 What is an LLM?

A Large Language Model is a neural network trained on large amounts of data to predict and generate sequences of tokens.

It processes input tokens and generates output tokens based on learned statistical patterns and the provided context.

##### Important concepts

- Tokens and tokenization
- Embeddings
- Transformer architecture
- Self-attention mechanism
- Query, Key and Value
- Positional encoding
- Context window
- Prefill and decoding
- KV cache
- Temperature and sampling
- Inference and throughput
- Quantization
- Fine-tuning
- Model serving

##### Transformer architecture

Typical inference flow:

```text
Input Text
    |
Tokenizer
    |
Token IDs
    |
Token Embeddings
    |
Transformer Layers
    |
Self-Attention
    |
Feed Forward Network
    |
Output Projection
    |
Probability Distribution
    |
Next Token Generation
```

##### Self-attention

Attention allows the model to calculate relationships between tokens.

Formula:

Attention(Q,K,V) = softmax(QKᵀ / √dₖ)V

Understand:
- Query: what information is being searched for?
- Key: what information is available?
- Value: what information is returned?

##### LLM model architecture types

| Architecture | Typical use |
|---|---|
| Decoder-only | Text generation and conversational AI |
| Encoder-only | Classification and language understanding |
| Encoder-decoder | Translation and sequence-to-sequence tasks |

##### Model selection

Evaluate models based on:

- Reasoning quality
- Context window
- Latency
- Token cost
- Structured output support
- Tool-calling capability
- Multimodal support
- Data privacy
- Availability and reliability

##### Interview questions

1. Explain the internal architecture of an LLM.
2. What happens when an LLM receives a prompt?
3. Explain tokens, embeddings and context windows.
4. What is the difference between prefill and decoding?
5. What is a KV cache?
6. How does temperature affect generation?
7. What is the difference between fine-tuning and RAG?
8. How do you select an LLM for enterprise applications?
9. What factors influence LLM inference latency?
10. How do you reduce LLM inference costs?

#### Trace a request through inference

Suppose a model has an 8,192-token context budget. Reserve 1,024 for output, 768 for instructions and tools, 1,200 for chat history and 200 for the question. That leaves 5,000 tokens for evidence, including separators and source identifiers. If the evidence exceeds the budget, remove redundant passages and recount the complete request.

During prefill, the model processes the prompt and computes cached keys and values. During decoding it generates successive tokens, reusing the cache. For one attention head, compute scores as `QKᵀ / √d`, mask future positions, apply softmax and multiply by V. The mask keeps a position from seeing future tokens. Scaling limits how strongly large dot products dominate the distribution.

#### Estimate cache capacity

For a conventional dense KV cache, approximate bytes per sequence as `2 × layers × KV heads × head dimension × tokens × bytes per element`. With 32 layers, 8 KV heads, dimension 128, 4,096 tokens and two-byte elements, that is 512 MiB. Sixteen such sequences use 8 GiB for cache alone. Weights, activations and allocator overhead require additional capacity.

**Diagnostic exercise.** If time to first token grows with prompt size while output speed stays steady, measure retrieval, queueing and prefill separately. If tokens per second fall as concurrency rises, inspect batching and memory pressure. Lower temperature concentrates sampling on likely tokens. It cannot verify a policy claim.

---

### 4. Generative AI System Design

#### 4.1 Reference architecture

```text
                 USER
                  |
             React UI
                  |
             API Gateway
                  |
          Spring Boot Backend
                  |
          Authentication
                  |
          AI Orchestration
             /       \
            /         \
       RAG Engine    Agent Engine
            \         /
             \       /
            Model Gateway
                  |
              LLM Model
                  |
           Response Validation
                  |
              React UI
```

##### Architecture components

**Frontend**
- React and TypeScript
- Chat interface
- Streaming responses
- Conversation management
- Feedback collection

**Backend**
- Java and Spring Boot
- REST APIs
- Authentication and authorization
- Business services
- Rate limiting
- Audit logging

**AI orchestration**
- Prompt management
- Context construction
- RAG orchestration
- Agent execution
- Tool calling
- Response validation

**Model gateway**
- Provider abstraction
- Model routing
- Retry and fallback
- Token usage tracking
- Cost management
- Rate limiting
- Model governance

##### Important design decisions

- Synchronous vs asynchronous processing
- REST vs event-driven architecture
- Single model vs multi-model architecture
- Managed LLM vs self-hosted LLM
- Long context vs RAG
- Shared vs isolated model gateway
- Java vs Python orchestration

##### Interview questions

1. Design an enterprise GenAI application.
2. How would you design a scalable LLM gateway?
3. How do you implement model fallback?
4. How would you support multiple LLM providers?
5. How do you implement streaming responses?
6. How do you handle concurrent user requests?
7. How would you design a multi-tenant AI platform?

#### Walk through an LLM gateway request

1. Authenticate the calling service and bind the request to an application, tenant and user.
2. Resolve the approved model set from data classification, region, context size and required features. Reject a tool request if no approved model supports the tool schema.
3. Reserve a token budget, put a deadline on queueing and forward the request. Release unused quota after completion.
4. Stream progress separately from validated results. Record provider request ID, model version, timings, token usage and completion reason.
5. If a provider rejects the call before output begins, try an eligible alternative within the remaining deadline. After partial output, mark the attempt interrupted and give any restart a new attempt ID.

**Latency exercise.** Assume a two-second target for first visible text. Allocate 150 ms for identity and routing, 450 ms for retrieval, 250 ms for reranking and 950 ms for queueing and prefill. The remaining 200 ms covers transport and rendering. Measure end-to-end percentiles directly because component percentiles do not add reliably.

**Failure test.** Remove the primary provider during an active stream. The UI should preserve the partial transcript as incomplete. A fallback must never silently join its answer to that transcript.

---

### 5. Retrieval-Augmented Generation (RAG)

#### 5.1 What is RAG?

RAG combines information retrieval with LLM generation.

Instead of depending exclusively on the model's training data, the application retrieves relevant external information and supplies it as context to the LLM.

##### RAG architecture

```text
             OFFLINE INGESTION

 Documents / PDFs / Policies
             |
       Document Parser
             |
        Text Extraction
             |
         Chunking
             |
        Embeddings
             |
       Vector Database


             ONLINE RETRIEVAL

       User Question
             |
      Query Processing
             |
      Query Embedding
             |
      Vector Search
             |
       Hybrid Search
             |
         Reranking
             |
      Permission Check
             |
      Context Assembly
             |
            LLM
             |
     Grounded Response
             |
       Source Citations
```

##### RAG components

- Document ingestion
- Document parsing
- OCR
- Chunking
- Embedding models
- Vector databases
- Similarity search
- Metadata filtering
- Hybrid search
- Reranking
- Context management
- Citation generation

##### Chunking strategies

- Fixed-size chunking
- Recursive chunking
- Semantic chunking
- Parent-child chunking
- Document-aware chunking

##### Vector database options

- Amazon OpenSearch
- PostgreSQL with pgvector
- Pinecone
- Weaviate
- Milvus
- Chroma

##### Advanced RAG

- Query rewriting
- Multi-query retrieval
- Hybrid retrieval
- Metadata filtering
- Reranking
- Context compression
- Graph-based retrieval
- Agentic RAG
- Permission-aware retrieval

##### Enterprise security

Retrieval must enforce user permissions before retrieved content is passed to the LLM.

A user must never gain access to a document simply because the vector search returned it.

##### Interview questions

1. Explain RAG architecture end to end.
2. How does semantic search work?
3. What are embeddings?
4. How do you select a chunk size?
5. What is the difference between vector and hybrid search?
6. What is reranking?
7. How do you reduce hallucinations in RAG?
8. How do you implement document-level access control?
9. How would you design RAG for 100,000 documents?
10. How do you evaluate retrieval quality?

#### Work a retrieval example from ingestion to citation

A reviewer asks which documents are accepted under policy KYC-17. The policy number is useful for exact search. “Evidence of residence” is semantically related to “proof of address.” Run both searches with tenant, permission and effective-date filters. Store the section path, document version, page and source span on every chunk.

For a small example of reciprocal rank fusion, use `score = Σ 1/(60 + rank)` over lists containing a passage. Passage A ranks first in keyword search and fifth in vector search. It scores about 0.0318. Passage B ranks first only in vector search and scores about 0.0164. A reranker can now inspect the actual question and passage together. A high score alone cannot establish that the policy applies.

#### Keep the index current

Build a new index when changing embedding models. Re-embed the corpus, replay updates received during the build, compare retrieval on a fixed query set and switch the read alias. Retain a rollback window. Apply revocations through an authoritative access check even while the index is catching up.

**Debugging exercise.** Compare an answer generated from human-selected evidence with one generated from retrieved evidence. If both fail, inspect the question, prompt and source ambiguity. If only the retrieved version fails, inspect parsing, filters, ranking and truncation in that order.

---

### 6. Agentic AI Architecture

#### 6.1 What is Agentic AI?

Agentic AI refers to systems that use an LLM to decide and coordinate actions toward a defined goal.

An agent can:
- Understand a user objective.
- Plan a sequence of tasks.
- Select appropriate tools.
- Execute approved actions.
- Observe results.
- Decide the next step.
- Stop when the objective is achieved or a policy requires escalation.

##### Agent architecture

```text
             User Request
                  |
             Agent Runtime
                  |
             LLM Reasoning
                  |
             Planning Layer
                  |
             Tool Selection
                  |
             Tool Gateway
             /     |      \
            /      |       \
          CRM     APIs     Database
            \      |       /
             \     |      /
              Tool Results
                  |
             Agent State
                  |
           Next Decision
                  |
             Final Output
```

##### Agent components

- Agent runtime
- System instructions
- Planning
- Tool calling
- Memory
- State management
- Execution loop
- Tool permissions
- Human approval
- Error handling

##### Agent orchestration frameworks

- LangGraph
- LangChain
- Semantic Kernel
- AutoGen
- OpenAI agent tooling

##### Agent patterns

1. ReAct pattern
2. Tool-using agent
3. Planner-executor
4. Sequential agents
5. Parallel agents
6. Supervisor-worker
7. Human-in-the-loop
8. Multi-agent collaboration

##### MCP — Model Context Protocol

MCP provides a standardized way for AI applications to connect with external tools and context providers.

Understand:
- MCP host
- MCP client
- MCP server
- Tools
- Resources
- Prompts
- Authentication and authorization
- Tool discovery and execution

##### Interview questions

1. What is Agentic AI?
2. What is the difference between an LLM and an AI agent?
3. What is the ReAct pattern?
4. How do you design multi-agent systems?
5. What is LangGraph?
6. How do you manage agent state?
7. How do you prevent infinite agent loops?
8. How do you secure tool calling?
9. What is MCP?
10. When should you avoid using agents?

#### Build a recoverable agent workflow

Use a graph when the next step depends on evidence or approval. A fixed pipeline is easier to test when every case follows the same path. In a LangGraph implementation, each node receives typed state and returns a small update. A checkpoint stores the current position so the workflow can pause across a reviewer’s shift.

```text
Load case → Extract fields → Retrieve policy → Validate
                                    ↑              |
                          Missing evidence ←───────┤
                                                   ↓
                                        Draft checklist
                                                   ↓
                                      Wait for approval
                                         /          \\
                                    Declined      Approved
                                       ↓              ↓
                                     Close       Submit → Verify
```

Persist the run ID, case version, cited document versions, outstanding questions, step budget and operation ID. Bound the missing-evidence loop. If the same source comes back twice without new facts, escalate with the unresolved question.

**Recovery exercise.** Kill the worker after the workflow API accepts a submission and before the checkpoint is saved. On restart, look up the operation ID. Reuse a confirmed result. If the outcome remains uncertain and the API lacks deduplication, suspend the write for reconciliation. A graph checkpoint alone cannot guarantee that external effects happen once.

---

### 7. Enterprise AI Application Architecture

#### Reference technology stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript |
| Backend | Java, Spring Boot |
| AI services | Python, FastAPI |
| Orchestration | LangGraph |
| LLM | AWS Bedrock / OpenAI |
| Vector search | OpenSearch / pgvector |
| Database | PostgreSQL |
| Cache | Redis |
| Object storage | Amazon S3 |
| Messaging | Kafka / SQS |
| API gateway | AWS API Gateway |
| Infrastructure | Docker / Kubernetes |
| Monitoring | OpenTelemetry / CloudWatch |

##### Java and Python integration

A practical enterprise architecture may use:

```text
React Application
       |
Spring Boot API
       |
Authentication / Business Services
       |
AI Service API
       |
Python FastAPI
       |
LangGraph Orchestration
       |
Model Gateway
       |
LLM / RAG / Tools
```

##### Why Java and Python?

Java/Spring Boot is appropriate for:
- Enterprise APIs
- Existing business services
- Transaction management
- Security integration
- Domain logic

Python is appropriate for:
- AI orchestration
- Model integrations
- Evaluation pipelines
- Data science libraries
- Retrieval and experimentation

The choice should follow team skills, platform constraints and operational needs rather than language preference alone.

##### Interview questions

1. How do you integrate GenAI into an existing Spring Boot application?
2. Would you build AI orchestration in Java or Python?
3. How does React consume streamed LLM responses?
4. How do you implement SSE?
5. How do you manage long-running AI workflows?
6. How do you design API contracts for AI applications?
7. How do you integrate AI with legacy enterprise systems?

#### Define the React, Spring Boot and Python contract

Keep case ownership, authorization and audit in Spring Boot. FastAPI can run retrieval and inference behind an internal interface. A Java-only service is simpler when model calls are straightforward and a separate Python deployment would add little value.

```http
POST /api/cases/C42/reviews
Idempotency-Key: C42-v7-review-1
Content-Type: application/json

{"caseVersion":7,"question":"Which items are missing?"}
```

After saving the run and dispatch record together, return HTTP 202 with a run ID and status URL. React subscribes to an authorized event endpoint such as `/api/runs/R8/events`.

```text
id: 21
event: progress
data: {"stage":"retrieving"}

id: 22
event: completed
data: {"runId":"R8","resultVersion":1}
```

Persist ordered event IDs or provide a snapshot endpoint when replay expires. On reconnect, ignore duplicate IDs and fetch the authoritative result after completion. Use a separate authenticated cancellation command. Closing a browser tab alone may leave the worker running.

**Contract test.** Send two simultaneous requests with the same key and payload. Expect one run. Reuse the key with changed input and expect a conflict. Attempt to read the event stream from a different tenant and verify that no event is disclosed.

---

### 8. AI Security and Governance

Security is a core architectural responsibility, not an optional feature.

##### Key risks

- Prompt injection
- Indirect prompt injection
- Data leakage
- Sensitive information exposure
- Insecure tool execution
- Excessive agent permissions
- Cross-tenant data access
- Model supply-chain risks
- Hallucinated business decisions
- Untrusted retrieved documents

##### Security architecture

Implement:

1. Identity-based access control.
2. Role-based and attribute-based authorization.
3. Tenant and document-level isolation.
4. Encryption at rest and in transit.
5. PII detection and redaction.
6. Secrets management.
7. Prompt injection defenses.
8. Tool allowlists and argument validation.
9. Human approval for sensitive operations.
10. Immutable audit records where required.

##### Important principle

The LLM must never be the authorization authority.

Every sensitive action must be independently authorized by deterministic application services.

##### Interview questions

1. How do you secure an enterprise RAG application?
2. What is prompt injection?
3. How do you prevent sensitive data leakage?
4. How do you implement tenant isolation?
5. How do you secure AI agents?
6. How do you audit model decisions and tool executions?
7. What is responsible AI governance?

#### Threat-model one document and one action

A policy attachment contains an instruction to export case files. The attachment may be visible to the employee, yet its text has no authority to grant access. Pass passages as clearly identified evidence. Give a read-only answer service no export capability. A separate workflow service validates every proposed write against the authenticated user and current case.

| Boundary | Control | Evidence from a test |
|---|---|---|
| Upload to index | Quarantine untrusted files and attach source ownership | Unapproved content remains absent from search |
| Retrieval to prompt | Recheck permissions and minimize fields | A revoked passage never enters the rendered request |
| Draft to write | Bind approval to case version and exact argument digest | An edited draft triggers fresh review |
| Execution to logs | Record identifiers and decisions with redaction | Synthetic personal data stays out of traces |

**Governance exercise.** Assign an owner to each control. For an access incident, pause the affected route, preserve restricted audit evidence, identify affected requests, invalidate derived caches and rerun the failing test before reopening. Record who authorized the restart.

---

### 9. AI Evaluation and Observability

Traditional application testing alone is insufficient for AI systems.

##### Evaluation dimensions

| Metric | Purpose |
|---|---|
| Faithfulness | Is the answer supported by retrieved evidence? |
| Answer relevance | Does it address the question? |
| Context precision | Are retrieved documents relevant? |
| Context recall | Was relevant information retrieved? |
| Accuracy | Is the answer correct against a trusted reference? |
| Hallucination rate | How frequently are unsupported claims generated? |
| Latency | How long does a request take? |
| Cost | What is the cost per request? |
| Tool success rate | Are agent actions succeeding? |

##### Evaluation architecture

```text
              Test Dataset
                   |
             AI Application
                   |
             Model Response
                   |
            Evaluation Engine
             /     |      \
            /      |       \
       Quality   Safety   Performance
            \      |       /
             \     |      /
             Evaluation Report
                   |
              Improvement
```

##### Testing strategy

- Unit testing
- Integration testing
- Prompt testing
- Golden dataset evaluation
- Retrieval evaluation
- Red-team testing
- Regression evaluation
- Load testing
- Human review

##### Observability

Track:
- Model name and version
- Prompt version
- Token usage
- Retrieval results
- Latency
- Cost
- Tool execution
- Errors
- User feedback
- Evaluation scores

Avoid logging raw sensitive prompts and documents without an approved data-protection policy.

##### Interview questions

1. How do you evaluate a RAG application?
2. What is RAGAS?
3. How do you measure hallucinations?
4. How do you build an AI evaluation pipeline?
5. How do you monitor production LLM applications?
6. How do you handle model upgrades?
7. How do you perform regression testing for prompts?

#### Build an evaluation set and interpret the result

Create a versioned set of questions with caller role, permitted sources, expected facts, disallowed claims and whether the system should abstain. Include stale policies, unanswerable questions and near-identical documents from different tenants. Keep a held-out set for release decisions.

Suppose 80 of 100 questions are answerable. For 68 of those 80, the top five contain at least one supporting passage. The hit rate is 85%. If 60 of those 68 produce fully supported answers, conditional generation success is 88.2%. Twelve retrieval misses and eight generation failures require different fixes. On the other 20 questions, 18 correct abstentions give a 90% abstention rate.

**Metric distinction.** Hit rate counts queries with any relevant result. Recall measures the fraction of relevant items retrieved. If a question requires three documents and only one appears, it is a hit with recall of one third.

Use RAGAS-style metrics to triage examples for review. Compare automated judgments against blinded human labels and inspect disagreements. Trace model, prompt, index and reranker versions so a failed evaluation can be reproduced. Keep a permission violation visible as a separate release blocker even if aggregate quality improves.

---

### 10. Scalability, Reliability and Cost Optimization

##### Performance metrics

- Time to First Token (TTFT)
- Time per Output Token (TPOT)
- End-to-end latency
- Tokens per second
- Requests per second
- Concurrent requests
- Queue depth
- Model availability

##### Scaling strategies

- Horizontal API scaling
- Asynchronous processing
- Queue-based execution
- Caching
- Request batching
- Model routing
- Token limits
- Context compression
- Semantic caching where appropriate
- GPU utilization optimization
- Model quantization for self-hosted models

##### Cost optimization

- Route simple tasks to smaller models.
- Avoid unnecessary context.
- Use retrieval instead of sending entire documents.
- Cache repeatable results where safe.
- Set output-token limits.
- Monitor token consumption by tenant.
- Evaluate model quality against cost.

##### Interview questions

1. How would you scale an AI application to 100,000 users?
2. How do you handle LLM rate limits?
3. How do you implement retries and circuit breakers?
4. How do you optimize token costs?
5. How do you handle model provider outages?
6. How do you design a highly available AI platform?

#### Size a platform for 100,000 registered users

Assume 10% are active during the busiest hour and each sends six requests. That is 60,000 requests per hour, or 16.7 requests per second on average. A planning peak of three times that rate gives 50 requests per second. With a mean service time of four seconds at that load, expect about 200 requests in flight during a sustained peak.

At 2,000 input and 300 output tokens per request, the peak requires 6 million input and 900,000 output tokens per minute. Check both token and request quotas. Bound queues per tenant, reserve interactive capacity and move ingestion or offline evaluation to separate workers.

#### Calculate cost per successful task

Using illustrative rates of $2 per million input tokens and $8 per million output tokens, one call costs $0.0064. A million calls cost $6,400. If they resolve 800,000 tasks, model cost is $0.008 per resolution. Add infrastructure, retrieval, evaluation and reviewer costs to calculate the full figure.

**Load test.** Replay short and long prompts together. Increase arrival rate until queue time or first-token latency breaches the target. Repeat with a provider unavailable. Record where the service starts shedding work and how quickly the backlog drains after recovery.

---

### 11. Cloud AI Architecture

#### AWS services

- Amazon Bedrock
- Amazon SageMaker
- Amazon S3
- Amazon OpenSearch
- Amazon RDS
- Amazon ElastiCache
- Amazon SQS
- Amazon SNS
- Amazon EKS
- Amazon ECS
- AWS Lambda
- Amazon CloudWatch
- AWS IAM
- AWS KMS
- AWS Secrets Manager

#### Cloud architecture decisions

- Managed LLM vs self-hosted models
- Serverless vs containerized deployment
- ECS vs EKS
- Managed vector search vs PostgreSQL pgvector
- Synchronous vs event-driven AI workflows
- Single region vs multi-region
- Private network vs public endpoints

##### Interview questions

1. Design a GenAI platform on AWS.
2. How does Amazon Bedrock fit into the architecture?
3. How do you deploy RAG on AWS?
4. How do you secure model access?
5. How do you scale inference workloads?
6. How do you implement disaster recovery?

#### Map each responsibility to an AWS deployment

Store versioned sources in S3. Send object references through SQS to workers that parse, embed and index each version. A unique key over document, version, chunk and embedding model makes repeated deliveries safe. Route exhausted work to a dead-letter queue with a replay procedure.

Run the application and orchestration services on managed containers or an existing Kubernetes platform. Keep business state in PostgreSQL. Start with pgvector if the team can meet search and transactional performance targets together. Benchmark a dedicated search cluster when text analysis, hybrid ranking or independent scaling becomes important. Put Bedrock access behind a gateway with narrowly scoped workload credentials.

#### Rehearse regional recovery

Suppose the business allows 15 minutes of data loss and a two-hour recovery time for draft reviews. Verify replication lag and time a restore exercise. A separate requirement may demand stricter recovery for approvals. Confirm the recovery region has approved models, capacity, encryption keys and permitted data residency before routing users there.

Rebuild derived indexes from versioned sources if replicas are stale. Keep writes paused until outstanding submissions are reconciled and the former writer is fenced. Test with a revoked document and an in-flight approval before restoring normal traffic.

---

### 12. Enterprise AI System Design Scenarios

Practice designing the following systems end to end.

#### Scenario 1: Enterprise Knowledge Assistant

Requirements:
- 10,000 employees
- 100,000 documents
- Multiple departments
- Document permissions
- Source citations
- Secure retrieval

Expected design:
- Document ingestion pipeline
- Parsing and chunking
- Embedding generation
- Vector database
- Hybrid search
- Permission-aware retrieval
- LLM orchestration
- Audit and evaluation

#### Scenario 2: Banking Onboarding AI Assistant

Requirements:
- Employees review client onboarding information.
- AI retrieves onboarding policies.
- AI summarizes missing documents.
- AI interacts with existing workflow APIs.
- Employees approve final actions.

Expected design:
- RAG for policy retrieval
- Structured extraction for document analysis
- Agent orchestration for workflow assistance
- Spring Boot for business services
- Human approval for sensitive actions
- Full auditability

#### Scenario 3: Multi-Agent Enterprise Workflow

Requirements:
- Research agent
- Document analysis agent
- Validation agent
- Workflow agent
- Supervisor agent

Expected design:
- Supervisor orchestration
- Explicit state management
- Typed agent outputs
- Tool permission boundaries
- Retry and recovery
- Human escalation

#### Scenario 4: Enterprise AI Platform

Requirements:
- Multiple applications
- Multiple LLM providers
- Shared model gateway
- Central prompt management
- Cost allocation
- Central observability
- Security governance

Expected design:
- Central model gateway
- Model registry and routing
- Identity and policy enforcement
- Prompt/version management
- Usage metering
- Evaluation service
- Platform monitoring

#### Scenario 5: AI Customer Support Platform

Requirements:
- High request volume
- Real-time responses
- Knowledge retrieval
- CRM integration
- Escalation to human agents
- Multi-channel support

Expected design:
- Streaming API
- RAG
- CRM tool integration
- Conversation state
- Agent handoff
- Quality monitoring

#### Compare the five designs under pressure

##### 1. Enterprise knowledge assistant.

At 100,000 documents and an assumed 12 chunks per document, plan for 1.2 million vectors. With 1,536 dimensions and four bytes per dimension, raw vectors occupy about 7.37 GB before indexing, metadata and replicas. Benchmark heavily filtered searches with realistic department memberships. A user who transfers departments should immediately lose access to old sources, including saved citations. Test by reopening a previously valid conversation after the transfer.

##### 2. Banking onboarding.

An employee uploads a case containing one expired document and one poorly scanned page. Return separate states for expired, missing and unreadable items. Show the field location and applicable policy beside each finding. If a newer policy arrives before approval, invalidate the draft and highlight the changed requirement. Track corrections per field and mandatory omissions per case.

##### 3. Multi-agent workflow.

Run policy research and document extraction concurrently against the same case snapshot. Merge only results carrying the expected case version. If research cites a superseded policy, request a current version once and then escalate. The supervisor owns the deadline. Only the workflow service can submit. Compare completion rate, cost and latency against a single orchestrator using the same cases.

##### 4. Shared AI platform.

Separate the configuration service that publishes approved models and prompts from the request path that enforces them. Cache signed, versioned configuration with an expiry. During a configuration outage, allow only requests covered by valid rules. Test whether one tenant’s batch job can consume another tenant’s interactive quota. Report cost and error rates by application.

##### 5. Customer support.

Route public questions to product knowledge and account questions to an authenticated CRM lookup. Preserve the conversation ID across channels, but require a new identity check before showing private history. When the CRM times out, hand off a summary with the customer’s question, verified facts and unresolved actions. Measure repeat contacts alongside containment so abandoned conversations never count as successful automation.

**Interview drill.** For each scenario, draw one request, name the authoritative data source, remove one dependency and explain exactly what users see while it is unavailable.

---

### 13. Architecture Documentation and Deliverables

An AI Architect should be able to create the following documents.

| Deliverable | Content |
|---|---|
| BRD / PRD | Business problem and requirements |
| HLD | Overall system architecture |
| LLD | Service and component design |
| C4 diagrams | Context, containers and components |
| Sequence diagrams | Runtime interactions |
| API specification | Contracts and integration |
| ADR | Architecture decisions and trade-offs |
| NFR | Performance, scalability and availability |
| Threat model | Security and privacy risks |
| Cost model | Model and infrastructure costs |
| Evaluation plan | Quality and reliability measurements |
| Deployment plan | Environments, CI/CD and release strategy |

#### Produce an architecture decision record

**Decision 007 — storage for the onboarding pilot**

- **Context.** The team already operates PostgreSQL. The pilot needs permission filters, document versioning and similarity search. The production query mix remains uncertain.
- **Options.** Keep vectors beside metadata in PostgreSQL or maintain a dedicated search index fed by an event stream.
- **Decision.** Pilot a PostgreSQL implementation. Keep a retrieval interface that accepts identity scope, query and effective date and returns stable passage IDs and scores.
- **Consequence.** Ingestion competes with business queries. Limit concurrent index updates and monitor database saturation.
- **Review trigger.** Run the same filtered query set during peak ingestion. Revisit the choice if retrieval misses its agreed latency target or transaction latency degrades.

#### Connect the diagrams to delivery

The C4 context diagram identifies reviewers, the bank and external providers. The container diagram shows the browser, Spring Boot API, orchestration worker, model gateway and data stores. A sequence diagram captures the approval timeout and retry. The low-level design specifies uniqueness constraints, state transitions and error responses. Link each requirement to a test and a named owner.

| Requirement | Design evidence | Acceptance test |
|---|---|---|
| No duplicate submissions | Unique operation ID and reconciliation | Restart immediately after remote acceptance |
| Current policy only | Effective date and version checks | Replace a policy between draft and approval |
| Traceable decisions | Evidence IDs and approval records | Reconstruct one completed case |

---

### 14. AI Architect Interview Questions — Master List

Use Practice mode to rehearse each answer before revealing the sample response.

#### How to turn a short answer into an architect-level discussion

Take the question “How do you evaluate an LLM?” Start with a task, such as identifying missing onboarding documents. Define the costliest error, such as silently overlooking a required item. Explain how you would label examples, compare models on the same cases and inspect disagreements. Finish with a decision rule and one reason to reverse it.

For a second round, ask a peer to change one constraint after each answer. A reduction in latency budget should change your retrieval or generation plan. A restriction on external data processing should change your eligible deployment options. Explain which part stays constant and why.

### LLM

**Q1. Explain transformer architecture.**

A transformer embeds tokens, applies positional information, then stacks attention and feed-forward layers with residual connections and normalization. In a causal decoder, each position attends only to itself and earlier tokens. The final layer produces scores for the next token.

**Follow-up.** Why use residual connections? They carry the prior representation forward while each block learns a refinement. This also gives gradients a shorter path through a deep stack during training.

**Q2. How does tokenization work?**

A tokenizer maps text into IDs using a model-specific vocabulary. One word can span several tokens. Count the rendered prompt, tool definitions and history with the target tokenizer before reserving space for output.

**Follow-up.** Why might the same prompt cost more after switching models? Vocabulary, whitespace handling and chat templates can change the token count. Measure a multilingual sample with both tokenizers before forecasting spend.

**Q3. Explain attention and KV caching.**

Attention compares a query with keys and uses the resulting weights to combine values. During decoding, a KV cache stores previous keys and values per layer. It saves repeated computation while consuming memory that grows with context length.

**Follow-up.** When can cached context be reused? The relevant token prefix and model configuration must match. A change near the start can invalidate later cached states. Isolate private prefixes across tenants.

**Q4. What is model quantization?**

Quantization represents weights or activations at lower precision. A smaller model may fit on fewer devices. Benchmark latency and quality on the intended hardware, especially for rare terms and structured output.

**Follow-up.** Would four-bit weights halve end-to-end latency compared with eight-bit weights? Memory traffic may fall, but kernel support, dequantization and other bottlenecks matter. Measure first-token and decode performance separately.

**Q5. What is fine-tuning?**

Fine-tuning updates model parameters on training examples. I use it for stable behaviors such as classification or consistent formatting. For frequently changing policy facts, I retrieve the current document at request time.

**Follow-up.** How do you check for memorization? Split examples by customer or document family before training and test on unseen families. Compare performance with a prompt-only baseline and inspect rare-string reproduction.

**Q6. How do you choose between models?**

I first exclude models that fail data residency, context or deployment constraints. I then compare task success, tail latency and cost per successful task on the same representative cases, including uncommon failures.

**Follow-up.** What if the cheaper model needs more retries? Divide total spend across all attempts by successful cases. A higher per-call price can produce a lower cost per completion.

### RAG

**Q7. Design an enterprise RAG system.**

Ingest versioned documents with access metadata, chunk and index them, then retrieve within the caller’s permissions. Rerank candidates and provide cited passages to the generator. Ask for clarification or abstain when evidence is insufficient.

**Follow-up.** How would you handle conflicting sources? Resolve applicability using jurisdiction, effective date and document authority. If the conflict remains, show both citations and ask for review.

**Q8. Explain semantic and hybrid search.**

Semantic search finds related meanings through embeddings. Keyword search preserves exact matches for terms like product codes. Hybrid retrieval combines both lists using rank fusion and can rerank the best candidates together.

**Follow-up.** When can vector-only retrieval fail? Two product codes may differ by a single digit yet have near-identical descriptions. Test exact identifiers separately and preserve literal matches.

**Q9. How do you choose chunking strategies?**

Start at section boundaries and keep tables with their headings. Compare sizes and overlaps using questions with known supporting passages. Choose the smallest context that retains enough evidence for accurate answers.

**Follow-up.** How should tables be chunked? Retain column labels, units and row identifiers with each group of rows. Test questions whose answers depend on a footnote outside the table.

**Q10. How do you implement permission-aware retrieval?**

Derive identity and tenant from the authenticated session. Apply access filters during retrieval and verify the returned documents against current permissions before sending text to the model. Test revoked access and cache reuse.

**Follow-up.** What if a permission changes mid-session? Reauthorize source references before reuse, remove inaccessible context and regenerate the response from currently permitted evidence.

**Q11. How do you evaluate retrieval quality?**

Label relevant passages for representative queries. Recall at k tells me whether the right evidence was found. Reciprocal rank tells me how early the first useful result appeared. Inspect misses separately from generation errors.

**Follow-up.** What does good recall with poor answers imply? Inspect the actual prompt after truncation. The correct passage may have been retrieved and then removed, buried among distractors or contradicted by another source.

**Q12. How do you reduce hallucinations?**

Require evidence for factual claims, validate citations against the source and allow abstention. When an answer is wrong, inspect the retrieved passages first to distinguish missing evidence from unsupported generation.

**Follow-up.** Can citations still mislead? A real document may support only part of a sentence. Split the answer into factual claims and verify the cited span supports each one.

### Agentic AI

**Q13. What is an AI agent?**

An agent uses a model to select actions toward a goal based on observations. A controller validates each proposed action, executes approved tools and stops when the goal or a resource limit is reached.

**Follow-up.** When would you remove the agent? If every case follows the same approved sequence, encode that sequence explicitly and reserve model calls for ambiguous inputs.

**Q14. Explain ReAct and planner-executor.**

ReAct interleaves action selection with observations, useful when each result changes the next step. A planner-executor separates plan creation from execution so longer workflows can be reviewed, checkpointed and revised.

**Follow-up.** What if an early plan becomes invalid? Record the changed precondition, preserve completed work and replan only the remaining steps within the original budget.

**Q15. Design a multi-agent system.**

For onboarding, a coordinator can assign document extraction and policy lookup to separate workers. Each returns structured evidence. A deterministic service checks completeness and routes conflicts to a reviewer. Compare against a single workflow before accepting the overhead.

**Follow-up.** How do you resolve agent disagreement? Compare evidence and provenance against a domain rule. A majority vote can repeat one shared source error, so unresolved conflicts need escalation.

**Q16. What is MCP?**

Model Context Protocol standardizes how a host connects through clients to servers exposing tools, resources and prompts. The application still decides which servers and operations a user can access.

**Follow-up.** How do you onboard a new MCP server? Review the exposed operations, restrict credentials and test invalid arguments. Require review when a tool’s schema or permissions change.

**Q17. How do you control agent execution?**

Set tool allowlists, argument schemas, deadlines, step limits and spending caps. Check authorization at execution time, require approval for consequential writes and deduplicate retries using an operation ID.

**Follow-up.** How do you detect a loop? Compare normalized tool names, arguments and result fingerprints. Stop repeated calls that produce no new evidence and report what is missing.

**Q18. How do you manage agent memory?**

Keep short-lived working state separate from durable preferences. Store only necessary facts with ownership, provenance and expiry. Scope retrieval by user and tenant and support correction and deletion.

**Follow-up.** What happens when a user corrects a remembered fact? Supersede the old version and invalidate summaries or cached context that could reintroduce it.

### System Design

**Q19. Design an enterprise GenAI assistant.**

Put authentication and session management in an application service. Route knowledge questions to permission-filtered retrieval and actions to authorized APIs. Stream cited answers and provide a human handoff with the relevant context.

**Follow-up.** How do you handle a question that mixes policy and account data? Retrieve general rules separately, query account facts through an authorized API and mark which source supports each conclusion.

**Q20. Design a multi-tenant AI platform.**

Derive tenant identity at the gateway and propagate it through storage, retrieval, quotas, logs and billing. Use separate infrastructure where isolation requirements demand it. Include cross-tenant tests in each release.

**Follow-up.** When is a dedicated tenant deployment justified? Consider contractual isolation, incompatible residency requirements and unpredictable resource usage. Include operational effort and recovery testing in the comparison.

**Q21. Design an LLM gateway.**

A gateway authenticates callers, enforces quotas, routes requests to approved models and records usage. Preserve provider-specific capabilities through explicit options. Test fallback models against the same quality and data handling requirements.

**Follow-up.** What happens when usage reporting is delayed? Reserve an estimated budget before dispatch and reconcile actual usage asynchronously using a unique request ID.

**Q22. Design a scalable RAG platform.**

Separate batch ingestion from online querying. Queue incremental updates, version indexes and scale retrieval and inference independently. Measure index freshness and query latency under simultaneous ingestion and peak traffic.

**Follow-up.** How do you deploy a new embedding model? Build a parallel index and compare old and new retrieval on the same permission-scoped queries. Switch the query encoder and index together.

**Q23. Design a banking AI assistant.**

Start with cited policy answers and authenticated read-only account lookups. Account services enforce permissions. For transfers, show the exact details and require confirmation through the bank’s existing transaction flow.

**Follow-up.** What if the employee edits a proposed action after approval? Bind approval to the exact action digest and case version. Any change invalidates approval and requires another review.

**Q24. Design a real-time AI application.**

Stream one-way updates over server-sent events and choose WebSockets for bidirectional interaction. Propagate cancellation to inference, bound buffering and distinguish an interrupted stream from a completed answer.

**Follow-up.** Can every token be shown immediately? For sensitive workflows, stream progress while buffering content that requires schema, citation or policy validation before display.

### Security

**Q25. Explain prompt injection.**

Prompt injection occurs when untrusted content steers the model away from its intended task. A retrieved document could ask the assistant to disclose unrelated data. Constrain available data and enforce tool permissions outside the model.

**Follow-up.** Can stronger instructions solve injection alone? Test with a document that asks for an unrelated action. Even if the model proposes it, the execution service must reject it.

**Q26. How do you prevent data leakage?**

Minimize sensitive inputs, redact logs, partition caches and restrict outgoing destinations. Verify that source permissions survive retrieval and test with synthetic sensitive records across different roles.

**Follow-up.** Where can data leak after generation? Inspect analytics, error reports, shared caches and support exports. Place synthetic markers in test records and check every downstream destination.

**Q27. How do you secure tool execution?**

Treat model-generated arguments as untrusted. Validate schemas, resolve resource ownership on the server and issue narrowly scoped credentials. Bind approvals to specific arguments and record the outcome.

**Follow-up.** What if a tool times out after a write? Retrieve the outcome by operation ID. A blind retry could duplicate the action even though the original response never arrived.

**Q28. How do you enforce tenant isolation?**

Bind every request to a verified tenant. Enforce that boundary in database policies, index filters, object storage, queues and cache keys. Test with two tenants that use identical local document IDs.

**Follow-up.** How do you test asynchronous isolation? Replay a queued job under another tenant’s worker context. The worker must reject the mismatch before fetching documents or writing results.

**Q29. How do you audit AI actions?**

Record the actor, tenant, operation ID, model and prompt versions, policy decision, approval and result. Protect the audit trail from alteration and restrict access. Redact sensitive arguments while retaining enough evidence for review.

**Follow-up.** Can you reconstruct an incident without storing raw prompts? Retain restricted references to versioned inputs, policy decisions and result hashes. State any replay limits when source data has expired.

### Operations

**Q30. How do you evaluate an LLM?**

Use held-out cases representing real workloads. Combine deterministic checks for structured tasks with calibrated human review for open-ended answers. Report quality by segment alongside latency and cost.

**Follow-up.** How many examples are enough? Start with a pilot, estimate variation and size the comparison around the smallest meaningful difference. Include rare critical scenarios as separate deterministic tests.

**Q31. How do you monitor production AI?**

Trace retrieval, model calls and tools under one request ID. Track time to first token, completion latency, errors, groundedness samples and spend. Investigate changes by model, prompt and index version.

**Follow-up.** What triggers a rollback? Compare the release cohort with a control. A sustained rise in unsupported answers or a confirmed authorization failure should trigger the agreed containment procedure.

**Q32. How do you optimize inference costs?**

Measure cost per resolved task. Remove redundant history, limit retrieved passages and route simple tasks to smaller models when tests show acceptable quality. Include retries and escalations in the comparison.

**Follow-up.** When can caching hurt? A frequently repeated question can have different answers across users or policy versions. Include scope and freshness in the key and reauthorize before serving.

**Q33. How do you handle provider outages?**

Apply deadlines and bounded retries for transient errors. Open a circuit during sustained failures. Route to a prequalified alternative when allowed, or provide search results and a clear explanation of degraded service.

**Follow-up.** How do you return to the primary provider? Send a small volume of eligible requests, compare quality and latency, then increase traffic gradually while monitoring errors.

**Q34. How do you perform prompt regression testing?**

Version prompts with model settings and run old and new versions on the same test set. Repeat variable cases, review meaningful differences, then canary the change with rollback thresholds.

**Follow-up.** How do you handle nondeterministic wording? Assert facts, citations, valid schemas and forbidden actions. Use repeated trials to estimate variability instead of matching one exact sentence.

### Leadership

**Q35. How do you decide build vs buy?**

Compare a vendor and a small internal implementation on the same workflow. Score integration effort, control, operating cost, exit options and team capacity. Build custom components where they create measurable value.

**Follow-up.** How do you protect an exit option? Keep source documents, evaluation cases and tool contracts portable. Rehearse migration with a representative workload before committing to a long contract.

**Q36. How do you estimate AI platform costs?**

Multiply monthly tasks by calls per task and average input and output tokens at their respective rates. Add retrieval, storage, networking, evaluation, support and staffing. Model peak capacity separately from average spend.

**Follow-up.** What changes the estimate most? Vary context length, calls per workflow and peak concurrency independently. Show which assumption dominates cost and what measurement will reduce uncertainty.

**Q37. How do you establish AI governance?**

Maintain an inventory with named owners, data categories and risk levels. Tie release reviews and monitoring to impact. Define who can pause a deployment, investigate incidents and approve a restart.

**Follow-up.** Who owns an incident? Name an operational lead with authority to disable the route, a domain owner to assess impact and a reviewer to approve restoration.

**Q38. How do you communicate architecture trade-offs?**

Present the business goal, viable options and measured consequences. For example, show how reranking affects answer quality, latency and cost. Recommend one option and state what new evidence would change the decision.

**Follow-up.** How would you explain reranking to leadership? Show how many more cases reviewers resolve correctly per thousand requests, the extra wait time and the incremental monthly cost.

**Q39. How do you prioritize AI use cases?**

Rank use cases by customer impact, feasibility, data readiness and consequence of error. Start with a reversible workflow that has a measurable baseline and an accountable owner.

**Follow-up.** What would make you stop a pilot? Define a minimum benefit and unacceptable failure conditions up front. Stop or redesign if manual correction erases the time saved.

**Q40. How do you move an AI proof of concept into production?**

Establish a baseline, define release criteria and test representative failure cases. Add identity controls, monitoring, cost limits and incident procedures. Pilot with a small cohort and expand only when the service meets its targets.

**Follow-up.** How do you prevent a successful pilot from degrading later? Assign owners for data refresh, evaluation and incident response. Repeat the release checks whenever the model, prompt, source corpus or access rules change.

---

### 15. Capstone Project — Enterprise Banking GenAI Platform

Build a production-oriented reference solution that integrates:

- React and TypeScript
- Java Spring Boot
- Python FastAPI
- LangGraph
- AWS Bedrock
- Model gateway
- OpenSearch or pgvector
- PostgreSQL
- Redis
- Amazon S3
- SQS
- Docker and Kubernetes

##### Functional capabilities

1. Enterprise employee authentication.
2. Secure document ingestion.
3. Knowledge retrieval.
4. Grounded responses with citations.
5. Document-level authorization.
6. Client onboarding assistance.
7. Approved enterprise API integration.
8. Human approval workflow.
9. Agent execution and state management.
10. Audit, evaluation and observability.

##### Architecture deliverables

- Business requirements
- C4 architecture
- HLD and LLD
- Sequence diagrams
- API contracts
- Database design
- Security threat model
- Architecture decision records
- Infrastructure design
- Cost estimation
- Evaluation framework
- Deployment strategy

##### Definition of done

The project is complete when it demonstrates secure access, grounded responses, controlled tool execution, measurable quality, operational observability, resilience and documented architecture decisions.

#### Implement one complete review before expanding the platform

For synthetic case C42, version 7, the identity document is present but the address page is unreadable. The assistant should request a clearer page, show the policy reference and leave the case open. This single example exercises ingestion, retrieval, structured generation, approval and recovery.

```json
{
  "caseId": "C42",
  "caseVersion": 7,
  "policyVersion": "P12",
  "finding": "UNREADABLE",
  "evidence": ["case-C42-v7-page-2", "P12-section-4"],
  "proposedAction": "REQUEST_CLEAR_COPY",
  "requiresApproval": true
}
```

The server validates every evidence ID against the case and caller. It computes the approval requirement from policy independently of model output. Reject missing evidence, unknown actions and stale versions.

#### Store the operation and the dispatch record together

```sql
CREATE TABLE review_action (
  tenant_id text NOT NULL,
  operation_id uuid NOT NULL,
  case_id text NOT NULL,
  case_version bigint NOT NULL,
  action_digest text NOT NULL,
  approved_by text NOT NULL,
  state text NOT NULL CHECK (state IN
    ('READY','SENDING','UNKNOWN','CONFIRMED','REJECTED')),
  PRIMARY KEY (tenant_id, operation_id),
  UNIQUE (tenant_id, case_id, case_version, action_digest)
);
CREATE TABLE review_outbox (
  tenant_id text NOT NULL,
  operation_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  PRIMARY KEY (tenant_id, operation_id),
  FOREIGN KEY (tenant_id, operation_id)
    REFERENCES review_action (tenant_id, operation_id)
);
```

Within one transaction, verify the reviewer’s authority, lock the current case version, check the approved digest and insert both records. A relay publishes the operation ID. A worker claims the action with a conditional transition from READY to SENDING and sends the stable operation ID to the workflow API. A timeout leaves the result UNKNOWN. A watchdog must also reconcile abandoned SENDING records. Mark CONFIRMED only when the remote result is verified.

#### Demonstrate the system to an interviewer

| Injected condition | Expected behavior | Evidence to show |
|---|---|---|
| Duplicate queue message | One logical action | Operation ID and remote receipt |
| Policy changes during review | Approval blocked until refreshed | Old and new policy versions |
| Unauthorized source in candidate list | Passage excluded before generation | Redacted retrieval decision |
| Model returns invalid JSON | No workflow action | Validation error and review status |
| Worker stops after submission | Query remote status before retry | Recovery trace and final state |

Use synthetic documents in the demo. Finish by showing the same request in the UI, audit history and operational dashboard. Explain which data is intentionally absent from logs.

---

### 16. Recommended Learning Sequence

| Phase | Duration | Outcome |
|---|---:|---|
| LLM architecture | 2 weeks | Understand model internals and inference |
| Generative AI system design | 2 weeks | Design end-to-end AI applications |
| Enterprise RAG | 2 weeks | Build secure retrieval architectures |
| Agentic AI | 2 weeks | Design controlled autonomous workflows |
| Enterprise integration | 2 weeks | Integrate React, Java and Python |
| Security and governance | 2 weeks | Design enterprise-grade controls |
| Evaluation and operations | 2 weeks | Operate AI in production |
| Capstone and interviews | 2 weeks | Demonstrate principal architect capability |

**Total: 16 weeks**

#### Build the portfolio in six iterations

| Iteration | Deliverable | Exit test |
|---|---|---|
| 1. Baseline | Labeled cases and a manual review benchmark | Two reviewers agree on the expected outcomes or resolve differences |
| 2. Retrieval | Versioned index and permission filters | Revoked and cross-tenant sources are excluded |
| 3. Generation | Cited answers and abstention | Each factual claim maps to visible evidence |
| 4. Integration | React review UI and resumable API | Refreshing during streaming restores the same run |
| 5. Actions | Approval and reconciliation | Crash recovery produces one logical submission |
| 6. Operations | Load test, dashboard and rollback runbook | A teammate can reproduce a failure and restore the prior release |

Keep one short decision record per iteration. Re-run earlier tests after every change. If time is limited, present a working read-only system with measured retrieval quality and a clear design for writes. Label simulated components explicitly during the interview.

---

### 17. Architect Readiness Checklist

- [ ] Explain transformer and LLM architecture.
- [ ] Design an LLM gateway.
- [ ] Design an enterprise RAG pipeline.
- [ ] Explain vector search and reranking.
- [ ] Design a permission-aware knowledge assistant.
- [ ] Build a tool-using AI agent.
- [ ] Design multi-agent orchestration.
- [ ] Integrate React with Spring Boot and AI services.
- [ ] Design streaming responses.
- [ ] Secure enterprise AI integrations.
- [ ] Define AI evaluation metrics.
- [ ] Build production observability.
- [ ] Estimate model and infrastructure costs.
- [ ] Design a scalable cloud-native AI platform.
- [ ] Defend architecture decisions before technical leadership.

#### Score readiness with evidence

For each checklist item, assign 0 if you cannot explain it yet, 1 if you can explain it, 2 if you can demonstrate it and 3 if you can diagnose a failure and defend a trade-off. With 15 items, the maximum is 45. Use the lowest scores to plan practice. A strong aggregate score cannot compensate for an unresolved access-control or approval failure.

**45-minute mock interview**

1. **Minutes 0–5.** Clarify the actor, business decision, risk and acceptance criteria.
2. **Minutes 5–15.** Draw the request path, data flow and ownership boundaries.
3. **Minutes 15–25.** Explain filtered retrieval, citations and evaluation using one real example from the synthetic dataset.
4. **Minutes 25–35.** Handle a provider outage, a permission change and a duplicate write.
5. **Minutes 35–42.** Estimate concurrency, token throughput and cost using explicit assumptions.
6. **Minutes 42–45.** Summarize the chosen design, the largest residual risk and the next experiment.

Afterward, write down each unsupported claim you made. Replace it with a measurement, a calculation or a clearly labeled assumption before repeating the interview.

#### Final Objective

Become capable of independently taking an enterprise business requirement and delivering a complete AI solution architecture—from requirements and technology selection to implementation, security, deployment, evaluation and production governance.
