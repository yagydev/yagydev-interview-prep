---
title: Story: legacy migration orchestrator
group: Your project stories
summary: Upgrade an old Java/JSP application to a React front end with a team of AI agents, a job queue and human review. The application layer, step by step.
---

### The problem

A large legacy application needs a new version: old JSP screens and Java services to a React front end over modern APIs. Doing it by hand is slow and inconsistent. The idea: an orchestrator that **observes the legacy code, evaluates dependencies, gathers requirements from tickets, does the core migration with agents, and puts a human in the loop** before anything merges.

### The big picture

```
Developer / BA  ->  Migration portal (React)  ->  API gateway
      ->  FastAPI application layer  ->  Postgres (state) + Service Bus (queue)
      ->  Orchestrator  ->  agents + tools (MCP)  ->  validation  ->  human review
```

Three layers with one job each:

1. **Application layer** (FastAPI): accepts requests, authenticates, tracks state and approvals. It does **no AI reasoning**.
2. **Orchestration layer:** the Legacy Modernisation Orchestrator that plans and runs the agents.
3. **Tool layer:** Jira, Git, code search, a Java AST parser, a JSP parser, an API analyser, all as MCP tools.

### The agents

Requirement agent, code-analysis agent, business-rule agent, then an API-mapping agent, a UI-migration agent, and a validation agent. The first three work in parallel on the same story; the later ones depend on their output. Results go to a human reviewer.

### The application layer, step by step

1. **Submit:** the developer sends a request: story ID, source repo and branch, target repo and branch, migration type (for example JSP to React).
2. **Authenticate:** the identity provider issues a token; the gateway and API validate signature, expiry, identity and tenant.
3. **Authorise (RBAC):** authentication says who you are; authorisation says what you may do, including access to both repositories.
4. **Validate:** schema validation (Pydantic) plus business checks: story exists, repos and branches exist, migration type supported.
5. **Create a migration ID:** for example `MIG-2026-000123`. It becomes the **correlation ID** for logs, agent steps and results.
6. **Persist state:** a database record with status `QUEUED`, who created it and when.
7. **Idempotency:** a client-supplied key means three accidental submits create **one** job and return the existing ID.
8. **Publish to the queue**, then return **202 Accepted** with the ID and status.
9. **Why async:** a migration can take ten minutes or more. Holding an HTTP request open that long is fragile; a queue gives retries, back-pressure and independent scaling of workers.
10. **Track and approve:** progress updates, a human approval step, cancel and retry, results, and a full audit trail.

### Why this design is a good interview answer

- **Separation of concerns:** AI is non-deterministic; keep it out of the part that must always be correct (auth, state, audit).
- **Reliability:** idempotent submit, durable queue, persisted state so a worker crash resumes.
- **Safety:** every change lands as a branch for review, never straight to main.
- **Observability:** one migration ID across every component.

### Questions to rehearse

- How do you keep agents from conflicting edits? (Each owns a file set; the orchestrator merges; validation runs tests.)
- How do you verify a migrated screen? (Build, unit tests, visual or contract checks, reviewer sign-off.)
- When would a plain script beat agents? (Mechanical, repeated patterns; use agents for the judgement-heavy parts only.)

Related: [Claude Code and migration](/book/35-claude-code-and-ai-assisted-migration), [CQRS, saga, outbox](/book/30-cqrs-saga-and-transactional-outbox), [multi-agent patterns](/book/40-agent-frameworks-patterns).
