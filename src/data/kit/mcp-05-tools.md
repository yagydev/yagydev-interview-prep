---
title: MCP.05 — Tool Discovery and Function Calling
group: MCP Masterclass
summary: Turn a model suggestion into one authorized, schema-checked case lookup.
---

### Case walkthrough

Meera asks which page is missing. Two servers advertise a lookup tool. A name alone cannot tell the host which server should receive C42.

#### Discover

After initialization check the tools capability. Follow tools/list nextCursor until exhausted. Cache by server and permission context. If listChanged was advertised, refresh on notifications/tools/list_changed. Recheck policy even on cache hits.

#### Adapt

Map approved tool names to stable aliases such as cases_lookup. Retain server identity and original name outside the model. Translate inputSchema to the model provider’s supported schema subset and validate the original schema again at execution.

#### Invoke

The model proposes arguments. The host checks required fields, size, user intent and risk. Send tools/call to the selected client. The server derives the tenant from trusted identity and enforces assignment. Require explicit confirmation for consequential actions.

#### Return

Inspect protocol errors and tool-level errors separately. Validate structuredContent against outputSchema if declared. Limit text sent to the model and attach the provider’s tool-call ID when returning the result. Stop after a bounded number of turns.

#### Practice

Give both servers the name lookup. Remove permission on one after discovery. Confirm the cached alias cannot bypass a fresh access decision.

### Hinglish

Meera ko missing page chahiye. Do servers par lookup naam ka tool hai. Sirf naam se decide nahi kar sakte ki C42 kisko bhejna hai.

#### Discover

Handshake ke baad tools capability dekho. Cursor khatam hone tak list padho. Permission ke hisaab se cache banao aur change event par refresh karo.

#### Adapt

Har approved tool ka alag alias rakho. Asli server aur naam host ke paas rahein. Provider ko simplified schema do, call se pehle original schema check karo.

#### Invoke

Model arguments suggest karega. Host fields aur user ka intent check karega. Server login se tenant nikaal ke case assignment verify karega.

#### Return

Protocol aur tool ki galti alag dekho. Output schema check karo. Model ko limited data uski call ID ke saath do aur loop ki limit rakho.

#### Practice

Dono tools ka naam lookup rakho. Discovery ke baad ek ki permission hatao. Purane alias se access nahi milna chahiye.
