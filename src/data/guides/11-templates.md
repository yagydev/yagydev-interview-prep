# Architect templates: ADR, design review, risk register and executive paragraph

Good architects write things down in a form others can read in five minutes. These four templates cover most of what you will be asked to produce. Copy them, shorten them, and fill them with your own content. The examples use an invented assistant for a bank's service desk.

## The decision

Choose the artefact by the audience and the decision wanted. Engineers who must build need ADRs. Reviewers who must challenge need the one-page design review. Risk and audit need the register. An executive who must approve needs the paragraph. Producing all four, consistent with each other, is what a worked example of good architecture communication looks like.

## 1. Architecture decision record (ADR)

Use one page per significant decision, stored with the code. It records why, so that nobody reopens a settled question without new facts.

**Title:** Use a gateway between applications and model providers

- **Status:** Accepted, reviewed on a stated date
- **Context:** Three teams call two providers directly. Keys are spread across services, costs are invisible, and a provider outage takes down two products.
- **Decision:** All model calls go through one gateway that handles routing, keys, budgets, logging and fallback.
- **Options considered:** Keep direct calls with a shared library (cheap, but every team must upgrade together); managed gateway product (fast, less control over policy); build a thin gateway (more effort, full control).
- **Consequences:** One more component to run and secure; a single place for policy and cost control; model changes become configuration. The gateway becomes critical, so it needs its own high availability.
- **Revisit when:** monthly volume passes ten million requests, or the provider mix changes.

Rules for good ADRs: one decision each; list real alternatives and why they lost; state the downside; set a review trigger.

## 2. One-page design review

Send it before the meeting so the meeting is about decisions.

| Section | Content |
| --- | --- |
| Problem and users | Who, what task, what it costs today, success measure and baseline |
| Scope | In, out, and later |
| Design in one picture | One diagram, five to nine boxes, data flow marked |
| Key decisions | Three to five, each with a link to its ADR |
| Quality targets | Latency, availability, quality bar, cost per successful task |
| Risks and controls | Top five, with the control and owner |
| Failure behaviour | What happens when the model, retrieval or a tool fails |
| Security and data | Classification, permissions, retention, logging |
| Evaluation and release | Golden set, gates, staged release, rollback |
| Open questions | What you need the reviewers to decide |

Review checklist for the reviewer: can I tell what success looks like, what happens when it fails, who owns it after launch, and what it will cost to run.

## 3. Risk register

A short table that is reviewed on a schedule beats a long one nobody reads.

| ID | Risk | Likelihood | Impact | Control | Owner | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | Assistant quotes a withdrawn policy | Medium | High | Source-change trigger, removal within 24 hours, probe question per policy | Knowledge owner | Weekly probe results | Open |
| R2 | Prompt injection through a pasted document | Medium | High | Treat input as untrusted, tool allow-list, approval for writes, red-team tests | Security lead | Red-team report each release | Open |
| R3 | Provider outage during peak | Low | Medium | Fallback model, queue and retry, tested quarterly | Platform lead | Failover test record | Mitigated |
| R4 | Cost overrun from retries | Medium | Medium | Budget per feature, alerts, retry cap | Product owner | Monthly cost report | Open |

Score likelihood and impact on the same simple scale across the organisation. Review monthly. Close a risk only with evidence.

## 4. The executive paragraph

Executives decide in a paragraph. Write it first, then check the design supports every claim in it.

Structure: **Problem, proposal, value, cost, risk, decision needed.**

> Service-desk agents spend about 11 minutes per case searching policy documents, across 60,000 cases a month. We propose an assistant that drafts answers with cited sources for the agent to review. Our pilot estimate is a saving of four minutes per case, worth about 1.1 million a year after allowing for realisation, against a three-year cost of 1.6 million including run costs. The main risks are quoting outdated policy and leaking restricted content; both have controls and a monthly test. We ask for approval of a 12-week pilot on one queue, with a go or stop decision based on acceptance rate above 85 percent and no critical safety incident.

Tips: one number for value and one for cost; say what you will measure and when you will stop; avoid architecture words; state the decision you need.

## Common mistakes

- Writing a long design document nobody reads instead of a one-page review.
- ADRs that list one option, so they read as justification, not decision.
- A risk register with no owners, no evidence and no review date.
- An executive paragraph full of architecture words and no number.
- Numbers that differ between the paragraph, the review and the register.

## Using them together

ADRs record decisions; the design review summarises them; the risk register tracks what could go wrong; the executive paragraph asks for the decision. Keep them consistent: a number in the paragraph must come from the design review, and a risk named in the paragraph must be in the register.

## Interview questions

**How do you communicate an architecture to a sponsor?** A paragraph with problem, proposal, value, cost, risk and decision, backed by a one-page review.

**How do you keep decisions from being reopened?** ADRs with alternatives, consequences and a review trigger.

## Related in this app

- [Architecture notes: patterns and decisions](/problem/notes/patterns)
- [Business discovery, ROI and cost per successful task](/problem/guides/discovery-roi)
- [Regulation and compliance](/problem/guides/regulation-and-compliance)
- [Vetting an AI tool: approve, approve with conditions, or block](/problem/guides/vetting-ai-tools)
