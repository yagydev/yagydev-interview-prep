---
title: Build: HR policy assistant (RAG on Azure)
group: Hands-on projects
summary: A four-day build of a grounded, cited HR policy Q&A: ingestion, hybrid retrieval, answer generation with citations, then a UI, tests, evaluation and production hardening.
---

### What it is

A question-answering assistant over HR policy PDFs. It answers only from approved documents, shows its sources, and says "I don't know" when the policy does not cover the question. A small project, but it touches every production concern, which makes it ideal for a live demo and for "walk me through your RAG".

**Goals:** a reliable knowledge base; retrieve before generating; grounded answers with citations; refuse unsupported answers; authentication and authorisation; tests and evaluation; observability; production-oriented deployment.

### Stack

Python and FastAPI backend, `pypdf` for text extraction, Azure OpenAI for embeddings (`text-embedding-3-small`, 1536 dimensions) and the chat model, Azure AI Search with an HNSW vector index, Azure Blob Storage, a React front end, Microsoft Entra ID for sign-in, `pytest`, Docker and GitHub Actions.

### The four days

| Day | Outcome | What gets built |
| --- | --- | --- |
| 1: data ready | Policies searchable | Project and Git setup, cloud resources, PDF loading, cleaning, chunking, embeddings, search index, upload, logging, unit and integration tests |
| 2: retrieve | Right chunks come back | Keyword, vector and **hybrid** search; a retrieval service; reranking; metadata filters |
| 3: generate | Grounded answers | Context builder, grounded prompt, answer generation, **citation validation**, no-answer behaviour |
| 4: productionise | A real app | React chat UI, `/api/chat`, auth, evaluation set and results, logging and monitoring, Docker, README and architecture notes |

Day 1 checkpoint from the original build: 5 policy documents, 20 pages, 20 chunks, 20 embeddings of 1536 dimensions, 20 search documents.

### The architecture

```
PDFs -> ingestion -> chunking -> embeddings -> Azure AI Search
User -> React UI -> FastAPI /api/chat -> hybrid retrieval -> rerank
     -> context builder -> grounded prompt -> model -> citation check -> answer + sources
```

### Decisions you should be able to defend

- **Why RAG instead of fine-tuning:** policies change; RAG updates by re-indexing, and it can cite.
- **Why hybrid:** policy names and clause numbers need keywords; paraphrased questions need vectors.
- **Chunking:** by policy section, with page and heading kept as metadata, so a citation can point to the exact place.
- **Why a no-answer path:** a confident wrong answer about leave or pay is worse than "ask HR".
- **Secrets:** a `.env` file for local use, never committed; a `.env.example` documents what is needed; the cloud uses a vault and managed identity.

### Test and evaluate

Unit tests for chunking and parsing, integration tests against the search service, a golden set of 30 to 100 questions with expected sources, and two scores kept separate: **retrieval** (recall at k, rank) and **answer** (faithfulness, correctness, refusal when it should refuse).

### Interview questions this answers

What does your ingestion do when a policy is updated or removed? How do you stop an answer that is not in the documents? How do you pick top-k and chunk size? What breaks first at ten times the traffic?

Related: [RAG ingestion](/book/2-rag-ingestion-pipeline), [embeddings and hybrid search](/book/36-embeddings-hybrid-search-and-vector-databases), [evaluation in practice](/book/37-evaluation-in-practice).
