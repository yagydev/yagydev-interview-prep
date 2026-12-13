---
title: 12 BFSI role plays
group: Case studies and role plays
summary: Twelve banking, financial services and insurance client scenarios, from legacy core banking to an enterprise agentic AI strategy.
---

**BFSI** = banking, financial services and insurance. Use the [DISCOVER opening](/kit/20-bfsi-fde-framework) for every one.

### 1. Legacy core banking modernisation

> "Our core banking system is 20+ years old. It is stable, but every new digital initiative takes months because integrating with the core is difficult. The board wants modernisation."

*Angles:* wrap the core with APIs and an event layer first; modernise by capability; weigh rip-and-replace risk. See [worked case 2](/kit/23-worked-cases-bfsi-retail).

### 2. AI for regulatory compliance

> "Our compliance team spends thousands of hours reviewing customer information, policies, audit trails and regulatory reports. We want agentic AI to automate the process."

*Angles:* which reviews are repetitive; risk-tiered automation with a human on medium and high risk; a complete audit trail. See [worked case 1](/kit/23-worked-cases-bfsi-retail).

### 3. Real-time fraud detection

> "Our fraud monitoring is mostly batch-based. We want an AI system that detects suspicious transactions in real time and automatically responds."

*Angles:* latency budget, features available in real time, false-decline cost, what "respond" may mean (allow, step-up verification, hold, block), and a fallback if the model is down.

### 4. Agentic AI for loan processing

> "Loan officers spend hours reviewing documents. Approval takes days. We want to reduce this to hours using agentic AI."

*Angles:* the document-extraction and checking steps are automatable; the credit decision stays with a person. Use the [loan-processing worked example](/kit/20-bfsi-fde-framework) and the [banking credit assistant build](/kit/11-project-banking-loan-intelligence).

### 5. Open banking and API strategy

> "Fintechs are building innovative experiences on top of banking infrastructure. Leadership is debating whether to open more APIs or protect existing channels."

*Angles:* it is a strategy and risk question first: partner revenue and ecosystem value versus channel cannibalisation, security, consent, rate limits and governance.

### 6. Cybersecurity with an autonomous agent

> "We want an AI agent monitoring transactions and security events 24x7. When it detects suspicious behaviour, we want it to automatically take action."

*Angles:* define which actions are safe to automate (alert, enrich, open a ticket) and which need approval (block an account); read and write separation; action limits; full audit.

### 7. Cross-border payments

> "We have a successful domestic instant-payment platform. We now want to expand internationally."

*Angles:* regulation per country, currency and FX, sanctions screening, partner banks and rails, settlement time, and fraud patterns that differ from domestic.

### 8. Insurance cross-sell

> "We have millions of banking customers. We want AI to identify which customers are likely to need insurance and recommend the right product."

*Angles:* consent and privacy, a propensity model on life events, suitability of the product, and uplift measurement against a control group.

### 9. AI wealth advisory agent

> "We want an AI wealth advisor that understands each customer and gives personalised investment recommendations."

*Angles:* this is regulated advice: suitability, disclosures, human advisor review, explainability and an audit trail. Start with decision support for the human advisor.

### 10. Insurance claims agent

> "Our claims process takes too long. Customers submit documents, our teams review them manually, and simple claims are stuck in the same queue as complex claims."

*Angles:* triage claims by complexity; auto-process the simple ones with document extraction and rule checks; route complex or suspicious ones to people; track cycle time and fraud leakage.

### 11. Regulatory change agent

> "Regulations change frequently. Our compliance team manually reads regulatory updates, identifies impacted policies, then asks technology teams to make changes."

*Angles:* monitor sources, extract changes, map them to internal policies and controls, draft impact assessments, and keep humans for sign-off.

### 12. Enterprise agentic AI strategy

> "Our competitors are adopting agentic AI. The CEO wants to know where to invest first. We don't want a technology experiment; we want measurable business impact."

*Angles:* list use cases, score by value, feasibility and risk, pick one or two with clear baselines and owners, run pilots against agreed KPIs, and set governance before scale.

*Items marked "Angles" are suggested starting points; the original notes list only the client sentence for them.*

See also [20 BFSI case prompts](/kit/21-bfsi-case-prompts) and the [role-play checklist](/kit/22-role-play-checklist).
