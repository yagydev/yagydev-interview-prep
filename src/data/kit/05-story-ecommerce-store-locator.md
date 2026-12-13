---
title: Story: e-commerce store locator and order agent
group: Your project stories
summary: A European retailer with B2C and B2B journeys. Hybrid RAG finds stores from PDF lists; an agent checks a late order and starts a refund.
---

### The setting

A European e-commerce client selling two product brands, through physical stores and an online site. Two business models, B2C and B2B. Around 2 million users. Teams of 8 to 10 per product area.

Features: consumer and lead ingestion, order journey, payment journey (partial and full payment through several payment gateways), store locator, inventory management, a trial feature, and an **age-persona feature for GDPR compliance**.

**Goal:** onboard as many customers as possible and make the shopping journey smooth.

The payment journey used several providers (Adyen, Iris and Worldpay among them). The stack in the notes was RAG, generative and agentic AI, LLMs, Azure AI Search, Azure AI Foundry, Azure OpenAI, Azure Entra ID, AI evaluation and observability, security and monitoring, Azure Functions, Azure Storage, Key Vault, a vector database and event-driven architecture. The work was a **PoC plus end-to-end development.**

### Where RAG fits: the store locator

Stakeholders supplied long lists of stores per city and region as PDFs. That is awkward for a normal database load, so:

- **Offline ingestion:** parse the PDFs, chunk by store entry, attach city, region and opening details as metadata, embed and index.
- **Online search:** a customer types "stores near me open on Sunday" or a postcode. Hybrid retrieval combines exact fields (city, postcode) with meaning ("late-night shop").
- **Why hybrid:** exact keywords for place names and postcodes, vectors for natural language.

### Where an agent fits: the late order

The sentence the agent must handle (originally said in Hinglish): *"My order is late. Check it, and if delivery is not possible today, initiate a refund."* The agent is **multi-modal** in this project.

1. **Understand the goal:** check delivery status, then decide.
2. **Tool 1, order lookup:** read the order and carrier status (read-only).
3. **Decide:** if delivery today is impossible, the policy allows a refund.
4. **Tool 2, refund:** a write action. Needs the refund policy, an idempotency key (so a retry never refunds twice) and, above a set amount, human approval.
5. **Answer:** explain what was found and done, with the policy it relied on.

An agent is justified here because the path changes with the order status. If the path were always the same, a workflow would be cheaper and easier to audit.

### The observability agent (shared pattern)

Observe logs, decide, act, report. About 20 errors in the monitoring tool lead the agent to a goal: notify chat, use a calendar tool to book the right meeting, all through MCP tools connected to the application.

### Things to say in the interview

- **Compliance:** age gating and GDPR consent are product rules, so the agent only sees data the user's role and consent allow.
- **Payments:** the agent never touches card data; it calls the payment provider's refund API with a scoped credential.
- **Multi-modal:** store photos and leaflets were handled as images with captions, then indexed with the text.
- **Failure handling:** if the order system times out, say so and offer a human; do not guess.

Related: [agents and tools](/book/42-agent-frameworks-production), [MCP](/book/5-mcp-model-context-protocol), [REST design and idempotency](/book/29-rest-api-design).
