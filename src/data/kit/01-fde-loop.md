---
title: The FDE interview loop
group: FDE interview (Microsoft style)
summary: A Forward Deployed Engineer is judged as an engineer, an architect and a customer partner at once. Know the rounds, what each tests, and where to spend your prep time.
---

### The positioning in one line

**Business problem → discovery → architecture → prototype → build → production → measurable outcome.** Every answer should travel along that line. Interviewers are not checking how many tools you know; they are checking that you can walk into a messy customer situation and finish the job.

### What is being evaluated

| Area | What you must show |
| --- | --- |
| Engineering | You personally build, debug, integrate and productionise. |
| AI / GenAI | LLMs, RAG, agents, evaluation, guardrails, cost and latency, in production terms. |
| Architecture | Scalable, secure, observable designs with the trade-offs said out loud. |
| Customer | You find the real problem before choosing a technology. |
| Problem solving | You turn incomplete requirements into an executable plan. |
| Communication | The same solution explained to engineers, product leaders and executives. |
| Ownership | What *you* owned, from discovery to adoption. Say "I", then credit the team. |
| Execution | PoC to reliable production, not a demo that stops. |
| Leadership | Influence and mentoring without formal authority. |
| Business impact | At least two outcomes with numbers. |

### The likely loop

The order changes by team and country, so ask the recruiter for the exact stages, whether coding is algorithmic or practical, and whether there is a customer-scenario round.

1. **Recruiter screen:** motivation, fit, logistics. Prepare "Why FDE?" and "Why this company?".
2. **Hiring manager and project deep dive:** they pick claims from your résumé and keep drilling.
3. **Practical coding:** Python, APIs, data handling, retries, debugging, a little DSA.
4. **AI / GenAI deep dive:** LLM basics, RAG, agents, evaluation, security, cost.
5. **Cloud and system design:** an enterprise GenAI design on Azure (or the client's cloud).
6. **Customer scenario:** an ambiguous request; do they discover before they design?
7. **Behavioural and leadership:** ownership, conflict, failure, mentoring, influence.

### Where to spend your time

| Area | Share | Covers |
| --- | --- | --- |
| FDE fundamentals | 15% | FDE vs engineer or consultant, discovery, ambiguity, PoC to production |
| AI / GenAI | 25% | LLMs, RAG, agents, MCP, evaluation, guardrails, security, cost, latency |
| System design | 20% | Cloud, microservices, queues, Kubernetes, scale, security, observability |
| Practical coding | 15% | Python, APIs, JSON, async, large files, debugging, DSA basics |
| Customer scenarios | 15% | Stakeholders, objections, scope changes, escalations, adoption |
| Behavioural | 10% | STAR stories with a "what I learned" ending |

> Do not try to prove you know 50 technologies. Prove five things: I understand the customer problem, I can design it, I can build it, I can deploy and troubleshoot it, and I can explain it to engineers and executives.

### The project deep dive: be ready for the drill-down

If your résumé says "implemented RAG", expect this chain, one question after another:

- What business problem needed RAG, and why not fine-tuning or plain search?
- Ingestion pipeline, chunking strategy, chunk size and overlap, and why?
- Embedding model and vector or search platform, and why?
- Vector, keyword or hybrid retrieval? Was there reranking?
- How did you handle weak evidence and hallucination?
- How did you evaluate retrieval and answers separately?
- Guardrails, PII, access control? Latency and cost limits? Production monitoring?
- **What did you personally design, build or own?**

Every technology on your résumé needs one real example, one decision, one trade-off and one outcome. If you cannot give those, remove it from the résumé.

### Where this book helps

Chapters [2](/book/2-rag-ingestion-pipeline), [3](/book/3-rag-reference-architecture-three-planes), [6](/book/6-fde-client-engagement-playbook), [7](/book/7-llm-evaluation-guardrails) and [9](/book/9-genai-system-design-resilience) cover the technical half. The next page covers the customer half.
