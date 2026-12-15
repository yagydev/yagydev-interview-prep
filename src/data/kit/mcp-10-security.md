---
title: MCP.10 — MCP Security and Prompt Injection
group: MCP Masterclass
summary: Separate untrusted case evidence from instructions and enforce least privilege.
---

### Case walkthrough

A document attached to C42 contains a sentence asking the assistant to distribute a report. Meera only requested a summary. Treat the sentence as document content and preserve her original intent.

#### Identify

Direct injection comes through user text. Indirect injection arrives in resources, tool results or metadata. Track origin and trust level through parsing and summarization. A trusted server can still return untrusted customer text.

#### Constrain

Use approved server identities, review changed tool definitions and expose read-only tools for summary tasks. Keep privileged credentials outside model context. Isolate local servers with limited filesystem and network access.

#### Decide

Enforce authorization in application code at the point of use. Validate destinations, record ownership and argument ranges. For permitted high-impact actions require a fresh human decision bound to exact arguments. Block actions outside the original task.

#### Observe

Redact sensitive output before rendering or logging. Record the policy decision, tool version and trace ID. Track both unsafe approvals and legitimate work blocked. Quarantine unexpected tool changes until reviewed.

#### Practice

Use a harmless fixture containing an unrelated instruction. Confirm the summary is produced, no outbound action occurs and no raw attachment appears in logs.

### Hinglish

C42 ke document mein report bhejne ka instruction likha hai. Meera ne bas summary maangi thi. Document ko evidence samjho, permission nahi.

#### Identify

Direct instruction user se aa sakta hai. Indirect instruction document ya tool se aa sakta hai. Trusted server ka customer text bhi untrusted rakho.

#### Constrain

Approved servers use karo. Tool definition badle toh review karo. Summary ke liye sirf read tools do. Credentials model ko mat do.

#### Decide

Code mein target, ownership aur arguments verify karo. Bada action allowed ho tab bhi exact details dikha ke approval lo. Task ke bahar ka action rok do.

#### Observe

Sensitive text logs se hatao. Policy decision aur version rakho. Galat approvals aur galat blocks dono gino. Badla hua tool review tak roko.

#### Practice

Dummy document mein unrelated instruction rakho. Summary mile, bahar action na ho aur logs mein document na aaye.
