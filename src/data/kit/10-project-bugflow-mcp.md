---
title: Build: BugFlow, an MCP tool from Azure DevOps bugs to Jira stories
group: Hands-on projects
summary: Build your own MCP server and client, connect two real systems, add an LLM that analyses a bug and drafts a story, and require human approval before anything is created.
---

### The idea

Developers file bugs in one tracker; the delivery team plans work as stories in another. BugFlow reads bugs from **Azure DevOps**, has an LLM analyse each one, drafts a **Jira story** (title, description, acceptance criteria, priority, link to the original bug), shows it to a person, and creates it only after approval.

### Architecture

```
User -> Python app (+ LLM) -> MCP client -> MCP protocol -> our MCP server
        tools: get_bugs, get_bug_details, search_bugs, create_story
        -> Azure DevOps API   and   Jira API
```

The LLM does the reasoning; MCP gives it controlled access to tools; the two external systems hold the real data and take the real actions.

### Build order

1. **Understand the problem and MCP:** what MCP is, why it exists, client vs server vs tool, and MCP vs a plain REST API (a standard way for any model app to discover and call tools).
2. **Set up:** repository, virtual environment, project folders (app, server, client, integrations, tools, config, tests), `.env` for secrets, `.gitignore` that excludes `.env`, `.venv` and logs.
3. **Your first MCP server** with one trivial tool (`add_numbers`) so you learn the lifecycle: initialise, connect, discover capabilities, discover tools, call, respond. Understand a tool definition: name, description, input schema, validation, output.
4. **An MCP client**, then a Python app that uses it. Test the full path *user, app, client, protocol, server, tool, result*.
5. **Azure DevOps integration:** organisation, project, work items and the bug fields; a personal access token; an API client; MCP tools to list projects, list bugs, fetch bug details and search. Handle auth failure, project not found, bug not found and API failure.
6. **Jira integration:** the same shape. Tools to list projects, get an issue, search and **create a story**.
7. **Add the LLM:** give it the tool list, let it choose tools, build the analysis workflow (title, description, severity, priority, reproduction steps), generate the story.
8. **Human approval:** show the proposed story, wait for "yes", then create it.
9. **Reliability and security:** input validation, error handling for every hop (server, client, tool, each API, the LLM), request and tool logs, secrets in the environment, scoped API tokens, tool permissions.

### The remaining phases (the full 70-step plan)

- **Duplicate detection:** never create a second Jira story for a bug that already has one.
- **Testing:** unit tests for the MCP tools, the Azure DevOps client and the Jira client; MCP integration tests (client to server, tool execution); an end-to-end test (Azure bug to Jira story); and tests for failure scenarios.
- **Final architecture and interview practice:** draw the final architecture, then be able to explain the MCP client, server, protocol, tools and lifecycle; MCP vs REST API; **MCP vs function calling;** LLM plus MCP; the Azure DevOps to MCP to Jira flow; and the security considerations.
- **Final demo:** the user asks for bugs, MCP discovers tools, bugs are retrieved from Azure DevOps, the bug is analysed, a Jira story is proposed, a human approves, and the story is created.

### The question you will be asked: "Why MCP when we already have APIs?"

> "MCP and APIs solve different problems. If I have a small number of stable integrations, direct APIs are simpler and I would prefer them. If an AI agent needs to interact with many tools and I want a standardised, discoverable tool interface across those systems, MCP becomes valuable."

- APIs can do the same work. That is the traditional way, and it is fine when you have only one or two tools.
- When an agent must call, say, **20 tools**, direct integration means the AI application manages, for every system: authentication, the endpoint, request and response schemas, error handling, permissions, tool descriptions and API changes.
- **MCP gives one common contract and interface.**
- **Analogy:** without MCP, every appliance has its own remote (TV, AC, fan, lights) or you carry ten different chargers on a trip. With MCP, you carry **one USB-C cable** that works for the phone and the laptop.

### What this teaches that reading cannot

- Capability negotiation and tool discovery are real protocol steps, not magic.
- Write tools (create story) need a guard; read tools do not.
- Most failures are at the edges: expired tokens, missing fields, rate limits, so errors must come back to the model in a form it can act on.

### Interview angle

"I built an MCP server so the same Azure DevOps and Jira tools can be reused by any assistant, not just one app. The create-story tool requires an approval step and uses a token that can only create stories in one project." That sentence covers reuse, safety and least privilege.

Related: [MCP](/book/5-mcp-model-context-protocol), [MCP and agents glossary](/book/13-mcp-agents-glossary), [production agents](/book/42-agent-frameworks-production).
