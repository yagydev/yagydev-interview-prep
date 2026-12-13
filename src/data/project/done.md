### 1. Procurement chat assistant (RAG)

Employees describe a purchase in plain language and are routed to the right procurement process.

- RAG with Amazon Titan embeddings (Bedrock) on Aurora PostgreSQL with pgvector. An HNSW index cut searches from about 25 s full scans to sub-second.
- LLM judge plus deterministic code rules: code owns question order, policy and final wording; the LLM interprets and judges.
- FastAPI on ECS Fargate with SSE streaming.
- Nightly Lambda and EventBridge ingestion: row hashing, refusal of empty loads, atomic index swap.
- Quality: 90% of first answers acceptable (108 of 120 test cases), 1,000+ unit tests, automatic evaluation on every deployment.

### 2. Agentic UI migration pipeline

Moves legacy React UIs (UI Toolkit, Material UI, Tuxedo) and Angular apps to the EXD design system without manual intervention, using Claude Code skills and sub-agents.

- One orchestrator plans Discover, Plan, Transform, Configure, Validate, Report, in two tiers: a repo baseline, then page-by-page conversion.
- Nine specialist sub-agents: legacy analysis, runtime audit, shared-UI mapping, fallback synthesis, code transformation, parity validation, theme compliance, challenge resolution, dependency planning.
- Parity, accessibility and token gates block the build and trigger automatic rollback.
- A knowledge-loop agent turns each accepted manual fix into a permanent automated check.

### 3. Multi-agent platform (LangGraph)

A supervisor agent splits work across research, retrieval, analysis and validation sub-agents, with tool calling, shared state, retries and human approval gates. 10,000+ executions a day.

### 4. RAG knowledge assistant

Used by 500+ analysts: hybrid BM25 + dense retrieval over Pinecone, Cohere reranking and cited answers. 92% retrieval precision, about 40% less research time.

### 5. Platform work

- Embedded with 6+ product teams: shared component library and integration patterns.
- Evaluation and guardrails as release gates: golden datasets, RAGAS, LLM-as-judge, prompt regression tests, LangSmith, injection checks.
- Latency and cost: semantic caching, prompt compression, streaming, per-task model selection.
- Agents connected through tool calling and MCP; Kafka events stream agent steps to a React/Next.js console over SSE.
- Playwright automation bot with self-healing selectors, approvals and audit logs.
