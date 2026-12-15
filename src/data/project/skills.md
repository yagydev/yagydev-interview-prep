### Skills by area

| Area | Used |
|---|---|
| GenAI and agents | LangGraph, LangChain, LangSmith, MCP, tool calling, Claude Code skills and sub-agents, human-in-the-loop |
| RAG and retrieval | Titan embeddings, pgvector (HNSW), Pinecone, hybrid BM25 + dense, Cohere rerank, chunking, semantic caching |
| Evaluation and guardrails | RAGAS, LLM-as-judge, golden datasets, prompt regression, injection defense, PII redaction |
| Backend and events | FastAPI, Java and Spring Boot, Node and NestJS, Kafka, CQRS, Saga, Outbox, OAuth2/JWT |
| Cloud and DevOps | Bedrock, ECS Fargate, Lambda, EventBridge, Aurora PostgreSQL, S3, Docker, Kubernetes, Terraform, CI/CD |
| Frontend | React, Next.js, Angular, TypeScript, SSE |

### Where each skill was used, and why

| Skill | Used in | Why |
|---|---|---|
| Embeddings + pgvector | Procurement assistant | Match plain-language requests to categories by meaning; data already in PostgreSQL |
| HNSW index | Procurement assistant | Sub-second search instead of full scans |
| LLM-as-judge | Assistant and eval gates | Similar is not the same as right |
| FastAPI + SSE | Assistant API | Async API and streaming, so users see progress |
| Lambda + EventBridge | Nightly ingestion | Scheduled, serverless data refresh |
| Claude Code sub-agents | UI migration | Split analysis, transform and validation into specialist skills |
| LangGraph | Multi-agent platform | Supervisor, shared state, retries, approval gates |
| Kafka | Agent console | Stream each agent step to the UI |
