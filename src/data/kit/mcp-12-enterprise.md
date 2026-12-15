---
title: MCP.12 — Enterprise MCP System Design
group: MCP Masterclass
summary: Design a multi-tenant review platform with capacity estimates, recovery and audit controls.
---

### Case walkthrough

ReviewDesk expands to 50 branches. During a morning spike one branch retries every slow request. Protect other branches, prevent duplicate reminders and explain every decision later.

#### Size

Assume 2,000 active reviewers making one turn every 20 seconds. At three calls per turn expect 300 calls per second. A fourfold peak is 1,200. At 250 ms mean service time Little’s law gives about 300 concurrent calls in steady state. Load test tail latency separately.

#### Route

An identity-aware gateway enforces tenant quotas. The host selects approved servers from a versioned registry. Keep negotiated state with the owning instance or use shared session storage. Partition caches by tenant, principal, policy version and resource. Bound queues and reject excess work early.

#### Persist

Write the reminder intent and outbox entry in one database transaction. A worker delivers with a stable idempotency key. Deduplicate at the receiver and reconcile unknown outcomes. Acknowledge accepted work separately from delivered work. Keep audit records independent of chat history.

#### Recover

Set a proposed 99.9% availability target and a p95 latency target for reads. Track queue age, error rate, saturation and tool version by tenant. Use bounded retries with jitter, bulkheads and circuit breakers. During a regional failover fence the old writer before replaying the outbox.

#### Practice

Walk through a crash after delivery but before acknowledgement. Show the durable intent, repeated key, receiver receipt and reconciliation step. Explain why the customer gets one reminder.

### Hinglish

ReviewDesk 50 branches mein chal raha hai. Ek branch slow calls baar baar retry kar rahi hai. Doosri branches ko bachana hai aur duplicate reminder rokna hai.

#### Size

2,000 reviewers har 20 second mein ek turn lete hain. Teen calls se 300 calls per second, peak par 1,200. Average 250 ms ho toh 300 concurrent calls. Tail latency alag test karo.

#### Route

Gateway tenant quota lagaye. Host approved registry dekhe. Session owner tak route karo ya shared store rakho. Tenant aur policy ke hisaab se cache alag rakho.

#### Persist

Intent aur outbox ek transaction mein save karo. Worker same key se deliver kare. Receiver duplicate roke. Accepted aur delivered alag dikhao. Audit chat se alag rakho.

#### Recover

Availability aur p95 target set karo. Queue age, errors aur saturation dekho. Retry limited rakho. Region fail ho toh purane writer ko rok kar outbox replay karo.

#### Practice

Delivery ke baad crash socho. Saved intent, same key, receipt aur reconciliation dikhao. Samjhao customer ko ek hi reminder kyun milega.
