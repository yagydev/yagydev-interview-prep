---
title: Answer frameworks, customer scenario and 7-day plan
group: FDE interview (Microsoft style)
summary: Three reusable answer shapes (design, project, behavioural), the "chatbot over 10 million documents" scenario worked through, practice questions and a 7-day revision plan.
---

### Framework 1: technical design

**Discover → Define → Design → Trade-offs → Production**

1. **Discover:** users, the problem, constraints, data, security, the current process.
2. **Define:** functional and non-functional requirements, and the success metrics.
3. **Design:** high-level picture first, then key components and data flow.
4. **Trade-offs:** alternatives, and what each costs in latency, money and reliability.
5. **Production:** security, observability, testing, deployment, failure, cost, adoption.

### Framework 2: project deep dive

**Problem → Role → Decision → Build → Outcome**

Problem: what business problem existed. Role: what you personally owned. Decision: the two or three choices that mattered. Build: what you implemented and integrated. Outcome: numbers for performance, cost, effort or adoption.

### Framework 3: behavioural (STAR + Learning)

Keep Situation and Task short. Spend most of the time on **your** Action and the reasoning, then the Result with a number, then **what you changed afterwards**.

Prepare one story for each theme: ownership, ambiguity, conflict, failure, customer escalation, mentoring, influence without authority, a big architecture decision, a deliberate trade-off, and something you would now do differently.

### The scenario: "We want an AI chatbot over 10 million documents"

The trap is to say "I'll build RAG." Discover first.

1. **Problem:** what decision or task is slow today, and what happens now?
2. **Users:** who asks, and what do they do with the answer?
3. **Success:** quality, latency, adoption and the business metric (hours saved, cases closed).
4. **Data:** formats, volume, update rate, quality, duplicates.
5. **Security:** who may see which document, PII, compliance, data residency.
6. **Architecture:** only now propose search, RAG or agents.
7. **PoC:** a representative slice of the corpus with written success criteria. Make sure it is not a dead end.
8. **Evaluation:** retrieval quality, correctness, groundedness, latency, usefulness.
9. **Production:** security, monitoring, resilience, CI/CD, cost, who owns it.
10. **Adoption:** check that people actually use it and the business number moved.

What the interviewer is watching: do you clarify before proposing; can you politely challenge a wrong assumption; can you scope a PoC; can you balance speed with security; can you speak to both engineers and executives; do you drive adoption, not just hand over code?

### High-value practice questions

- Walk me through a customer problem you solved end to end.
- Tell me about a time the customer's requested solution was not the right one.
- Design a secure enterprise RAG platform for several departments.
- How do you enforce document-level access control in RAG?
- Design an agent that uses CRM, a knowledge base and ticketing safely. How do you protect it from prompt injection?
- When is a deterministic workflow better than an agent?
- How do you cut LLM cost a lot without hurting quality? How do you debug a sudden latency jump? How do you handle model throttling at peak?
- Design an event-driven system with Kafka and microservices. How do you set service boundaries? Where have you used idempotency?
- Explain eventual consistency to a non-technical stakeholder.
- Your most difficult production incident. A disagreement with a senior stakeholder.
- A two-week PoC is requested but the data is not ready. What goes into the PoC?
- How do you measure adoption of an AI product? What would make you stop a project after the PoC?

### 7-day revision plan

| Day | Focus |
| --- | --- |
| 1 | 60-second intro, "Why FDE?", "Why this company?", your three strongest project stories. Audit every résumé keyword. |
| 2 | LLM and RAG: embeddings, chunking, retrieval, reranking, evaluation, security, cost, latency. |
| 3 | Agents and safety: tool calling, MCP, memory, permissions, guardrails, prompt injection, human approval. |
| 4 | Cloud and system design: practise an enterprise RAG and an agent design out loud. |
| 5 | Coding: Python APIs, retries, async, JSON transforms, large files, debugging, DSA basics. |
| 6 | Customer scenarios and behavioural stories. |
| 7 | A timed mock of the whole loop: intro, project deep dive, coding, AI design, customer scenario, behavioural. |

> Final reminder: do not sound like someone who has used many tools. Sound like a senior engineer who can enter an ambiguous customer environment, find the right problem, make sound architecture calls, build with the team, handle production reality and deliver a measurable result.
