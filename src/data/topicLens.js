// Each of the 22 most-asked topics seen through the architect's lens:
// the question to ask first, the usual trap, the evidence that proves it,
// and which thinking habit (1 to 15) and pillar it trains.
export const habits = [
  'Business-first', 'First principles', 'Decomposition', 'Data-centric', 'Probabilistic', 'Pattern', 'Trade-off', 'Security-first',
  'Failure-oriented', 'Scale and performance', 'Cost and FinOps', 'Evaluation-driven', 'Observability', 'Governance and risk', 'Evolutionary',
];
export const pillars = [
  'Business value', 'Functional design', 'Data architecture', 'AI quality', 'Security', 'Resiliency',
  'Scalability', 'Performance', 'FinOps', 'Observability', 'Governance', 'Maintainability',
];
export const habitLink = (n) => '/problem/mindset#' + n + '-' + habits[n - 1].toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const lens = {
  'Control plane vs data plane': { h: 3, p: 'Resiliency', ask: 'Which decisions must be central, and which must keep working when the centre is down?', trap: 'Putting the control plane in the path of every request.', ev: 'A drill that stops the control plane while traffic continues on the last signed version.' },
  'Policy: PAP, PDP, PIP, PEP': { h: 8, p: 'Security', ask: 'Where is a rule written, where is it decided, and where is it enforced?', trap: 'Trusting one gateway check and nothing downstream.', ev: 'Allow and deny tests at every enforcement point, including a decision-service outage that fails closed.' },
  'Safe configuration change': { h: 14, p: 'Governance', ask: 'How does a change get reviewed, proven and undone, without undoing a revocation?', trap: 'Treating rollback as always safe.', ev: 'A change record with an approved hash, a canary result and a tested rollback.' },
  'Quota without a bottleneck': { h: 10, p: 'Scalability', ask: 'How is shared capacity divided so one team cannot starve the others, and no central counter is hit per request?', trap: 'Reading unknown usage as zero.', ev: 'A load test where one department overloads while the others keep their reserved share.' },
  'Cells and blast radius': { h: 9, p: 'Resiliency', ask: 'What is the largest failure we accept, and can we prove the boundary holds?', trap: 'Drawing cells but sharing a hidden dependency.', ev: 'A failure injected in one cell with measured impact on the others.' },
  'Cell routing and affinity': { h: 3, p: 'Functional design', ask: 'Which cell owns this conversation, and what happens when it is unavailable?', trap: 'Moving a conversation to another cell without its state.', ev: 'A routing table with an ownership epoch and a test of reconnecting to the owner.' },
  'API gateway vs BFF vs router': { h: 3, p: 'Maintainability', ask: 'Which of perimeter, session and cell choice does each component own?', trap: 'One component slowly absorbing all three jobs.', ev: 'A boundary table that says what each component is and is not responsible for.' },
  'Authentication and authorization': { h: 8, p: 'Security', ask: 'Who is this, and may they do this exact thing to this exact resource now?', trap: 'Treating a valid token as permission for everything.', ev: 'Tests for wrong audience, expired token, revoked access and a token with too broad a scope.' },
  'Rate limiting vs admission control': { h: 10, p: 'Performance', ask: 'Are we protecting from too many calls, or from too much expensive work?', trap: 'Counting requests when the cost is in tokens.', ev: 'Behaviour under a burst: what is rejected, what is queued, and for how long.' },
  'Streaming and deadlines': { h: 9, p: 'Performance', ask: 'What is the whole time budget, and what is cut when it runs out?', trap: 'Giving every stage its own timeout so the total is unbounded.', ev: 'A latency budget per stage and a test that a dropped stream resumes without duplicates.' },
  'Federated RAG': { h: 6, p: 'Data architecture', ask: 'Who owns each knowledge source, and why not one shared index?', trap: 'Federating by default and paying for it in operations.', ev: 'A comparison of central, federated and hybrid on isolation, accuracy and run cost.' },
  'Hybrid search, RRF, reranking': { h: 7, p: 'AI quality', ask: 'Does each added stage beat the simpler baseline by enough to pay for its latency?', trap: 'Adding reranking because everyone does.', ev: 'Recall and ranking metrics on a golden set, with and without each stage.' },
  'Document-level authorization': { h: 4, p: 'Security', ask: 'Can this person see this document right now, not when it was indexed?', trap: 'Trusting a permission copy that has gone stale.', ev: 'A test that revoked access removes a document before any text reaches the model.' },
  'RAG evaluation': { h: 12, p: 'AI quality', ask: 'Which stage lost the quality: retrieval, ranking, or generation?', trap: 'Judging only the final answer.', ev: 'A golden set split by risk and domain, with a baseline and a release gate.' },
  'MCP tools and risky writes': { h: 8, p: 'Governance', ask: 'What can this tool change, and who approved this exact call?', trap: 'Retrying a write that may already have happened.', ev: 'A reconciliation test for a timed-out write and a refusal of an unapproved one.' },
  'Multi-LLM and model routing': { h: 11, p: 'FinOps', ask: 'Which is the smallest eligible model that passes the evaluation for this task?', trap: 'Routing on price alone and ignoring data rules.', ev: 'Quality, cost and policy results per route, plus a tested approved fallback.' },
  'Ingestion pipeline consistency': { h: 9, p: 'Data architecture', ask: 'What if an event repeats, arrives late, or half-completes?', trap: 'Assuming exactly-once across several stores.', ev: 'Tests for duplicate and out-of-order events and a crash midway through a document.' },
  'Versioning, ACL sync and deletion': { h: 4, p: 'Governance', ask: 'Which version is live, who may see it, and does a delete really remove it?', trap: 'Letting an old job bring back a deleted document.', ev: 'A state machine for versions and tombstones, tested against stale jobs.' },
  'Observability and SLOs': { h: 13, p: 'Observability', ask: 'If an answer is wrong, can we find the stage that caused it?', trap: 'Counting a safe refusal as an outage, or hiding it.', ev: 'A trace across every stage and an SLO that says which outcomes count as success.' },
  'Resilience and disaster recovery': { h: 9, p: 'Resiliency', ask: 'What do we do for each failure, and how do we know it works?', trap: 'A recovery plan that has never been run.', ev: 'A failure matrix with recovery drills and measured RTO and RPO.' },
  'Capacity and cost': { h: 10, p: 'FinOps', ask: 'What is peak load, where does it break first, and what does one successful task cost?', trap: 'Sizing from a daily average.', ev: 'A workload model, a load-test plan and cost per successful task.' },
  'Trade-offs and decision records': { h: 7, p: 'Maintainability', ask: 'What did we give up, and what would make us revisit this?', trap: 'Recording the decision but not the alternatives.', ev: 'An ADR with alternatives, consequences, a validation test and a review trigger.' },
};
