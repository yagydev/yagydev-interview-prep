---
title: Role-play checklist, key terms and ready-made lines
group: Case studies and role plays
summary: The checklist to run before proposing any solution, RTO, RPO and ROI in one line each, how to handle disagreement, and sentences you can say in an FDE role play.
---

> Always respect the customer's decision, but always document it, and never make a commitment that could harm your company.

### Before proposing a solution

- Is the client technical or non-technical? Adjust your language.
- Understand the current problem clearly. Ask: *"Walk me through how a transaction is reviewed today."*
- Existing solution or a new one?
- Trade-offs, **cost** and **deadline**.
- **Baseline** (the problem in numbers) and the **success metric.**
- Any tech stack the client already has in mind?
- A **PoC** first, and a high-level AI approach.
- Number of users, and number of **active** users.
- **Security**, and latency, consistency, availability, scalability.
- Monitoring and observability.
- **Roles:** compliance officer, fraud team, security team, audit, access control.
- Hot features and applications.
- **Human in the loop, or fully automated?**
- *"How will we measure whether this solution is successful?"* Give both **business metrics** and **AI metrics.**
- **Data understanding:** where is it, what kind, how sensitive, which compliance rules apply.
- **Data governance** and privacy.
- **RTO and RPO** (below).
- Once the pilot is done, discuss the rollout strategy.
- For a huge traffic spike, ask for the **traffic pattern**: per day, per hour, per minute.

### Key terms in one line

| Term | Meaning | Example |
| --- | --- | --- |
| **ROI** (return on investment) | The money or business return is significantly more than what was invested. | A tool that costs 10 and saves 40 a year. |
| **RTO** (recovery time objective) | How fast the application must be restored. | "Restore within 1 hour." (Or an acceptable 30 minutes for a specific outage.) |
| **RPO** (recovery point objective) | How much data you can afford to lose. | "At most 15 minutes of data loss." (Or an acceptable 5 minutes.) |

### When you disagree with the client or a stakeholder

Collect **architectural proof before going to the client**: a PoC, a cost estimate, load-test results. Bring evidence plus a backup option B, so the client can see the trade-off for themselves.

### Sentences to have ready

- **On ambiguity:** *"In an FDE role, ambiguity is normal. I don't wait for the customer to give me a perfectly defined requirement. I convert ambiguity into a set of assumptions, questions and small experiments, and progressively reach clarity."*
- **On coding and customers:** *"I don't see coding and customer interaction as two separate responsibilities. Customer interaction helps me understand the problem, and coding helps me validate and solve it quickly."*
- **On words:** say **"bottleneck"** instead of "issue".
- **On method:** use PI planning and agile practices; create a **PoC for uncertain cases**, though it is not always an option.

### Two prompts to practise with this checklist

1. *"The client said: we need the GenAI solution in two weeks."* Ask what must be true in two weeks, cut to a minimum scope, and agree a demo, not a full release.
2. *"The client is very frustrated: they lost business when the application crashed during a live sale because of a traffic spike. Handle this."* Acknowledge, contain, find the root cause with data, load-test, propose resilience and alerting, and agree an RTO and RPO for next time.

### Domain matters

An FDE is a tech lead or architect **plus** domain knowledge. The domains in these notes: **BFSI** (banking, financial services, insurance), **retail**, and **travel**. Use AI tools that carry both domain knowledge and operational knowledge. Start with the business problem; you already know the technology.

See [the worked cases](/kit/23-worked-cases-bfsi-retail) and [live role-play scenarios](/kit/26-live-role-play-scenarios).
