---
title: Choosing among 12 AI agent frameworks
group: Visual guides
summary: Compare how twelve toolkits organize decisions, state, tools and handoffs. Use the same support request to see when each approach earns its complexity.
---
Illustrative case — a customer reports a damaged shipment. The assistant must read the return policy, inspect an order and ask a reviewer before issuing credit. Start with a fixed workflow when the steps are predictable. Introduce model decisions only where the next step genuinely depends on the evidence.

These are design examples, not a ranking or compatibility matrix. Verify current package names, maintenance, language support and APIs in the official documentation before adopting a framework.

### LangChain

**Question → select a tool → inspect result → answer**

Use a small tool loop when a support assistant needs to decide whether to read the handbook or look up an order. Limit tool calls and surface missing evidence. A fixed lookup needs little orchestration.

### LangGraph

**Read order → checkpoint → wait for approval → resume**

Represent work as nodes with explicit state transitions. This helps when a reviewer may respond hours later. Persist the approval decision and make the credit operation safe to retry. A checkpoint alone cannot prevent a duplicate payment.

### AutoGen

**Investigator ⇄ reviewer → agreed outcome**

Model the interaction as a conversation between specialists. One proposes a resolution and another challenges unsupported claims. Set a turn limit and an escalation rule so disagreement cannot consume an unbounded budget.

### Semantic Kernel

**Existing service → plugin function → controlled invocation**

Expose a narrow order lookup through a plugin when the surrounding application already owns business logic. Keep authorization in the service and review which fields the model can see. A function description is only guidance.

### Microsoft Agent Framework

**Classify claim → coordinate workers → join results**

Evaluate a workflow that gathers shipment status and policy evidence independently before requesting approval. Test how partial failure and resume work in the chosen runtime before migrating existing orchestration.

### CrewAI

**Researcher → claims analyst → editor**

Give each role a concrete deliverable, such as a policy citation, eligibility finding or customer message. Compare with a single agent on the same cases. Extra roles are useful only when their review improves outcomes enough to cover the additional calls.

### LlamaIndex

**Policy sources → searchable index → evidence tool → answer**

Start here when finding the right passage is the hardest part. Expose retrieval to the agent and test whether the correct policy version appears in the evidence before tuning the response.

### OpenAI Agents SDK

**Triage → specialist handoff → resolution**

Route a shipment dispute to a dedicated returns agent. Transfer only the case details it needs and trace which agent made the decision. Recheck permissions at the receiving tool.

### Google ADK

**Coordinator → parallel checks → combined finding**

Use a structured agent hierarchy to check carrier status and policy eligibility together. Define what the coordinator should do if one answer arrives late. Never interpret missing evidence as approval.

### Claude Agent SDK

**Inspect records → use permitted tools → verify result**

Consider a bounded investigation that needs several tool calls to reconcile inconsistent shipment records. Restrict the available tools and stop for review before any side effect. Keep the evidence trail separate from the final draft.

### Pydantic AI

**Typed context → model call → validated claim**

Define a structured result with an order reference, reason and proposed action. Validate the shape and handle invalid output explicitly. A well-formed order reference can still belong to another customer, so verify ownership separately.

### Mastra

**TypeScript workflow → policy lookup → review step → response**

Consider this when the application and workflow share a TypeScript stack. Pass a typed decision between steps and test recovery after an interrupted review. Keep durable business records outside transient conversation memory.

### Interview drill

**How would you narrow the shortlist?**

Prototype the same damaged-shipment case twice. Compare a fixed workflow with a stateful agent that can pause for review. Interrupt both after approval and replay the request. Count duplicate actions, unsupported decisions, completion time and cost per resolved case. Prefer the simplest design that handles the failures.
