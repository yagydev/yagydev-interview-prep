# Prompt, model and config management: versions, tests and rollback

In a language-model system, the behaviour lives in more than code. The prompt, the model name, the retrieval settings, the tool descriptions and the guardrail rules all change what the system does. Treat them as one release unit: versioned, tested, released gradually and reversible. This guide shows how.

## The decision

Decide what counts as a "behaviour version", where each part lives, and what gate a change must pass. A behaviour version is the combination of:

- prompt templates and system instructions
- model identifier and parameters (temperature, maximum tokens)
- retrieval configuration (index version, chunking, top-k, reranker)
- tool definitions and their descriptions
- guardrail and policy rules
- output schemas

Change any of these and the behaviour changes, so each change needs the same discipline as code.

## Where things live

| Asset | Home | Why |
| --- | --- | --- |
| Prompt templates | Version control, next to the service or in a dedicated repository | Review, diff, blame, rollback |
| Model and parameters | Gateway configuration, not application code | Switch models without redeploying apps |
| Retrieval settings and index versions | Configuration with an index version tag | Reproduce an old answer |
| Guardrail rules | A policy repository owned jointly with risk | Compliance can read and approve |
| Secrets | Secret manager | Never in prompts or repositories |

A prompt registry or management tool can help, but the principle matters more than the product: every production prompt has an identifier, a version, an owner and a test history, and every response log records the versions used.

## A release pipeline

1. **Change in a branch** with a short note on intent and expected effect.
2. **Automated checks:** template renders, variables present, schema valid, no secrets, length within budget.
3. **Regression run** on the golden set. See [Evaluation from golden set to feedback loop](/problem/guides/evaluation-end-to-end).
4. **Review:** a second person reads the diff. For high-risk use cases, the quality lead and a risk partner approve.
5. **Staged release:** shadow mode (run the new version silently and compare), then canary (5 percent of traffic), then full release.
6. **Watch:** quality sampling, safety alarms, cost per task, user feedback during a defined bake time.
7. **Roll back** with one action to the previous behaviour version if a gate trips.

## Prompt hygiene

- Keep prompts **short, structured and testable.** Instruction, context, task, output format, in that order.
- **Separate data from instructions.** Mark retrieved text and user input as untrusted content, and say so in the prompt. This does not stop injection by itself, but it helps and it makes tests clearer.
- **One prompt per job.** A single mega-prompt that routes, answers and formats is hard to test.
- **Avoid hidden dependencies** on model quirks. If a prompt only works on one model snapshot, record that in its notes.
- **Record the reason** for each rule. Teams delete rules they do not understand and reintroduce the failure.

## Model upgrades are releases

A provider update, or your own move to a newer model, goes through the same pipeline. Prompts tuned for one model often shift in behaviour on another. Run the golden set, compare slices, and keep the old route available for rollback. Pin model versions where the provider allows it, and watch for silent updates behind aliases.

## Environments and tenants

Use separate configuration for development, test and production, with promotion rather than copying. If tenants need different behaviour (tone, policy, languages), parametrise the template and keep tenant overrides small, versioned and tested. Many one-off prompt forks are a maintenance trap.

## Worked example

A hypothetical support assistant gets a new rule: "offer a refund only after checking the order status". The team changes the prompt, runs the golden set of 300 questions, sees refund-handling slices improve, and a greeting slice drop from 96 to 91 percent because the model now asks for an order number too early. They revise the wording, re-run, then release in shadow mode for two days, canary at 5 percent for two more, and full release on day five. The log shows behaviour version 2.7.1 on every answer, so a complaint on day eight can be traced.

## Common mistakes

- Editing the production prompt in a console with no history.
- Changing the model name and the prompt in the same release, so a regression has no cause.
- Different prompts in each environment with no promotion path.
- No version recorded in the response log.
- No rollback rehearsal.

## Interview questions

**How do you manage prompts in production?** Version control, owner, regression tests, staged release, version recorded in logs, one-step rollback.

**How do you upgrade a model safely?** Treat it as a release: evaluation on slices, shadow, canary, keep the old route.

**How do you handle per-customer prompt differences?** Parametrised template, small versioned overrides, tests for each override.

## Related in this app

- [Multi-LLM gateway lab](/lab/gateway)
- [Python AI orchestration lab](/lab/python)
- [Blue-green deployment](/patterns/36) and [Canary release](/patterns/37)
- [Prompt injection, data exfiltration and red teaming](/problem/guides/prompt-injection-and-red-teaming)
- [Pipelines and infrastructure as code for AI resources](/book/24-devops-docker-kubernetes-terraform-ci-cd#pipelines-and-infrastructure-as-code-for-ai-resources)
