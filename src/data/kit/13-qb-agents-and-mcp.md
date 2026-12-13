---
title: Question bank: agents, tools and MCP
group: Question bank
summary: Thirty-odd agent questions grouped by theme, with the short answer to give and the principle behind it.
---

### Choosing the design

**Agent or fixed workflow?** Use an agent when the steps cannot be known in advance and the task needs dynamic tool choice, for example investigating an unfamiliar bug. If the path is predictable, a workflow with model calls at fixed steps is cheaper, faster and far easier to test and audit. Start simple and add autonomy only where it measurably improves task success.

**Single agent or multi-agent?** One agent until its prompt and toolset become crowded or parts can run in parallel. Multi-agent adds cost, latency and debugging effort, so each extra agent must earn its place.

**Two agents instead of one, or LangGraph over LangChain?** Say why in terms of the problem: separate responsibilities and tools; graph-based control flow with state, loops, checkpoints and human approval versus a simple chain.

**How do you choose a framework?** By control flow needed, state and resume needs, multi-agent support, cloud fit, and your team's language. Not by popularity.

### Tools

**How do you design tools an agent uses correctly?** Narrow, clearly named, well described, with typed parameters and enums for closed choices. Compact structured results; error messages that say what to fix. Idempotent where possible so a retry is safe. A few non-overlapping tools beat many similar ones.

**What does MCP solve?** A standard way for any model application to discover and use tools and data, so one server serves many apps instead of custom glue for each. It does not remove security work: review each server's permissions, prefer trusted servers, and treat tool descriptions and outputs as untrusted input.

**How should an agent handle tool failures?** Return a clear error to the model, retry only transient errors with backoff, cap attempts, fall back to another tool or a human, and never invent a result.

### Safety

**How do you stop harmful actions?** Assume the agent will sometimes be wrong or manipulated, so safety lives in the environment, not the prompt: least-privilege and short-lived credentials, allow-listed tools, spend, step and time limits, human approval for irreversible actions (payments, deletes, external messages), sandboxed code, and a full audit log.

**Tool output as an attack path?** A web page or document can contain instructions. Treat all tool output as data, separate it from instructions, restrict what the agent can do after reading untrusted content, and require approval for risky follow-ups.

**An agent that can read email and send it. What is the risk?** The "lethal trifecta": private data, untrusted content and an outbound channel in one agent. A malicious email could tell it to forward secrets. Split read and send into different agents or permissions, require approval to send, and restrict recipients.

**Giving agents access to user accounts?** Per-user, scoped, expiring tokens (OAuth) acting on behalf of the user; never a shared super-user key.

**Letting an agent execute code?** In a sandbox with no secrets, limited network, CPU, memory and time limits.

### Running agents

**An agent loops and burns tokens.** Step and token budgets, repeat-call detection, a timeout, escalation to a human, and logging the trace so you can see why it looped.

**Memory in a long-running agent?** Keep short-term state in the run; summarise old turns; store durable facts in a separate store with retrieval; decide what to forget.

**Context grows every step.** Summarise, drop stale tool results, keep only what the next step needs, and put large data behind references.

**Tasks that take hours?** Run them asynchronously with checkpointed state, a status endpoint and notifications; make steps idempotent so a resume after a crash is safe.

**A 20-minute task: the user experience?** Acknowledge immediately, show progress, allow cancel, deliver the result by notification.

**Human-in-the-loop design?** Approve by risk tier, show the exact action and its effect, time out safely if nobody answers, and record who approved.

### Quality

**How do you evaluate an agent end to end?** A scenario suite with expected outcomes and allowed tool paths; score task success, tool-call accuracy, steps, cost and latency; run it in CI; sample production runs; turn every failure into a new scenario.

**Passes evals but users say it is unreliable?** The eval set does not match real use: missing ambiguous goals, long sessions, messy inputs, drift in tools or data. Add real transcripts, measure per-session success and track user feedback.

**Testing non-deterministic behaviour?** Fix what you can (temperature, seeds, mocked tools), run each scenario several times, assert on outcomes and constraints, not exact wording.

**Rolling out safely?** Shadow mode, then a small percentage with a kill switch, then widen as the metrics hold.

**Cost predictability?** Per-session budgets, small models for routing, caching, tight prompts, and alerts on cost per task.

Related: [production agents](/book/42-agent-frameworks-production), [agent patterns](/book/40-agent-frameworks-patterns), [MCP](/book/5-mcp-model-context-protocol).
