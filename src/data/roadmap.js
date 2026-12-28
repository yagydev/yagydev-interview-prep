// A twelve-week study plan for the principal AI solution architect path.
// Each module has the artifact that proves it was done. AM ids never change once published: progress is saved against them.
import { links } from './roadmapLinks.js';
export const roadmapPath = '/problem/roadmap';

export const phases = [
  { name: 'Architectural thinking', weeks: [1, 2], line: 'Understand the problem and defend a choice before touching technology.' },
  { name: 'Core AI architecture', weeks: [3, 4, 5], line: 'Inference, knowledge and tools: how each works and what it costs.' },
  { name: 'Production-grade enterprise AI', weeks: [6, 7, 8, 9], line: 'Security, failure, scale, cost and evaluation, all with numbers.' },
  { name: 'Principal-level mastery', weeks: [10, 11, 12], line: 'A whole platform, how it is deployed, and how to defend it under challenge.' },
];

export const weeks = [
  {
    n: 1, title: 'Business problem discovery', objective: 'Understand an ambiguous request before choosing any technology.',
    modules: [
      ['Business problem discovery', 'Problem statement'],
      ['Stakeholder identification', 'Stakeholder and ownership map'],
      ['Business outcomes and KPIs', 'Baseline and target KPI sheet'],
      ['Functional and non-functional requirements', 'Requirements and SLO matrix'],
      ['Problem decomposition', 'Capability map'],
      ['Constraints and assumptions', 'Assumption and constraint register'],
      ['AI feasibility assessment', 'Feasibility checklist'],
      ['Traditional software, ML and GenAI', 'Three-way comparison'],
      ['Business value and ROI', 'ROI hypothesis with sensitivity'],
      ['Architecture scope', 'Scope and exclusions'],
    ],
    before: 'First define how search time is measured today. Without a baseline the 80% target cannot be tested.',
    assignment: 'A bank wants to cut the time spent searching compliance information by 80%. Discover the requirements and propose three viable solutions, without assuming RAG is required.',
    review: 'Problem brief, stakeholders, measurable outcomes, risk constraints, alternatives and POC acceptance criteria.',
    scenario: {
      setup: 'A global bank has 50,000 employees in several regions. They spend a lot of time searching compliance documents, regulatory policies, operating procedures and past case records. Leadership says: "We want a GenAI-powered compliance assistant that answers employee questions and improves productivity." Nothing else is specified.',
      ask: 'How would you approach this? Cover discovery, stakeholders, requirements, hard constraints, success criteria, and how you decide whether GenAI is appropriate at all. Do not start by picking a vector database, a RAG framework or a model.',
      followups: [
        'How do you tell the underlying business need from the solution leadership asked for?',
        'Which stakeholders decide whether the system may answer compliance questions?',
        'How do you measure the time spent finding an authoritative policy today?',
        'Which users, regions, languages, sources and confidence levels are in scope?',
        'When would keyword search or a curated FAQ be enough?',
        'What happens if a policy is stale, contradictory or not permitted for this user?',
        'Which results justify RAG, and how do you validate the POC?',
        'How do you balance cost, latency, privacy and correctness?',
        'How would you scope an MVP against later expansion?',
        'What must be true before production approval?',
      ],
      model: 'I would first clarify the business problem instead of assuming generative AI is the answer. I would talk to the compliance owners, employees, data owners, security, model risk, platform operations and the sponsor, to learn the current workflow, the pain and who is accountable for which decision. I would measure today\'s search time, resolution rate and quality, set measurable targets, and list the risk constraints: regional access, policy validity, data residency and audit.\n\nThen I would break the capability into authoritative policy discovery, permission-aware retrieval, answer presentation and escalation. I would compare a plain search or FAQ baseline, grounded RAG, and a live API or tool where exact operational data is needed. I would pick a narrow, low-risk POC with representative questions and test time saved, correctness, citation validity, authorization and unit cost. Only after value is shown would I choose technology, write down the trade-offs and plan a phased rollout.',
    },
  },
  {
    n: 2, title: 'Architecture decision-making', objective: 'Compare alternatives and defend the choice with evidence.',
    modules: [
      ['First-principles thinking', 'Simplest feasible baseline'],
      ['Systems thinking', 'Dependency and feedback map'],
      ['Probabilistic thinking', 'Uncertainty and validation policy'],
      ['Pattern selection', 'Pattern decision matrix'],
      ['Component boundaries', 'Contract and ownership map'],
      ['Build or buy', 'Build and buy comparison'],
      ['Centralized or federated', 'Central, federated and hybrid comparison'],
      ['Synchronous or asynchronous', 'Sequence diagram for each'],
      ['Trade-off analysis', 'Weighted decision matrix'],
      ['Architecture decision records', 'Three ADRs'],
    ],
    assignment: 'Compare centralized, federated and hybrid RAG for a five-department bank.',
    review: 'Decision matrix, isolation and operations analysis, three ADRs and a validation plan.',
  },
  {
    n: 3, title: 'LLM and inference architecture', objective: 'Know how inference works and what it costs to run.',
    modules: [
      ['Transformer architecture', 'Data-flow diagram'],
      ['Tokenization and embeddings', 'Worked token and embedding example'],
      ['Attention', 'Shape and complexity notes'],
      ['Prefill and decode', 'Latency breakdown'],
      ['KV cache', 'Sizing formula'],
      ['GPU memory and capacity', 'Capacity estimate'],
      ['Quantization and batching', 'Throughput and latency experiment plan'],
      ['Model selection and routing', 'Quality-aware routing policy'],
      ['Context window optimization', 'Context budget'],
      ['Managed or self-hosted inference', 'Cost comparison'],
    ],
    interview: [
      ['/masterclass/interview/m11', 'Interview bank 11: LLM inference, GPU optimisation and production architecture'],
      ['/kit/17-llm-transformer-140-answers', 'LLM and Transformer: 140 must-read questions'],
      ['/kit/18-llm-transformer-1000-questions', 'LLM and Transformer: the 1000-question bank'],
      ['/masterclass/interview/m04', 'Interview bank 04: embeddings, ANN, LoRA and fine-tuning'],
    ],
    before: 'State requests per user, peak factor, input and output tokens, and a latency target before sizing.',
    assignment: 'Design an inference platform for 100,000 daily users with strict latency, privacy and cost limits.',
    review: 'Workload model, capacity assumptions, model benchmark plan, latency budget, fallback and cost comparison.',
  },
  {
    n: 4, title: 'Enterprise RAG and knowledge architecture', objective: 'Design an authorized, versioned knowledge lifecycle at scale.',
    modules: [
      ['Knowledge source discovery', 'Source catalog'],
      ['Multi-source ingestion', 'Connector design'],
      ['Kafka-driven ingestion', 'Event contract and idempotency rules'],
      ['Document lifecycle', 'Version and tombstone state machine'],
      ['Chunking and embedding', 'Chunking quality experiment'],
      ['Keyword, semantic and hybrid search', 'Retrieval comparison'],
      ['Rank fusion and reranking', 'Fusion experiment'],
      ['ACL-aware retrieval', 'Enforcement sequence'],
      ['Adaptive and agentic RAG', 'Routing and stopping policy'],
      ['Retrieval and generation evaluation', 'Golden queries and metrics'],
    ],
    interview: [
      ['/masterclass/interview/m05', 'Interview bank 05: enterprise RAG, authorisation and scalability'],
      ['/masterclass/interview/m07', 'Interview bank 07: RAG complete question bank (69 positions)'],
      ['/masterclass/interview/m01', 'Interview bank 01: RAG, Transformers, guardrails and optimisation'],
      ['/kit/12-qb-rag', 'Question bank: RAG and retrieval'],
    ],
    assignment: 'Design a RAG platform for 100 million chunks with document permissions, continuous updates and an embedding migration with no downtime.',
    review: 'High-level design, partitioning and index sizing, publication barrier, authoritative permission checks, dual-index migration and evaluation.',
  },
  {
    n: 5, title: 'MCP and agentic AI', objective: 'Pick a simple workflow or a bounded agent, and connect approved tools.',
    modules: [
      ['Tool-calling architecture', 'Tool schema and validation'],
      ['Enterprise MCP', 'Trust boundary diagram'],
      ['Tool discovery and selection', 'Tool selection evaluation'],
      ['Deterministic or agentic workflow', 'Workflow and agent comparison'],
      ['Planning and reasoning patterns', 'Planning constraints'],
      ['Stateful orchestration', 'State graph with checkpoints'],
      ['Multi-agent design', 'Agent responsibility matrix'],
      ['Agent-to-agent communication', 'Delegation contract'],
      ['Conversation memory', 'Memory lifecycle'],
      ['Human in the loop', 'Approval state machine'],
    ],
    interview: [
      ['/masterclass/interview/m02', 'Interview bank 02: agentic AI, all 30 questions'],
      ['/masterclass/interview/m03', 'Interview bank 03: LangGraph, RAG and ML fundamentals'],
      ['/kit/13-qb-agents-and-mcp', 'Question bank: agents, tools and MCP'],
    ],
    assignment: 'Design an agent that investigates failed banking transactions, retrieves policies, calls APIs and recommends a corrective action, without executing anything unauthorized.',
    review: 'State graph, governed tool contracts, approval rules, read-only default, timeouts and evaluation tests.',
  },
  {
    n: 6, title: 'Security, guardrails and governance', objective: 'Make authorization and accountability enforceable at every trust boundary.',
    modules: [
      ['Threat modeling for enterprise AI', 'Threat model'],
      ['Identity and service identity', 'Identity propagation contract'],
      ['RBAC, ABAC and document ACL', 'Authorization matrix'],
      ['Tenant and department isolation', 'Isolation model'],
      ['Prompt injection defense', 'Injection test cases'],
      ['Data leakage prevention', 'Policy and tests'],
      ['MCP and tool execution security', 'Enforcement and approval rules'],
      ['Input and output guardrails', 'Guardrail decision table'],
      ['Model risk management', 'Model risk register'],
      ['Compliance and auditing', 'Audit evidence and ownership'],
    ],
    interview: [
      ['/masterclass/interview/principal-guide', 'Principal Engineer guide'],
      ['/kit/45-identity-security-sso', 'Q&A: identity, security and SSO'],
    ],
    assignment: 'Threat-model the whole banking AI request, from sign-in to the response and any tool execution.',
    review: 'Trust-boundary diagram, threats, mitigations, tests, fail-closed conditions and owners.',
  },
  {
    n: 7, title: 'Distributed systems and resiliency', objective: 'Stay safe under retries, partial failures and uncertain outcomes.',
    modules: [
      ['Failure domains and blast radius', 'Failure-domain diagram'],
      ['Timeouts and retry budgets', 'End-to-end deadline plan'],
      ['Circuit breakers and bulkheads', 'Configuration sketch'],
      ['Idempotency and deduplication', 'Key scheme and ledger'],
      ['Saga and transactional outbox', 'Sequence diagram'],
      ['Kafka ordering and replay', 'Replay and version rules'],
      ['LLM provider failover', 'Approved failover policy'],
      ['Graceful degradation', 'Degradation matrix'],
      ['Agent failure recovery', 'Checkpoint and reconciliation flow'],
      ['Disaster recovery and chaos testing', 'RTO, RPO and drill plan'],
    ],
    interview: [
      ['/kit/53-distributed-transactions', 'System design: distributed transactions'],
      ['/masterclass/interview/m08', 'Interview bank 08: advanced production AI, 33 architect-level questions'],
    ],
    assignment: 'Design recovery for a request that uses three RAG systems and two MCP servers, when the primary model fails halfway.',
    review: 'Failure matrix, bounded retries, fallback rules, partial-result behavior, reconciliation of uncertain side effects and recovery tests.',
  },
  {
    n: 8, title: 'Scalability, performance and FinOps', objective: 'Build workload and unit-economics models you can defend.',
    modules: [
      ['Workload characterization', 'Traffic distribution'],
      ['Request and token capacity', 'Request and token calculator'],
      ['Concurrency and throughput', 'Concurrency estimate'],
      ['End-to-end latency budgets', 'Latency budget'],
      ['Horizontal and vertical scaling', 'Scaling benchmark plan'],
      ['Admission control and backpressure', 'Queue and admission policy'],
      ['Caching strategies', 'Isolation and invalidation rules'],
      ['Intelligent model routing', 'Routing quality gates'],
      ['Infrastructure cost modeling', 'Total cost worksheet'],
      ['Department-level FinOps', 'Budget and attribution model'],
    ],
    interview: [
      ['/kit/14-qb-genai-system-design', 'Question bank: GenAI system design'],
      ['/masterclass/interview/m11', 'Interview bank 11: inference, GPU and production architecture'],
    ],
    before: 'One million a day averages about 12 requests a second. State the peak rate and token sizes, because they drive capacity.',
    assignment: 'Work out capacity and cost for one million AI requests a day.',
    review: 'Peak demand, model quotas, retrieval throughput, latency budget, cost per successful task, sensitivity analysis and a load-test plan.',
  },
  {
    n: 9, title: 'Evaluation, observability and LLMOps', objective: 'Measure quality systematically and catch regressions.',
    modules: [
      ['Evaluation-driven development', 'Evaluation design'],
      ['Golden datasets', 'Stratified labeled set'],
      ['Retrieval evaluation', 'Retrieval metrics'],
      ['Hallucination and grounding', 'Claim and citation rubric'],
      ['Agent and tool evaluation', 'Tool and task-success tests'],
      ['Distributed tracing', 'Trace design'],
      ['AI-specific SLIs and SLOs', 'SLOs and error budgets'],
      ['Prompt and model versioning', 'Version registry'],
      ['Regression tests and release gates', 'Gates and rollback rules'],
      ['Production feedback loops', 'Privacy-aware feedback loop'],
    ],
    interview: [
      ['/masterclass/interview/m08', 'Interview bank 08: advanced production AI'],
    ],
    assignment: 'Design how you would detect and diagnose a quality drop after an embedding, prompt or model change.',
    review: 'Baseline, evaluation suite, release criteria, traces, diagnostic procedure and rollback.',
  },
  {
    n: 10, title: 'Enterprise AI platform architecture', objective: 'Design reusable multi-domain capabilities with clear boundaries.',
    modules: [
      ['Centralized control plane', 'Policy lifecycle'],
      ['Distributed execution plane', 'Execution topology'],
      ['Cell-based architecture', 'Cell sizing and blast radius'],
      ['Multi-LLM gateway', 'Provider abstraction'],
      ['Federated RAG gateway', 'Retrieval routing contract'],
      ['Enterprise MCP gateway', 'Tool registry and authorization'],
      ['API gateway and BFF', 'API and streaming contract'],
      ['Policy-driven orchestration', 'Enforcement decisions'],
      ['Department onboarding', 'Onboarding checklist'],
      ['Platform governance', 'Ownership and governance model'],
    ],
    interview: [
      ['/kit/54-ai-architect-study-guide', 'AI Architect: complete interview preparation'],
    ],
    assignment: 'Redesign the five-department bank AI platform from a blank page, without looking at an earlier design.',
    review: 'High-level design, low-level design of key interfaces, data flow, control and execution boundaries, capacity, failure analysis and ADRs.',
  },
  {
    n: 11, title: 'Cloud and implementation strategy', objective: 'Turn the architecture into something that can be deployed and operated.',
    modules: [
      ['Enterprise GenAI on AWS', 'Deployment topology'],
      ['Managed model access', 'Model-access adapter design'],
      ['Kubernetes and containers', 'Resource and scaling plan'],
      ['Java Spring Boot and Spring AI', 'API and service skeleton'],
      ['Python and LangGraph', 'Durable workflow skeleton'],
      ['React and streaming interfaces', 'Streaming and cancellation design'],
      ['Infrastructure as code', 'Module boundaries'],
      ['DevSecOps and CI/CD', 'Pipeline and security checks'],
      ['Canary and shadow deployments', 'Canary evaluation plan'],
      ['Migration and production readiness', 'Migration and rollback checklist'],
    ],
    interview: [
      ['/masterclass/interview/m06', 'Interview bank 06: AI/ML engineer loop, GenAI and system design'],
      ['/kit/48-senior-dotnet-azure', 'Q&A: senior and principal .NET and Azure'],
    ],
    assignment: 'Design a complete production deployment: networking, security, services, model access and delivery pipelines.',
    review: 'Cloud design, network and identity boundaries, implementation contracts, SLOs, delivery pipeline and readiness checklist.',
  },
  {
    n: 12, title: 'Architecture reviews and interview mastery', objective: 'Present and defend a production design under challenge.',
    modules: [
      ['Ambiguous problem discovery', 'Discovery interview'],
      ['Whiteboarding a system design', 'Timed whiteboard design'],
      ['High and low level communication', 'API, schema and sequence diagrams'],
      ['Capacity estimation', 'Capacity estimate'],
      ['Architecture review boards', 'Review board pack'],
      ['Challenging decisions', 'Defense of an alternative'],
      ['Failure scenario interviews', 'Failure challenge answers'],
      ['Security and governance interviews', 'Security and risk defense'],
      ['Leadership and stakeholders', 'Stakeholder communication plan'],
      ['Principal-level mock interview', 'Recorded mock and fix plan'],
    ],
    assignment: 'Present a complete enterprise AI platform design in 45 minutes, then take 30 minutes of architecture challenges.',
    review: 'Business brief, architecture pack, ADRs, quantitative models, evaluation evidence, the presentation and a scored review.',
  },
];

// Modules added after the first 120, as [topic, deliverable].
const added = {
  'AM03.11': ['Prompting, RAG or fine-tuning', 'Decision table with evidence'],
  'AM03.12': ['Prompt and context engineering', 'Versioned prompt and context plan'],
  'AM04.11': ['Identity, RBAC and ABAC basics', 'Access model sketch'],
  'AM04.12': ['Data quality, lineage, classification and residency', 'Data inventory with rules'],
  'AM04.13': ['Parsing PDFs, tables and scans', 'Parsing quality checks'],
  'AM04.14': ['Structured data access: text-to-SQL and APIs', 'Query safety rules'],
  'AM06.11': ['Responsible AI: bias, explainability and transparency', 'Impact assessment'],
  'AM09.11': ['ML lifecycle: training, drift and retraining', 'Drift and retraining policy'],
};

// Weeks whose study order differs from the numbering, by AM number.
const order = {
  3: '03.01 03.02 03.03 03.04 03.05 03.06 03.07 03.08 03.09 03.10 03.11 03.12',
  4: '04.01 04.11 04.12 04.02 04.03 04.04 04.13 04.05 04.06 04.14 04.07 04.08 04.09 09.02 09.03 04.10',
  6: '06.01 06.02 06.03 06.04 06.05 06.06 06.07 06.08 06.09 06.10 06.11',
  9: '09.01 09.04 09.05 09.06 09.07 09.08 09.09 09.10 09.11',
};

const amId = (week, i) => 'AM' + String(week).padStart(2, '0') + '.' + String(i + 1).padStart(2, '0');
const catalog = new Map(weeks.flatMap((w) => w.modules.map((m, i) => [amId(w.n, i), m])));
Object.entries(added).forEach(([id, m]) => catalog.set(id, m));

for (const w of weeks) {
  const ids = order[w.n] ? order[w.n].split(' ').map((n) => 'AM' + n) : w.modules.map((_, i) => amId(w.n, i));
  w.modules = ids.map((id) => {
    const [topic, deliverable] = catalog.get(id);
    const note = added[id] ? 'Added' : Number(id.slice(2, 4)) !== w.n ? 'Moved from week ' + Number(id.slice(2, 4)) : '';
    return { id, topic, deliverable, note, links: (links[id] || []).map(([kind, href, label, src]) => ({ kind, href, label, src })) };
  });
}

export const moduleCount = weeks.reduce((n, w) => n + w.modules.length, 0);

// Everything a week points at, de-duplicated and grouped.
export function weekResources(w) {
  const seen = new Set(); const out = { lab: [], read: [], ask: [] };
  for (const m of w.modules) for (const l of m.links) { if (seen.has(l.href)) continue; seen.add(l.href); out[l.kind].push(l); }
  for (const [href, label] of w.interview || []) { if (seen.has(href)) continue; seen.add(href); out.ask.push({ kind: 'ask', href, label, src: 'Bank' }); }
  return out;
}

export const rhythm = [
  ['1', 'Two topics: concepts and framing the problem'],
  ['2', 'Two topics: patterns and alternatives'],
  ['3', 'Two topics: design and contracts'],
  ['4', 'Two topics: failure, security and constraints'],
  ['5', 'Two topics: quantify, validate, record the decision'],
  ['6', 'Pull the week together in the assignment; defend it aloud and note the gaps'],
  ['7', 'Optional: revision, a mock interview, or rest'],
];

export const timeSplit = [
  ['Understand the concepts', '20%', '12', '18', '24'],
  ['Design from a scenario', '30%', '18', '27', '36'],
  ['Challenge and trade-offs', '25%', '15', '22', '30'],
  ['Hands-on practice', '15%', '9', '14', '18'],
  ['Say it in interview English', '10%', '6', '9', '12'],
];

export const levels = [
  [0, 'Not assessed', 'No evidence yet'],
  [1, 'Understand', 'Can explain the purpose, how it works and its limits'],
  [2, 'Design', 'Can apply it to a realistic scenario with a coherent design'],
  [3, 'Defend', 'Can answer trade-offs unaided, challenge assumptions, put numbers on requirements and test failure handling'],
];

export const capstones = [
  { name: 'Enterprise policy assistant', goal: 'Improve authorized policy discovery across five departments.', outputs: ['Business case with baseline, targets and an ownership map', 'High-level design of domains and shared capabilities, plus the retrieval and tool-authorization interfaces', 'Event-driven ingestion with versions, permission propagation and deletion, tested with duplicate and out-of-order events', 'Workload and cost model with a budget per department', 'Security tests: revoked access, cross-department retrieval, injection, output leakage', 'ADRs for central, federated or hybrid RAG, model routing, cells and orchestration'] },
  { name: 'Multilingual field assistant', goal: 'Test the value of a voice and regional-language assistant with an initial 1,000-user POC.', outputs: ['Personas, task outcomes, languages and accessibility needs', 'Comparison of plain search, a grounded assistant and a tool-augmented one', 'Bounded conversation memory, streaming and a source-freshness policy', 'Domain grounding, multilingual relevance and fallback when evidence is thin', 'Cost per session and per successful task; is it viable?'] },
  { name: 'Transaction investigator', goal: 'Investigate failed transactions safely and recommend next steps.', outputs: ['Fixed workflow compared with a bounded dynamic investigation', 'Trusted transaction state, tool schemas, identities and least-privilege policy', 'Persistent execution state, deadlines, budgets, approval gates and idempotency keys', 'Proof that unknown outcomes are reconciled before any retry of a side effect', 'Tests: duplicate events, tool timeout, loop exhaustion, stale context, refusal of unauthorized actions'] },
];

export const capstoneChecklist = [
  'Business problem, stakeholders, scope and measurable success criteria',
  'Three plausible alternatives, including a non-AI baseline',
  'High-level and low-level design, contracts and sequence diagrams',
  'Data classification, lifecycle, authoritative access control and a threat model',
  'Workload assumptions, capacity model, p95 and p99 latency and cost estimates',
  'Failure matrix, retry and timeout budget, recovery and rollback runbooks',
  'Evaluation set, metrics, thresholds and release gates',
  'Audit, ownership, operational SLOs and governance',
  'ADRs with evidence, trade-offs, review triggers and alternatives',
  'A presentation, with follow-ups defended without help',
];

export const interviewScore = [
  ['Business problem and success metrics', 'Baseline, stakeholders, measurable value'],
  ['Requirements, constraints and decomposition', 'Functional and non-functional needs, scope, assumptions, boundaries'],
  ['Alternatives and justified decisions', 'Simpler options, fit, trade-offs'],
  ['Security, failure, governance and operations', 'Enforcement and recovery'],
  ['Validation, quantification and communication', 'Evidence, metrics, test or POC, clarity'],
];

export const protocol = [
  'Present one ambiguous business problem, with no solution suggested.',
  'Ask one question at a time and wait for the answer.',
  'Judge the first answer before coaching, and note the assumptions made.',
  'Challenge one important gap or trade-off with a realistic constraint.',
  'Score it out of 10 on the five dimensions above (2 points each).',
  'Explain strengths and gaps simply.',
  'Show a model answer only after the attempt.',
  'Record evidence against the fifteen habits; mark untested ones as not assessed.',
  'Set one targeted exercise, then retest the weak area on a different scenario.',
];
