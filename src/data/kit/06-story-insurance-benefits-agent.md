---
title: Story: insurance member benefits agent
group: Your project stories
summary: A US insurer's benefits portal for about 2 million members. Hybrid RAG over policy documents plus a tool-calling agent for eligibility, dates and provider search.
---

### The setting

A US life and employee-benefits insurer. A large programme (one product area alone had around 60 people) providing a central digital platform for insurance and benefit products across their lifecycle: membership and policy administration, claims, reporting, broker and admin operations.

Products: dental, vision, critical illness, accident, life, cancer, long and short-term disability, mental wellness.

Roles: customer, admin, broker, customer-support agent, relationship manager.

**Goal:** a smooth start for new members, easy claims, and easy support.

### The two AI pieces

**1. Policy question answering (hybrid RAG).** Policy documents are loaded offline. Online, a member or a broker asks about benefits, coverage, plan or eligibility, and gets an answer grounded in the policy text with the clause cited.

**2. The Member Benefits Agent.** One agent, several narrow tools:

| Tool | What it does |
| --- | --- |
| Get member benefits | Lists active benefits across all product lines |
| Check eligibility | Rule-based check for a product and a member |
| Get benefit dates | Effective and end dates |
| Get dependent benefits | Coverage for spouse and children |
| Find dental provider / Find vision provider | Network search by location |
| Search policy / coverage | RAG over policy documents |

**Scale:** about 2 million members and roughly **70 to 80 thousand queries a day**. That is about one query a second on average, with peaks several times higher around enrolment season. The design implication: a gateway with rate limits, caching of repeated questions, a cheap model for routing and a stronger one only for hard answers.

### A second agent problem: legacy code upgrade

The same programme had a legacy-code problem: a new version of the application had to be built. The approach: an **agent orchestrator** that observes the legacy code, evaluates dependencies, gathers requirements from the user stories, and performs the core development with a **human in the loop.** The full design is on the [legacy migration orchestrator](/kit/07-story-legacy-migration-orchestrator) page.

The stack in the notes: RAG, generative and agentic AI, LLMs, Azure AI Search, Azure AI Foundry, Azure OpenAI, Azure Entra ID, AI evaluation and observability, security and monitoring, Azure Functions, Azure Storage, Key Vault, a vector database and event-driven architecture. The work was a **PoC plus end-to-end development.**

### Design choices worth defending

- **Tools are narrow and read-only** for benefits and dates. Anything that changes a record is a separate tool behind approval.
- **Rules stay in code.** Eligibility is a deterministic check, not something the model guesses. The model decides *which* tool to call and explains the result.
- **Grounding:** policy answers must quote the document; if nothing relevant is found, the assistant says so and offers a human.
- **Access control:** a broker sees their clients only; a member sees only their own record. The check happens in the tool, not in the prompt.
- **Privacy:** member data is sensitive. Redact before logging, keep the model's context minimal, never put one member's data in a shared cache.

### Questions to rehearse

- Why an agent instead of a menu of forms? (Members phrase things in many ways; the agent maps them to the right tool.)
- How do you stop wrong coverage answers? (Deterministic tools for facts, RAG with citations for policy text, a refusal when unsure.)
- How do you test it? (A golden set per product line, plus tool-call accuracy and refusal rate.)
- What was the cost lever? (Routing, caching, short prompts, limiting retrieved context.)

Related: [LLM application architecture](/book/32-llm-application-architecture), [evaluation](/book/37-evaluation-in-practice).
