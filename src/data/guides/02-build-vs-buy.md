# Build, buy or borrow: choosing a vendor and keeping an exit

"Should we build it or buy it?" is rarely a yes or no. Every AI platform is a stack of layers, and each layer can be built, bought or borrowed (used as a managed service or open-source component). The architect's job is to decide layer by layer, to price the choice honestly, and to keep a way out.

## The decision

Split the stack before you debate it. A typical enterprise assistant has these layers:

1. Foundation model
2. Retrieval and data pipelines
3. Orchestration and tool calling
4. Guardrails and policy
5. Evaluation and monitoring
6. Application and user experience

Most teams should buy or borrow the bottom layers and build where their own knowledge and rules live. The model is a commodity input. Your documents, permissions, workflows and evaluation sets are the asset.

## A simple test for each layer

| Question | Leans to build | Leans to buy |
| --- | --- | --- |
| Does it differentiate us with customers? | Yes | No |
| Is it close to our regulated data and rules? | Yes | No |
| Is there a mature market with several suppliers? | No | Yes |
| Can we staff it for three years? | Yes | No |
| Is switching away expensive? | Build or isolate it | Buy only with an exit |

## Scoring vendors

Use a weighted scorecard so the debate is about weights, not about favourites.

| Criterion | Weight | What to check |
| --- | --- | --- |
| Quality on your tasks | 30% | Run your own evaluation set, not their demo |
| Security and data handling | 20% | Data residency, retention, training on your data, audit logs |
| Total cost at your volume | 15% | See the cost model below |
| Reliability and support | 10% | Service levels, status history, escalation path |
| Integration effort | 10% | SSO, network model, SDKs, observability hooks |
| Lock-in and exit | 10% | Portable formats, open interfaces, export of data and prompts |
| Roadmap and viability | 5% | Funding, release cadence, customer base |

Scores below the line on security or quality are disqualifying, whatever the total.

## Total cost, not price per token

Compare over three years, with volumes you can defend.

- **Build:** engineers, on-call, GPUs or managed hosting, evaluation, security review, opportunity cost.
- **Buy:** licence or usage fees, integration, internal admin, training, premium support, egress and storage.
- **Hidden in both:** data preparation, prompt and workflow maintenance, evaluation after every model change, incident response.

A quick shape check: at 2 million requests a month and an average of 3,000 tokens per request, a small price difference per million tokens becomes a visible line in the budget, while one extra engineer costs more than the entire price gap. Which dominates depends on your volume, so compute it.

## Keeping an exit

Lock-in is not a reason to avoid vendors. It is a cost to be priced and reduced.

- Put a **gateway** between applications and models so a model change is configuration, not a rewrite. See the [LLM gateway pattern](/patterns/44).
- Keep **prompts, evaluation sets, indexes' source documents and configuration** in your own repository.
- Prefer **open formats and standard interfaces** for tools and retrieval.
- Write the **exit plan** at selection time: how to export, how long a migration would take, what you would run in the meantime.
- Test the exit once a year with a small workload on a second provider.

## Worked example

A hypothetical retailer compares a managed assistant platform against a build on a hosted model plus its own retrieval.

- Evaluation on 300 real questions: platform 78 percent acceptable, build 86 percent after two weeks of tuning.
- Three-year cost: platform 1.4 million, build 1.7 million including two engineers.
- Decision: buy the model access and the vector store as managed services, build orchestration, permissions and evaluation, and keep the gateway. The 0.3 million premium buys control of the part that differentiates them.

## Common mistakes

- Choosing from a demo instead of an evaluation on your own data.
- Comparing price per token and ignoring engineering time.
- Buying a suite because one module is good, then discovering the rest do not integrate.
- Writing no exit plan, then discovering the vendor changes terms.
- Building a model-serving platform when the real asset is the knowledge around it.

## Interview questions

**Build or buy for an enterprise assistant?** Layer by layer. Buy or borrow the model and commodity infrastructure, build what holds your data, permissions and evaluation, put a gateway in between.

**How do you avoid vendor lock-in?** Gateway, portable assets, open interfaces, written exit plan, annual exit test. Say that zero lock-in is not the goal; priced and reduced lock-in is.

**How do you compare two vendors fairly?** Weighted scorecard, your own evaluation set, three-year total cost, a security gate that cannot be traded off.

## Related in this app

- [Multi-LLM gateway lab](/lab/gateway) and [LLM gateway pattern](/patterns/44)
- [Choosing a model](/problem/guides/model-selection)
- [Business discovery and cost per successful task](/problem/guides/discovery-roi)
- [Vetting an AI tool: approve, approve with conditions, or block](/problem/guides/vetting-ai-tools)
