---
title: MCP.02 — Lifecycle and Capability Negotiation
group: MCP Masterclass
summary: Follow a banking assistant from initialize to shutdown. Explore version fallback, feature discovery, permissions, timeouts and session recovery in English and Hinglish.
---

### 03 · What the handshake establishes

Meera opens a review application and asks, “Do we still need page two for case C42?” The host manages her identity, consent and UI. Its MCP client communicates with one configured server. A second server gets a separate client connection with its own negotiated version and capabilities. The language model may suggest a tool. The application controls whether a message is sent.

**Hinglish.** Meera ne C42 ka status poochha. Host pehle dekhega ki kis server se baat karni hai. Client aur server decide karenge ki dono kaunsa protocol samajhte hain. Uske baad hi tools ki list milegi. C42 padhne ki permission alag se check hogi.

| Phase | What happens | What to verify |
|---|---|---|
| Transport | Start a local process or prepare an HTTP endpoint | Peer identity, credentials where required and connection deadline |
| Initialization | Client sends `initialize` with `protocolVersion`, `capabilities` and `clientInfo` | Start with a version the client implements |
| Reply | Server returns its version, `capabilities` and `serverInfo` | Response ID matches the request and the selected version is supported |
| Ready | Client sends `notifications/initialized` | No JSON-RPC ID or reply for this notification |
| Operation | Discover and use supported methods | Validate schema, current policy and result |
| Shutdown | End the transport and release state | Stop issuing calls and clean up pending work |

**Why three messages?** The request tells the server what the client understands. The result tells the client what the server chose. The final notification confirms that the client accepted the result. Before the initialization reply the client should hold ordinary requests apart from pings. Until the ready notification, the server should hold ordinary requests apart from pings and logging. Never cancel the initialization request. If initialization cannot complete within the local deadline, close the transport and report the failed connection.

### 04 · Version selection

Suppose ReviewDesk supports revisions 2025-11-25 and 2025-06-18. The dates here identify protocol revisions. ReviewDesk 1.0.0 and CaseDesk 2.1.0 are implementation versions and can differ freely.

| Client proposes | Server returns | Decision |
|---|---|---|
| 2025-11-25 | 2025-11-25 | Continue using the requested revision |
| 2025-11-25 | 2025-06-18 | Accept because this client also implements that revision |
| 2025-11-25 | 2024-11-05 | Disconnect because this client lacks that implementation |

The server returns the requested revision when it supports it. Otherwise it offers a revision it does support. The client checks membership in its implemented set. Sorting date strings cannot establish compatibility. If an alternative is accepted, use that revision’s schemas and features throughout the connection.

**Hinglish.** Server ne purani date bheji toh pehle dekho client ke paas us version ka implementation hai ya nahi. Support hai toh usi version ke rules follow karo. Nahi hai toh handshake wahin roko.

### 05 · Capability direction matters

Capabilities are directional. A client offering roots and a server offering tools can work together even though the two lists have no matching names. Check the advertised feature, its nested options, the agreed protocol revision and the requesting user’s authorization before using it.

| Advertised by | Capability | What the peer may request or receive |
|---|---|---|
| Server | `tools` | Client discovers definitions with `tools/list` and invokes an available tool with `tools/call` |
| Server | `resources` | Client lists or reads context. Check `subscribe` before requesting subscriptions |
| Server | `prompts` | Client discovers templates and retrieves a selected prompt |
| Server | `logging` | Client may set the logging level and receive structured log notifications |
| Server | `completions` | Client may request suggestions for eligible prompt or resource arguments |
| Client | `roots` | Server can ask for the client’s listed filesystem roots. Enforce access separately |
| Client | `sampling` | Server can request model generation from the host under its controls |
| Client | `elicitation` | Server can request user input through a supported mode |
| Either | `tasks` | In this revision, inspect experimental task support for the exact operation and direction |
| Either | `experimental` | Use an extension only when both sides understand its contract |

**Reading nested flags.** An absent `tools` field means this server did not advertise tool support. A present `tools: {}` advertises tools without a promise of list-change notifications. With `tools.listChanged: true`, handle `notifications/tools/list_changed` by refreshing the catalog. Resource subscriptions and catalog changes are distinct. A changed resource body may require a fresh read even when the list of URIs stays the same.

**Hinglish.** Server ne tools offer kiye toh client list maang sakta hai. Client ne sampling offer nahi ki toh server model call ki demand nahi kar sakta. List mein naam milna aur user ko action ki permission milna do alag checks hain.

### 06 · From discovery to case status

1. Fetch `tools/list`. Follow `nextCursor` until the required entry is found or the catalog ends. An empty list is a valid result.
2. Validate the tool name, description and input schema before presenting it. Keep cached catalogs scoped to the server, identity and negotiated context.
3. ReviewDesk proposes `read_case_status` with the string argument `caseId` set to `C42`. Check the current assignment and consent.
4. The client sends `tools/call` with a fresh request ID. The server validates the input and the caller’s current access to that specific case.
5. Match the response ID, inspect errors and validate the returned content. The UI can show “Awaiting a clearer copy of page 2.” Treat returned text as data.
6. If the catalog changes, refresh it and validate any pending proposal against the new schema. If the tool disappeared, discard the proposal.

**Compare with BugFlow.** Substitute a ticket lookup for the case lookup. A read-only catalog may still be useful when a ticket-creation tool is absent. If a creation request loses its response, use a separate business operation ID and check the ticket system before retrying. A JSON-RPC request ID correlates a reply. It does not prevent duplicate writes.

### 07 · Failure and recovery decisions

| Observation | Meaning | Architect’s response |
|---|---|---|
| Initialization error | No usable agreement | Close the failed connection and surface the incompatibility |
| Server offers only resources | Valid connection with fewer features | Disable tool actions. Use a resource only if it answers the question |
| JSON-RPC error such as `-32601` | Method unavailable | Check negotiated features and method spelling |
| Successful JSON-RPC result with `isError: true` | Tool execution reported a failure | Inspect the tool error and correct the request where appropriate |
| Progress notification | A request is still being processed | Update the UI and enforce a hard overall deadline |
| Ordinary request times out | Outcome may be unknown | Stop waiting and signal cancellation where applicable. Reconcile writes |
| Session-bearing HTTP request returns 404 | That session has ended | Initialize without the old session ID and rediscover features |
| User loses access | Earlier discovery can be stale | Block the action even if it is still listed |

**Hinglish.** Timeout ka matlab yeh nahi ki remote action fail hua. Pehle operation ID se result verify karo. Tool list purani ho gayi toh dobara discovery karo. Session expire hua toh purani ID hata kar handshake phir se karo.

### 08 · Transport and shutdown

| Concern | stdio | Streamable HTTP |
|---|---|---|
| Connection | Local process with input and output pipes | MCP endpoint with HTTP requests and optional event streams |
| Framing | One JSON-RPC message per line. Keep diagnostics off stdout | POST messages and handle the applicable JSON or event-stream response |
| State | Keep state with the live process | Send `MCP-Protocol-Version` after negotiation. If the server issued `Mcp-Session-Id`, return it on subsequent requests |
| Close | Close the child’s input, wait for exit, then use bounded termination if necessary | For an issued session, request termination with DELETE when finished. Handle 405 if unsupported and close connections |

There is no general MCP shutdown RPC in this revision. Closing an HTTP stream alone does not establish that an in-flight operation was cancelled. Keep authentication credentials and session identifiers out of logs.

### 09 · Architect interview drill

**Why does the server advertise tools before listing them?**

The capability tells the client which protocol family it can use. Discovery returns the specific names and schemas currently exposed to this caller. Authorization controls whether the selected action can run on the requested record.

**Can the server ask the client for sampling whenever it needs a model?**

Check the client’s sampling capability, the agreed revision, the request context and host policy. If unavailable, use a supported alternative or report the limitation. Each client connection can differ.

**How would you test this in production-like conditions?**

Use a mock server to vary the revision, omit tools, change a schema, delay a reply and expire a session. Assert the exact message order and the absence of disallowed calls. Track handshake duration, incompatible versions, feature availability, refresh counts, timeouts and tool failures separately. Log correlation IDs and redacted metadata.

**A short answer to rehearse.** “I separate connection setup, feature discovery and permission checks. My client proposes a supported version, validates the server’s reply and signals readiness. It discovers only advertised features. Before any action, both the host and service enforce the relevant policy. I bound request duration, reconcile uncertain writes and close the transport cleanly.”

### Reference notes and specification

This walkthrough expands the site’s [MCP chapter](/book/5-mcp-model-context-protocol), [BugFlow project](/kit/10-project-bugflow-mcp) and [agents and tools question bank](/kit/13-qb-agents-and-mcp). The case and wire examples are illustrative. The lesson uses a fixed revision so you can compare each diagram with the [MCP lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle), [transports](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports), [tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) and [cancellation](https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/cancellation) specifications.
