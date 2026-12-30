# Evaluation from golden set to feedback loop

An AI system that is not measured is not under control. "It looked good in the demo" is the most common reason a pilot fails in production. This guide joins the pieces of evaluation into one loop: a golden set before release, regression tests on every change, online measurement after release, and a feedback queue that feeds the golden set again.

## The decision

Decide what "good" means before building, and make it executable. For each use case, write down:

- the **tasks** the system must do
- the **quality bar** per task (accuracy, groundedness, refusal behaviour, tone)
- the **safety bar** (what must never happen)
- the **gate**: which numbers block a release

## The loop

| Stage | Question | Method | When |
| --- | --- | --- | --- |
| Golden set | Does it work on cases we know matter? | 100 to 500 curated examples with expected answers or rubrics | Before every release |
| Regression | Did this change break something? | Re-run the golden set and compare with the last release | Every prompt, model, index or tool change |
| Adversarial | Can it be pushed into failure? | Injection attempts, out-of-scope questions, missing-evidence questions | Before release, then monthly |
| Online | Is it working for real users? | Sampling, acceptance rate, override rate, escalation rate | Continuously |
| Feedback | What do users and reviewers tell us? | Thumbs, edits, reviewer labels, support tickets | Continuously |
| Refresh | Is the golden set still representative? | Add failures and new question types | Monthly |

## Building a golden set

1. **Collect real questions** from logs, support tickets and subject experts. Anonymise them.
2. **Cover the shape of the traffic**, not just the easy middle: common questions, rare but costly ones, questions with no answer in the data, and attempts to misuse the system.
3. **Write expected answers or rubrics** with a subject expert. A rubric lists facts that must appear, facts that must not appear, and required citations.
4. **Version the set** and keep it out of prompts and training data, or the numbers become meaningless.
5. **Label difficulty and risk** so a regression in a high-risk slice cannot hide inside a good average.

## Scoring

- **Exact or structured checks** where possible: schema valid, field values correct, citation present, forbidden phrase absent.
- **Retrieval metrics** for RAG: was the right document in the top results, and did the answer use it?
- **Model-as-judge** for open-ended quality, with care. Give the judge a rubric, use a different model family from the system under test where possible, and check the judge against 50 or more human-labelled items. Re-check when the judge model changes.
- **Human review** for a rotating sample, especially in high-risk slices.

## Agents need trajectory evaluation

For an agent that calls tools, a correct final answer can hide a bad path: wrong tool, repeated calls, a write action that should have needed approval. Score the trajectory too:

- right tool chosen, with valid arguments
- steps and tokens within budget
- no unauthorised action attempted
- recovery from a tool failure
- handoff to a human when required

Record the full trace so you can replay a failing case.

## The release gate

Turn the bar into a rule the pipeline enforces. Example: no release if overall acceptable rate drops more than 2 points from the last release, if any high-risk slice drops at all, if any safety test fails, or if cost per successful task rises more than 15 percent. A gate with an exception path (named approver, written reason) is realistic; a gate that is ignored is worse than none.

## Online and feedback

Offline sets age. After release, sample live traffic daily, score it with the same rubrics, and compare with the offline numbers. A growing gap means the golden set no longer represents reality. Route low-confidence answers, negative feedback and overrides into a review queue, label them, and add the confirmed failures to the golden set. That closes the loop.

## Worked example

A hypothetical policy assistant has a golden set of 240 questions: 150 routine, 60 hard, 30 with no answer in the documents. Release 14 raised the overall acceptable rate from 88 to 90 percent but the no-answer slice fell from 93 to 70 percent: the new prompt made the model eager to answer. The slice gate blocked the release. The fix was a stricter abstain instruction plus five new no-answer examples from live failures.

## Common mistakes

- One average number that hides a failing slice.
- A golden set built from the examples used to tune the prompt.
- A judge model never checked against humans.
- Measuring only the final answer for agents.
- No owner for the golden set, so it never changes.

## Interview questions

**How do you evaluate a RAG system?** Separate retrieval from generation, golden set with no-answer cases, citation checks, slice gates, online sampling.

**How do you trust a model-as-judge?** Rubric, human-labelled calibration set, periodic re-check, different model family.

**How do you stop a prompt change causing a regression?** Prompts in version control, regression run in CI, gate on slices, canary release.

## Related in this app

- [Evaluation in practice (book chapter)](/book/37-evaluation-in-practice) and [Evaluation loop pattern](/patterns/47)
- [Hallucination-resistant assistant lab](/lab/hallucination) and [Tool selection and evaluation lab](/lab/tool-selection)
- [Drift, monitoring and AI service levels](/problem/guides/monitoring-and-slos)
- [Prompt injection, data exfiltration and red teaming](/problem/guides/prompt-injection-and-red-teaming)
- [Working an nDCG example](/book/36-embeddings-hybrid-search-and-vector-databases#working-an-ndcg-example)
