---
title: 12 retail role plays
group: Case studies and role plays
summary: Twelve retail client scenarios (inventory, planning, profitability, vendors, bullwhip, distribution, shrinkage, markdown, loyalty, CRM, fulfilment, KPIs) with the full 12-step walk-through for the first.
---

**Retail** here means a company that sells products directly to customers: customer, product, inventory, store, supplier, supply chain, sales, profit.

### The method for every retail case

**Understand** (what exactly is the problem?), **Quantify** (how big is the business impact?), **Investigate** (forecasting, replenishment, allocation, supply chain?), **Data** (what is available?), **Root cause** (what is actually wrong?), **Decide** (is AI needed, or a simpler fix?), **Design** (the architecture), **Control** (human approval and governance), **Measure** (KPI and ROI), **Scale** (PoC, production, enterprise).

### 1. Inventory imbalance (the full walk-through)

> "Our inventory is increasing, but we are also facing stock-outs on some important products. The business blames supply chain, supply chain blames forecasting, and merchandising asks for more inventory."

In plain words: *we have too much stock in some products and locations, and too little in others, so we have excess inventory and stock-outs at the same time.*

1. **Confirm the problem** with the client: "Let me first understand where the imbalance comes from before proposing a solution."
2. **Understand the business impact:** how much inventory is in excess, how many products are out of stock, how many sales are lost, what is the carrying cost, how much markdown, which products matter most? Example: inventory is ₹100 crore, of which ₹20 crore is wrong or slow-moving, and stock-outs cause ₹5 crore of missed sales.
3. **Break the problem into parts.**
4. **Understand the data:** "What data do we have today?"
5. **Find the root cause.** If the client says "it is the forecasting team's fault", do not trust it blindly; check the data. A typical cause: a marketing promotion ran but the forecasting team never got the information, so the forecast was wrong, replenishment was wrong, and the shelf went empty.
6. **Check for the bullwhip effect.**
7. **Decide whether AI is needed at all.**
8. **Design the solution.**
9. **Keep a human in the loop.**
10. **Define success KPIs.**
11. **Run a PoC.**
12. **Productionise.**

*Information to collect:* total products, total and active customers, number of warehouses, supply-chain setup, product categories. **Baseline:** an aligned, ideal inventory plan. **Success:** before and after, measured as "the customer can buy the product". **Approach:** inventory data (documents, databases, SharePoint) through RAG; **agent orchestration** that periodically analyses stock, finds products to shift, checks inventory against customer demand, raises logistics alerts, with a human approving moves.

### 2. Poor sales planning and repeated seasonal mistakes

> "Every season we make similar planning mistakes: stock-outs for some products, excess for others, and some products arrive late. We want to use AI to improve planning."

The company is not estimating seasonal demand well. **Never say directly "let's build an AI forecasting model."** First find out why the same mistakes repeat: data, process, lead times, or decisions.

### 3. Category profitability

> "Our category sales are growing, but profitability is declining. Use data and AI to help us decide which products and categories to invest in."

We sell more and earn less. Possible causes: heavier discounting, profit leakage or fraud, higher infrastructure cost, or a low-margin product that sells in high volume.

### 4. Vendor performance

> "We have hundreds of suppliers. Some consistently deliver late, some have poor fill rates, some have inventory discrepancies. We are thinking about reducing the number of vendors. Can you help?"

*Angles:* define vendor scorecards (on-time, fill rate, accuracy), separate causes you control from those you do not, and weigh the risk of concentrating on fewer suppliers.

### 5. Bullwhip effect

> "Store demand is stable, but demand at the distribution centre and supplier orders fluctuates much more. Suppliers say our forecasts are unreliable."

Small swings in store demand become large swings upstream because of batching, forecast over-reaction and delays. *Angles:* share demand signals along the chain, reduce order batching, smooth forecasting.

### 6. National vs regional distribution centres

> "We have one national DC. Delivery times are rising as we expand across India. Some executives want regional DCs; finance wants the cheaper national model."

*Angles:* a cost versus service-level trade-off. Quantify delivery time against cost by region, then decide on evidence.

### 7. Shrinkage

> "Shrinkage is increasing across stores. Store managers want more security staff; the technology team wants AI-based monitoring. The CFO wants a clear ROI first."

*Angles:* find where the loss happens (theft, error, supplier, damage), baseline it, compare options by ROI, and pilot in a few stores.

### 8. Markdown and discounts

> "Stores are selling inventory, but margins keep falling. Merchandising says we need more promotions. Finance says discounts are destroying profitability."

*Angles:* measure promotion uplift against margin lost, find which discounts produce truly extra sales, and set margin guardrails.

### 9. Loyalty programme ROI

> "We have 10 million loyalty members. The CFO says the programme costs too much; marketing says it is valuable. Prove whether it is actually working."

*Angles:* compare members with matched non-members, measure behavioural uplift and lifetime value, not enrolment.

### 10. CRM transformation

> "Customers get different prices, promotions and service depending on whether they use the store, the website or the call centre. We want a new CRM."

*Angles:* the root problem is usually the lack of one customer view and consistent rules, not the CRM product itself.

### 11. Order fulfilment

> "Marketing promises same-day delivery, but orders often arrive late. We think the order management system is outdated. Should we replace it?"

*Angles:* find out where the delay really is (stock, picking, carrier, promise logic) before replacing a system; check whether the promise itself is realistic.

### 12. Retail executive KPI transformation

> "Every department has its own dashboard. Finance says margin is falling, supply chain says service levels are good, merchandising says sales are growing. The CEO wants one version of the truth."

*Angles:* agree common definitions and one data source, then build a shared view.

*Items marked "Angles" are suggested starting points; the original notes list only the client sentence for them.*

More: [the seven worked cases](/kit/23-worked-cases-bfsi-retail), [BFSI role plays](/kit/25-bfsi-role-plays).
