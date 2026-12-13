---
title: Build: banking loan intelligence (multi-agent decision support)
group: Hands-on projects
summary: A credit officer's assistant that combines document RAG, SQL, calculators and external tools through a multi-agent graph, with security, evaluation and observability. It supports the decision; it never makes it.
---

### The problem

When a customer applies for a loan, the information is scattered: PDFs, tables, bank transactions, databases, policies and external systems. The credit officer has to check everything by hand, which is slow and error-prone.

### The objective

An assistant that gathers the evidence and produces a **preliminary credit assessment with sources**. The system chooses where to look: the document index, the database, an external API or a specialised agent or tool.

> **It never approves or rejects a loan.** It is decision support for the credit officer. Say this early in any interview about it.

### Stack

LangGraph for multi-agent orchestration, LangChain for model, retrieval and tool integration, a vector store (Qdrant) for financial PDFs, a document parser for text, tables and images, PostgreSQL for customer, loan and transaction data, calculator and Python tools for financial maths, Redis for semantic and application caching, a local model runtime plus guardrails, JWT and RBAC for security, LangSmith, OpenTelemetry, Prometheus and Grafana for observability, Docker for deployment.

### Five days

The first two days are written up in detail in the original plan; days 3 to 5 are the planned scope, built from the stack above.

| Day | Focus |
| --- | --- |
| 1 | Foundation: environment, Docker Compose for the three data services, schema, synthetic customers and documents, **ingestion** (validation, PDF text, **table extraction**, scanned pages, metadata, normalisation, structure-aware chunking), embeddings, vector index |
| 2 | **RAG plus tools plus database plus API:** SQL for structured facts, a financial data service, calculators (EMI, total repayment, total interest, debt-to-income, disposable income) with unit tests, then turn functions into LLM tools |
| 3 | **Multi-agent graph:** a supervisor, a document agent, a data agent, a calculation agent, shared state, routing and handoffs |
| 4 | **Production concerns:** caching, inference efficiency, generation settings, failure handling |
| 5 | **Security, evaluation, observability, deployment** |

### Design points that impress

- **SQL vs RAG:** facts that live in tables (income, EMI) come from SQL; narrative and policy come from documents. The router must know the difference.
- **Calculations are code, not language.** The model calls a calculator tool; it never does arithmetic in its head.
- **Table-aware chunking:** a balance sheet row split in half is useless. Keep headers with rows.
- **Evidence-backed output:** each statement in the assessment points to a page, a table or a database record.
- **Security:** JWT and role-based access, document-level permissions, and prompt-injection defence for text inside uploaded documents (treat it as data, never as instructions).
- **Caching:** semantic cache for repeated policy questions; never cache one customer's data for another.
- **Evaluation:** RAG metrics for retrieval and answers, plus agent metrics (right tool chosen, right order, task success).

### Likely questions

Why multiple agents and not one? (Different tools and prompts, parallel work, easier testing; and the honest cost.) How do you keep a customer's data away from another officer? How do you test a credit assessment? What happens when the database is down? Where is a human required?

Related: [LLM application architecture](/book/32-llm-application-architecture), [LangGraph](/book/33-langchain-langgraph-and-langsmith), [embeddings and hybrid search](/book/36-embeddings-hybrid-search-and-vector-databases).
