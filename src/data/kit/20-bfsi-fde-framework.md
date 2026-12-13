---
title: BFSI FDE case interviews: the DISCOVER framework
group: Case studies and role plays
summary: How to open any banking, financial services or insurance case in the first minute, the questions to ask first, and a fully worked loan-processing example with baseline and success metrics.
---

### What the interviewer is testing

BFSI means **banking, financial services and insurance**. In a role play the interviewer plays a client with a vague problem. They are checking five things:

1. **Discover the real problem** and win trust (mention a similar situation you have handled).
2. **Define measurable success.**
3. **Understand BFSI constraints.**
4. **Design the right solution.**
5. **Deploy, validate and improve.**

### Skills to prepare

| Area | What to know |
| --- | --- |
| BFSI fundamentals | Business workflows and vocabulary: banking products, payments, lending, KYC and AML, fraud, credit risk, customer onboarding, financial operations, compliance. |
| Ambiguity and discovery | Problem framing, clarifying questions, stakeholder mapping, constraints, assumptions, KPIs, root-cause analysis. Aim to start any unfamiliar problem in a structured way within two to three minutes. |
| Solution architecture | Core banking, payment gateways, API integration, event-driven design, data pipelines, security, resilience, legacy integration. Be able to explain it on a whiteboard. |
| AI and FDE implementation | RAG, document extraction, agents, model choice, evaluation, guardrails, human in the loop, AI observability. Have two or three BFSI use cases ready as production designs. |
| Production and governance | PII protection, encryption, identity, audit trails, access control, model risk, incident response, cost, latency, disaster recovery. |
| Case-interview craft | Ambiguous cases, pushback, changing requirements, live architecture, trade-offs, concise communication. |

### The opening to say in the first minute

> "Before jumping into a solution, I'd like to understand the business outcome the client is trying to achieve. I'd clarify who the users are, what the current workflow looks like, where the main bottleneck is, and how success is measured today. Since this is a BFSI use case, I'd also understand data sensitivity, regulatory requirements, decision risk and existing system constraints. Once I understand these, I'd identify the root cause, evaluate approaches and propose the simplest solution that meets the need. I'd validate it with a small pilot, measure it against agreed KPIs, and move it gradually into production with security, monitoring, auditability and rollback."

**Why this opening works:** you never pick technology before understanding the problem; you show business and technical sense together; you raise BFSI risks at the start; and you take ownership from idea to production, which is what an FDE does.

### Worked example: slow loan processing

> "Our bank receives thousands of loan applications. Processing is slow, operational costs are high and customers are unhappy. Use AI to solve this."

**Questions to ask**

- What exactly is slow, where in the process, and by how much? If a loan takes seven days, what do you expect?
- What does it cost today, which stage costs most, and what would you expect?
- How many applications: per day, per hour, per week?
- What checks happen during processing: document verification, property verification, approval, paper analysis?
- Are applications received manually or through an existing online channel?
- Why are customers unhappy: the long wait, rejection after the whole process, or lost business too?
- Where is loan data stored? How many customers, employees and stakeholders are involved?
- Why do you think AI is the answer, and do you have an approach in mind? Any deadline? Only India, or other regions too?
- If the client says "just assume something", state your assumption out loud and carry on.

**Baseline and success metrics (example figures)**

| | Baseline | Target |
| --- | --- | --- |
| Performance | 7 days per loan | 4 days per loan |
| Cost | $100 per application | $80 per application |
| Customer satisfaction | Unhappy | Happy |

**Build trust:** say you have done something similar before, with one concrete detail.

**Constraints and trade-offs**

- Highly sensitive data: favour **consistency** (accuracy as high as possible) and aim for availability and low latency as far as possible.
- Manual steps may still take time and affect the timeline.
- Security high; resilience and scalability designed in.

**High-level approach:** RAG plus multi-agent orchestration, with a human approving decisions. Draw it (for example in draw.io), then go **PoC, implementation, productionisation.**

### The first seven questions in almost every case

1. What exactly is the problem, in the client's words?
2. Who are the users and stakeholders?
3. What happens today (the current workflow)?
4. What is the baseline in numbers?
5. What does success look like, and by when?
6. What data, systems and constraints exist, including regulation?
7. What is the risk if the AI is wrong?

Next: the [20 case prompts](/kit/21-bfsi-case-prompts), the [role-play checklist](/kit/22-role-play-checklist) and the [worked cases](/kit/23-worked-cases-bfsi-retail). Book chapter [6](/book/6-fde-client-engagement-playbook) covers the engagement playbook.
