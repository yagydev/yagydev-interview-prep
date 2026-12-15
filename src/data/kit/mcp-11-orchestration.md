---
title: MCP.11 — Multi-Agent Orchestration
group: MCP Masterclass
summary: Coordinate two independent evidence readers and one accountable decision maker.
---

### Case walkthrough

A policy specialist and a case specialist can work concurrently. Both believe a reminder is needed. If each sends one, Meera’s customer receives duplicates.

#### Plan

A host-owned coordinator creates a run with typed subtasks, deadlines and a shared budget. MCP connects workers to tools. Scheduling, delegation and convergence are application responsibilities. Prefer one deterministic workflow when the work is fixed.

#### Fan out

Run independent reads in parallel with separate permissions. Give workers only the case reference and necessary context. Return evidence with source, version, observation time and confidence. Cap concurrency per tenant.

#### Join

The coordinator validates evidence freshness and resolves conflicts by source authority. If a required result is missing, show partial findings and escalate. Limit retries, handoffs and tool calls to prevent loops. Never decide by a simple majority on conflicting policy.

#### Commit

Only the designated writer can request approval and submit a reminder. Persist a unique operation key per business action and reuse it across retries. On uncertain acknowledgement query the recorded result before retrying.

#### Practice

Make the policy reader take 1,200 ms. Recalculate the critical path and compare it to a one-second deadline. Expected result is 1,330 ms, so hold the reminder.

### Hinglish

Policy aur case specialist saath kaam karte hain. Dono ko reminder zaroori laga. Dono bhej denge toh customer ko duplicate milega.

#### Plan

Coordinator task, deadline aur budget set kare. MCP tools se jodta hai. Scheduling app sambhalti hai. Fixed kaam ho toh simple workflow kaafi hai.

#### Fan out

Independent reads parallel chalao. Har worker ko limited access do. Source, version aur time ke saath evidence lo. Tenant ki concurrency limit rakho.

#### Join

Coordinator freshness aur source check kare. Evidence missing ho toh partial result dikha kar human review lo. Retry aur handoff ki limit rakho.

#### Commit

Sirf writer approval ke baad reminder bheje. Har business action ki unique key save karo. Reply missing ho toh pehle status check karo.

#### Practice

Policy ko 1,200 ms do. Total 1,330 ms hoga. Ek second deadline miss hui toh reminder rok do.
