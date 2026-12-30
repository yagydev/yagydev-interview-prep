# Operating model and adoption: who owns what after launch

Most enterprise AI programmes do not fail in the architecture review. They stall afterwards, when nobody owns the prompts, the evaluation set, the model upgrade or the user training. An architect who ends the design at the diagram has left the hardest part undone. This guide covers the team shape, the funding model and the adoption plan that make a design survive its first year.

## The decision

Choose three things explicitly:

1. **Who builds and runs the shared platform**, and who builds the use cases on top of it.
2. **Who decides** what is allowed: models, data, risk level, release.
3. **How the business adopts it**, because a tool nobody changes their work for has no return.

## Team shapes

| Shape | How it works | Strength | Weakness | Fits when |
| --- | --- | --- | --- | --- |
| Central team builds everything | One AI team takes requests | Consistency, control | Becomes a queue | First two or three use cases |
| Platform plus product teams | Platform team offers gateway, retrieval, evaluation, guardrails; product teams build use cases | Scales, keeps guardrails common | Needs a clear contract and funding | Five or more use cases |
| Embedded specialists | AI engineers sit in business units | Close to the problem | Duplicated tooling, uneven quality | Business units are very different |
| Centre of excellence | Small group sets standards, reviews, trains | Cheap, spreads skills | No power without a platform | Early stage, before a platform exists |

A common path: start with a central team, extract a platform at the third use case, keep a small centre of excellence for standards and review.

## Who decides what

Write a decision-rights table. Ambiguity here is the usual cause of slow releases.

| Decision | Decides | Consulted |
| --- | --- | --- |
| Add a new model or provider | Platform architect | Security, procurement, finance |
| Classify a use case's risk | Risk and compliance | Product owner, architect |
| Release a prompt or retrieval change | Product team, if the release gate passes | Quality lead |
| Change a release gate threshold | Quality lead with risk | Product owner |
| Switch a feature off during an incident | On-call engineer | Notified: product owner |

The last row matters most. Make sure someone can turn a feature off at three in the morning without a meeting.

## Funding

- **Platform costs** (gateway, shared indexes, evaluation tooling, on-call) are funded centrally or split by usage. Charge back by token and by storage so teams see the cost of their choices.
- **Use case costs** sit with the business that gets the benefit.
- **Reserve a run budget.** A common planning rule is that yearly run cost is 20 to 40 percent of build cost, for evaluation, model upgrades, prompt maintenance and support. Plans that omit it break in month eight.

## Adoption is a design problem

Adoption needs the same rigour as latency.

- **Name the workflow change.** "Analysts will draft with the assistant and review, instead of writing from scratch." If no behaviour changes, there is no benefit to measure.
- **Find champions** in each team, give them early access, and let them shape the defaults.
- **Train for judgement, not buttons.** Teach what the tool is good at, how to check an answer, and when to escalate.
- **Measure adoption and value separately.** Weekly active users says people opened it. Time saved per task, rework rate and acceptance rate say whether it helped.
- **Plan the exit of the old way.** If the old process stays equally easy, most people will keep using it.

## Worked example

A hypothetical bank has three assistants built by three teams, each with its own prompt store and no shared evaluation. Costs are rising and two teams use different guardrail rules for the same data.

- Action: form a platform team of six (two engineers, one data engineer, one quality lead, one security partner, one product manager). Offer a gateway, a shared retrieval service, an evaluation harness and a guardrail policy.
- Contract: product teams keep ownership of use cases and their release; the platform team owns uptime, shared guardrails and the model catalogue.
- After two quarters: one guardrail policy, one evaluation harness, a monthly cost report per team. The cost per request fell because teams shared caching and routing.

## Common mistakes

- Building the platform before any use case needs it.
- Creating a centre of excellence with no authority and no platform.
- Counting licences or logins as adoption.
- Leaving prompts and evaluation sets with whoever wrote them.
- Forgetting the support model: who answers a user who says the answer was wrong.

## Interview questions

**How would you organise AI delivery in a large enterprise?** Centre first, then platform plus product teams, with a decision-rights table and a charge-back model.

**How do you know the programme is working?** Value metrics per use case (time saved, acceptance, rework), platform metrics (reuse, cost per request), risk metrics (incidents, override rate).

**A business unit wants to go alone with a vendor tool. What do you do?** Offer the platform as the faster path, set the minimum controls for any route (data classification, logging, evaluation), and review exceptions rather than forbid them.

## Related in this app

- [Architecture mindset](/problem/mindset) for the habits behind these choices
- Operating model section of the [V3 platform](/problem/15)
- [Architecture templates](/problem/guides/templates)
- [Technical strategy and engineering leadership](/problem/guides/technical-strategy-and-leadership)
- [Vetting an AI tool: approve, approve with conditions, or block](/problem/guides/vetting-ai-tools)
