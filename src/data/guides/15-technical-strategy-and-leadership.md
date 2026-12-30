# Technical strategy and engineering leadership for an AI platform

"How would you set direction for AI across several teams, and get them to follow it?" For architects preparing for senior interviews, or leading engineers who do not report to them: write a short strategy, sequence it, measure it and change it when the facts change.

All organisations and numbers here are invented and illustrative. People management such as pay, hiring process and performance reviews is not covered.

## The decision

A technical strategy settles five things:

1. **The problem** it exists to solve, with evidence.
2. **Three to five principles** that decide arguments in advance.
3. **What comes first**, and why that order.
4. **What will not be built** this year.
5. **When to revisit** the choices.

It is not a tool list or the design of one system. It says how teams should choose when you are not in the room.

A quick test: can an engineer use it to reject a reasonable idea? If every proposal fits, it has decided nothing.

## Writing the strategy

Work in this order; starting with tools invites a debate about taste.

### 1. Current state, with evidence

Count things: how many ways teams call models, which features have a release test, what share of spend you can trace to a feature, how long an approved idea takes to reach production, and what broke recently. Label estimates as estimates. These counts become your baselines.

### 2. Constraints

Write down what you cannot change this year: people, budget, data location, regulatory duties, existing contracts and fixed dates.

### 3. Principles, each with its cost

A principle is useful only if a sensible team could prefer the opposite. State what you give up.

| Principle | What it decides | Trade-off accepted |
| --- | --- | --- |
| One governed path to models | Production calls use shared keys, budgets and logs | An extra hop, and a shared part that can fail for everyone |
| No release without a test set | Quality claims need evidence before launch | Slower first releases |
| Permissions are checked at retrieval | Search returns only what this user may read | More ingestion work and some added latency |
| Share only what a second team needs | No platform features for imagined users | Some duplicate work until the need is proven |

### 4. Bets

A bet is an assumption you are spending on. Write it so it can turn out wrong: "Teams will move to a shared gateway if it saves them key handling and cost reporting." Then name the evidence that would disprove it, such as two teams still calling providers directly after two quarters.

### 5. The not-doing list

Name the attractive things you are refusing, the reason, and what would reopen each one.

## Sequencing and measures

Order the work with three questions:

- **Dependency:** what must exist before something else can work? You cannot report cost per feature until calls carry a feature label.
- **Risk:** what could hurt most if left alone? Fix a likely data leak before a developer convenience.
- **Reuse:** what will a second team use soon? Build that before anything only one team wants.

When they disagree, let risk override reuse, and accept that visible progress may slow.

Keep to a few measures, each with a baseline, a target and one named owner. Pair a platform measure (adoption) with an outcome measure (time to production, incidents), because teams can use a platform and gain nothing.

Set **review triggers** before you start: a condition that forces the plan to be reopened, such as a permission failure, a major price or terms change, or a measure that falls well behind for a quarter. Add a **stop rule** for each bet: what you will cut or shrink if it is not paying off. The price is that a trigger may interrupt work that was going well.

## Leading engineers as an architect

You usually own the direction but not the people.

- **Influence without authority:** start from the team's own problem, do some of the work with them, and show evidence from one willing team before asking the rest. This costs time you could spend designing.
- **Standards as defaults:** ship the standard as a template or library that works on day one. Allow exceptions with a reason, compensating controls, an owner and an expiry date. You accept some variation in return for honest reporting.
- **Design-review culture:** review early and in writing, ask what fails and who owns it, and separate "must change" from "I would do it differently". Reviews take engineers' time, so scale depth to risk.
- **Growing engineers:** hand over a whole decision, not just a task. Let them write the record and run the review while you coach beforehand. Expect slower first attempts and some choices you would not have made.
- **Resolving a disagreement:** agree the criteria, run a small time-boxed experiment, write a [decision record](/problem/guides/templates#1-architecture-decision-record-adr), then commit. Escalate only if the criteria themselves are disputed, and take both positions to the person who owns that priority. This is slower than ruling on the spot, so keep it for decisions that are costly to reverse.

## Worked example

A hypothetical company has six product teams (A to F). Each has its own model access and its own retrieval pipeline. It has two architects, and teams A and B each lend one engineer. Everything below is illustrative.

### The starting point

| Measure and owner | Baseline | Year target |
| --- | --- | --- |
| Model calls through a shared gateway (architect 1) | 0% | 80% |
| Teams with a release evaluation gate (architect 2) | 1 of 6 | 5 of 6 |
| Model spend traced to a feature (architect 1) | 40% | 90% |
| Weeks from approved use case to production (architect 2) | 14 | 9 |

### The plan

| Quarter | Deliver | Exit measure |
| --- | --- | --- |
| 1 | Baselines, principles, thin gateway with keys, budgets and logs | A and B live on it; 30% of calls |
| 2 | Cost report per feature, shared evaluation harness | 60% of calls; 70% of spend traced; 3 teams gated |
| 3 | Shared retrieval service with permission checks | 3 teams moved to it; 5 teams gated |
| 4 | Retire duplicate pipelines and keys | 80% of calls; 90% of spend traced; 9 weeks |

**Not doing this year:**

- No model training or fine-tuning, until a team shows that prompting and retrieval miss its quality bar.
- No shared agent framework, until two teams run agents in production.
- No single vector store migration for its own sake. Teams keep their stores unless they move to shared retrieval.

**Review trigger, written in quarter 1:** any confirmed case of retrieval returning content a user may not read reopens the sequence.

### A team refuses the gateway

In quarter 2, team E declines. It carries 25% of all calls and says the gateway will make its live suggestions too slow. With E outside, the most the plan can reach is 75% of calls, so the 80% target is at risk.

The architects agree a test with E first: the gateway may add at most 50 ms at the 95th percentile (the slowest one request in twenty), measured on a copy of E's traffic for one week. The result is 120 ms, mostly because E runs in a second region and the gateway does not.

E was right about the symptom. The principle stands, but the deployment does not meet E's need. The decision record says:

- E keeps direct calls until a second-region gateway is live, with the exception expiring mid-quarter 4.
- Meanwhile E uses the shared key store, the same log fields and a budget alert.
- Architect 1 owns the second region. E lends two weeks of testing.
- E's calls are reported as outside the gateway.

Quarter 2 ends at 60% of calls, 70% of spend traced and 3 teams gated, so it meets its exit measures.

### The trigger fires

Early in quarter 3, a test shows team C's pipeline returning a restricted document to a user without access. It copied permissions when documents were loaded and never refreshed them. The trigger applies.

Building the shared service first would leave five other pipelines unchecked for months. So the plan changes:

| Quarter | Was | Now |
| --- | --- | --- |
| 3 | Move 3 teams to shared retrieval | Fix C; permission tests in all 6 release pipelines; second gateway region |
| 4 | Retire duplicates | Shared retrieval for 2 teams; E joins the gateway |

The new exit measures are: quarter 3, all 6 teams pass permission tests and 70% of calls use the gateway; quarter 4, 80% of calls, 2 teams on shared retrieval and 5 of 6 gated. The permission test is one check that every team must pass; the full evaluation gate also measures answer quality, so fewer teams have it. The spend and delivery-time targets stay, but the 9 weeks is now marked at risk. Retiring the remaining pipelines moves to next year.

The architects tell the sponsor what slipped and why. The stop rule stays: if the two shared-retrieval teams are no faster to release after one quarter, no further team is migrated.

## Common mistakes

- Principles nobody could disagree with, such as "be secure and scalable".
- No not-doing list, so every request becomes part of the plan.
- Measuring only platform adoption, which can be forced without helping anyone.
- Treating a standard as a mandate with no exception path, so teams work around it quietly.
- Keeping the plan unchanged to look consistent after the evidence has moved.

## Interview questions

**How would you set direction for an AI platform over a year?** Count the current state, name constraints, write three to five principles with trade-offs, sequence by dependency, risk and reuse, then set measures, owners and review triggers.

**What would you not build, and why?** Name two or three attractive items, such as custom training or a shared agent framework. Give the missing evidence and what would reopen each.

**How do you get teams to adopt a standard without authority?** Solve their problem first, ship a working default, prove it with one team, then offer a dated exception path. Track who is outside and why.

**A senior engineer disagrees with your design. What do you do?** Restate their concern, agree criteria, test the disputed point, record the decision and its review trigger. Say plainly that they may be right.

**How do you grow engineers into architects?** Give them a real decision with a bounded blast radius, coach before the review rather than take over in it, and widen the scope as their trade-off reasoning improves.

**How do you know the strategy is failing?** Exceptions keep growing, teams adopt the platform but delivery time does not improve, a bet's disproof condition appears, or engineers cannot use the principles to decide anything.

In your own stories, say what you decided, gave up and changed. Do not present this example as experience.

## Related in this app

- [Operating model: team shapes, decision rights and funding](/problem/guides/operating-model)
- [Build, buy or borrow](/problem/guides/build-vs-buy)
- [Business discovery and ROI](/problem/guides/discovery-roi)
- [Architect templates](/problem/guides/templates)
- [Architecture mindset](/problem/mindset)
- [Behavioural questions: top 50](/kit/49-behavioural-top-50)
