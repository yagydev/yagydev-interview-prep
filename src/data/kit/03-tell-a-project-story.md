---
title: How to tell a project story
group: Your project stories
summary: A checklist that turns "I worked on a RAG project" into a story an interviewer can probe for twenty minutes, plus the five stories in this section.
---

### Why stories decide the interview

For a senior role, most of the interview is your own projects. The interviewer picks a line from your résumé and keeps asking "why?" until they reach the edge of what you really did. A story that is organised in advance lets you stay calm at that edge.

### The checklist every story needs

1. **Domain and client type:** one line (for example, "US insurance, internal benefits portal").
2. **Team:** how many people, and which role was yours.
3. **Problem and baseline:** what was slow, costly or wrong, **with numbers** (time per case, cost per case, error rate).
4. **How you knew the baseline:** from client feedback, logs, monitoring, an audit. Interviewers ask this.
5. **Success metrics:** the target numbers, agreed before building.
6. **Why this approach:** the alternatives you considered and rejected (existing app, search, fine-tuning, a plain workflow).
7. **Scale:** users, queries per day, peak per hour, documents, tenants. These drive the architecture.
8. **Architecture:** gateway, services, queue, data stores, resilience, security, observability.
9. **Human in the loop:** where a person approves or corrects.
10. **Outcome:** what the numbers became, and what you would change now.

### Say "I" for your decisions

> "We built a RAG system" tells them nothing. "I chose hybrid retrieval because the documents contain exact policy IDs, and I measured it against vector-only on a 150-question golden set" tells them everything.

### Numbers: use them honestly

Targets and results are different things. Say "the target was a 40 to 60 percent cut in review time" if that was a target, and give the measured figure separately if you have one. If a number comes from the client, say so. If you cannot defend a number under two follow-up questions, do not use it.

### A client-safe habit

In public places, and often in interviews, describe the client by sector and region ("a US political-donation compliance platform") and do not name them, their repositories or their internal systems. Keep names for private conversations where you are allowed to share them.

### The stories in this section

- **Compliance reconciliation (RAG + human review):** the full end-to-end story with baseline, targets, scale and architecture.
- **E-commerce store locator and order agent:** hybrid RAG for stores, plus an agent that checks a late order and starts a refund.
- **Insurance member benefits agent:** a tool-calling agent for 2 million members, about 70 to 80 thousand queries a day.
- **Legacy migration orchestrator:** a multi-agent system that migrates JSP screens to React with human review. The application layer is worked through step by step.
- Then the four hands-on builds you can demo: an HR policy RAG (with a page of the concept notes behind it), a personal assistant agent, an MCP bug-to-story tool, and a banking credit assistant.
- Also in the kit: the case-study and role-play pages for client conversations, the LLM and Transformer question banks, and an 11-day study plan.
