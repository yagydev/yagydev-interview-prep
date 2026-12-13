---
title: Story: compliance reconciliation with hybrid RAG
group: Your project stories
summary: A US finance and compliance platform that reconciles political donations declared by citizens against what parties report. Millions of PDFs, hybrid RAG, a human in the loop.
---

### The setting

A US-based finance and compliance product. Compliance means following rules, laws, policies and guidelines. Several product teams worked on separate modules, each team of about 8 to 10 people. Features included donation tracking (manual and automatic), reconciliation (manual and automatic), notifications, search, and reporting. Roles: compliance officer, admin, employee. Around a million users overall.

Citizens and company employees donate to political parties, for tax benefit and civic reasons. The platform checks whether what a person declared matches what the party or the federal commission reports, and acts on any mismatch.

### The problem

Compliance officers did this by hand. They collected data from parties and the commission as text and PDFs, opened the portal, read the documents, and raised a concern when amounts or dates did not match.

| | Before (baseline) | Target |
| --- | --- | --- |
| Time per document | 1 to 2 weeks | 40 to 60 percent less |
| Cost per document | about $70 to $100 | about $30 to $50 |
| Accuracy | about 60 to 70 percent, hurt by duplicates | duplicates down about 90 to 95 percent |

*How we knew the baseline:* it came from the client, backed by customer feedback, monitoring and observability data. (Use your own figures in an interview; these are the numbers from the original notes.)

### Why RAG, and not something simpler

First we looked at the legacy app and tried to improve it, but it was heavy on manual work. The data was the deciding factor:

- Unstructured: headers, sections, amounts, and sometimes images (donation receipts with employee details and dates).
- Arrived as PDFs in blob storage from the federal commission.
- Private and compliance-related.
- Changing often: new versions, unique IDs, old documents marked inactive and cleaned up on a schedule.

So the answer needed grounded text from the right document, with a source, which is what RAG gives. A fixed-rule engine could not read free-form PDFs.

### Scale that shaped the design

- 500+ tenant organisations, around 10,000 compliance officers.
- About 40 to 50 thousand queries on a busy day, and 3 to 5 thousand document changes a day across tenants (new, updated, deleted). The original notes are unclear on how the queries split across officers, so confirm your own figures before quoting them.
- **Peak around 2 lakh requests per hour during election time.** That number is why caching, queues and autoscaling were designed in, not added later.

### Architecture

- **Offline ingestion:** millions of PDFs (text, images, charts) stored in cloud storage, parsed, semantically chunked, enriched with metadata (tenant, version, active flag), embedded, indexed.
- **Online query:** an officer asks; hybrid retrieval returns matched or mismatched evidence with citations.
- **Edge:** API gateway for validation, authentication and authorisation (RBAC plus attribute-based rules), then load balancing in front of containers on Kubernetes.
- **Events:** a queue (Kafka or Service Bus) so ingestion bursts do not hurt query latency.
- **Resilience:** retries with backoff and jitter, timeouts, circuit breakers, fallbacks.
- **Security and operations:** identity provider, secrets in a vault, tenant isolation, logs and metrics in a monitoring suite.
- **Human in the loop:** the compliance officer makes the final call; the system prepares the evidence.

### An agent on top: observe, decide, act

An observability agent reads logs, decides, acts and reports. Example: when about 20 errors appear in the monitoring tool, the agent posts to chat, uses a calendar tool to book a meeting with the right owners, and the whole thing runs through MCP tools. A second long-running example: a scheduler-driven agent that finds users with no contribution in the last 30 days and prepares a follow-up.

### Stack, as listed in the project notes

RAG, generative AI and agentic AI, LLMs, Azure AI Search, Azure AI Foundry, Azure OpenAI, Azure Entra ID, AI evaluation and AI observability, security and monitoring, Azure Functions, Azure Storage, Key Vault, a vector database, event-driven architecture and microservices.

### More design detail from the notes

- **Why a vector database and semantic chunking:** unstructured content with headers, sections, amounts and images does not split cleanly by size; chunk by meaning and structure.
- **Load balancing options considered:** one or several load balancers, with metric-weighted, equal or IP-hash routing.
- **Queue choices:** Kafka or a cloud service bus for event-driven ingestion.
- **Resilience set:** retry, jitter, timeout, circuit breaker, fallback.
- **Online vs offline:** offline ingestion prepares the data; online ingestion and search is the officer's query, returning whether the donation matched.
- **Proof of concept:** the work was a PoC plus end-to-end development.
- **Charts, images, videos and diagrams** next to text are treated as **unstructured or semi-structured** content, which is another reason for semantic chunking.
- **How to justify RAG and agents in an answer:** cover **latency** and **reduction of manual effort**.
- **Agent scenarios to mention:** (1) when a pull request fails its tests, an agent reads the failure and the code-quality scan and proposes fixes; (2) the 20-errors-in-monitoring example above; (3) a long-running scheduled agent that finds users with no activity in 30 days; you define the agent's goal and run it on a scheduler.

### Questions to rehearse from this story

- Why RAG, and what did you reject? (Rules engine, search only, fine-tuning.)
- Why hybrid retrieval? (Exact amounts, IDs and names need keyword match; paraphrased text needs vectors.)
- How do you keep deleted or superseded documents out of answers? (Versions, active flag, filtered retrieval, scheduled clean-up.)
- How do you handle a 10x election-time peak? (Queue, cache, autoscale, rate limit per tenant, graceful degradation.)
- How did you prove it worked? (Golden set, reviewer agreement, time and cost per document.)

Related chapters: [RAG ingestion](/book/2-rag-ingestion-pipeline), [three planes](/book/3-rag-reference-architecture-three-planes), [resilience](/book/9-genai-system-design-resilience).
