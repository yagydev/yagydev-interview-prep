---
title: MCP.03 — JSON-RPC 2.0 Internals
group: MCP Masterclass
summary: Trace two simultaneous requests and decide whether a late reply can update case C42.
---

### Case walkthrough

Meera opens C42 and C43 in separate tabs. C43 loads first. If the UI assigns replies by arrival order, a reviewer sees the wrong customer. Bind the request to its initiating view before sending it.

#### Encode

A request has jsonrpc “2.0”, a method, an ID and optional params. MCP uses named parameters. A notification omits the ID and gets no JSON-RPC reply. Never wait for notifications/initialized.

#### Correlate

Store (session, direction, ID) → pending operation, deadline and view generation. Each side can initiate requests. Preserve the difference between 7 and “7”. Never reuse an MCP request ID in the same session for the same sender.

#### Resolve

A response echoes the ID and has exactly one of result or error. Parse failure uses −32700, invalid request −32600, unknown method −32601, invalid parameters −32602 and internal error −32603. An executed tool can instead return result.isError=true.

#### Expire

A deadline ends the local wait. Send cancellation where supported, discard stale UI updates and reconcile any uncertain write by operation key. JSON-RPC correlation alone cannot deduplicate a business action. MCP 2025-11-25 does not support JSON-RPC batches.

#### Practice

Reverse the responses and close the first tab before either arrives. Assert that no stale content appears and both pending entries are eventually released.

### Hinglish

Meera ne C42 aur C43 saath khole. C43 pehle aaya. Arrival order se data dikhaya toh galat customer dikhega. Bhejne se pehle ID ko sahi tab se jodo.

#### Encode

Request mein method aur unique ID rakho. Notification mein ID nahi hoti, isliye uska reply wait mat karo.

#### Correlate

Session, direction aur ID se pending request dhoondo. Number 7 aur string “7” alag hain. Ek session mein apni ID repeat mat karo.

#### Resolve

Reply mein result ya error milega. Galat method protocol error hai. Tool chal kar fail hua toh result ke andar isError dekho.

#### Expire

Timeout ka matlab server ruk gaya aisa nahi hai. Purana reply screen pe mat lagao. Write ka status operation key se check karo.

#### Practice

Replies ulte karo aur pehla tab band karo. Check karo ki purana data na dikhe aur pending list khaali ho.
