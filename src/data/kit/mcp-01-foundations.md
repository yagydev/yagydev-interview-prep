---
title: MCP.01 — Architecture and MCP Primitives
group: MCP Masterclass
summary: Follow one banking case through a host, two MCP clients and two servers. Decide when to read a resource, invoke a tool or use a prompt template.
---

### 01 · The integration problem

Meera reviews a case in a banking application. A customer has uploaded an address document twice. One screen says “missing” while another shows an unreadable second page. Meera needs the current policy, the case status and a draft reply. Those three needs call for different capabilities.

Without a shared protocol, each application might invent its own approach to discovering operations, describing arguments and interpreting errors. With the Model Context Protocol, an application can use a common message format to connect to servers that expose those capabilities. The bank still has to implement its own domain rules and access controls.

**Hinglish.** Meera ko teen cheezein chahiye. Policy padhni hai, case ka current status dekhna hai aur customer ke liye reply banana hai. MCP ek common tareeka deta hai jisse app alag systems se baat kar sake. Kaunsi file dikhani hai aur action kaun approve karega, yeh bank ki service tay karti hai.

### 02 · Who owns what?

| Component | Responsibility | C42 example |
|---|---|---|
| Host | Owns the UI, model interaction, consent, policies and client connections | ReviewDesk decides which evidence Meera may see |
| Client | Maintains one connection to a server and tracks negotiated features and request IDs | The policy client and case client have separate capability records |
| Server | Exposes selected operations and data through MCP | PolicyDesk returns a policy passage. CaseDesk checks the assignment before reading status |
| Underlying service | Owns the durable business records and domain decisions | The case API owns the current version of C42 |
| Model | Suggests an action or drafts language using selected context | Drafts a request for a clearer copy of page two |

The host decides which parts of the conversation reach each server. PolicyDesk can receive a policy URI without the customer’s entire file. CaseDesk can receive the case ID without seeing the unrelated policy catalog. The application combines the allowed results.

**Hinglish.** Host ko poora sawaal maloom hai. Policy server ko bas policy ka reference do. Case server ko C42 ki ID do. Dono ko poori chat bhejne ki zaroorat nahi hai. Har connection ki permissions aur capabilities alag rakho.

### 03 · Six primitives, two directions

| Provider | Primitive | Typical method | Design question |
|---|---|---|---|
| Server | Resource | `resources/read` | Which identified piece of context should the app load? |
| Server | Tool | `tools/call` | What operation should run with these validated arguments? |
| Server | Prompt | `prompts/get` | Which reusable template has the user selected? |
| Client | Roots | `roots/list` | Which working locations does the client present to the server? |
| Client | Sampling | `sampling/createMessage` | Can the host fulfill this model request under its policy? |
| Client | Elicitation | `elicitation/create` | Can the host ask the user for missing information through a supported mode? |

**An important distinction.** A tool can be read-only. Looking up a live case status with structured arguments is a reasonable tool. Reading a named policy passage by URI is a natural resource. A prompt template helps the reviewer compose a response. Fetching the template does not send that response to the customer.

**Hinglish.** Resource se pehchaani hui information padho. Tool se kaam karao, chahe woh sirf status lookup hi kyun na ho. Prompt se reusable instructions lo. Template milne ka matlab customer ko message chala gaya, aisa nahi hai.

### 04 · Trace a request on the wire

The following example assumes the connection is initialized, the server advertised tools and the client discovered the tool schema. The helper is fictional and the JSON illustrates a read-only lookup.

```json
{
  "jsonrpc": "2.0",
  "id": 31,
  "method": "tools/call",
  "params": {
    "name": "read_case_status",
    "arguments": { "caseId": "C42" }
  }
}
```

CaseDesk validates the arguments and checks that the authenticated reviewer can access C42. It reads the record and returns a result carrying the original request ID.

```json
{
  "jsonrpc": "2.0",
  "id": 31,
  "result": {
    "content": [
      { "type": "text", "text": "C42: page 2 is unreadable" }
    ],
    "isError": false
  }
}
```

The host matches ID 31, validates the content and shows the result beside its source. A notification has no request ID and expects no JSON-RPC response. For actions that change state, define a separate business operation ID so an uncertain retry can be reconciled.

### 05 · Choosing the connection

| Choice | Good fit | Operational concern |
|---|---|---|
| stdio | A local application starts a child server | Scope process permissions and keep diagnostics separate from protocol output |
| Streamable HTTP | Multiple reviewers use a centrally operated service | Authenticate the caller, isolate sessions, enforce deadlines and monitor availability |

The transport carries messages. JSON-RPC identifies requests, results, errors and notifications. MCP defines what the methods mean and which features must be negotiated. A successful network connection by itself cannot tell the application which tools exist.

### 06 · Architect decisions and failure drills

**Policy service unavailable.** Keep verified case status visible if permitted, show that the policy check is pending and withhold any recommendation that depends on the missing policy. Track the two services separately so the operator can find the failing dependency.

**Reviewer transfers branch.** Clear stale results, verify current assignment at the server and require fresh permission checks when reopening the case. Include a test where another branch uses the same local case number.

**Tool description changes.** Refresh discovery, check the current schema and reconsider any proposed action that depended on an earlier definition. Treat tool descriptions and returned text as untrusted input.

**Duplicate submission.** If a later tool sends the customer a request, bind approval to the exact content and case version. A lost response leaves the outcome uncertain. Query the downstream receipt by operation ID before retrying.

### 07 · Interview rehearsal

**When would you use a direct API?** For one fixed workflow with a known contract, a typed API can be simpler. MCP becomes attractive when multiple hosts need consistent discovery and access to changing capabilities. Compare the extra deployment, identity and monitoring work against the number of integrations that can be reused.

**Why keep separate clients?** A server can fail, change its capability list or lose authorization independently. A client per connection keeps protocol state separate. The host still needs explicit policy controls over shared data.

**What would you draw first?** Draw the host with a client for each server. Mark what crosses each connection. Put authorization at the data-owning service, show where a human approves a write and describe how the system behaves if a dependency disappears.

Continue to [MCP.02 — Lifecycle and Capability Negotiation](/masterclass/mcp-02-lifecycle) to inspect the handshake and eight possible outcomes.

This example follows the [MCP architecture specification](https://modelcontextprotocol.io/specification/2025-11-25/architecture) and expands the [MCP book chapter](/book/5-mcp-model-context-protocol).
