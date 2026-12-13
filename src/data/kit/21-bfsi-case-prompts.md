---
title: 20 BFSI case prompts and what to clarify
group: Case studies and role plays
summary: Twenty banking and insurance client requests, each with the discovery questions that turn a vague ask into a scoped problem.
---

For each prompt below: say the client sentence back, then ask the listed questions before proposing anything. Open with the [DISCOVER framework](/kit/20-bfsi-fde-framework).

### 1. Slow loan processing
*"Our loan approval process takes too long. Use AI to make it faster."* Find the root cause, map the workflow, set the automation boundary and define the KPIs.

### 2. High customer complaints
*"Our bank receives thousands of customer complaints every month. We need an AI solution."* Discover complaint categories, channels, resolution time, repeat complaints, escalation rules and root causes.

### 3. Slow customer onboarding
*"Customer onboarding is taking too long. Can you automate it?"* Understand identity checks, KYC evidence, sanctions screening, missing documents and manual approval stages.

### 4. Inefficient compliance team
*"Our compliance team spends too much time reviewing cases. We want an AI copilot."* Clarify case types, the analyst workflow, evidence sources, access boundaries and which actions need approval.

### 5. Build a banking chatbot
*"We want a chatbot that can answer all banking-related customer questions."* Separate public FAQs from authenticated, account-specific queries and transactions. Define scope, escalation and identity checks.

### 6. Fraud is increasing
*"Our bank is experiencing increasing transaction fraud. Design an AI-powered solution."* Clarify the transaction type, existing rules, real-time latency, fraud labels, false declines and the intervention options.

### 7. Too many AML alerts
*"Our transaction monitoring system generates too many false alerts. How would you reduce them?"* Understand alert volume, confirmed outcomes, typologies, case workload, risk tolerance and compliance approval needs.

### 8. Financial document intelligence
*"We receive thousands of bank statements, invoices and financial reports as PDFs. Extract the data automatically."* Clarify formats, fields, accuracy, scanned documents, reconciliation, confidence thresholds and downstream consumers.

### 9. Internal policy RAG
*"Bank employees cannot find answers across thousands of internal policy documents. Build a RAG solution."* Ask about document ownership, versions, permissions, freshness, retrieval quality, citations and access revocation.

### 10. AI credit-risk assistant
*"We want AI to evaluate loan applicants and recommend whether to approve or reject them."* Distinguish document assistance from credit-risk scoring and from the final decision. Address validated models, fairness, explainability and human governance.

### 11. Confidential financial data
*"The client wants to use an LLM on highly confidential financial data. How will you make this secure?"* Cover data classification, approved model hosting, access control, data flows, encryption, retention, audit and threat modelling.

### 12. Unreliable RAG answers
*"Our financial policy chatbot gives incorrect answers even though the right documents are available."* Investigate parsing, chunking, metadata filters, authorisation, retrieval, reranking, context assembly and generation **separately.**

### 13. Legacy core banking integration
*"We want to deploy an AI solution, but our core banking system is old and exposes very few APIs."* Explore approved integration mechanisms, batch files, middleware, change windows, reconciliation and fallback processes.

### 14. Payments are being duplicated
*"Sometimes customers are charged twice when a payment request times out. Fix this."* Clarify transaction states, retries, idempotency, provider references, reconciliation and uncertain outcomes.

### 15. AI latency and cost
*"Our AI system is too slow and expensive at peak banking hours. What would you do?"* Measure latency by stage, concurrency, token usage, queue time, model choice, caching, batching and service capacity.

### 16. Client demands 100% accuracy
*"The bank says the AI solution must be 100% accurate before production. How will you handle this?"* Clarify what accuracy means, define the critical failure modes, use deterministic checks and human review, quantify the residual risk, and agree measurable release gates.

### 17. Regulatory deadline in four weeks
*"The client needs an AI solution for compliance reporting in four weeks. Build a delivery plan."* Define the minimum scope, source data, evidence, control owner, critical dependencies, testing, sign-off and a safe fallback if the deadline cannot be met.

### 18. Conflicting stakeholders
*"The business team wants full automation, the compliance team requires human approval, and engineering says the legacy system cannot support real-time integration."* Map the competing needs, identify the non-negotiable controls, explore a staged solution and align everyone on a decision.

### 19. Agentic AI for banking operations
*"We want an autonomous AI agent that can investigate suspicious transactions, update cases and take action."* Define permitted tools, identity boundaries, evidence, read and write separation, approval gates, action limits, idempotency and auditability.

### 20. Production AI failure
*"Your AI assistant suddenly starts giving incorrect financial guidance after a document update. The client wants an immediate fix."* Contain the impact, identify the affected versions, investigate ingestion and retrieval, revert or disable unsafe behaviour, validate the fix and communicate transparently.

Related: [GenAI resilience](/book/9-genai-system-design-resilience), [LLM evaluation and guardrails](/book/7-llm-evaluation-guardrails), [OAuth and JWT](/book/31-oauth-2-and-jwt).
