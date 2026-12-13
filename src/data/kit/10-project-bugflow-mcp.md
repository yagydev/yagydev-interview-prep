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

### What this teaches that reading cannot

- Capability negotiation and tool discovery are real protocol steps, not magic.
- Write tools (create story) need a guard; read tools do not.
- Most failures are at the edges: expired tokens, missing fields, rate limits, so errors must come back to the model in a form it can act on.

### Interview angle

"I built an MCP server so the same Azure DevOps and Jira tools can be reused by any assistant, not just one app. The create-story tool requires an approval step and uses a token that can only create stories in one project." That sentence covers reuse, safety and least privilege.

Related: [MCP](/book/5-mcp-model-context-protocol), [MCP and agents glossary](/book/13-mcp-agents-glossary), [production agents](/book/42-agent-frameworks-production).
