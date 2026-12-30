# Regulation and compliance: turning rules into controls

Architects are rarely asked to quote a law. They are asked to show that a design can pass an audit. The skill is to take a rule written in legal language and turn it into a control, an owner, a piece of evidence and a test. This guide gives a method that works for any regime, with the EU AI Act, data protection law and bank model-risk guidance as examples. It is a design aid, not legal advice: confirm the current text and your obligations with counsel and your compliance team.

## The decision

For each AI use case, decide three things before you pick a model or a vector store:

1. **How risky is the use case?** A chatbot that explains opening hours and a model that influences a loan decision are not the same system.
2. **Which obligations follow from that risk?** Logging, human oversight, data governance, transparency, testing.
3. **What evidence will prove each obligation?** An auditor asks for records, not intentions.

## Step 1: classify the use case

Many regimes, including the EU AI Act, sort systems by risk. A useful working model has four levels:

| Level | Typical example | What changes in the design |
| --- | --- | --- |
| Prohibited | Social scoring, manipulative systems | Do not build it |
| High risk | Credit decisions, hiring, safety components, access to essential services | Full control set: risk management, data governance, logs, human oversight, accuracy testing, documentation |
| Transparency only | A customer chatbot, generated content | Tell people they are talking to AI; label generated content |
| Minimal | Spell check, internal search ranking | Normal engineering practice |

The same product can contain several levels. An assistant that answers questions is low risk. The moment it drafts a decision letter that a clerk signs without reading, it has moved up. Classify each capability, not the product name.

## Step 2: map each obligation to a control

Write a control matrix. One row per obligation, with four columns that an auditor will ask for.

| Obligation | Control in the design | Owner | Evidence |
| --- | --- | --- | --- |
| Keep records of what the system did | Immutable audit log of prompt, retrieved sources, model version, output, approver | Platform team | Sample of 25 traces per quarter, retention policy |
| Human oversight of consequential output | Approval step with the reviewer able to see sources and reject | Product owner | Approval rate, override rate, reviewer training record |
| Data governance | Lineage from source to index, consent and purpose tags, retention and deletion | Data owner | Lineage report, deletion test results |
| Accuracy and robustness | Evaluation set, thresholds, red-team results, release gate | Quality lead | Evaluation report per release |
| Transparency | Disclosure text, source citations | Product owner | Screenshot and copy approved by legal |
| Third-party risk | Vendor assessment, exit plan, data-processing terms | Procurement | Signed terms, assessment file |

If a row has no owner or no evidence, it is a gap, whatever the diagram says.

## Step 3: design for audit from day one

Four design choices make compliance cheap or expensive.

- **Log the decision context, not just the answer.** Store the prompt version, the model identifier, the retrieved document versions and the approver. Without these you cannot replay a disputed answer.
- **Keep personal data out of places it cannot be deleted from.** Prompts, caches, traces and evaluation sets all copy data. Decide which stores may hold it and how deletion reaches them.
- **Separate policy from code.** A rule such as "never show account numbers" belongs in a policy layer that compliance can read and version, not in a prompt buried in a service.
- **Make human oversight real.** An approval screen that shows only the answer and a green button is theatre. Show sources, show what changed, record time spent and rejection rate.

## Worked example: a claims assistant

A hypothetical insurer wants an assistant that summarises claim files and suggests a settlement band. Classification: the summary is low risk, the settlement band influences a decision about a person, so it is treated as high risk.

- Controls added: reviewer must open at least two source documents before approving; band shown with the cited clauses; every suggestion logged with model and prompt version.
- Evidence planned: monthly override rate (target above 5 percent, because zero overrides suggests rubber-stamping), quarterly bias review across customer segments, evaluation report before every model change.
- Result: the build took about three weeks longer than a plain summariser, and the audit pack was a by-product of the logs, not a separate project.

## Common mistakes

- Treating compliance as a final review instead of a design input.
- Writing "human in the loop" on the diagram without defining what the human sees and can change.
- Logging prompts that contain personal data into a general-purpose log store.
- Assuming the vendor's certification covers your use of their service. It covers theirs.
- Forgetting that a model or prompt change is a change to a regulated system and needs the same release gate.

## Interview questions

**How would you design a GenAI feature for a regulated bank?** Start with classification, then the control matrix, then logging and approval design. Name the evidence for each control. Mention the third-party exit plan.

**What do you log, and who may read it?** Prompt version, model version, sources, output, approver, outcome. Restrict access by role, mask personal data, set retention by purpose, and test deletion.

**A regulator asks why the system gave this answer last March. What do you do?** Replay from the stored context: same prompt version, same source versions, same model identifier. If you cannot replay it, the design is not auditable.

## Related in this app

- [GenAI failure playbook](/problem/notes/failure-playbook) for the incident side
- [Architecture notes: patterns and decisions](/problem/notes/patterns)
- [Guardrails and safety lab](/lab/guardrails) and [Human-in-the-loop approvals lab](/lab/approvals)
- [Observability and LLMOps lab](/lab/observability) for the audit trail
- [Vetting an AI tool: approve, approve with conditions, or block](/problem/guides/vetting-ai-tools)
