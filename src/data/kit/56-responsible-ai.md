---
title: "System Design — Responsible AI: bias, explainability and transparency"
group: System Design
summary: Decide who an AI system can harm, measure whether it treats groups differently, give each audience an explanation it can use, and keep a person able to challenge and correct the outcome.
---

**Roadmap module:** AM06.11  
**Produce:** Impact assessment  
**Example domain:** Small business loan triage

---

### 1. The problem

A bank uses a model to decide which small business loan applications get fast approval and which go to manual review. It is accurate on average. Applicants from some regions are declined the fast path far more often, and nobody can tell them why.

Security asks whether the system can be abused. Responsible AI asks whether it behaves fairly and understandably when working as built.

Legal duties differ by country and sector and change over time. Agree them with compliance and legal; do not infer them from this lesson.

### 2. Impact assessment first

Answer these before choosing a model:

| Question | Loan triage example |
|---|---|
| What decision does the output influence? | Which review path an application takes |
| Who is affected? | Applicants, including those with little credit history |
| What is the worst realistic harm? | A viable business is delayed or refused |
| Can it be reversed? | A delay can; a failed business may not |
| Should this be automated at all? | Fast approval, maybe. Automatic refusal, no |
| Who owns the outcome? | A named lending owner, not the platform team |

The answers set the level of control. A tool that drafts meeting notes needs far less than one that affects credit, hiring, insurance or health.

### 3. Where bias comes from

- **History:** past decisions were unfair, and the model learns them.
- **Sampling:** some groups are rare in the data, so errors are higher for them.
- **Labels:** "repaid the loan" is only known for people who were given one.
- **Proxies:** postcode or device type stands in for a protected attribute. Removing the attribute does not remove the effect.
- **Language:** quality drops for some dialects, languages or writing styles.
- **Feedback:** today's decisions become tomorrow's training data.

### 4. Measure it

Compare outcomes and errors for each relevant group. An invented example:

| | Group A | Group B |
|---|---|---|
| Applications | 1,000 | 500 |
| Sent to fast approval | 600 (60%) | 225 (45%) |
| Applications that would repay | 700 | 300 |
| Of those, fast approved | 525 (75%) | 180 (60%) |

- **Selection rate ratio:** 45 ÷ 60 = 0.75. Group B gets the fast path three quarters as often.
- **Equal opportunity gap:** 75% − 60% = 15 points. Among businesses that would repay, Group B is missed more often.

Neither number proves discrimination by itself. Both require an explanation and an owner. Common fairness measures can conflict when base rates differ, so choose the measure that matches the harm, write down why, and set the threshold before testing.

Two cautions. "Would repay" is unknown for refused applicants, so state how you estimate it. Testing by group needs group data, so agree with privacy and legal what may be collected and who can see it.

For generative AI, send paired prompts that differ only in a name, gender, region or language, and compare tone, recommendation and refusal rate. Also check answer quality for each supported language.

### 5. Act on a gap

1. Check the sample size and data quality.
2. Look for proxy features and label problems.
3. Change the data, features, threshold or workflow.
4. Narrow the scope: send uncertain cases to a person.
5. Re-measure every group, since a fix for one can hurt another.
6. If the harm cannot be controlled, do not ship that use.

### 6. Explainability: match the audience

| Audience | Needs |
|---|---|
| Applicant | The main reasons in plain words, what to correct and how to appeal |
| Reviewer | The evidence, confidence limits and missing information |
| Auditor | Data, model and prompt versions, thresholds, approvals and the decision record |
| Engineer | Traces and error analysis by segment |

- Prefer an interpretable model or explicit rules when the decision is high impact and quality is comparable.
- Feature attribution methods such as SHAP show what drove a score. They do not show that the reason is fair or causal.
- A language model's account of its own reasoning is not a reliable record. Explain from the inputs, rules, retrieved sources and logs.

### 7. Transparency and human oversight

- Tell people when they are dealing with AI or when it shapes a decision about them.
- Publish intended use, limits and known weak areas.
- Give reviewers the time, evidence and authority to disagree. Track how often they do: close to zero can mean rubber-stamping.
- Provide an appeal route that reaches a person and can change the outcome.
- Keep a way to pause the model and fall back to manual handling.

### 8. In the architecture

```text
Application --> eligibility rules --> model score --> decision policy
                                                          |
                                     +--------------------+-------------------+
                                     v                                        v
                               Fast approval                           Human review
                                     |                                        |
                                     +------> decision record <---------------+
                                                     |
                                     group metrics, appeals, drift alerts
```

Gate releases on group metrics as you would on accuracy, and keep watching after release because applicants and behaviour change.

### 9. Interview questions

**We removed gender from the features. Is the model unbiased?**  
Not necessarily. Other fields can act as proxies, and labels may carry past bias. Measure outcomes by group.

**Accuracy went up but one group got worse. Do you release?**  
Not on the average alone. Find the cause, compare against the agreed threshold and involve the outcome owner. Hold the release or narrow its scope if the harm is material.

**How do you explain an LLM recommendation?**  
Show the sources used, the rules applied and what a person decided. Do not present generated reasoning as an audit trail.

**Who is accountable?**  
A named business owner for the outcome. Engineering, data, risk and compliance each own specific controls.

### 10. Practise

Write a one-page impact assessment for loan triage: decision, affected people, harms, fairness measure and threshold, explanation for each audience, appeal route, owner and the condition that pauses the system.
