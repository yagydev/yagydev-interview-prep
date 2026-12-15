---
title: MCP.04 — stdio, SSE and Streamable HTTP Internals
group: MCP Masterclass
summary: Compare a laptop process with a remote review service and recover a broken stream.
---

### Case walkthrough

A local document reader works in development. In production, a proxy buffers progress until the entire review finishes. Meera wants live progress and a safe way to reconnect.

#### Local process

With stdio the client starts a child process. Write one UTF-8 JSON-RPC message per line to stdin and read stdout. Escape embedded newlines. Send diagnostics to stderr. Bound the child’s environment and drain both output streams.

#### Legacy SSE

Older HTTP+SSE opens a server event stream and receives an endpoint event identifying where to POST messages. Replies arrive on the open stream. Keep this path only for compatible legacy peers and validate the advertised origin.

#### Streamable HTTP

Use a single MCP endpoint. POST each message with Accept for JSON and event streams. A request can receive JSON or SSE. An accepted notification gets 202 without a response body. A separate GET stream is optional and can return 405. Forward negotiated version and any issued session ID on subsequent requests.

#### Resume

Disable buffering for streams and align proxy idle timeouts. Where event IDs and replay are supported, reconnect via GET with Last-Event-ID. A session 404 requires fresh initialization without the expired ID. Reconcile an interrupted write before reissuing it.

#### Practice

Compare the headers and first byte time for a direct request and a proxied stream. Simulate a dropped connection after the first event and verify replay does not duplicate visible progress.

### Hinglish

Laptop pe reader sahi chala. Production proxy ne saare updates rok kar end mein bheje. Meera ko live progress aur safe reconnect chahiye.

#### Local process

Client child process chalata hai. stdin aur stdout par har line mein ek message rakho. Logs stderr par bhejo warna parser tootega.

#### Legacy SSE

Purane transport mein pehle SSE stream khulti hai. Endpoint event batata hai POST kahaan bhejna hai. Reply stream par aata hai.

#### Streamable HTTP

Ek endpoint par POST karo. Request ka reply JSON ya SSE ho sakta hai. Notification ka 202 khaali hai. Agli calls mein version aur mila hua session ID bhejo.

#### Resume

Proxy buffering hatao. Replay support ho toh last event ID se GET karo. Session 404 de toh naya handshake karo. Write repeat karne se pehle uska status dekho.

#### Practice

Direct aur proxy ka first byte time compare karo. Pehle event ke baad disconnect karke dekho ki update double na ho.
