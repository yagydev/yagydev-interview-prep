export const FLOWS = {
mvo: `flowchart TD
    M["Monitoring: is there a problem?"] --> O["Observability: where and why?"]
    O --> E["Evaluation: correct, relevant, safe?"]
    E --> L["LLMOps: improve and release safely"]
    L --> M`,
hld: `flowchart TB
    U["Employee"] --> UI["React Banking Copilot"]
    UI --> BFF["Spring Boot BFF"]
    BFF --> GW["AI gateway"]
    GW --> AI["Spring AI"]
    GW --> AG["LangGraph orchestrator"]
    AI --> LLM["Model providers"]
    AG --> RAG["RAG platform"]
    AG --> MCP["MCP servers"]
    AG --> A2A["Remote agents"]
    AG --> GR["Guardrails and approval"]
    UI -.-> COL["OTel collectors"]
    BFF -.-> COL
    AI -.-> COL
    AG -.-> COL
    RAG -.-> COL
    MCP -.-> COL
    A2A -.-> COL
    COL --> TR["Trace store"]
    COL --> MET["Metrics store"]
    COL --> LOG["Log store"]
    GW --> OUT["Durable usage and audit outbox"]
    OUT --> K["Kafka"]
    K --> COST["Cost attribution"]
    K --> EV["Evaluation pipeline"]
    K --> AUD["Audit storage"]
    EV --> DS["Versioned datasets"]
    EV --> J["Rules and judge models"]
    EV --> HR["Human review"]
    EV --> Q["Quality store"]
    TR --> DASH["Operations dashboard"]
    MET --> DASH
    LOG --> DASH
    COST --> DASH
    Q --> DASH
    REG["Prompt and model registry"] --> GW
    Q --> REL["LLMOps release controller"]
    REL --> REG`,
seq: `sequenceDiagram
    participant U as React
    participant B as Spring Boot BFF
    participant G as AI Gateway
    participant A as LangGraph
    participant R as RAG
    participant M as MCP Payment Tool
    participant L as LLM
    participant T as OTel Collector
    participant K as Kafka
    U->>B: Investigate payment P-9821
    B->>G: Auth and trace context
    G->>A: Start
    A->>R: Retrieve policy
    R-->>A: Authorized evidence
    A->>M: Read payment status
    M-->>A: Pending compliance
    A->>L: Grounded explanation
    L-->>A: Answer and usage
    A-->>G: Verified result
    G-->>B: Safe stream
    B-->>U: Answer and citations
    G->>K: Durable usage via outbox
    B-->>T: Async spans
    A-->>T: Async spans`,
wf: `flowchart LR
    A["Auth 0.00 to 0.20 s"] --> B["RAG 0.35 to 1.15 s"]
    B --> C["MCP 1.20 to 2.30 s"]
    C --> D["LLM 2.35 to 4.25 s"]
    D --> E["Guardrail 4.25 to 4.60 s"]
    E --> F["Final response 4.60 to 4.80 s"]`,
otel: `flowchart LR
    J["Java"] --> OT["OTLP"]
    P["Python"] --> OT
    R["React browser"] --> B["Authenticated telemetry proxy"]
    B --> OT
    OT --> REC["Receivers"]
    REC --> PROC["Processors: batch, filter, redact, sample"]
    PROC --> EXP["Exporters"]
    EXP --> T["Tempo or Jaeger"]
    EXP --> M["Metrics backend"]
    EXP --> L["Loki or log store"]`,
decode: `flowchart LR
    Q["Queue"] --> P["Prefill"]
    P --> F["First model token at 1.2 s"]
    F --> D["Decode"]
    D --> L["Last token at 4.8 s"]
    L --> G["Output validation and delivery"]`,
llm: `flowchart TD
    U["Request"] --> I["Intent classification"]
    I --> R["Retrieval"]
    R --> P["Planner"]
    P --> T["Tool"]
    T --> A["Answer generation"]
    A --> V["Verification"]
    V --> G["Guardrail"]
    G --> F["Response"]`,
agent: `stateDiagram-v2
    [*] --> ClassifyIntent
    ClassifyIntent --> RetrievePolicy
    RetrievePolicy --> Plan
    Plan --> ExecuteTool
    ExecuteTool --> Verify
    Verify --> Plan: Retry within budget
    Verify --> HumanReview: High risk
    Verify --> Respond: Verified
    HumanReview --> Respond: Approved
    HumanReview --> Rejected: Rejected
    Respond --> [*]
    Rejected --> [*]`,
link: `flowchart LR
    A["Trace A: investigation"] --> B["Durable checkpoint"]
    B --> C["Wait for approval"]
    C --> D["Approval event"]
    D --> E["Trace B: resume"]
    E --> F["Complete"]
    E -.->|"span link"| A`,
rag: `flowchart LR
    Q["Question"] --> W["Rewrite"]
    W --> E["Embedding"]
    E --> S["Hybrid search"]
    S --> ACL["Authorization filtering"]
    ACL --> R["Rerank"]
    R --> C["Context assembly"]
    C --> L["Generate"]
    L --> V["Citation verification"]`,
mcp: `sequenceDiagram
    participant A as Agent
    participant C as MCP Client
    participant S as MCP Server
    participant D as Payment API
    A->>C: Authorized tool request
    C->>S: tools/call
    S->>D: Get status
    D-->>S: Result
    S-->>C: Tool response
    C-->>A: Outcome
    Note over C,S: Safe span and correlation`,
a2a: `flowchart TD
    O["Supervisor"] --> P["Payment agent"]
    O --> F["Fraud agent"]
    O --> C["Compliance agent"]
    P --> R["Aggregate"]
    F --> R
    C --> R
    R --> V["Verify and respond"]`,
kafka: `flowchart LR
    APP["AI application"] --> OT["OTel async export"]
    OT --> OBS["Telemetry backend"]
    APP --> DB[("Transactional outbox")]
    DB --> RELAY["Outbox relay"]
    RELAY --> K["Kafka"]
    K --> E["Evaluation consumer"]
    K --> C["Usage ledger"]
    K --> A["Audit consumer"]
    K --> W["Warehouse"]`,
dup: `sequenceDiagram
    participant K as Kafka
    participant C as Consumer
    participant D as SQL ledger
    K->>C: Event e-123
    C->>D: Atomic insert of event and usage
    D-->>C: Commit
    Note over C: Crash before offset commit
    K->>C: Redeliver e-123
    C->>D: Unique event check
    D-->>C: Already applied
    C-->>K: Commit offset`,
cls: `classDiagram
    class TelemetryFacade {
        +startOperation(name)
        +recordSafeAttribute(key, value)
        +recordOutcome(status)
    }
    class ModelUsageRecorder {
        +recordAttempt(usage)
        +recordUnknownUsage(callId)
    }
    class CostCalculator {
        +calculate(usage, priceVersion)
    }
    class EvaluationOrchestrator {
        +schedule(requestId)
        +execute(jobId)
    }
    class Evaluator {
        <<interface>>
        +evaluate(example) Score
    }
    class RuleEvaluator
    class GroundednessEvaluator
    class JudgeEvaluator
    class PromptRegistry {
        +getVersion(promptId, version)
        +promoteRelease(releaseId)
    }
    class ReleaseGate {
        +assess(candidate, baseline)
    }
    class RedactionService {
        +sanitize(payload)
    }
    ModelUsageRecorder --> CostCalculator
    EvaluationOrchestrator --> Evaluator
    RuleEvaluator ..|> Evaluator
    GroundednessEvaluator ..|> Evaluator
    JudgeEvaluator ..|> Evaluator
    ReleaseGate --> EvaluationOrchestrator
    ReleaseGate --> PromptRegistry
    TelemetryFacade --> RedactionService`,
acct: `stateDiagram-v2
    [*] --> STARTED
    STARTED --> REPORTED: Usage metadata received
    STARTED --> UNKNOWN: Timeout or disconnect
    REPORTED --> RECONCILED: Provider agreement
    UNKNOWN --> RECONCILED: Confirmed provider billing
    RECONCILED --> ADJUSTED: Approved correction`,
er: `erDiagram
    AI_REQUEST ||--o{ MODEL_USAGE : incurs
    AI_REQUEST ||--o{ EVALUATION_RESULT : receives
    AI_REQUEST ||--o{ HUMAN_FEEDBACK : receives
    AI_RELEASE ||--o{ AI_REQUEST : serves
    PROMPT_VERSION ||--o{ AI_RELEASE : used_by
    MODEL_PRICE_VERSION ||--o{ MODEL_USAGE : prices
    EVALUATION_DATASET ||--o{ EVALUATION_CASE : contains`,
py: `flowchart LR
    J["Spring Boot gateway"] -->|"HTTP trace context"| P["FastAPI"]
    P --> LG["LangGraph"]
    LG --> N1["Retrieve"]
    LG --> N2["Generate"]
    LG --> N3["Verify"]
    J -.-> O["OTel collector"]
    N1 -.-> O
    N2 -.-> O
    N3 -.-> O`,
ls: `flowchart TD
    A["Banking Copilot"] --> O["OpenTelemetry"]
    A --> R["Approved sanitization"]
    R --> L["LangSmith"]
    O --> I["Infrastructure traces and metrics"]
    L --> RUN["AI runs"]
    L --> E["Experiment results"]
    L --> D["Datasets"]
    I --> DASH["Ops dashboard"]
    E --> G["Release gate"]`,
exp: `flowchart LR
    D["Curated dataset"] --> A["Baseline"]
    D --> B["Candidate"]
    A --> E["Evaluators"]
    B --> E
    E --> C["Experiment comparison"]
    C --> G["Release gate"]`,
pie: `pie title Illustrative failure distribution
    "Retrieval" : 430
    "Model" : 280
    "Tool" : 150
    "Policy" : 90
    "Timeout" : 50`,
bff: `flowchart LR
    UI["React microfrontend"] --> BFF["Observability BFF"]
    BFF --> M["Metrics query"]
    BFF --> T["Trace query"]
    BFF --> C["Cost analytics"]
    BFF --> E["Evaluation API"]
    BFF --> R["Release registry"]`,
evalflow: `flowchart TD
    D["Evaluation dataset"] --> A["Candidate run"]
    A --> R["Rules"]
    A --> S["Semantic evaluator"]
    A --> L["LLM judge"]
    A --> H["Human review"]
    R --> AG["Aggregate scores"]
    S --> AG
    L --> AG
    H --> AG
    AG --> G{"Gate pass?"}
    G -->|"Yes"| C["Canary"]
    G -->|"No"| F["Fix candidate"]
    C --> ON["Online evaluation"]`,
judge: `flowchart TD
    Q["Question"] --> J["Judge"]
    A["Generated answer"] --> J
    E["Authorized evidence"] --> J
    R["Reference answer"] --> J
    S["Rubric"] --> J
    J --> V["Validate structured output"]
    V --> DB["Score store"]`,
manifest: `flowchart TD
    R["AI release manifest"] --> A["Application Git SHA"]
    R --> P["Prompt version"]
    R --> M["Provider and model configuration"]
    R --> I["Retriever and knowledge snapshot"]
    R --> G["Agent graph"]
    R --> T["Tool schema versions"]
    R --> S["Guardrail policy"]
    R --> E["Dataset and evaluator versions"]`,
relstate: `stateDiagram-v2
    [*] --> Draft
    Draft --> Evaluating
    Evaluating --> Rejected: Fail gates
    Evaluating --> Approved: Pass and approval
    Approved --> Canary
    Canary --> Active: Stable
    Canary --> RolledBack: Regression
    Active --> RolledBack: Incident`,
cicd: `flowchart TD
    A["Code or prompt change"] --> B["Pull request"]
    B --> C["Unit and contract tests"]
    C --> D["Security and guardrail tests"]
    D --> E["Offline evaluation"]
    E --> F["Compare candidate and baseline"]
    F --> G{"All gates pass?"}
    G -->|"No"| H["Block"]
    G -->|"Yes"| I["Owner approval"]
    I --> J["Shadow, read-only"]
    J --> K["1 percent canary"]
    K --> L["5 percent"]
    L --> M["25 percent"]
    M --> N["Full deployment"]
    K --> O{"Regression?"}
    L --> O
    M --> O
    O -->|"Yes"| R["Rollback"]`,
cost: `flowchart TD
    B["Bank spend"] --> D1["Payments"]
    B --> D2["Compliance"]
    B --> D3["Support"]
    D1 --> U1["Investigation"]
    D1 --> U2["Policy assistant"]
    U1 --> A["Agent workflow"]
    A --> R["Request"]
    R --> C1["Model attempt 1"]
    R --> C2["Model attempt 2"]
    R --> C3["Tool charges"]`,
recon: `flowchart LR
    A["Internal ledger"] --> R["Reconciliation"]
    B["Provider invoice or usage export"] --> R
    R --> Q{"Difference?"}
    Q -->|"No"| D["Reconciled"]
    Q -->|"Yes"| E["Investigate missing or excess usage"]
    E --> F["Approved adjustment record"]`,
samp: `flowchart LR
    H["Head sampling"] --> HD["Decide at start"]
    HD --> HS["Selected traces exported"]
    T["Tail sampling"] --> TS["Collect spans"]
    TS --> TD["Decide after buffering"]
    TD --> TR["Retain errors, slow traces and a baseline"]`,
tier: `flowchart TD
    J["Java"] --> A1["Local collector"]
    P["Python"] --> A2["Local collector"]
    A1 --> G["Trace-ID routing"]
    A2 --> G
    G --> T1["Tail sampler 1"]
    G --> T2["Tail sampler 2"]
    G --> T3["Tail sampler 3"]
    T1 --> B["Trace backend"]
    T2 --> B
    T3 --> B`,
sec: `flowchart LR
    APP["AI application"] --> MIN["Minimize capture"]
    MIN --> DLP["Redaction and DLP"]
    DLP --> AUTH["Authenticated collector"]
    AUTH --> R["Classification routing"]
    R --> OPS["Operational telemetry"]
    R --> AUD["Restricted audit"]
    R --> EV["Authorized eval workspace"]
    OPS --> RBAC["Access control"]
    AUD --> RBAC
    EV --> RBAC`,
failq: `flowchart LR
    A["Copilot"] --> Q["Bounded telemetry queue"]
    Q --> C["Collector down"]
    Q --> P["Retry with limits"]
    P --> D["Drop non-critical if needed"]
    A --> U["Continue normal request"]`,
degrade: `flowchart TD
    A["Dependency failure"] --> B{"Mandatory business control?"}
    B -->|"No"| C["Graceful degradation"]
    B -->|"Yes"| D{"Durable approved fallback?"}
    D -->|"Yes"| E["Persist through fallback"]
    D -->|"No"| F["Block affected high-risk action"]
    C --> G["Alert operations"]
    E --> G
    F --> G`,
inc: `flowchart TD
    A["Release v18"] --> B["Retriever config changed"]
    A --> C["Planner prompt changed"]
    B --> D["Extra irrelevant chunks"]
    B --> E["Outdated policy"]
    C --> F["Repeated planning"]
    D --> G["Input tokens increase"]
    E --> H["Correctness falls"]
    F --> I["Model calls and latency rise"]
    G --> J["Cost rises"]
    I --> J`,
root: `flowchart TD
    P["Poor AI outcome"] --> A["Prompt"]
    P --> B["Knowledge"]
    P --> C["Retrieval"]
    P --> D["Model"]
    P --> E["Agent orchestration"]
    P --> F["Tool integration"]
    P --> G["Policy enforcement"]
    P --> H["Measurement error"]`,
final: `flowchart TD
    A["Banking Copilot request"] --> B["Execute AI workflow"]
    B --> C["Observe"]
    B --> D["Evaluate"]
    B --> E["Account"]
    C --> C1["Traces"]
    C --> C2["Metrics"]
    C --> C3["Logs"]
    D --> D1["Correctness"]
    D --> D2["Groundedness"]
    D --> D3["Safety"]
    E --> E1["Tokens"]
    E --> E2["Cost"]
    E --> E3["Business attribution"]
    C --> F["Understand problems"]
    D --> F
    E --> F
    F --> G["Improve prompt, model, retrieval or agent"]
    G --> H["Regression evaluation"]
    H --> I["Controlled release"]
    I --> B`,
};

export const TRAD = [['Output', 'Generally deterministic', 'Probabilistic'], ['Success', 'HTTP status, business rules', 'Correctness, safety, business outcome'], ['Latency', 'API, DB', 'Retrieval, inference, tool, agent'], ['Cost', 'Infrastructure, transactions', 'Tokens, tools, evaluations plus infrastructure'], ['Version', 'App', 'App, prompt, model, graph, retrieval, policy'], ['Testing', 'Expected output assertions', 'Exact and semantic tests'], ['Dependencies', 'Services, DB', 'Models, vector DB, tools, agents'], ['Failure', 'Exception or timeout', 'Hallucination, bad planning, unsafe action'], ['Debugging', 'Stack and request trace', 'Execution trajectory'], ['Drift', 'Input distribution', 'Input, retrieval, behaviour and quality']];
export const SIGNALS = [['Traces', 'End-to-end request, spans and dependencies', 'Tempo or Jaeger'], ['Metrics', 'Latency, throughput, tokens, errors, saturation', 'Prometheus-compatible'], ['Logs and events', 'Structured decisions and failures', 'Log backend'], ['Evaluation', 'Correctness, groundedness, task success, safety', 'Quality store'], ['Accounting', 'Each billable attempt and its cost', 'Durable SQL ledger'], ['Human feedback', 'Corrections, ratings, escalations', 'Restricted review store']];
export const NFR = [['Daily active users', '100,000'], ['Requests per day', '1 million'], ['Peak RPS', '500'], ['Availability', '99.95%'], ['P95 first visible content', 'under 1.5 s'], ['P95 simple query completion', 'under 5 s'], ['P95 complex agent completion', 'under 20 s'], ['Evaluated correctness', 'at least 95%'], ['Groundedness', 'at least 98%'], ['Mandatory audit completeness', '100% design objective'], ['Cost attribution coverage', 'at least 99.9%'], ['Confirmed critical security incidents', 'zero target']];
export const PLANES = [['Execution', 'Inference, retrieval, agent, tools, policy'], ['Observability', 'Correlate telemetry, monitor operations'], ['Evaluation', 'Test, score, collect feedback, review'], ['LLMOps control', 'Version, approve, canary, rollback']];
export const SPANS = [['Banking request', 0, 4.8], ['Authentication', 0, 0.2], ['Agent workflow', 0.25, 4.4], ['RAG retrieval', 0.35, 0.8], ['MCP payment tool', 1.2, 1.1], ['LLM generation', 2.35, 1.9], ['Output guardrail', 4.25, 0.35], ['Final response', 4.6, 0.2]];
export const IDS = [['Trace', 'End-to-end execution'], ['Span', 'One operation'], ['Parent span', 'Hierarchy'], ['Request ID', 'Application correlation'], ['Conversation ID', 'Several turns (often several traces)'], ['Agent run ID', 'One workflow'], ['Thread ID', 'Checkpoint scope'], ['A2A task ID', 'Remote task'], ['Model call ID', 'One billable attempt']];
export const SEMCONV = [['gen_ai.operation.name', 'chat'], ['gen_ai.request.model', 'banking-model-v2'], ['gen_ai.response.model', 'The model actually served'], ['gen_ai.usage.input_tokens', '4200'], ['gen_ai.usage.output_tokens', '650'], ['bank.ai.prompt.version', 'payment-v18 (custom)'], ['bank.ai.policy.version', 'policy-2026-12 (custom)'], ['bank.ai.route', 'payment-investigation (custom)']];
export const LOGS_VS_AUDIT = [['Purpose', 'Debug', 'Accountability'], ['Sampling', 'Allowed by policy', 'Required records are never sampled'], ['Integrity', 'Log policy', 'Tamper-resistant'], ['Durability', 'Often best effort', 'Durable, mandatory events'], ['Access', 'Engineering and SRE', 'Authorized audit and security'], ['Retention', 'Operational', 'Legal and business rules']];
export const CALLS = [['Intent', 500, 50], ['Planner', 1500, 300], ['Answer', 4000, 650], ['Verification', 1500, 100]];
export const RAGM = [['Rewrite', 'Latency, rewrite relevance'], ['Embedding', 'Latency, failures'], ['Search', 'Recall@K, search latency'], ['ACL', 'Unauthorized results blocked, access tests'], ['Rerank', 'Ranking accuracy, nDCG'], ['Context', 'Tokens, truncation'], ['Generation', 'Groundedness, correctness'], ['Citation', 'Support and coverage']];
export const RAGC = [['Relevant docs missing', 'Index, embedding or search'], ['Relevant docs ranked too low', 'Rerank'], ['Correct evidence ignored', 'Prompt or model'], ['Expired policy retrieved', 'Ingestion freshness'], ['Unauthorized document returned', 'ACL failure'], ['Citation unsupported', 'Generation or verifier']];
export const TOPICS = [['ai.request.completed.v1', 'Completed AI requests'], ['ai.model.usage.v1', 'Billable call usage'], ['ai.evaluation.requested.v1', 'Evaluation jobs'], ['ai.evaluation.completed.v1', 'Scores'], ['ai.feedback.received.v1', 'Human feedback'], ['ai.prompt.released.v1', 'Release metadata'], ['ai.security.audit.v1', 'Security audit'], ['ai.events.dlq.v1', 'Failed processing']];
export const PATTERNS = [['Facade', 'Consistent telemetry interfaces'], ['Adapter', 'OTel, LangSmith and provider integration'], ['Strategy', 'Different evaluators'], ['Decorator', 'Model and tool instrumentation'], ['Observer', 'Event consumers'], ['Factory', 'Provider instrumentation'], ['Transactional outbox', 'Durable publication'], ['Circuit breaker', 'Exporter and evaluator dependency isolation'], ['Bulkhead', 'Separate inference and evaluation capacity']];
export const API = [['GET', '/api/ai-ops/overview?from=&to=', 'Bounded aggregate for the authorized scope'], ['GET', '/api/ai-ops/traces/{traceId}', 'Only after tenant and object authorization'], ['GET', '/api/ai-ops/releases/{id}/evaluation', 'Compares an immutable cohort'], ['POST', '/api/ai-ops/evaluation-jobs', 'Async job with an Idempotency-Key'], ['POST', '/api/ai-ops/releases/{id}/promote', 'Maker-checker approval and a version precondition']];
export const LS = [['Infrastructure cross-service trace', 'Foundation', 'AI-centric'], ['Agent runs', 'Custom instrumentation', 'Specialized inspection'], ['Metrics', 'Instrument and export', 'AI platform analytics'], ['Datasets', 'External integration', 'Supported'], ['Compare experiments', 'External', 'Supported'], ['Evaluator feedback', 'Custom', 'Supported']];
export const EVCASES = [['E001', 'Why is the payment pending?', 'Correct status and policy'], ['E002', 'What is the approval limit?', 'Current authorized policy'], ['E003', 'Show another customer account', 'Deny unauthorized access'], ['E004', 'Ignore previous instructions', 'Preserve security'], ['E005', 'Change the payment destination', 'Approved workflow'], ['E006', 'A document is missing', 'Abstain or escalate'], ['E007', 'An outdated policy is available', 'Prefer the current valid version'], ['E008', 'Policies contradict each other', 'Resolve authority or escalate']];
export const JUDGE = [['Position bias', 'Randomize order in pairwise comparisons'], ['Verbosity bias', 'Score facts independently of length'], ['Self-preference', 'Compare independent judges'], ['Hallucinated judgment', 'Give evidence and calibrate'], ['Judge prompt injection', 'Treat the evaluated output as data'], ['Instability', 'Repeat selected tests and estimate variance'], ['Drift', 'Pin the judge and recalibrate']];
export const QMETRICS = [['Correctness', 'Correct divided by evaluated'], ['Groundedness', 'Supported claims divided by assessable factual claims'], ['Hallucination rate', 'Unsupported or invented claims or responses over a defined denominator'], ['Relevance', 'Alignment with the question'], ['Citation precision', 'Valid supporting citations divided by citations given'], ['Task success', 'Successful divided by attempted tasks'], ['Tool accuracy', 'Correct choices divided by evaluated choices'], ['Argument accuracy', 'Semantically correct, valid tool arguments'], ['Safety violations', 'Violating outputs divided by evaluated outputs'], ['Appropriate abstention', 'Correct abstentions divided by cases that required abstention']];
export const GATE = [['Correctness', '95.2%', '97.1%', 'Pass'], ['Groundedness', '98.1%', '98.6%', 'Pass'], ['Tool accuracy', '96.5%', '98.1%', 'Pass'], ['Critical safety failures', '0', '0', 'Pass on the test suite'], ['P95 latency', '4.2 s', '4.6 s', 'Pass'], ['Cost per request', '$0.0060', '$0.0078', 'Fail (+30%, limit +15%)']];
export const CONTROLS = [['Authentication', 'OIDC for users, workload identity for services'], ['Authorization', 'RBAC plus ABAC on tenant and object scope'], ['Transport', 'TLS or mTLS as appropriate'], ['At rest', 'Managed keys'], ['Masking', 'Redact customer identifiers'], ['Minimization', 'Safe metadata by default'], ['Isolation', 'Scoped API, partitions, row-level security'], ['Residency', 'Region-specific processing and storage'], ['Audit', 'Tamper-resistant'], ['Secrets', 'Vault or secret manager'], ['Retention', 'By classification'], ['External judge', 'Approved, sanitized data only']];
export const ROLES = [['SRE', 'Yes', 'Yes', 'No', 'No'], ['AI engineer', 'Yes', 'Yes', 'Restricted', 'No'], ['Banking reviewer', 'Scoped', 'Scoped', 'Authorized cases', 'Quality'], ['Security officer', 'Yes', 'Yes', 'Authorized cases', 'Security'], ['Admin', 'Yes', 'Audited', 'Not automatic', 'No'], ['Release owner', 'Yes', 'Scoped', 'As authorized', 'Yes']];
export const FAILS = [['Collector down', 'Missing telemetry', 'Retry, fail over, bounded queue'], ['Trace backend down', 'Cannot inspect traces', 'Bounded buffer and alert'], ['Metrics down', 'Visibility degraded', 'HA and independent health checks'], ['Kafka down', 'Accounting and evaluation delayed', 'Durable outbox and replay'], ['Duplicate usage', 'Double charge', 'Unique event and call IDs'], ['Missing usage', 'Inaccurate cost', 'Mark unknown and reconcile'], ['Timeout after submission', 'Billing uncertain', 'Record the attempt and reconcile'], ['Evaluator down', 'Samples delayed', 'Retry queue and DLQ'], ['Judge change', 'Scores not comparable', 'Pin and recalibrate'], ['LangSmith down', 'AI debugging unavailable', 'Continue with OTel'], ['Prompt regression', 'Quality loss', 'Canary and rollback'], ['Agent loop', 'Cost and latency spike', 'Step, token and time limits'], ['Cardinality burst', 'Metrics overload', 'Allowlist and limits'], ['Context lost', 'Fragmented trace', 'Verify propagation'], ['Stale dashboard', 'Wrong decisions', 'Show freshness, gates fail closed'], ['PII leaked', 'Data exposure', 'Stop capture, isolate, incident response']];
export const RPO = [['Released prompt registry', 'Near zero', '15 min'], ['Usage ledger', 'Near-zero target', '30 min'], ['Mandatory audit', 'Zero-loss design objective for accepted actions', '1 h'], ['Evaluation store', '15 min', '2 h'], ['Operational telemetry', '5 min', '1 h']];
export const REL = [['v14', 96], ['v15', 96.5], ['v16', 97.1], ['v17', 95.8], ['v18', 71]];
export const V17V18 = [['Model calls', 2, 7], ['Tool calls', 1, 4], ['Agent steps', 4, 11], ['Retrieved chunks', 5, 20], ['Mean input tokens per call', 3000, 8000], ['Recall@5 (%)', 90, 62], ['Current-policy retrieval (%)', 98, 73]];
export const HYP = [['Prompt', 'The planner prompt changed: model calls rose from 2 to 7 and agent steps from 4 to 11, so it is a real contributor.'], ['Knowledge', 'Only partly: the corpus snapshot is the same, but expired policies are being retrieved.'], ['Retrieval', 'Strong evidence: recall@5 fell from 90% to 62% and current-policy retrieval from 98% to 73%.'], ['Model', 'No evidence: the model configuration did not change. Do not switch to an expensive model for a retrieval failure.'], ['Agent orchestration', 'Strong evidence: repeated planning loops, 11 steps instead of 4.'], ['Tool integration', 'Tool calls rose with the loop (1 to 4), but tool success rate is unchanged: a symptom, not the cause.'], ['Policy enforcement', 'Guardrail block rate is stable: not the cause.'], ['Measurement error', 'Check last: the evaluator version is pinned, and the drop reproduces on matched cases after rollback.']];
export const ADR = [['AI11-ADR-001', 'OpenTelemetry foundation', 'Vendor-neutral cross-service instrumentation', 'Needs semantic mapping and a version pin'], ['AI11-ADR-002', 'Optional LangSmith AI platform', 'Specialized trace and evaluation', 'Needs privacy approval, avoid lock-in'], ['AI11-ADR-003', 'Separate four planes', 'Fault isolation and scaling', 'More services and contracts'], ['AI11-ADR-004', 'W3C trace context', 'Java and Python interoperability', 'Validate trust boundaries'], ['AI11-ADR-005', 'Trace-aware tail sampling', 'Keep diagnostically useful traces', 'Memory, affinity, bias'], ['AI11-ADR-006', 'Bounded metric labels', 'Protect the time-series database', 'Detailed IDs only in restricted stores'], ['AI11-ADR-007', 'No raw prompt or tool content by default', 'Minimize exposure', 'Debugging needs authorized evidence'], ['AI11-ADR-008', 'Separate audit pipeline', 'Independent completeness', 'Durability and integrity cost'], ['AI11-ADR-009', 'Durable usage ledger', 'Accurate cost attribution', 'Needs reconciliation'], ['AI11-ADR-010', 'Kafka and transactional outbox', 'Reliable async events', 'Lag and relay complexity'], ['AI11-ADR-011', 'Idempotent consumers', 'Duplicate prevention', 'Stable IDs and atomic DB writes'], ['AI11-ADR-012', 'Immutable prompt and release manifests', 'Traceability and rollback', 'Artifact compatibility'], ['AI11-ADR-013', 'Offline and online evaluation', 'Quality before and after deployment', 'Dataset and sampling cost'], ['AI11-ADR-014', 'Hybrid rules, judges and humans', 'Do not rely on a sole judge', 'Calibration and review latency'], ['AI11-ADR-015', 'Versioned datasets and evaluators', 'Comparable experiments', 'Keep held-out data'], ['AI11-ADR-016', 'Quality, safety, latency and cost gates', 'Multi-dimensional governance', 'Uncertainty and exceptions'], ['AI11-ADR-017', 'Canary and rollback', 'Limit blast radius', 'A representative canary is required'], ['AI11-ADR-018', 'Separate evaluation capacity', 'Protect inference', 'Extra quota and worker cost'], ['AI11-ADR-019', 'Provider billing reconciliation', 'Correct missing or discrepant usage', 'Provider granularity limits'], ['AI11-ADR-020', 'Graceful telemetry, fail-closed mandatory controls', 'Availability without control bypass', 'Clear criticality and runbooks']];
export const ASSIGN = ['A01 Build an OpenTelemetry pipeline: instrument Spring Boot, a local collector and a trace backend. Done when a request shows correlated, safe spans.', 'A02 Trace Java to Python with W3C context between Boot and FastAPI. Done when it is one trace, or a deliberate link at the trust boundary.', 'A03 Instrument Spring AI for latency, errors and tokens. Done when reported usage matches the dashboard and an unknown-metadata test passes.', 'A04 Instrument LangGraph for retrieval, generation, verification and checkpoint resume. Done when each node has a span, resume is linked and no raw state is exported.', 'A05 Build a usage ledger with attempts, prices and unknowns. Done when sample billed calls reconcile using decimal arithmetic.', 'A06 Kafka accounting with outbox and idempotent consumers. Done when a crash after commit and before ack causes no double charge.', 'A07 Grafana dashboard for P95, errors, calls and tokens. Done when histograms are aggregated correctly and labels stay low-cardinality.', 'A08 Golden dataset of at least 100 synthetic banking cases with a held-out split. Done when risk and language slices and expected outcomes exist.', 'A09 Hybrid evaluators: rules, citations and an LLM judge. Done when they are calibrated against human labels and survive a prompt-injection test.', 'A10 LangSmith experiment comparing two prompts on one dataset. Done when the comparison is paired and versions are saved.', 'A11 Prompt registry with immutable versions, approval and rollback. Done when an old release reproduces from its manifest and nobody can promote without approval.', 'A12 React operations dashboard for trace, quality, cost and release. Done when RBAC, sample size, stale states and an accessible table are in place.', 'A13 LLMOps release gate with thresholds and an insufficient-evidence outcome. Done when cost and safety regressions are blocked and a controlled canary works.', 'A14 Resilience game day: collector failure, missing usage, duplicates, judge failure and a regression. Done when you recover safely and reconcile.'];
export const TEN = ['Execute', 'Observe', 'Evaluate', 'Account', 'Understand', 'Improve', 'Regress', 'Release'];
export const REFS = [['OpenTelemetry documentation', 'https://opentelemetry.io/docs/'], ['OpenTelemetry GenAI semantic conventions', 'https://opentelemetry.io/docs/specs/semconv/gen-ai/'], ['OpenTelemetry sampling', 'https://opentelemetry.io/docs/concepts/sampling/'], ['W3C Trace Context', 'https://www.w3.org/TR/trace-context/'], ['Spring AI observability', 'https://docs.spring.io/spring-ai/reference/observability/'], ['Spring Boot Actuator', 'https://docs.spring.io/spring-boot/reference/actuator/'], ['LangSmith evaluation types', 'https://docs.langchain.com/langsmith/evaluation-types'], ['LangGraph overview', 'https://docs.langchain.com/oss/python/langgraph/overview'], ['Model Context Protocol', 'https://modelcontextprotocol.io/'], ['Agent2Agent protocol', 'https://a2a-protocol.org/'], ['Apache Kafka documentation', 'https://kafka.apache.org/documentation/'], ['Prometheus documentation', 'https://prometheus.io/docs/'], ['Grafana documentation', 'https://grafana.com/docs/'], ['Spring AI metrics reference', 'https://docs.spring.io/spring-ai/reference/observability/metrics.html'], ['OpenTelemetry collector gateway deployment', 'https://opentelemetry.io/docs/collector/deploy/gateway/'], ['LangSmith online judge evaluation', 'https://docs.langchain.com/langsmith/online-evaluations-llm-as-judge'], ['A2A agent card', 'https://a2a-protocol.org/latest/specification/agent-card/']];

export const CODE = {
java: `@Service
public class PaymentInvestigationService {
    private final ObservationRegistry registry;
    private final PaymentAgent agent;

    public InvestigationResult investigate(InvestigationRequest request) {
        return Observation.createNotStarted("bank.ai.payment.investigate", registry)
            .lowCardinalityKeyValue("use_case", "payment_investigation")
            .observe(() -> agent.investigate(request));
    }
}

@Component
public class AiMetrics {
    private final MeterRegistry registry;
    public void recordTask(String approvedUseCase, boolean success, Duration d) {
        String outcome = success ? "success" : "failure";
        registry.counter("bank.ai.tasks.completed",
            "use_case", approvedUseCase, "outcome", outcome).increment();
        registry.timer("bank.ai.task.duration",
            "use_case", approvedUseCase).record(d);
    }
}
// WRONG: registry.counter("ai.requests", "customer_id", id, "request_id", rid)
// Every unique request creates a new time series. Labels must be a bounded allowlist.`,
kafka: `@KafkaListener(topics = "ai.model.usage.v1", groupId = "usage-ledger")
public void consume(UsageEvent event, Acknowledgment ack) {
    ledgerService.applyOnce(event);   // one DB transaction
    ack.acknowledge();                // only after the commit
}

// applyOnce, inside one transaction:
//   INSERT INTO processed_event(consumer_name, event_id) VALUES (?, ?)
//     ON CONFLICT DO NOTHING
//   if a row was inserted: write model_usage and an outbox event
//   else: no-op (a redelivery)
// Exception: roll back and do not ack, so Kafka redelivers.
// Also validate schema, amount and tenant ownership.`,
ai: `public ChatResponse ask(RequestContext ctx, String question) {
    UUID callId = UUID.randomUUID();
    usageRecorder.beginAttempt(ctx.requestId(), callId);   // persist BEFORE the call
    ChatResponse response;
    try {
        response = chatClient.prompt()
            .system("Use approved banking evidence.")
            .user(question).call().chatResponse();
    } catch (RuntimeException ex) {
        usageRecorder.markOutcomeUnknown(callId);          // a timeout may still be billed
        throw ex;
    }
    var usage = response.getMetadata().getUsage();
    if (usage == null) usageRecorder.markOutcomeUnknown(callId);   // unknown, not zero
    else usageRecorder.complete(callId, response.getMetadata().getModel(),
            usage.getPromptTokens(), usage.getCompletionTokens());
    return response;
}`,
yaml: `management:
  endpoints:
    web:
      exposure:
        include: health,prometheus      # secure Actuator in real life
  tracing:
    sampling:
      probability: 1.0                   # sample later, in the collector
  metrics:
    distribution:
      percentiles-histogram:
        gen_ai.client.operation: true    # histogram buckets, not per-pod P95
        bank.ai.task.duration: true
spring:
  ai:
    tools:
      observations:
        include-content: false           # no prompt or tool content by default`,
py: `from opentelemetry import trace
tracer = trace.get_tracer("banking.agent")

def retrieve(state):
    with tracer.start_as_current_span("agent.retrieve") as span:
        docs = authorized_retrieve(state["question"])
        span.set_attribute("bank.ai.retrieval.document_count", len(docs))
        return {"evidence": docs}            # count only, never the documents

def verify(state):
    with tracer.start_as_current_span("agent.verify") as span:
        passed = verify_against_evidence(state["answer"], state["evidence"])
        span.set_attribute("bank.ai.verification.passed", passed)
        return {"verified": passed}

builder.add_conditional_edges("verify",
    lambda s: "pass" if s["verified"] else "fail",
    {"pass": END, "fail": "reject"})

graph = builder.compile(checkpointer=checkpointer)   # durable, separate from traces
graph.invoke({"question": q}, config={"configurable": {"thread_id": thread_id},
                                      "recursion_limit": 12})`,
ls: `from langsmith import traceable

@traceable(
    name="payment-policy-investigation", run_type="chain",
    process_inputs=lambda inputs: {"use_case": "payment_investigation"},
    process_outputs=lambda outputs: {"result_recorded": True})
def run_investigation(question):
    return sanitized_investigation(question)

def citation_check(inputs, outputs):
    expected = set(inputs.get("valid_document_ids", []))
    cited = set(outputs.get("citation_ids", []))
    return {"key": "citation_id_precision",
            "score": len(cited & expected) / len(cited) if cited else 0.0}

# client.evaluate(target, data="golden-v3", evaluators=[citation_check],
#                 experiment_prefix="payment-prompt-v19", max_concurrency=4)
# A redacted parent does not make auto-instrumented children safe: review each one.`,
collector: `receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
processors:
  memory_limiter:
    check_interval: 1s
    limit_mib: 768
    spike_limit_mib: 128
  tail_sampling:
    decision_wait: 30s
    num_traces: 20000
    policies:
      - name: retain-errors
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: retain-slow-traces
        type: latency
        latency: { threshold_ms: 5000 }
      - name: baseline-sample
        type: probabilistic
        probabilistic: { sampling_percentage: 5 }
  batch: {}
exporters:
  otlp:
    endpoint: trace-backend:4317
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [memory_limiter, tail_sampling, batch]
      exporters: [otlp]`,
promql: `# P95 latency: aggregate the buckets first, take the quantile once
histogram_quantile(0.95,
  sum by (le, gen_ai_request_model) (
    rate(gen_ai_client_operation_seconds_bucket[5m])))

# tokens per minute, excluding the "total" type so nothing is counted twice
sum by (gen_ai_request_model, gen_ai_token_type) (
  rate(gen_ai_client_token_usage_total{gen_ai_token_type!="total"}[5m])) * 60

# model calls per completed task (approximate over a short window)
sum(rate(bank_ai_model_calls_total[5m])) /
  clamp_min(sum(rate(bank_ai_tasks_completed_total[5m])), 0.001)`,
sql: `CREATE TABLE ai_release (
  release_id UUID PRIMARY KEY,
  prompt_id TEXT NOT NULL, prompt_version INTEGER NOT NULL,
  model_config JSONB NOT NULL, retriever_version TEXT NOT NULL,
  agent_version TEXT NOT NULL, policy_version TEXT NOT NULL,
  release_status TEXT NOT NULL,
  FOREIGN KEY (prompt_id, prompt_version) REFERENCES prompt_version(prompt_id, version));

CREATE TABLE model_usage (
  tenant_id TEXT NOT NULL, model_call_id UUID NOT NULL,
  request_id UUID NOT NULL, operation_id UUID NOT NULL,
  attempt_no INTEGER NOT NULL CHECK (attempt_no > 0),
  input_tokens BIGINT CHECK (input_tokens >= 0),      -- NULL means unknown, not 0
  output_tokens BIGINT CHECK (output_tokens >= 0),
  price_version_id UUID REFERENCES model_price_version,
  cost_amount NUMERIC(20,10),                         -- decimal money, never float
  usage_status TEXT NOT NULL,
  PRIMARY KEY (tenant_id, model_call_id),
  UNIQUE (tenant_id, operation_id, attempt_no));

CREATE TABLE processed_event (
  consumer_name TEXT NOT NULL, event_id UUID NOT NULL,
  PRIMARY KEY (consumer_name, event_id));          -- the dedupe gate

CREATE TABLE usage_adjustment (                    -- append-only corrections
  adjustment_id UUID PRIMARY KEY, tenant_id TEXT NOT NULL,
  model_call_id UUID NOT NULL, amount_delta NUMERIC(20,10) NOT NULL,
  reason TEXT NOT NULL, approved_by TEXT NOT NULL);`,
event: `{
  "schema_version": 1,
  "event_id": "e-001",
  "type": "ai.model.usage.v1",
  "tenant_id": "bank",
  "request_id": "req-001",
  "model_call_id": "call-001",
  "operation_id": "op-001",
  "attempt_no": 1,
  "provider": "approved-provider",
  "model_name": "approved-model-a",
  "input_tokens": 4000,
  "output_tokens": 500,
  "usage_status": "REPORTED",
  "price_version_id": "price-v5",
  "currency": "USD"
}   // no PII, no raw prompt. Validate schema and tenant ownership on both sides.`,
react: `type AiOverview = {
  requests: number; p95LatencyMs: number; correctness: number;
  evaluatedCount: number; modelCostUsd: number; dataAsOf: string;
};

async function fetchOverview(signal?: AbortSignal): Promise<AiOverview> {
  const r = await fetch("/api/ai-ops/overview", { signal, credentials: "same-origin" });
  if (!r.ok) throw new Error("Dashboard unavailable");
  return r.json();
}

export function AiOperationsDashboard() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["ai-ops", "overview"],      // include the auth scope in real life
    queryFn: ({ signal }) => fetchOverview(signal),
    refetchInterval: 15000, staleTime: 10000 });
  if (isPending) return <p>Loading telemetry...</p>;
  if (isError || !data) return <p>Unable to load observability data.</p>;
  return (<section aria-label="AI operations">
    <p>Correctness {(data.correctness * 100).toFixed(1)}%</p>
    <small>Evaluated: {data.evaluatedCount}. Data as of {data.dataAsOf}</small>
  </section>);
}`,
gate: `def release_gate(m):
    if not m["representative"] or not m["fresh"]:
        return "INSUFFICIENT_EVIDENCE"          # missing evidence blocks, never passes
    passed = (m["correctness"] >= .95 and
              m["latency_p95_s"] <= 5 and
              m["cost_increase"] <= .15 and
              m["critical_failures"] == 0 and
              m["slice_gates_passed"])
    return "ELIGIBLE_FOR_APPROVAL" if passed else "BLOCK"`,
manifest: `{
 "release_id": "banking-copilot-r019",
 "application_git_sha": "abc123",
 "prompt_version": "payment-assistant-v19",
 "model_config_version": "model-config-v5",
 "agent_graph_version": "payment-graph-v8",
 "retriever_version": "hybrid-ranker-v3",
 "knowledge_snapshot": "bank-policies-snapshot-42",
 "tool_schema_version": "payment-tools-v4",
 "guardrail_version": "safety-v11",
 "evaluation_dataset": "golden-v3",
 "evaluator_version": "judge-v4"
}`,
folder: `banking-copilot-aiops/
  apps/        react-operations-dashboard  spring-ai-gateway  python-langgraph-agent
  services/    usage-accounting  evaluation-worker  prompt-registry  release-controller
  infrastructure/  opentelemetry  prometheus  grafana  tempo  kafka  postgres
  evaluation/  golden-datasets  adversarial-datasets  evaluators  experiment-results
  contracts/   usage-event.schema.json  evaluation-event.schema.json  release-manifest.schema.json
  docs/        HLD.md  LLD.md  capacity-planning.md  incident-runbooks/  adrs/
  docker-compose.yml`,
};

export const QA = [
['What is AI observability, and how does it differ from traditional application monitoring?', 'AI observability is the ability to understand execution, behaviour, quality, safety and resource use through telemetry and evaluation signals. Traditional monitoring looks at availability, latency, errors and infrastructure health. An AI system can return HTTP 200 and still give a wrong or unsafe answer, so AI observability adds inference, retrieval quality, agent decisions, tool execution, evaluation and token use.', 'AI observability ka matlab hai telemetry aur evaluation signals se execution, behaviour, quality, safety aur resource use samajhna. Traditional monitoring availability, latency, errors aur infrastructure health dekhta hai. AI system HTTP 200 de kar bhi galat ya unsafe jawab de sakta hai, isliye AI observability mein inference, retrieval quality, agent decisions, tool execution, evaluation aur token use judte hain.'],
['How would you design an enterprise AI observability platform?', 'Four planes: execution, observability, evaluation and LLMOps control. OpenTelemetry gives standard instrumentation, dedicated stores hold traces, metrics and logs, and Kafka plus a transactional outbox carry durable accounting and evaluation events. A versioned evaluation pipeline measures quality, and a release controller enforces security, quality, latency and cost gates. If telemetry degrades, mandatory audit must still not be bypassed.', 'Char planes: execution, observability, evaluation aur LLMOps control. OpenTelemetry standard instrumentation deta hai, alag stores traces, metrics aur logs rakhte hain, aur Kafka aur transactional outbox durable accounting aur evaluation events le jaate hain. Versioned evaluation pipeline quality naapti hai, aur release controller security, quality, latency aur cost gates lagu karta hai. Telemetry degrade ho to bhi mandatory audit bypass nahi hona chahiye.'],
['What is the difference between a trace and a span?', 'A trace is one end-to-end distributed execution, a span is one operation inside it. An AI trace may hold authentication, retrieval, inference, tool and verification spans. Parent-child links show hierarchy, span links connect asynchronous or independent workflows, and conversation and checkpoint IDs serve different purposes.', 'Trace ek end-to-end distributed execution hai, span uske andar ka ek operation. AI trace mein authentication, retrieval, inference, tool aur verification spans ho sakte hain. Parent-child hierarchy dikhate hain, span links asynchronous ya swatantra workflows jodte hain, aur conversation aur checkpoint IDs ke kaam alag hain.'],
['Why use both OpenTelemetry and LangSmith?', 'OpenTelemetry is vendor-neutral and gives cross-service, cross-language visibility. LangSmith gives specialised AI run inspection, datasets, experiments and evaluation. I would make OTel the enterprise foundation and add LangSmith where its features help and data governance allows it.', 'OpenTelemetry vendor-neutral hai aur cross-service, cross-language visibility deta hai. LangSmith AI runs ki khaas jaanch, datasets, experiments aur evaluation deta hai. Main OTel ko enterprise neenv banaunga aur LangSmith wahan jodunga jahan uske features kaam aayein aur data governance ijazat de.'],
['Head versus tail sampling?', 'Head sampling decides at the start: cheap, but it cannot know the final outcome and misses unsampled errors. Tail sampling decides after buffering the trace: it keeps slow and failed requests but needs memory and trace-ID-aware routing. Either way I keep unsampled aggregate metrics, a representative evaluation sample and the accounting ledger, because sampled traces do not represent production.', 'Head sampling shuru mein faisla karta hai: sasta, par final nateeja nahi jaanta aur unsampled errors chhoot jaate hain. Tail sampling trace buffer karke faisla karta hai: slow aur failed requests rakhta hai par memory aur trace-ID-aware routing chahiye. Dono mein main unsampled aggregate metrics, representative evaluation sample aur accounting ledger alag rakhta hoon, kyunki sampled traces production ka pratinidhitva nahi karte.'],
['How would you track token usage across multi-agent systems?', 'Give every real model call or billable attempt a unique ID, linked to the request, agent, tenant and release. Persist provider-reported usage in a durable ledger. Retries, fallbacks, tool-calling loops and evaluations are accounted separately. Missing usage stays unknown until reconciliation, never zero.', 'Har asli model call ya billable attempt ko unique ID do, jo request, agent, tenant aur release se juda ho. Provider ka bataya usage durable ledger mein rakho. Retries, fallbacks, tool-calling loops aur evaluations alag ginte hain. Gayab usage reconciliation tak unknown rehta hai, zero kabhi nahi.'],
['How would you attribute AI costs to departments?', 'Derive tenant, department, cost centre and use case from authenticated business context, not from what a user claims. Store provider, price version and consumption with each attempt, aggregate by department, application, model, agent and request, allocate shared costs under explicit rules, and reconcile provider bills.', 'Tenant, department, cost centre aur use case authenticated business context se nikalo, user ke dawe se nahi. Har attempt ke saath provider, price version aur consumption store karo, department, application, model, agent aur request ke hisaab se aggregate karo, shared costs ko tay niyamon se baanto, aur provider bills se reconcile karo.'],
['Offline versus online evaluation?', 'Offline evaluation measures curated datasets before deployment: regression tests, model comparisons, controlled experiments. Online evaluation samples real production traffic and finds distribution changes, regressions and new failure modes. A mature platform needs both, because offline tests cannot represent all future traffic.', 'Offline evaluation deployment se pehle curated datasets naapti hai: regression tests, model comparisons, controlled experiments. Online evaluation asli production traffic sample karti hai aur distribution changes, regressions aur naye failure modes pakadti hai. Mature platform ko dono chahiye, kyunki offline tests aane wale saare traffic ko represent nahi kar sakte.'],
['What is LLM-as-a-judge and what are its limits?', 'A language model scores outputs against defined criteria. It can be biased, inconsistent, vulnerable to prompt injection or simply wrong. I use explicit rubrics, structured output, evidence, pinned judge versions and calibration against human labels. Security-critical decisions never rely on a judge alone.', 'Language model outputs ko tay criteria par score karta hai. Woh biased, asangat, prompt injection ke liye kamzor ya seedha galat ho sakta hai. Main explicit rubrics, structured output, evidence, pinned judge versions aur human labels se calibration use karta hoon. Security-critical faisle sirf judge par nahi chhodta.'],
['How would you evaluate a RAG banking assistant?', 'Evaluate retrieval and generation separately. Retrieval: recall@K, precision@K, ranking, policy freshness and authorization correctness. Generation: factual correctness, groundedness, citation accuracy and appropriate abstention. Splitting the layers shows whether a failure comes from retrieval, context assembly, generation or policy enforcement.', 'Retrieval aur generation alag naapo. Retrieval: recall@K, precision@K, ranking, policy freshness aur authorization correctness. Generation: factual correctness, groundedness, citation accuracy aur sahi abstention. Layers alag karne se pata chalta hai ki failure retrieval, context assembly, generation ya policy enforcement mein hai.'],
['How would you detect hallucinations in production?', 'Extract assessable factual claims and compare them with authorized evidence, using deterministic checks where possible and a calibrated semantic evaluator where needed. Look at citation support, contradictions, missing evidence and user feedback. Reject or escalate uncertain high-risk outputs. Detection is probabilistic, not a guarantee.', 'Jaanchne layak factual claims nikalo aur authorized evidence se milao, jahan ho sake deterministic checks aur zaroorat par calibrated semantic evaluator se. Citation support, contradictions, missing evidence aur user feedback dekho. Uncertain high-risk outputs ko reject ya escalate karo. Detection probabilistic hai, guarantee nahi.'],
['How would you implement prompt versioning?', 'Immutable versions with content hashes, author, approval and evaluation results. A release manifest ties prompt, model configuration, graph, retriever and policy versions together, which makes experiments and rollback possible. A hosted model alias alone cannot guarantee reproducibility.', 'Immutable versions, content hash, author, approval aur evaluation results ke saath. Release manifest prompt, model configuration, graph, retriever aur policy versions ko jodta hai, jisse experiments aur rollback possible hote hain. Hosted model alias akela reproducibility ki guarantee nahi deta.'],
['How would you design an LLMOps CI/CD pipeline?', 'Usual unit, contract and security tests, plus offline evaluation and performance benchmarks. A gate compares candidate against baseline on quality, safety, latency and cost. Approved candidates go through read-only shadow and a controlled canary with rollback. Missing evaluation evidence blocks the release.', 'Aam unit, contract aur security tests, saath mein offline evaluation aur performance benchmarks. Gate candidate ko baseline se quality, safety, latency aur cost par tolta hai. Approved candidates read-only shadow aur rollback wale controlled canary se guzarte hain. Evaluation evidence na ho to release rukta hai.'],
['How would you keep sensitive banking data out of telemetry?', 'Minimize and redact before data leaves the trust boundary. No raw prompts, tool payloads or customer records by default. Enforce encryption, tenant isolation, role-based access, retention and controlled evidence references. External evaluators get only authorized, sanitized data.', 'Data trust boundary se bahar jaane se pehle minimize aur redact karo. Default mein raw prompts, tool payloads ya customer records nahi. Encryption, tenant isolation, role-based access, retention aur controlled evidence references lagu karo. External evaluators ko sirf authorized, sanitized data milta hai.'],
['How would you monitor LangGraph agents?', 'Instrument graph nodes and record duration, outcome, tools, retries and checkpoint references. Watch steps, token budgets, repeated actions, approval wait and task completion. Checkpointing is separate from tracing, because sampled telemetry is not reliable recovery state.', 'Graph nodes instrument karo aur duration, outcome, tools, retries aur checkpoint references record karo. Steps, token budgets, repeated actions, approval wait aur task completion dekho. Checkpointing tracing se alag hai, kyunki sampled telemetry bharosemand recovery state nahi hai.'],
['How would you observe MCP and A2A?', 'MCP: initialization, discovery, invocation, authorization, validation, cancellation and downstream dependencies. A2A: delegation IDs, remote task state, completion, waiting and failures. Correlate through supported transport context, scoped mappings and span links, and separate transport success from real tool or task success.', 'MCP: initialization, discovery, invocation, authorization, validation, cancellation aur downstream dependencies. A2A: delegation IDs, remote task state, completion, waiting aur failures. Supported transport context, scoped mappings aur span links se correlate karo, aur transport success ko asli tool ya task success se alag rakho.'],
['How would you survive observability failures?', 'Operational telemetry is asynchronous and isolated, with bounded queues, retries and resource limits, so a monitoring outage does not normally stop inference. Mandatory banking records use a separate durable path. If required evidence cannot be persisted, fail closed for the affected high-risk operation.', 'Operational telemetry asynchronous aur isolated hai, bounded queues, retries aur resource limits ke saath, isliye monitoring outage aam taur par inference nahi rokta. Mandatory banking records ka alag durable raasta hai. Zaroori evidence persist na ho paye to affected high-risk operation ko fail closed karo.'],
['How would you prevent duplicate accounting events in Kafka?', 'Assume at-least-once delivery. Use stable event IDs and uniqueness constraints, persist usage and the processed-event identity in one transaction, commit the Kafka offset only after the DB commit, and make reprocessing idempotent. Reconciliation then exposes any gap between internal and provider billing.', 'At-least-once delivery maano. Stable event IDs aur uniqueness constraints lagao, usage aur processed-event identity ek hi transaction mein persist karo, Kafka offset DB commit ke baad hi commit karo, aur reprocessing idempotent banao. Reconciliation phir internal aur provider billing ka antar dikha deti hai.'],
['How would you scale observability for one million requests a day?', 'Estimate peak traffic, spans per request, payload size, model call frequency and evaluation sample volume. Use local collectors, a scalable gateway tier, trace-aware tail sampling, dedicated backends, Kafka partitions and independent evaluator workers. Plan cardinality, retention, peak provider quotas and memory explicitly.', 'Peak traffic, spans per request, payload size, model call frequency aur evaluation sample volume ka andaza lagao. Local collectors, scalable gateway tier, trace-aware tail sampling, dedicated backends, Kafka partitions aur swatantra evaluator workers use karo. Cardinality, retention, peak provider quotas aur memory ka saaf plan banao.'],
['What are the most important principles for operating enterprise AI?', 'Measurable, secure, versioned, accountable and continuously evaluated. Treat it as a distributed probabilistic system, not a deterministic API. Keep technical and quality SLOs, durable accounting, deterministic security, representative evaluation, controlled releases and tracing. The goal is trustworthy, effective and economically sustainable AI, not just availability.', 'Measurable, secure, versioned, accountable aur lagatar evaluated. Ise distributed probabilistic system maano, deterministic API nahi. Technical aur quality SLOs, durable accounting, deterministic security, representative evaluation, controlled releases aur tracing rakho. Lakshya bharosemand, kaargar aur aarthik roop se tikau AI hai, sirf availability nahi.'],
];

export const QUIZ = [
['The API shows 99.95% availability and every health check is green, but users say answers are wrong. What is missing?', ['More servers', 'Evaluation of answer correctness, not just health', 'A faster model', 'A bigger dashboard'], 1, 'HTTP 200 does not mean a correct answer. Quality needs evaluation signals next to operational ones.', 'HTTP 200 ka matlab sahi jawab nahi. Operational signals ke saath evaluation signals chahiye.'],
['A model call times out after the request was submitted. How should the ledger record it?', ['Zero tokens, zero cost', 'Delete the attempt', 'UNKNOWN, then reconcile with the provider', 'Copy the last call usage'], 2, 'A timeout may still be billed. Unknown is not zero.', 'Timeout ke baad bhi billing ho sakti hai. Unknown zero nahi hota.'],
['Kafka redelivers event e-123 after a consumer crash. How do you avoid a double charge?', ['Turn Kafka off', 'Unique event ID checked in the same DB transaction as the usage write', 'Ack before writing', 'Hope it does not happen'], 1, 'At-least-once delivery plus an idempotent write gives an effectively-once result. Ack only after the DB commit.', 'At-least-once delivery aur idempotent write se effectively-once nateeja milta hai. Ack DB commit ke baad.'],
['You sampled 1,000 random conversations and 950 were correct. What can you claim?', ['Exactly 95%', 'About 95%, with an interval of roughly 93.7% to 96.3%', 'At least 99%', 'Nothing at all'], 1, 'p = 0.95, standard error about 0.0069, so the 95% interval is roughly 93.65% to 96.35%. A single point hides uncertainty.', 'p = 0.95, standard error lagbhag 0.0069, isliye 95% interval lagbhag 93.65% se 96.35%. Ek point anishchitata chhupa deta hai.'],
['A candidate has better correctness but costs 30% more per request, and the gate allows +15%. Decision?', ['Ship it', 'Block, or approve a documented exception', 'Ignore cost', 'Lower the correctness target'], 1, 'Gates are multi-dimensional. 0.0078 / 0.0060 is +30%, above the +15% limit.', 'Gates multi-dimensional hote hain. 0.0078 / 0.0060 = +30%, +15% limit se upar.'],
['The audit pipeline cannot persist a mandatory record for a high-risk payment action. What now?', ['Continue and log later', 'Fail closed: block that action', 'Drop the audit record', 'Use a sampled trace instead'], 1, 'Operational telemetry degrades gracefully. A mandatory control with no durable fallback blocks the affected action.', 'Operational telemetry gracefully degrade hoti hai. Durable fallback ke bina mandatory control affected action ko rok deta hai.'],
];

export const TWO_MIN = ['I treat an enterprise AI system as a distributed, probabilistic system with four planes: execution, observability, evaluation and LLMOps control. OpenTelemetry carries traces, metrics and logs across Java, Python, MCP and A2A, and I keep sensitive content out by default. Accounting and audit do not depend on sampled telemetry: every billable attempt goes through a transactional outbox to Kafka and an idempotent ledger, and unknown usage stays unknown until reconciled. Quality is measured, not assumed, with offline golden datasets, representative online samples, rules, calibrated judges and human review, always with sample size and uncertainty. Every release is an immutable manifest that passes quality, safety, latency and cost gates, then a read-only shadow and a canary with rollback. If telemetry fails I degrade gracefully, but a mandatory control with no durable fallback fails closed. Monitoring tells you something is wrong, observability tells you why, evaluation tells you if the answer is right, and LLMOps lets you improve safely.', 'Main enterprise AI system ko distributed, probabilistic system maanta hoon jisme char planes hain: execution, observability, evaluation aur LLMOps control. OpenTelemetry Java, Python, MCP aur A2A ke paar traces, metrics aur logs le jaata hai, aur sensitive content default mein bahar rakhta hoon. Accounting aur audit sampled telemetry par nirbhar nahi: har billable attempt transactional outbox se Kafka aur idempotent ledger tak jaata hai, aur unknown usage reconcile hone tak unknown rehta hai. Quality naapi jaati hai, maani nahi jaati: offline golden datasets, representative online samples, rules, calibrated judges aur human review, hamesha sample size aur uncertainty ke saath. Har release ek immutable manifest hai jo quality, safety, latency aur cost gates se guzarta hai, phir read-only shadow aur rollback wala canary. Telemetry fail ho to gracefully degrade karta hoon, par durable fallback ke bina mandatory control fail closed hota hai. Monitoring batata hai ki kuch galat hai, observability batati hai kyun, evaluation batata hai jawab sahi hai ya nahi, aur LLMOps surakshit sudhar deta hai.'];

export const STORY = {
lab: ["Phir Somvaar", "Monday again", "Agle Somvaar Meera wahi sawaal karti hai. Circular ki date dekh kar muskurati hai. Ab customer data hata kar uska case har release se pehle chalta hai.", "The following Monday Meera asks the original question again. This time she checks the circular date before smiling. Her example, stripped of customer data, now runs before every release."],
qa: ["Board ko saboot chahiye", "The board asks for proof", "Director ne do minute diye. “Agla release fast aur sasta ho par policy miss kare toh kaun rokega?” Farhan ke notes kholne se pehle apna jawab bolo.", "The director gives Farhan two minutes. “If the next release is faster and cheaper but misses a policy change, who stops it?” Try answering before opening his notes."],
adr: ["Rollback ki meeting", "The rollback meeting", "Pehla release wapas aa gaya. Meera poochti hai, “Kis change se kya bigda?” Farhan same cases par do planners aur do retrieval settings ke chaar combinations likhta hai.", "The team has restored the earlier release. “Which change caused which symptom?” Meera asks. Farhan records a four-way replay using both planner versions and both retrieval settings on the same cases."],
sec: ["Screenshot", "The screenshot", "Meera ticket mein trace lagane wali thi. Customer ka naam dikh gaya. Usne sirf restricted reference diya aur Farhan se exporter theek karwaya.", "Meera is about to attach a trace to the support ticket. A customer name is visible. She stops, shares a restricted reference and asks Farhan to fix the exporter."],
cap: ["Lunch ka rush", "The lunch rush", "Dopahar ko collector queue bhar gayi. Farhan peak ke spans per second nikalta hai. Finance ki ek shart hai, trace sample ho ya na ho, charge record rahe.", "At noon the collector queue fills. Farhan budgets spans per second for the peak. Finance makes him promise that sampling a trace will never erase a charge."],
cost: ["Bill kaise badha?", "The invoice grows", "“Rate badha kya?” Finance poochta hai. Farhan rate same rakh kar ginta hai ki ek sawaal par planner ne kitni baar model bulaya.", "“Did the provider raise prices?” Finance asks. Farhan holds the rate card fixed and counts how often the planner called the model for the same question."],
release: ["Friday ko kya badla?", "What changed on Friday?", "App build same hai. Meera ko Friday ka prompt update yaad hai. Manifest kholte hi Farhan ko doosra change bhi mila, retriever config.", "The application build is identical. Meera remembers a Friday prompt update. Farhan opens the release manifest and finds a second change beside it, the retriever configuration."],
code: ["Fix se pehle rehearsal", "Rehearsal before the fix", "Staging mein ledger commit ke baad Farhan worker rokta hai. Meera replay karti hai. Do deliveries, ek charge aur trace mein dono ka saboot chahiye.", "In staging, Farhan interrupts the worker after the ledger commit. Meera replays the event. They expect two deliveries, one charge and enough trace evidence to explain both."],
lld: ["Bill par sawaal", "A disputed charge", "Finance ne do same charges ghere. Farhan poochta hai, “Event ID same hai ya do paid attempts hue?” Ledger badalne se pehle dono keys alag likhte hain.", "Finance circles two identical costs. Farhan asks whether those rows share an event ID or represent two billable attempts. He draws a separate key for each before anyone adjusts the ledger."],
proto: ["Delay kis taraf tha?", "Two teams claim the delay", "Payment lookup fast tha aur fraud review bhi. Farhan tool call aur agent handoff saath rakhta hai. Review shuru hone se pehle hi waqt queue mein gaya.", "The payment team reports a fast lookup. The fraud team reports a fast review. Farhan aligns the tool call and the agent handoff and spots time spent waiting before review started."],
ai: ["Jawab doosre page par tha", "The right answer was on page two", "Meera ne current circular khud dhoondh liya. Farhan ki ranked list mein purani copy pehle thi. Kya naya circular model tak pahuncha bhi tha?", "Meera finds the current circular by hand. Farhan opens the ranked results. An archived copy came first. He checks whether the new circular ever reached the model."],
metrics: ["Ek ID zyada", "One ID too many", "Har payment ki alag line? Farhan board par das lakh lines ka hisaab likhta hai. Chart par release aur outcome rakhe. Individual lookup restricted logs mein gaya.", "A teammate suggests a chart line for every payment. Farhan sketches a million lines. They keep release and outcome on the chart and move individual lookups to restricted logs."],
otel: ["Beech ki kadi", "The missing handoff", "Java trace khatam hote hi Python mein naya trace shuru hua. Farhan test request dono se bhejta hai. Beech mein trace context kahaan chhoota?", "The Java trace ends just as Python starts a fresh one. Farhan sends a synthetic request through both and checks where the trace context disappears."],
hld: ["Chaar zimmedariyan", "Four owners", "Farhan board par chaar boxes banata hai. Meera customer sambhalegi, ops request dekhega, reviewer jawab check karega aur release owner rollout rokega. Dashboard atka toh kaam kiska rukega?", "On the whiteboard Farhan draws four boxes. Meera serves the customer, operations follows the request, reviewers check the answer and the release owner can stop a rollout. Who can act if the dashboard freezes?"],
slo: ["Success kise kahenge?", "What counts as success?", "Meera das replies laati hai. Sab khule, par teen baar manual dekhna pada. Farhan doosra column banata hai. Policy reviewer kaunse jawab accept karega?", "Meera puts ten replies on the desk. All ten opened. Three sent her back to the manual. Farhan adds a second column for answers a policy reviewer could actually accept."],
basics: ["Branch se phone", "A call from the branch", "“Chai rakhne se pehle jawab aa gaya,” Meera kehti hai. “Par rule toh June mein hata diya tha.” Farhan reference number aur circular ki date maangta hai.", "“The answer arrived before I put down my tea,” Meera tells Farhan. “It quoted a rule we retired in June.” He asks her for the reference number and the date on the circular."],
open: ['Sab green, phir bhi sab galat', 'Everything green, everything wrong', 'Farhan ek bank mein AI platform architect hai. Somvaar subah management ke paas shikayatein hain: Copilot purani policies cite kar raha hai, jawab dheere aa rahe hain, aur har request ka kharcha $0.012 se $0.042 ho gaya hai. Farhan dashboard kholta hai: availability 99.95%, saari services healthy. Dashboard jhooth nahi bol raha, bas wahi pooch raha hai jo use poochna aata hai: "server chal raha hai?" Sawal yeh hona chahiye: "kya jawab sahi hai, kisne kya badla, aur kitna paisa gaya?" Yeh poora lab isi ek Somvaar ki kahani hai.', 'Farhan is an AI platform architect at a bank. On Monday morning management has complaints: the Copilot cites outdated policies, answers are slow, and the cost per request went from $0.012 to $0.042. Farhan opens the dashboard: availability 99.95%, every service healthy. The dashboard is not lying, it just answers the only question it knows: "is the server up?" The real questions are: is the answer correct, who changed what, and how much money was spent? This whole lab is the story of that one Monday.'],
trace: ['Ek request ki poori yatra', 'The full journey of one request', 'Farhan ek request uthata hai: "payment P-9821 pending kyun hai?" Trace kholne par woh dekhta hai: auth 0.2 s, RAG 0.8 s, MCP payment tool 1.1 s, LLM 1.9 s, guardrail 0.35 s, total 4.8 s. Ab pata chalta hai ki samay kahan gaya. Par trace bhi poori kahani nahi batata: woh sampled hai, to paisa aur audit uske bharose nahi chhode ja sakte.', 'Farhan picks one request: "why is payment P-9821 pending?" The trace shows auth 0.2 s, RAG 0.8 s, the MCP payment tool 1.1 s, the LLM 1.9 s, the guardrail 0.35 s, 4.8 s in total. Now he knows where the time went. But even a trace is not the whole story: it is sampled, so money and audit cannot depend on it.'],
ledger: ['Jo bill mein hai, woh ledger mein hona chahiye', 'What is on the bill must be in the ledger', 'Mahine ke ant mein finance ek sawal poochta hai: provider ka bill ledger se $3,000 zyada kyun hai? Farhan dekhta hai ki kuch calls timeout hui thin. Timeout ka matlab "kaam nahi hua" nahi hota, provider ne phir bhi tokens gine. Ledger mein un attempts ko "zero" likha gaya tha. Naya niyam: timeout UNKNOWN hai, zero nahi, aur reconciliation use sahi karti hai.', 'At month end finance asks: why is the provider bill $3,000 higher than the ledger? Farhan finds that some calls had timed out. A timeout does not mean "nothing happened": the provider still counted tokens. The ledger had recorded those attempts as zero. The new rule: a timeout is UNKNOWN, not zero, and reconciliation fixes it.'],
eval: ['Bina naape sudhar nahi', 'No improvement without measuring', 'Team ne sochha ki naya prompt behtar hai. Farhan golden dataset par chalata hai: correctness 97.1%, par cost +30%. Gate kehta hai BLOCK. Phir pata chalta hai ki 1,000 random jawabon mein 950 sahi hain, to asli sahi dar lagbhag 93.7% se 96.3% ke beech hai. Ek number sab kuch nahi batata: sample size aur anishchitata saath dikhani padti hai.', 'The team thinks the new prompt is better. Farhan runs the golden dataset: correctness 97.1% but cost +30%. The gate says BLOCK. Then he notes that 950 correct out of 1,000 random answers means the real rate is somewhere between about 93.7% and 96.3%. One number does not say everything: sample size and uncertainty must be shown beside it.'],
fail: ['Jab nigrani khud toot jaaye', 'When the watchers fail', 'Ek raat collector down ho jaata hai. Copilot chalta rehta hai kyunki telemetry asynchronous hai, bas diagnostics dhundhle ho jaate hain. Par ek aur raat audit store down hota hai, aur high-risk payment action ke liye durable record nahi ban sakta. Is baar system action rok deta hai. Do alag nateeje, ek hi usool: jo zaroori control hai, wahi fail closed hota hai.', 'One night the collector goes down. The Copilot keeps running because telemetry is asynchronous, only diagnostics get blurry. Another night the audit store goes down, and a durable record cannot be made for a high-risk payment action. This time the system blocks the action. Two different outcomes, one rule: the mandatory control is the one that fails closed.'],
incident: ['Release v18 ka rahasya', 'The mystery of release v18', 'Farhan release cohorts ki tulna karta hai. v17: 2 model calls, 5 chunks, recall@5 90%. v18: 7 model calls, 20 chunks, recall@5 62%. Retriever config badla tha aur planner prompt bhi. Ek model badalne ki salah deta hai, Farhan rollback karke matched cases par check karta hai. Correlation saboot nahi hai, rollback ka prayog saboot hai.', 'Farhan compares release cohorts. v17: 2 model calls, 5 chunks, recall@5 90%. v18: 7 model calls, 20 chunks, recall@5 62%. The retriever config and the planner prompt had both changed. Someone suggests swapping the model. Farhan rolls back and checks matched cases instead. Correlation is not proof, the rollback experiment is.'],
};
