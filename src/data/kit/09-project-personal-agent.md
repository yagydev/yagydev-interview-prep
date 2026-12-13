---
title: Build: mini personal assistant agent (tools, memory, multi-agent)
group: Hands-on projects
summary: Learn agents by building one: a loop, two mock tools, a tool registry, then memory, planning, a supervisor with worker agents, approvals and safety.
---

### Why build it

It makes the core idea concrete: **an agent is a brain, tools and a loop.** The model never acts in the world by itself; it asks for a tool call, your code runs it, and the result goes back to the model.

### Day 1: a single agent with tools

Learn the vocabulary first: LLM vs chatbot vs agent; tool vs function vs API; tool or function calling; the loop **observe, decide, act, observe**.

Build in this order:

1. A **mock calendar tool** and a **mock email tool** (fake data, so you can test without real accounts).
2. Test each tool on its own. Define each tool's **input schema** and **output schema**.
3. A **tool registry**: the list of tools and their descriptions given to the model.
4. Connect a chat model, write a short system prompt, describe the tools, send the user request.
5. Read the model's tool-call decision, run the tool, return the result, get the final answer.
6. Test meeting-only, email-only, meeting plus email, an unknown tool, and **missing arguments**.
7. Add logging so you can read a full run trace, then learn the common mistakes (wrong tool, bad arguments, endless loops).

### Day 2: state, memory and context

Separate three things people mix up: **agent state** (where the task is now), **memory** (what is kept across runs) and **conversation history** (the messages so far). Learn short-term vs long-term memory, why context grows with every step, the context window, summarising older turns, and how the model chooses between tools and handles tool dependencies.

### Day 3: planning and multiple agents

- **Agent vs workflow vs automation**, and the honest rule: *do not use an agent when a fixed workflow works.*
- **ReAct:** think, act, observe, repeat. **Plan-then-execute:** a planner makes the steps, an executor runs them.
- **Multi-agent:** a supervisor routes work to specialists (planner, calendar, email, contact agents), with shared state and handoffs. Learn **when not to** use it: more agents means more cost, more latency and harder debugging.
- Reliability: routing, timeouts, retries and fallbacks, agent failure handling.
- Safety: human approval, permissions, prompt-injection basics.

### The checklist of concepts to be able to explain

Tool registry and schema, agent loop, state, memory, context management, planning, ReAct, sequential and parallel tool calls, error handling and retries, validation, guardrails, human in the loop, permissions, observability, evaluation, single vs multi-agent, supervisor and workers, handoff, shared state.

### What to say in an interview

> "I started with one agent and two tools, measured tool-call accuracy, and only added a supervisor when the single agent's prompt became too crowded. Each extra agent had to earn its cost."

Related: [agent frameworks](/book/39-agent-frameworks-the-landscape), [agent patterns](/book/40-agent-frameworks-patterns), [LangGraph](/book/33-langchain-langgraph-and-langsmith).
