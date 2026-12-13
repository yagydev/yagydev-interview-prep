---
title: Seven worked cases: BFSI and retail agents
group: Case studies and role plays
summary: Compliance agent, legacy banking modernisation, fraud agent, replenishment agent, customer-service agent, markdown optimisation agent and loyalty agent, each with the discovery questions, the architecture and the client complication.
---

Every case follows one shape: **the client's words, the questions an FDE asks first, the proposed flow, then a complication to test you.**

### 1. BFSI: regulatory compliance agent

**Client (large bank):** "We have thousands of transactions every day. Our compliance team manually reviews alerts and checks them against KYC, AML and internal policies. We want GenAI or agentic AI."

**Ask:** What type of alerts? What are the sources: transactions, KYC documents, customer profile, internal policies, regulatory documents? What is the manual workflow today? What share are false positives? May the agent make the final decision? Which systems must it access? What audit trail is needed? What latency is acceptable?

**Flow**

```
Transaction alert -> Compliance agent -> retrieve customer data
  -> RAG over policies and regulations -> risk analysis -> decision
      Low risk    -> auto-close
      Medium risk -> human review
      High risk   -> escalate
  -> audit trail
```

KYC, customer due diligence (CDD and enhanced EDD), AML, counter-terrorism financing, sanctions and reporting are continuous compliance activities, and audit trails and policy enforcement are where agents save repetitive work.

### 2. BFSI: legacy banking modernisation

**Client:** "Our core banking system is 20 years old. We want AI, but the AI application cannot directly access the core system. How do you modernise without replacing everything?"

**Discuss:** do not recommend replacing the core at once. Understand the existing architecture, identify the APIs available, wrap the legacy system in an **API layer**, build AI services independently, and modernise capabilities gradually.

```
Customer (web or mobile) -> API gateway
   -> AI services   and   business APIs
   -> legacy adapter -> core banking
```

**Complication:** "Our CTO says to replace the legacy system completely. Why shouldn't we?" Explain the trade-off: rip-and-replace carries execution risk; wrapping with APIs is faster but leaves the underlying debt. Do not simply say one is right.

### 3. BFSI: fraud detection agent

**Client:** "We detect suspicious transactions with rules. We want to introduce agentic AI."

**Ask:** What is the false-positive rate? How fast must a transaction be evaluated? What data is available? Can the agent block transactions? What happens if the model is unavailable? Do we need explainability? What is the human escalation process?

**Flow:** transaction, real-time event, risk agent (history, customer profile, location, device, fraud knowledge base), risk score; **low:** allow, **medium:** review, **high:** block or escalate. Fraud monitoring is 24x7 and real time, with agents enriching and escalating alerts.

### 4. Retail: inventory and replenishment agent

**Client (large retailer):** "We constantly have stock-outs for some products while other products have excess inventory. Can you build an AI agent to optimise replenishment?" Do not just say yes.

**Ask:** Which products, how many stores? What is the current forecasting system? What data: sales history, promotions, seasonality, supplier lead time, current inventory, safety stock, warehouse inventory? Which business KPI: stock-out rate, inventory carrying cost, service level, GMROI (gross margin return on inventory)?

Different products need different replenishment strategies, and **service level is a cost decision**, because a higher service level needs more inventory investment.

**Flow:** sales, inventory, promotion and supplier data, demand forecast, replenishment agent, inventory analysis, recommended order quantity, **human approval**, purchase order.

**Complication:** "The business says the AI recommendation is wrong during promotions." Investigate promotion data, demand spikes, the forecasting model and the business rules, instead of blaming the LLM.

### 5. Retail: customer service agent

**Client (e-commerce):** "Customers ask about orders, returns, refunds and delivery. Support handles everything manually. Build an AI agent."

**Ask:** Which channels: website, WhatsApp, mobile app? Which order and return systems? Can the agent issue refunds? Which actions need human approval? What if order data is unavailable?

**Flow:** customer, AI assistant, intent detection, agent orchestrator with order, inventory, return and refund tools and RAG for policy, response. The promise to the customer depends on the order-management system fulfilling commitments accurately and on time (order to cash).

### 6. Retail: markdown optimisation agent

**Client (fashion):** "At the end of the season we have too much inventory, and store managers decide discounts manually. Can AI decide the markdown percentage?"

**Ask:** Historical sales, current inventory, days until season end, store-level demand, competitor pricing, product category, margin target, current markdown policy?

**Flow:** inventory, sales velocity, seasonality, store demand and competitor data go to a markdown agent, which recommends a discount; then a **margin check**, **human approval**, publish the price. Markdown is margin management, and the decision needs buying, merchandising, planning and finance together.

### 7. Retail: loyalty agent

**Client:** "We have 20 million loyalty customers, but giving discounts to everyone is expensive. Can agentic AI personalise offers?"

**Investigate:** segmentation, purchase history, lifetime value (LTV), frequency, basket size, churn probability, previous campaigns, discount sensitivity.

**Flow:** customer profile, loyalty agent (purchase history, LTV, preferences, campaign history), personalised offer, business rules, customer. Measure loyalty by **behavioural uplift and LTV**, not by enrolment.

More scenarios: [12 retail role plays](/kit/24-retail-role-plays) and [12 BFSI role plays](/kit/25-bfsi-role-plays).
