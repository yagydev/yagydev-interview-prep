# Vetting an AI tool: approve, approve with conditions, or block

Staff want to use an AI tool that the company did not choose and does not yet trust. Many already use one without asking, which is called shadow AI. What do you do? This page is for architects and interview candidates who must give a verdict and defend it.

The scenarios are invented and the numbers are illustrative. This is not legal advice. Platform selection, detailed regulation, injection testing and contract wording are not covered.

## The decision

**Check the hard gates first. Block if one fails. Close the other gaps with named controls, or do not approve.**

- **Approve:** every gate passes and the evidence fits the data. It covers the stated plan, use and data only.
- **Approve with conditions:** every gate passes, and each remaining gap has a control, an owner and a date. If a condition lapses, the approval lapses.
- **Block:** a gate fails, or a remaining gap cannot be closed. Say what would change the answer and what to use instead.

The unit of approval is **tool + plan + use case + data class**, never the brand. A business plan can pass where a free plan of the same tool fails.

"Untrusted" means unverified, not malicious.

## Who actually receives the data

Follow the data, not the logo:

**User → app operator → hosting → model provider → analytics and other services**

This is architect reasoning about how such apps are commonly built. It is not a published statistic, so ask the vendor to confirm each hop.

If you reach a model through someone else's app, do not assume the model provider's terms cover you. For each hop ask:

- Who is it?
- What is stored, and for how long?
- Is it used for training?
- Where is it processed and stored?

If you cannot tell who operates the app, that is a finding in itself.

Under GDPR, a processor generally needs the controller's written authorisation before using sub-processors (other firms it passes the data to). Check the current text and confirm with privacy counsel.

## Hard gates before any scoring

A gate is a pass or fail test. No score makes up for a failed one.

| Gate | Blocks when |
| --- | --- |
| Operator | No identifiable organisation is responsible |
| Terms | No terms or contract cover your data |
| Training | Inputs train models, with no confirmed way off on this plan |
| Data chain | Sub-processors or storage location are too unclear for the data class |
| Deletion | You cannot get your data deleted |
| Accounts | Data is not public and accounts are not organisation-managed |
| Permitted use | Law, contract or policy does not allow this use of this data |

Gates tighten as data gets more sensitive. A use limited to public data can pass the accounts gate with personal sign-ups.

Compare only the tools that pass. For that, use the [vendor scorecard](/problem/guides/build-vs-buy#scoring-vendors).

## Claims versus evidence

Ask what supports each claim. The evidence below runs roughly from weakest to strongest, but your own test answers a different question from the rest.

| Evidence | What it shows | What it does not |
| --- | --- | --- |
| Marketing page or badge | What the vendor says | That it is true or binding |
| Published policy | Stated practice today | That it cannot change |
| Signed contract or data processing agreement | What the vendor has committed to | That controls work |
| Independent attestation or certificate | An outside check of a stated service, scope and period | Anything outside them |
| Your own test | Behaviour you saw that day | Retention, training or future behaviour |

Match the evidence to the data class. A published policy may be enough for public text. Internal text needs signed terms. Personal or confidential data needs signed terms and something that backs them, such as an independent report.

## What may be pasted in

Organisations set their own data classes. This is an illustrative starting point.

| Data | Unapproved tool | Approved tool |
| --- | --- | --- |
| Public | Only if policy allows | Yes, within the approved use |
| Internal | No | Only if the approval names it |
| Confidential or personal | No | Only if named, with controls |
| Data that a law or contract bars from this tool | Never | Never |
| Passwords, keys and other secrets | Never | Never |

A sentence staff can remember: **unapproved means public at most, approved means only what the approval names, and secrets never.**

"Approved" includes approval with conditions, while the conditions hold. A blocked tool gets nothing.

## Trial it safely

Test before the final verdict, without putting real data at risk. A pilot with real, permitted data comes only after approval.

- Read the terms first and stay within them.
- Do not scan or probe the vendor's systems without permission.
- Use synthetic data only.
- Plant invented canary values (unique fake strings). Never use real secrets.
- Use work accounts, a few users and a time box.
- Write the exit criteria before you start.
- Watch where traffic goes from your own network, where policy and terms allow.

A canary that never reappears proves nothing about retention or training.

## Controls and their limits

A condition is only as good as the control behind it. State what each one misses.

| Control | Helps with | Limit |
| --- | --- | --- |
| Single sign-on (SSO) with automated offboarding | Removing leavers | Personal accounts stay outside |
| Egress or cloud access security broker (CASB) rules | Seeing and blocking destinations | Personal devices and new domains |
| Data loss prevention (DLP) | Catching sensitive text on the way out | Retyping, photos, content it cannot read |
| Browser extension allow-list | Stopping unreviewed extensions | Unmanaged browsers |
| Restricted app consent, narrow scopes | Limiting what a tool can read | Access already granted until reviewed |
| Usage audit | Spotting drift from the approved use | Only what is logged |

The UK National Cyber Security Centre (NCSC), in its guidance on using software as a service securely, favours single sign-on where possible. For the integrations and extensions connected to a service, it advises an allow-list, only the permissions they need, and regular review.

For DLP rules that depend on the destination, see the [guardrails lab](/lab/guardrails).

## Offer a sanctioned alternative

A block with nothing in its place pushes use out of sight. The UK NCSC, in its writing on shadow AI, advises understanding why staff use unapproved AI, offering secure alternatives and building an open culture.

Give people a fast request route with a stated turnaround, for example 10 working days (illustrative). Then measure:

- time from request to verdict
- traffic to unapproved tools
- use of the approved tool

If turnaround slips and unapproved traffic rises, your process is the problem.

## If data has already been pasted

1. Stop the use.
2. Rotate any exposed password or key at once. Do not wait for the review.
3. Record who, what, when, which plan and which settings.
4. Ask for deletion in writing and keep the reply. A request is not proof of deletion.
5. Hand it to the privacy and security owners. They decide on notification.
6. Do not blame people for reporting themselves, or the next one stays quiet.

Not every paste is a notifiable breach. Where notification is required under GDPR, the window is short: without undue delay and, where feasible, within 72 hours of the controller becoming aware. Check the current text.

## Re-review and offboarding

An approval expires. Review it on a set date, and sooner if any of these change or happen:

- terms or ownership
- sub-processors
- model or features, especially agents and connectors
- a security incident
- renewal

To exit: revoke access grants and SSO, remove extensions, export what you need, ask for confirmation of deletion and update the allow-list.

## Worked example: an AI writing assistant for a marketing team

Everything here is invented and illustrative.

A marketing team of 40 asks for an AI writing assistant. An estimated 12 already use its free plan. Behind the app operator are a hosting service and a model provider. The team wants to paste public and internal text.

**First pass: free plan. Verdict: block.**

- **Operator:** pass. A named company.
- **Terms:** fail. Nothing covers company data.
- **Training:** fail. No confirmed way off.
- **Data chain:** pass. Parties and regions are listed.
- **Deletion:** pass. Available on request.
- **Accounts:** fail. Personal sign-ups, and the data is not public.
- **Permitted use:** pass. No personal data.

What would change the answer: a plan with signed terms, training turned off and organisation-managed accounts. Until then, the team uses the company's approved assistant.

**Second pass: business plan. Verdict: approve with conditions.** A short test with synthetic data came first and met its exit criteria. All seven gates now pass. Signed business terms cover company data and deletion, with a data processing agreement for personal data such as account details. The contract turns training off, and accounts are organisation-managed. Operator, data chain and permitted use are unchanged.

Two gaps remain, each with a control, owner and date:

1. **No confirmed notice of sub-processor changes.** The tool owner checks the list monthly and, within 60 days, gets the vendor's written agreement to notify changes.
2. **No automated offboarding.** The identity team runs a weekly leaver check and automates it within 90 days.

The approval also says:

- business plan only, signed in through SSO
- public and internal text, with no personal or customer data
- no connectors and no browser extension
- a 4-week pilot with 8 users before wider use
- a named tool owner, and review every 6 months
- the 12 free accounts closed, and what was pasted into them reviewed

Decision record line: "Approved with conditions: business plan, marketing drafting, public and internal data, tool owner named, pilot first, review in 6 months." Keep it as a [decision record](/problem/guides/templates#1-architecture-decision-record-adr) and track the gaps in the [risk register](/problem/guides/templates#3-risk-register).

## Common mistakes

- Approving a brand instead of a plan, use and data class.
- Trusting a badge without reading what it covers.
- Assuming the model provider's terms apply to the app.
- Scoring before checking the gates.
- Blocking with no alternative.
- Approving with no owner or review date.
- Testing with real data.

## Interview questions

**Staff already use it. What do you do on Monday?** Find out who uses it and with what data, stop sensitive data going in, offer an interim option, then assess. Handle anything already pasted as a possible incident.

**The vendor says it is certified and does not train on data. Is that enough?** No. If they cite SOC 2 or ISO/IEC 27001, ask which service, which scope, which period, and whether it covers the plan we would use. Then look for the training promise in the contract for that plan.

**It is a wrapper over a well-known model. Is it as safe as the model?** Do not assume so. The app operator and every other hop have their own terms, storage and weaknesses.

**Leadership wants a yes this week. What do you say?** The gates are not negotiable. A narrow yes, with conditions, for public data may be possible this week if the gates pass for that use.

## Related in this app

- [Regulation and compliance: classify the use case](/problem/guides/regulation-and-compliance#step-1-classify-the-use-case)
- [Architect templates](/problem/guides/templates) for recording the verdict
- [Build, buy or borrow: keeping an exit](/problem/guides/build-vs-buy#keeping-an-exit)
- [Operating model: adoption is a design problem](/problem/guides/operating-model#adoption-is-a-design-problem)
- [Prompt injection: exfiltration channels](/problem/guides/prompt-injection-and-red-teaming#exfiltration-channels)
- [MCP security lab](/lab/mcp) for an approved registry of tool servers
- [Identity, security and SSO](/kit/45-identity-security-sso)
