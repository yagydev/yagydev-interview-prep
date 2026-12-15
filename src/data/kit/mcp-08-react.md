---
title: MCP.08 — React Agentic AI Architecture
group: MCP Masterclass
summary: Design a streaming review screen with explicit approvals, cancellation and recovery.
---

### Case walkthrough

Meera opens C43 while C42 is streaming. A late approval card for C42 must never be attached to C43. Give each review run its own identity and event history.

#### Submit

React submits the case reference and user intent to a backend for frontend. The backend verifies identity, creates a run and owns MCP connections and credentials. Return a run ID and an authorized event endpoint.

#### Render

Use a reducer with queued, running, awaiting approval, completed, failed and cancelled states. Accept events only for the current run. Ignore duplicate sequence numbers and fetch a snapshot on a gap. Keep tokens separate from committed tool outcomes.

#### Approve

Display the exact action, target, changed fields and expiry. The server binds approval to reviewer, action digest and run version. Revalidate before executing and consume the approval once. Render untrusted output as plain text.

#### Recover

Close the event subscription on unmount. Use a separate cancellation endpoint to request server cancellation. After reconnect load the recorded outcome. A stopped browser stream does not prove a write was cancelled.

#### Practice

Feed the reducer C42 event 8 while C43 is visible. Then deliver C43 event 9 twice. Verify stale events are ignored and approval is never duplicated.

### Hinglish

C42 stream ke beech Meera C43 kholti hai. Purana approval card naye case mein nahi aana chahiye. Har run ki ID aur history alag rakho.

#### Submit

React backend ko case aur intent bhejta hai. Backend login check karke run banata hai. MCP credentials backend mein rakho.

#### Render

Reducer mein run ki state rakho. Galat run aur duplicate events ignore karo. Sequence beech se missing ho toh snapshot lo. Model ke words ko final result mat samjho.

#### Approve

Action, target aur expiry dikhao. Server approval ko reviewer, action aur version se jode. Change hua toh dobara approval lo. Untrusted text ko plain dikhao.

#### Recover

Screen band ho toh subscription hatao. Kaam rokne ke liye backend ko cancel bhejo. Reconnect par saved status lo. Stream rukne se write cancel confirm nahi hota.

#### Practice

C43 khol ke C42 ka event bhejo. Phir C43 ka update do baar bhejo. Approval ek hi baar dikhna chahiye.
