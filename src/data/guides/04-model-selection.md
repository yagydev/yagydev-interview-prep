# Choosing a model: open-weight, hosted, reasoning and small

Model choice is a recurring decision, not a one-time purchase. New models appear every few months, prices fall, and your needs change. A good design makes the choice easy to revisit. This guide gives a method for choosing, including when to prefer an open-weight model, a small model or a reasoning model.

## The decision

For each task in the system, not for the system as a whole, decide:

1. Which **capability** it needs: extraction, classification, drafting, multi-step reasoning, tool use, vision.
2. Which **constraints** apply: data location, latency, cost per task, availability, licence.
3. Which **model class** meets both at the lowest total cost.

Most production systems use two or three models behind a gateway: a small fast one for routine work, a larger one for hard cases, and sometimes a reasoning model for planning.

## Model classes

| Class | Strengths | Costs and risks | Typical use |
| --- | --- | --- | --- |
| Large hosted model | Best general quality, no infrastructure | Per-token cost, data leaves your boundary, provider changes | Hard drafting, complex tool use |
| Small hosted model | Cheap and fast | Weaker on subtle tasks | Classification, extraction, routing, summaries |
| Reasoning model | Better on multi-step problems, planning, maths | Slower, more tokens, higher cost, harder to bound | Planning, analysis, code, hard exceptions |
| Open-weight model, self-hosted | Data stays inside, control of version, predictable cost at high volume | You run GPUs, patching, scaling, safety tuning | Strict residency, very high volume, offline sites |
| Fine-tuned small model | Cheap and consistent on a narrow task | Needs data, evaluation, retraining as the domain changes | Stable, high-volume, narrow tasks |

## A selection method that holds up

1. **Write the task and the acceptance bar.** "Extract the six fields from a claim form with 98 percent field accuracy."
2. **Build a small evaluation set** from real, anonymised examples: 100 to 300 items with expected outputs. See [Evaluation from golden set to feedback loop](/problem/guides/evaluation-end-to-end).
3. **Run three or four candidates** from different classes on the same set with the same prompt budget.
4. **Record quality, latency at your percentile target, and cost per successful task.**
5. **Pick the cheapest model that clears the bar with margin**, and set up routing to a stronger one for the failures.
6. **Re-run the comparison every quarter**, or when a notable release arrives. Keep the harness; the models will change.

## When open-weight is the right answer

Choose it for a reason, not for fashion. Good reasons: a regulator or contract forbids sending the data to a third party; volume is high enough that owned GPUs are cheaper; you need a fixed model version for years; the site is air-gapped. Weak reasons: "to avoid lock-in" (a gateway does that more cheaply) or "free" (it is not, once you count GPUs, engineers and on-call).

Check the **licence** as an architecture input. Terms differ on commercial use, size thresholds and permitted purposes. Record the licence and its limits in the decision record.

## Data sovereignty

Sovereignty is about where data is stored and processed, who can access it, and which jurisdiction's law applies. Ask: which regions can the provider serve us from, does it retain prompts, who are its sub-processors, and can we use customer-managed keys. If the answers fail your policy, the options are a region-pinned managed service, a private deployment, or a self-hosted open-weight model.

## Reasoning models: use with a budget

A reasoning model spends extra tokens thinking before it answers. That helps on planning and analysis and hurts on simple tasks, where it adds latency and cost without improving the answer. Set a thinking-token budget, a timeout and a fallback, and measure whether the extra quality is worth the extra cost on your own set. Never put one in a path that needs a quick answer without a time limit.

## Worked example

A hypothetical insurer needs three tasks: classify incoming emails, extract fields from claim forms, and draft a response for complex cases.

| Task | Candidate that cleared the bar | Cost per 1,000 tasks |
| --- | --- | --- |
| Email classification | Small hosted model | 0.40 |
| Field extraction | Small model with schema output | 1.10 |
| Complex draft | Large hosted model, with human review | 24.00 |

A single large model would have met all three bars, at about ten times the cost on the first two. Routing by task saved most of the bill and cut median latency.

## Common mistakes

- Choosing by public leaderboard instead of your task.
- Comparing models with different prompts and then crediting the model.
- Locking one model name into application code.
- Ignoring the failure tail: the average passes while the worst 5 percent are harmful.
- Treating a fine-tune as permanent. The domain moves; the evaluation set must too.

## Interview questions

**How do you choose between a hosted and a self-hosted model?** Data constraints first, then volume economics, then team capacity. Show a three-year cost line with GPUs, people and on-call.

**When would you not use a reasoning model?** On routine, latency-sensitive tasks; where output must be tightly bounded; where a small model clears the bar.

**How do you make model change cheap?** Gateway, evaluation harness, prompts in version control, routing by task, quarterly bake-off.

## Related in this app

- [Multi-LLM gateway lab](/lab/gateway) and [LLM inference lab](/lab/inference)
- [Build, buy or borrow](/problem/guides/build-vs-buy)
- [LLM and Transformer 140 questions](/kit/17-llm-transformer-140-answers)
