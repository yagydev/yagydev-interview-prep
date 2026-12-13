---
title: Live role-play scenarios: an outage, UPI failures and a cloud migration
group: Case studies and role plays
summary: Three mock client conversations from a role-play session: a retail promotion outage at peak season, failing UPI payments, and a bank moving a recommendation app to the cloud. What the client said, what to ask, and how to respond.
---

### What the role-play interviewer wants

1. **Problem discovery**, done patiently.
2. **A trust win:** confidence built from your past experience.
3. **Domain understanding** (BFSI, retail, travel): FDE is tech lead or architect **plus** domain knowledge. Understand the business problem first; the technology you already know.
4. Use AI tools that carry domain and operational knowledge.

### Questions that discover the problem

- Since when are you facing this issue?
- Share some data: where exactly does it fail?
- How many people are affected: a percentage, or everyone?
- Is it intermittent, or continuous (an outage)?
- Are the APIs healthy?
- Can we load-test the current solution to understand it?
- Give an immediate fix (a hotfix and a rollout plan) **and** investigate the root cause in parallel.
- Come back with the root cause and recovery options; run performance tests.
- For the future, add an alerting system, with the help of an agent, so it does not repeat.

### Scenario 1: promotions fail at peak retail season

**Context.** Large retailers in the Americas make 60 to 70 percent of their business in the holiday season: Thanksgiving, Black Friday, Cyber Monday, Christmas. Anything that breaks in production in those months upsets the retailer, because it is their main revenue period.

**The client.** You are a long-term, preferred vendor and you are exposed directly to the customer. Their customers are complaining on social media that **the promotions are fake**: discounts launched are not being applied, orders have stopped.

> "I need this up and running in the next hour. Every minute I lose 100K of business because it is peak time. How fast can you fix it, what is your approach, and what questions do you want to ask me?"

**How to respond**

- **Stabilise first.** Acknowledge the severity and confirm the impact (which promotions, which channels, since when, how many orders).
- **Ask:** was anything released recently (promotion engine, pricing service, config)? Is it all promotions or some? Are APIs healthy? Is it every customer or a segment? Is it intermittent?
- **Immediate action:** roll back the last change or disable the faulty promotion rule, apply a hotfix with a staged rollout, and watch the order rate recover.
- **Then:** root cause, a communication note for customers, and prevention: pre-peak load tests, a freeze window, canary releases, alerts on discount-applied rate.

### Scenario 2: UPI transactions failing at a bank

**Context.** Most customers pay through the bank's mobile app using UPI. Payments are the bank's main commission channel and the market is very competitive; if UPI fails, customers switch apps. The bank is small and growing, its **regulatory licence approval is pending**, and negative word of mouth is spreading. The business head is angry. You represent the bank's side.

**Where could the problem be?** Think from both ends.

- UPI is provided through a national switch operated by NPCI, so the problem could be at that **switch.**
- The bank connects through **its own switch**, which could have a fault or a recent deployment.
- **A recent change**, so find out whether failures started now or earlier, and how long ago the deployment was.

**Facts the client revealed when asked**

- The recent update was in the **mobile app**. The bank APIs did **not** change, but the team **changed the retry logic**: a failed transaction is now retried.
- The environment is hybrid: all transactions must stay **on-premises** (a central-bank mandate) and the application runs on the cloud.

**A strong line of thought:** the new retry logic is the prime suspect. Retries can cause duplicate attempts, overload the switch, or push requests past time limits. Check failure rate against the deployment time, look at retry counts and error codes, test with retries disabled, and make retries safe with idempotency keys and backoff. Then explain next steps to the business in plain words.

### Scenario 3: a bank wants to move an app from on-premises to the cloud

**Context.** An Indian bank has an application that gives **recommendations to customers based on their transaction history**, on web and mobile. It has **millions of customers**, with much higher load during Indian daytime. It touches customer data, is on-premises today, and has **scalability and stability issues.** The bank wants resilience and elastic scale **without buying new hardware.** Only Indian customers for now.

**Questions asked, and the answers**

- How many users and how much data? *Any logged-in customer can be served; millions of customers; volume is high and follows the India day.*
- Cloud preference? *Mostly Azure, because the bank already has VPC connectivity with Azure, but AWS is fine if the team knows it better.*
- International customers? *No, Indian customers only.*

**Further questions to ask:** data classification and residency rules, what part of the data may leave the premises, latency needs, peak versus average load, current architecture and dependencies, availability targets (RTO and RPO), security and compliance sign-off, and the migration window.

**A sensible answer:** a phased migration. Keep regulated transaction data where the mandate requires it, move the stateless recommendation service and its model to the cloud behind private connectivity, use autoscaling, cache popular results, add monitoring and a rollback path, and start with a pilot slice of traffic.

Related: [role-play checklist](/kit/22-role-play-checklist), [GenAI resilience](/book/9-genai-system-design-resilience), [Kafka](/book/22-kafka).
