# Business discovery, ROI and the cost of one successful task

Before any architecture, an architect needs to know what problem is being solved, for whom, and what it is worth. Most failed AI projects had a working demo and no agreed measure of success. This guide covers discovery questions, how to build an honest business case, and the unit that makes AI costs comparable: the cost of one successful task.

## The decision

Decide whether the problem is worth solving, whether AI is the right tool, and what number proves it worked. Do this before choosing a model.

## Discovery in six questions

1. **Who is the user, and what are they trying to get done?** Observe the work. Do not rely on a description of it.
2. **What does it cost today?** Time per task, volume per month, error rate, rework, delay, lost revenue.
3. **Who decides, who pays, and who is affected?** Name sponsor, owner, risk and compliance, operations and the people whose work changes.
4. **What must never happen?** Wrong advice, leaked data, an unapproved action. These become guardrails and gates.
5. **What do we have?** Data quality and access, existing systems, skills, a baseline measurement.
6. **What would we do if AI were unavailable?** A rules engine, search, a form, a process change may be the better answer.

Write the answers into a one-page problem brief. If you cannot fill the page, the project is not ready for design.

## Is AI the right tool?

| The task is | Prefer |
| --- | --- |
| Deterministic, rules are known | Code or a rules engine |
| Lookup in structured data | Query, search or a report |
| Reading, summarising or drafting from unstructured text | A language model with retrieval |
| Judgement with real consequences | A model that assists a person, not one that decides |
| Needs perfect accuracy | Not a language model alone |

## Baseline first

A target without a baseline cannot be tested. "Cut search time by 80 percent" needs today's measured time. Measure for two weeks if you must: sample twenty tasks, record time and outcome, compute the median and the spread. Keep the sample method, because you will repeat it after launch.

## The business case

Keep it simple enough to defend line by line.

**Benefit per year** = tasks per year × minutes saved per task × cost per minute × share of savings you can actually realise. The last factor matters: saved minutes become money only if they are redeployed, or headcount or overtime falls. Use 30 to 60 percent for a first estimate, and say why.

**Cost per year** = build (spread over three years) + run (model usage, hosting, support, evaluation, maintenance) + change (training, process redesign).

Show the result as a range with sensitivity: what if usage is half, if savings are 20 points lower, if the model costs double. If the case only works in the best scenario, say so.

## Cost per successful task

Price per token is not the cost of the product. Use this unit:

**Cost per successful task** = total cost of the period ÷ tasks completed acceptably.

Total cost includes model calls (including retries and failed attempts), retrieval and storage, human review time, support and a share of platform and on-call. Acceptable means it passed your quality rubric. Two systems with the same token price can differ several times on this number, because one retries, loops or needs heavy review.

A worked example with invented numbers:

| Item | Per month |
| --- | --- |
| Tasks attempted | 40,000 |
| Acceptable on first pass | 34,000 (85 percent) |
| Model and retrieval cost | 3,200 |
| Reviewer time on 6,000 weak answers, 4 minutes each, at 0.5 per minute | 12,000 |
| Platform share and support | 4,000 |
| Total | 19,200 |
| Cost per successful task (34,000 + reviewed fixes of 5,000) | 0.49 |

Raising first-pass acceptance from 85 to 92 percent removes roughly half the review cost, which is far more than any token discount. This is why quality work often pays for itself.

## Success metrics

Choose few, and separate them.

- **Outcome:** time saved, errors avoided, revenue protected, satisfaction.
- **Quality:** acceptable rate, citation accuracy, escalation rate.
- **Adoption:** share of eligible tasks done with the tool, repeat use.
- **Guardrail:** safety incidents, cost per task, latency.

Set the targets and the review date at the start, and write down what you will do if the target is missed (fix, narrow, stop).

## Common mistakes

- Starting from the technology instead of the task.
- A case with no baseline.
- Counting saved minutes as cash.
- Ignoring review and rework cost.
- Measuring usage and calling it value.
- No stop rule, so a weak pilot becomes a permanent programme.

## Interview questions

**A client wants an AI assistant. What do you ask first?** Who is the user, what does the work cost today, what must never happen, and what would we do without AI.

**How do you justify the investment?** Baseline, benefit with a realisation factor, three-year cost including run and change, sensitivity range, success metrics and a stop rule.

**How do you compare two designs on cost?** Cost per successful task, including retries, review and platform share.

## Related in this app

- [Study roadmap, Week 1](/problem/roadmap/1) and its diagnostic scenario
- [Build, buy or borrow](/problem/guides/build-vs-buy)
- [Cost, latency and observability (book chapter)](/book/10-cost-latency-observability)
