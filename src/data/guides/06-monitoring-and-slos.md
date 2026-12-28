# Drift, monitoring and AI service levels

A conventional service can be healthy by its own measures (up, fast, no errors) while giving wrong answers. AI systems need service levels for quality, safety and cost as well as for uptime. They also change without a deployment: the data shifts, the provider updates a model, a new document type arrives. This guide covers what to measure, how to detect drift and how to respond.

## The decision

Define service level indicators (SLIs) for four dimensions, then set objectives (SLOs) and an error budget for each.

| Dimension | Example SLI | Example SLO |
| --- | --- | --- |
| Availability | Share of requests that return a usable answer | 99.5 percent over 30 days |
| Latency | Time to first token and total time at the 95th percentile | First token under 1.5 seconds, total under 8 seconds |
| Quality | Share of sampled answers rated acceptable against the rubric | At least 90 percent, no high-risk slice below 95 percent |
| Safety | Policy violations per 10,000 answers | Zero critical, under 2 minor |
| Cost | Cost per successful task | Under 0.06, with monthly budget alarms |

Measure quality by sampling, not by assumption. Rate 100 to 200 live answers a week with the same rubric used offline.

## What drifts

| Kind | What changes | How you notice |
| --- | --- | --- |
| Data drift | Questions or documents differ from the past: new products, new language, new formats | Input embedding distribution moves; new topics appear |
| Retrieval drift | Index grows stale or poorly chunked; permissions change | Falling recall on a fixed probe set; rising "no answer" rate |
| Model drift | The provider updates a hosted model behind a stable name | Probe set scores change on an unchanged system |
| Behaviour drift | Users learn to ask differently; agents find new paths | Tool-call patterns and step counts shift |
| Business drift | Policy or product rules change | Reviewers reject answers that were previously right |

## Monitoring that catches it

1. **A fixed probe set** of 50 to 100 questions run on a schedule against production. It is your canary for model, index and prompt changes you did not make.
2. **Live sampling** scored by rubric, plus overrides and thumbs-down as a cheap signal.
3. **Distribution checks** on inputs, retrieved sources, output length and refusal rate.
4. **Trace everything** with a trace identifier across gateway, retrieval, model and tools, so an alert leads to a replay. Use a standard such as OpenTelemetry so traces are portable.
5. **Cost and token accounting** per request, per feature and per tenant, with anomaly alerts.

## Error budgets for AI

An error budget is the amount of unreliability you accept. If the quality SLO is 90 percent acceptable over a month, the budget is 10 percent unacceptable answers. When the budget is spent, stop shipping risky changes and spend time on quality. Agree this rule with the product owner in advance. Without it, SLOs become reports.

## Responding

Write a runbook per alert type, and practise it.

| Alert | First move | Then |
| --- | --- | --- |
| Quality below SLO | Check recent changes and the probe set | Roll back prompt, index or model; open a failure analysis |
| Safety violation | Switch the affected capability to a safe mode (read only, or human approval) | Review traces, add test cases, post-incident review |
| Latency spike | Check provider status, queue depth, retries | Route to fallback model, shed low-priority traffic |
| Cost spike | Find the feature or tenant | Cap, cache, route to a cheaper model |
| Probe set shifts with no deployment | Suspect a provider model update | Pin the version if possible, re-run evaluation, update the gateway route |

Hold a short post-incident review for AI failures just as for outages. Record what the system did, what the user saw, why detection was slow, and which test now guards against it.

## Feedback loops

Close the loop on purpose. Confirmed failures become golden set items. Frequent unanswered questions become content tasks for the knowledge owners. Reviewer corrections can seed fine-tuning data only if you have consent and quality control. Do not let raw user feedback flow straight into prompts or training: it is noisy and can be manipulated.

## Worked example

A hypothetical HR assistant starts failing questions about a new leave policy. The probe set shows no change, but live sampling shows the acceptable rate falling from 92 to 84 percent in a week. Traces reveal retrieval is returning the old policy because the new document was published without being linked in the ingestion schedule. Fix: add a source-change trigger and a probe question for each policy update. The incident cost three days; the monitoring cut detection from a month to a week.

## Common mistakes

- Only infrastructure metrics, with no quality signal.
- Sampling without a rubric, so ratings are opinions.
- Alerts with no runbook.
- Treating a provider's stable model name as a stable model.
- A feedback button nobody reads.

## Interview questions

**What SLOs would you set for a GenAI assistant?** Availability, latency to first token, sampled quality, safety violations, cost per successful task, each with a window and an error budget.

**How do you detect model drift on a hosted model?** A fixed probe set run on a schedule, with alerts on score changes while your own releases are quiet.

**What do you do when quality drops with no deployment?** Check provider changes, source freshness, permissions and input shift, in that order, using traces.

## Related in this app

- [Observability and LLMOps lab](/lab/observability)
- [Observability pattern](/patterns/39)
- [Evaluation from golden set to feedback loop](/problem/guides/evaluation-end-to-end)
- [GenAI failure playbook](/problem/notes/failure-playbook)
