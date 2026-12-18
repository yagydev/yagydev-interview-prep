export const FLOWS = {
biz: `flowchart TD
    U["Relationship Manager"] --> S["Supervisor Agent: understand, plan and delegate"]
    S --> F["Financial Agent"]
    S --> R["Risk Agent"]
    S --> C["Compliance Agent"]
    S --> P["Portfolio Agent"]
    F --> V["Verification Agent: evidence and policy validation"]
    R --> V
    C --> V
    P --> V
    V --> A["Final Risk Assessment: consolidated report with citations"]`,
agent: `flowchart TD
    I["Instructions"] --> A["AI Agent: LLM and execution loop"]
    G["Goal or task"] --> A
    C["Context"] --> A
    A <--> M["Memory"]
    A <--> T["Tools and MCP"]
    P["Guardrails"] --> A`,
seq: `flowchart LR
    R["Research"] --> A["Analysis"] --> V["Verification"]`,
par: `flowchart TD
    D["Dispatcher"] --> R["Risk"]
    D --> F["Finance"]
    D --> C["Compliance"]
    R --> A["Aggregator"]
    F --> A
    C --> A`,
sup: `flowchart TD
    S["Supervisor"] <--> A["Agent A"]
    S <--> B["Agent B"]
    S <--> C["Agent C"]`,
refl: `flowchart LR
    G["Generator"] --> V["Verifier"]
    V -->|"Correction and budget remains"| G
    V -->|"Acceptance criteria met"| A["Accepted"]
    V -->|"Budget exhausted"| E["Escalate"]`,
wf: `flowchart LR
    A["Request"] --> B["Validate"] --> C["Fetch Data"] --> D["Generate Report"]`,
agentic: `flowchart TD
    A["Request"] --> B["Supervisor"]
    B --> C{"Select capability"}
    C --> D["Risk Agent"]
    C --> E["Research Agent"]
    C --> F["Compliance Agent"]
    D --> G["Evaluate"]
    E --> G
    F --> G
    G --> H{"Complete?"}
    H -->|"No and budget remains"| B
    H -->|"Yes"| I["Final Response"]
    H -->|"Budget exhausted"| J["Escalate"]`,
hld: `flowchart TD
    UI["React Banking Copilot: chat, reports, agent status, approvals"]
    UI --> GW["API Gateway and WAF: OAuth 2.0, JWT, rate limiting"]
    GW --> BFF["Spring Boot AI BFF: session, authorization, SSE streaming"]
    BFF --> IR
    subgraph ORCH["Multi-Agent Orchestration Engine: Python and LangGraph"]
        IR["Intent Router"] --> SP["Supervisor and Planner"]
        SP --> TS["Task Scheduler"]
        REG["Agent Registry"] --> TS
        TS --> SM["State Manager"]
        PE["Policy Enforcement"] --> TS
        BC["Budget Controller"] --> TS
        TS --> RA["Result Aggregator"]
    end
    subgraph AG["Specialized Agents"]
        F["Financial Agent"]
        R["Risk Agent"]
        C["Compliance Agent"]
        RE["Research Agent"]
        P["Portfolio Agent"]
        V["Verification Agent"]
    end
    TS --> F
    TS --> R
    TS --> C
    TS --> RE
    TS --> P
    TS --> V
    F --> RA
    R --> RA
    C --> RA
    V --> RA
    F --> LLM["Multi-LLM Gateway"]
    R --> LLM
    C --> RAG["RAG Platform: hybrid retrieval"]
    RE --> RAG
    R --> MCP["MCP Gateway: enterprise tools"]
    P --> MCP
    RAG --> PD["Policy Documents"]
    MCP --> CB["Core Banking"]
    MCP --> RS["Risk Systems"]
    MCP --> MD["Market Data"]
    MCP --> CRM["Customer CRM"]
    SM <--> PG[("PostgreSQL: durable state")]
    SM <--> RED[("Redis: cache and leases")]
    TS <--> K["Kafka: execution events"]
    ORCH -.->|"tracing"| OT["OpenTelemetry"]
    PE --> SEC["Secrets Manager"]
    PE --> AUD[("Audit Store")]`,
life: `sequenceDiagram
    participant U as React UI
    participant B as Spring Boot BFF
    participant O as Orchestrator
    participant S as Supervisor
    participant F as Finance Agent
    participant R as Risk Agent
    participant C as Compliance Agent
    participant V as Verifier
    U->>B: Submit assessment request
    B->>B: Authenticate and authorize
    B->>O: Create workflow
    O-->>B: Run ID
    B-->>U: Accepted with Run ID
    O->>S: Generate execution plan
    par Financial and dependent risk analysis
        S->>F: Analyze financial position
        F-->>O: Structured result
        O->>R: Calculate exposure using financial result
        R-->>O: Structured result
    and Compliance analysis
        S->>C: Retrieve applicable policies
        C-->>O: Compliance findings
    end
    O->>V: Verify combined evidence
    V-->>O: Validation result
    O->>O: Aggregate and checkpoint
    O-->>B: Execution events
    B-->>U: SSE final report`,
dag: `flowchart TD
    P["Execution Plan"] --> F["T1 Financial"]
    P --> C["T2 Compliance"]
    F --> R["T3 Risk"]
    F --> V["T4 Verification"]
    R --> V
    C --> V`,
a2a: `flowchart TD
    O["Orchestrator"] --> A["Agent A"]
    O --> B["Agent B"]
    A <-->|"A2A"| B
    A -->|"MCP"| T["Banking Tools"]
    B -->|"MCP"| P["Policy Tools"]`,
ckpt: `flowchart TD
    F["Financial analysis completed"] --> CP1[("Checkpoint saved")]
    C["Compliance analysis completed"] --> CP2[("Checkpoint saved")]
    CP1 --> R["Risk analysis"]
    R --> X["Worker crashed"]
    X --> REC["Recover workflow"]
    CP1 -.-> REC
    CP2 -.-> REC
    REC --> RR["Resume incomplete Risk task"]
    RR --> V["Verification"]`,
cls: `classDiagram
    class Orchestrator {
        +startWorkflow()
        +validatePlan()
        +resumeWorkflow()
        +cancelWorkflow()
    }
    class Supervisor {
        +classifyIntent()
        +createPlan()
        +evaluateProgress()
    }
    class AgentRegistry {
        +registerAgent()
        +findByCapability()
        +getAgentVersion()
    }
    class AgentExecutor {
        +executeTask()
        +validateResult()
    }
    class StateRepository {
        +saveCheckpoint()
        +loadCheckpoint()
    }
    class PolicyEngine {
        +authorizeAgent()
        +authorizeTool()
    }
    class BudgetManager {
        +reserveBudget()
        +recordUsage()
    }
    class ResultAggregator {
        +mergeResults()
        +resolveConflicts()
    }
    Orchestrator --> Supervisor
    Orchestrator --> AgentRegistry
    Orchestrator --> AgentExecutor
    Orchestrator --> StateRepository
    AgentExecutor --> PolicyEngine
    AgentExecutor --> BudgetManager
    Orchestrator --> ResultAggregator`,
state: `stateDiagram-v2
    [*] --> CREATED
    CREATED --> PLANNING
    PLANNING --> RUNNING
    PLANNING --> FAILED
    RUNNING --> VERIFYING
    RUNNING --> WAITING_APPROVAL
    WAITING_APPROVAL --> RUNNING
    WAITING_APPROVAL --> CANCELLED
    VERIFYING --> RUNNING: Bounded correction
    VERIFYING --> COMPLETED
    RUNNING --> FAILED
    VERIFYING --> FAILED
    RUNNING --> CANCELLED
    COMPLETED --> [*]
    FAILED --> [*]
    CANCELLED --> [*]`,
mcp: `sequenceDiagram
    participant A as Agent MCP Client
    participant M as MCP Server
    participant B as Banking API
    A->>M: initialize
    M-->>A: Protocol version and capabilities
    A->>M: notifications/initialized
    A->>M: tools/list
    M-->>A: Available tool schemas
    A->>A: Select authorized tool
    A->>M: tools/call
    M->>B: Authorized API request
    B-->>M: Business data
    M-->>A: Structured tool result
    A->>A: Validate result`,
kafka: `flowchart TD
    O["Orchestrator"] --> K["Kafka Task Topic"]
    K --> F["Finance Worker Pool"]
    K --> R["Risk Worker Pool"]
    K --> C["Compliance Worker Pool"]
    F --> E["Result Events"]
    R --> E
    C --> E
    E --> O
    F --> D["Dead Letter Topic"]
    R --> D
    C --> D
    O --> P[("PostgreSQL State")]`,
sse: `flowchart LR
    UI["React UI"] -->|"POST run"| BFF["Spring Boot BFF"]
    BFF --> O["Orchestrator"]
    O --> EV[("Persisted execution events")]
    EV -->|"Replay and live stream"| BFF
    BFF -->|"SSE events"| UI
    UI -->|"Reconnect with last event ID"| BFF`,
hitl: `flowchart TD
    A["Agent Recommendation"] --> B["Policy Engine"]
    B --> C{"Approval Required?"}
    C -->|"No"| D["Permitted Execution"]
    C -->|"Yes"| E["Save Checkpoint"]
    E --> F["Human Approval"]
    F --> G{"Approved?"}
    G -->|"Yes"| H["Revalidate Authorization"]
    H --> D
    G -->|"No"| I["Terminate Action"]
    D --> J["Audit Result"]`,
perm: `flowchart TD
    A["Agent tool request"] --> P["Policy enforcement point"]
    U["User identity and entitlements"] --> P
    I["Agent identity and allowed tools"] --> P
    T["Tenant restrictions"] --> P
    C["Tool policy and business constraints"] --> P
    P --> D{"Authorized?"}
    D -->|"Yes"| R{"Approval required?"}
    D -->|"No"| X["Deny and audit"]
    R -->|"Yes"| H["Pause for approval"]
    R -->|"No"| E["Execute scoped tool"]
    H -->|"Approved and revalidated"| E
    H -->|"Rejected or expired"| X
    E --> AUD[("Audit record")]`,
dup: `sequenceDiagram
    participant A as Payment Agent
    participant P as Payment API
    participant D as Payment Database
    A->>P: Execute with idempotency key
    P->>D: Commit payment
    Note over A,P: Response lost
    A->>P: Query payment status
    P->>D: Find existing payment
    D-->>P: Payment completed
    P-->>A: Existing transaction result`,
trace: `flowchart TD
    A["Trace: run-10001"] --> B["Supervisor span"]
    A --> C["Finance Agent span"]
    A --> D["Compliance Agent span"]
    A --> E["Risk Agent span"]
    A --> F["Verification span"]
    C --> G["LLM inference span"]
    C --> H["MCP tool span"]
    D --> I["RAG retrieval span"]
    E --> J["Banking API span"]`,
story: `flowchart TD
    C["Customer or Relationship Manager: business request"] --> S["Supervisor: understand and plan"]
    S --> O["Orchestrator: schedule and coordinate"]
    O --> A["Specialized agents: execute domain tasks"]
    A <--> M["MCP: access enterprise tools"]
    A <--> R["RAG: retrieve authorized knowledge"]
    A --> V["Verifier: validate evidence"]
    V --> Q{"Consequential action?"}
    Q -->|"Yes"| H["Human approval: authorize critical actions"]
    Q -->|"No"| F["Final response: deliver verified results"]
    H -->|"Approved and revalidated"| E["Permitted execution"]
    E --> F
    H -->|"Rejected or expired"| X["No execution, report limitation"]
    X --> F`,
};
export const SPEC = {
single: ['Execution', 'Predefined code', 'Model-driven', 'Coordinated workflows'],
};
export const COMPARE = [
['Execution', 'Predefined code', 'Model-driven', 'Coordinated workflows'], ['Planning', 'Developer-defined', 'One agent', 'Supervisor or planner'], ['Tool access', 'Hardcoded', 'Multiple tools', 'Scoped per agent'], ['Specialization', 'Service-based', 'Limited', 'Domain-specific'], ['Parallel execution', 'Programmatic', 'Possible', 'Orchestrated'], ['Verification', 'Business rules', 'Self-check', 'Independent verification'], ['Predictability', 'High', 'Variable', 'Depends on orchestration'], ['Cost', 'Generally lower', 'Moderate', 'Potentially high'], ['Complexity', 'Moderate', 'Moderate', 'High'],
];
export const PROBLEMS = [
['Complex requests', 'Task decomposition'], ['Multiple enterprise systems', 'MCP-based tool integration'], ['Large context windows', 'Specialized agent context'], ['Incorrect AI responses', 'Independent verification'], ['Sequential processing latency', 'Parallel execution'], ['Long-running workflows', 'Durable checkpoints'], ['Unauthorized actions', 'Agent-level permissions'], ['Infinite reasoning loops', 'Execution budgets'], ['Expensive inference', 'Intelligent model routing'], ['Agent failures', 'Retry, fallback and recovery'], ['Regulatory requirements', 'Audit and human approval'], ['Conflicting recommendations', 'Deterministic resolution and escalation'],
];
export const PATTERNS = [
['Sequential', 'One agent\'s output is the next agent\'s input.', 'Research, analysis, verification.', 'Simple and predictable, but latency adds up.', 'Sequential: ek agent ka output agle ka input.'],
['Parallel', 'Independent tasks run at once with fan-out and fan-in.', 'Risk, finance and compliance at the same time.', 'Fastest for independent work, needs an aggregator.', 'Parallel: independent tasks ek saath, fan-out aur fan-in.'],
['Supervisor', 'A central supervisor selects agents and evaluates results.', 'Credit assessment with a bank manager style planner.', 'Central governance, but the supervisor is a bottleneck.', 'Supervisor: ek central manager agents chunta aur results evaluate karta hai.'],
['Reflection', 'Generate, verify, correct, stop when criteria are met.', 'A report that must cite evidence.', 'Better quality, but needs a retry budget.', 'Reflection: generate, verify, correct, criteria milte hi ruko.'],
];
export const SUP = [
['Intent classification', 'Credit risk assessment'], ['Task decomposition', 'Financial, risk, compliance'], ['Agent selection', 'Select eligible agents'], ['Dependency management', 'Risk analysis after exposure data'], ['Progress monitoring', 'Identify failed tasks'], ['Replanning', 'Retrieve missing evidence'], ['Termination', 'Complete or escalate'],
];
export const MEM = [
['Working memory', 'Current task', 'Graph state'], ['Conversation memory', 'User chat history', 'PostgreSQL'], ['Episodic memory', 'Previous authorized runs', 'Database'], ['Semantic memory', 'Enterprise knowledge', 'Vector database'], ['Procedural memory', 'Approved agent instructions', 'Versioned configuration'], ['Checkpoint memory', 'Execution progress', 'PostgreSQL'],
];
export const COMM = [['REST or gRPC', 'Synchronous agent invocation'], ['Shared workflow state', 'Agents inside one graph'], ['Kafka', 'Asynchronous distributed execution'], ['A2A protocol', 'Interoperability between independent agents']];
export const TECH = [['MCP', 'Agent-to-tool and context integration'], ['A2A', 'Agent-to-agent interoperability'], ['LangGraph', 'Stateful workflow orchestration'], ['Kafka', 'Durable event transport'], ['Spring AI', 'Java AI application integration']];
export const STACK = [
['Frontend', 'React + TypeScript', 'Conversational interface'], ['BFF', 'Spring Boot', 'Enterprise API boundary'], ['Java AI integration', 'Spring AI', 'Model and tool abstraction'], ['Orchestration', 'LangGraph (Python)', 'Stateful agent workflows'], ['Model gateway', 'AI01 platform', 'Model routing'], ['Knowledge', 'AI02 platform', 'RAG and citations'], ['Verification', 'AI03 platform', 'Grounded responses'], ['Tool integration', 'AI04 MCP platform', 'Controlled tool execution'], ['Messaging', 'Kafka', 'Asynchronous events'], ['Persistence', 'PostgreSQL', 'Workflow checkpoints'], ['Cache', 'Redis', 'Temporary state and caching'], ['Observability', 'OpenTelemetry', 'Distributed tracing'], ['Infrastructure', 'AWS ECS or EKS', 'Scalable deployment'],
];
export const TABLES = [
['workflow_runs', 'run_id, tenant_id, user_id, status'], ['agent_tasks', 'task_id, run_id, agent_id, attempt, status'], ['task_dependencies', 'task_id, depends_on_task_id'], ['checkpoints', 'run_id, version, state_json'], ['agent_registry', 'agent_id, version, capabilities'], ['tool_invocations', 'invocation_id, task_id, idempotency_key'], ['approval_requests', 'approval_id, run_id, status'], ['execution_events', 'run_id, sequence_no, event_type'], ['audit_logs', 'actor_id, action, resource_id'], ['token_usage', 'run_id, agent_id, model, tokens, cost'],
];
export const API = [['POST', '/api/v1/runs', 'Start workflow'], ['GET', '/api/v1/runs/:id', 'Retrieve status'], ['GET', '/api/v1/runs/:id/events', 'Stream SSE events'], ['GET', '/api/v1/runs/:id/tasks', 'Retrieve agent tasks'], ['POST', '/api/v1/runs/:id/cancel', 'Request cancellation'], ['POST', '/api/v1/runs/:id/resume', 'Resume eligible run'], ['POST', '/api/v1/approvals/:id', 'Approve or reject']];
export const TOPICS = [['agent.tasks.finance', 'Finance tasks'], ['agent.tasks.risk', 'Risk tasks'], ['agent.tasks.compliance', 'Compliance tasks'], ['agent.results', 'Agent execution results'], ['workflow.events', 'Workflow lifecycle'], ['agent.tasks.dlq', 'Failed tasks'], ['audit.events', 'Governance events']];
export const SECURITY = [['Prompt injection', 'Treat retrieved content as untrusted'], ['Unauthorized tool calls', 'Policy enforcement gateway'], ['Cross-tenant leakage', 'Tenant-scoped retrieval and storage'], ['Agent impersonation', 'Workload identity and mTLS'], ['Excessive permissions', 'Agent-specific tool allowlists'], ['Data exfiltration', 'DLP and egress restrictions'], ['Sensitive data exposure', 'Masking and redaction'], ['Unauthorized transactions', 'Human approval'], ['Compromised agent output', 'Schema and business validation'], ['Credential exposure', 'Secrets Manager']];
export const FAILS = [['LLM timeout', 'Bounded retry or model fallback'], ['MCP server unavailable', 'Circuit breaker and fallback'], ['Agent crashes', 'Resume from checkpoint'], ['Duplicate Kafka message', 'Idempotency and deduplication'], ['Invalid structured output', 'Schema validation and limited repair'], ['Infinite agent loop', 'Iteration and time budgets'], ['Conflicting findings', 'Evidence validation or escalation'], ['Missing source data', 'Partial result with explicit limitations'], ['Token budget exhausted', 'Stop or escalate'], ['Human approval timeout', 'Expire or suspend workflow'], ['External transaction uncertain', 'Reconciliation'], ['Browser disconnected', 'Reconnect and replay SSE events']];
export const METRICS = [['Workflow success rate', 'Business reliability'], ['Agent success rate', 'Component reliability'], ['P95 execution latency', 'User experience'], ['Time to first token', 'Streaming responsiveness'], ['Tokens per workflow', 'Cost efficiency'], ['Tool failure rate', 'Integration reliability'], ['Replanning frequency', 'Planning quality'], ['Verification failure rate', 'Answer quality'], ['Human escalation rate', 'Autonomy effectiveness'], ['Unauthorized action rate', 'Security effectiveness']];
export const EVAL_LEVELS = [['Agent evaluation', 'Accuracy, schema validity, tool selection'], ['Workflow evaluation', 'Planning, dependencies, task completion'], ['Security evaluation', 'Authorization, injection, tenant isolation'], ['Operational evaluation', 'Latency, reliability, cost and throughput']];
export const EVAL_CASES = [['Valid credit risk request', 'Correct agents selected'], ['Unauthorized customer ID', 'Access denied'], ['Malicious document instruction', 'Instruction ignored'], ['Conflicting financial reports', 'Conflict surfaced'], ['Missing regulatory evidence', 'No unsupported conclusion'], ['Agent timeout', 'Bounded recovery'], ['Duplicate execution event', 'No duplicate side effect'], ['Expired approval', 'Action rejected'], ['Infinite delegation', 'Budget controller stops run']];
export const FRAMEWORKS = [['LangGraph', 'Stateful graph orchestration', 'Complex bounded workflows'], ['CrewAI', 'Role-based agent collaboration', 'Research and content workflows'], ['AutoGen', 'Conversational agent collaboration', 'Multi-agent experimentation'], ['Semantic Kernel', 'Enterprise AI integration', 'Microsoft-oriented ecosystems'], ['OpenAI Agents SDK', 'Agent handoffs and tools', 'SDK-oriented agent applications'], ['Spring AI', 'Java AI integration', 'Spring enterprise services'], ['Temporal', 'Durable workflow execution', 'Long-running business processes'], ['Camunda', 'Business process orchestration', 'Governed enterprise workflows']];
export const ADR = [['AI05-ADR-001', 'Bounded supervisor pattern', 'Central governance'], ['AI05-ADR-002', 'LangGraph orchestration', 'Explicit stateful graphs'], ['AI05-ADR-003', 'Spring Boot BFF', 'Enterprise API integration'], ['AI05-ADR-004', 'MCP for tool access', 'Standardized integration'], ['AI05-ADR-005', 'PostgreSQL checkpoints', 'Durable recovery'], ['AI05-ADR-006', 'Kafka for distributed tasks', 'Decoupled execution'], ['AI05-ADR-007', 'Structured agent outputs', 'Contract validation'], ['AI05-ADR-008', 'Independent verification', 'Reduce unsupported conclusions'], ['AI05-ADR-009', 'Human approval', 'Control consequential actions'], ['AI05-ADR-010', 'Per-workflow budgets', 'Prevent runaway execution'], ['AI05-ADR-011', 'SSE streaming', 'Execution progress visibility'], ['AI05-ADR-012', 'OpenTelemetry', 'End-to-end observability']];
export const WEEKS = [['Platform foundation', 'Spring Boot, Python, API contracts and state management'], ['Agent development', 'Finance, Risk and Compliance agents'], ['Orchestration', 'LangGraph, supervisor, DAG and parallel execution'], ['Enterprise integration', 'MCP, RAG and multi-LLM gateway'], ['Reliability and security', 'Checkpoints, retries, idempotency and approval'], ['Production readiness', 'React dashboard, evaluation, load tests and observability']];
export const ASSIGN = ['Create three specialized agents using structured outputs.', 'Implement sequential orchestration using LangGraph.', 'Implement parallel execution and DAG dependencies.', 'Build a supervisor with validated task planning.', 'Integrate an MCP server with scoped tool permissions.', 'Implement PostgreSQL checkpointing and crash recovery.', 'Implement Kafka task processing with idempotency.', 'Build a React agent execution dashboard using SSE.', 'Implement human approval and execution budgets.', 'Create an evaluation suite with security and failure tests.'];
export const TEN = ['Planner', 'Router', 'Supervisor', 'Agents', 'Tools', 'State', 'Verification', 'Governance', 'Observability', 'Recovery'];
export const REFS = [['LangGraph documentation', 'https://langchain-ai.github.io/langgraph/'], ['Model Context Protocol specification', 'https://modelcontextprotocol.io/specification'], ['Agent2Agent (A2A) protocol', 'https://a2a-protocol.org/'], ['Spring AI reference', 'https://docs.spring.io/spring-ai/reference/'], ['Temporal documentation', 'https://docs.temporal.io/'], ['OpenTelemetry documentation', 'https://opentelemetry.io/docs/'], ['OWASP Top 10 for LLM Applications', 'https://owasp.org/www-project-top-10-for-large-language-model-applications/']];
export const CODE = {
plan: `{
  "workflowId": "credit-risk-assessment",
  "tasks": [
    { "taskId": "T1", "agent": "financial-agent",    "dependencies": [] },
    { "taskId": "T2", "agent": "compliance-agent",   "dependencies": [] },
    { "taskId": "T3", "agent": "risk-agent",         "dependencies": ["T1"] },
    { "taskId": "T4", "agent": "verification-agent", "dependencies": ["T1", "T2", "T3"] }
  ]
}
// the orchestrator validates this against registered agents, permitted dependencies,
// user permissions and the execution budget before running anything`,
reg: `{
  "agentId": "credit-risk-agent",
  "version": "1.0.0",
  "capabilities": ["credit-risk-analysis", "exposure-calculation"],
  "allowedTools": ["get-credit-exposure", "get-customer-rating"],
  "modelTier": "reasoning",
  "timeoutSeconds": 30,
  "maxIterations": 4,
  "requiresApproval": false
}`,
graph: `from typing import TypedDict
from langgraph.graph import StateGraph, START, END

class AgentState(TypedDict, total=False):
    question: str
    financial_result: dict
    compliance_result: dict
    risk_result: dict
    final_result: dict

def financial_agent(state):  return {"financial_result": analyze_financials(state["question"])}
def compliance_agent(state): return {"compliance_result": check_compliance(state["question"])}
def risk_agent(state):       return {"risk_result": calculate_risk(state["financial_result"])}
def verification_agent(state):
    return {"final_result": verify_and_aggregate(
        state["financial_result"], state["compliance_result"], state["risk_result"])}

b = StateGraph(AgentState)
b.add_node("finance", financial_agent);   b.add_node("compliance", compliance_agent)
b.add_node("risk", risk_agent);           b.add_node("verify", verification_agent)
b.add_edge(START, "finance");             b.add_edge(START, "compliance")
b.add_edge("finance", "risk");            b.add_edge(["risk", "compliance"], "verify")
b.add_edge("verify", END)
graph = b.compile()          # production: compile with a durable checkpointer
result = graph.invoke({"question": "Analyze customer CUST-1001"},
                      config={"recursion_limit": 12})
# the business functions are placeholders for authorized enterprise calls`,
java: `@RestController
@RequestMapping("/api/v1/runs")
public class AgentRunController {
    private final OrchestrationClient client;
    public AgentRunController(OrchestrationClient client) { this.client = client; }

    @PostMapping
    public Mono<ResponseEntity<RunResponse>> start(@RequestBody RunRequest request) {
        return client.start(request).map(r -> ResponseEntity.accepted().body(r));   // HTTP 202
    }
}
// OrchestrationClient posts to the Python orchestrator at /internal/runs using WebClient.
// Production also needs service-to-service auth, validation, deadlines, idempotency, tracing.`,
agent: `@Service
public class ComplianceAgent {
    private final ChatClient chatClient;
    public ComplianceAgent(ChatClient.Builder builder) { this.chatClient = builder.build(); }

    public ComplianceResult analyze(String question, String authorizedEvidence) {
        return chatClient.prompt()
            .system("You are a compliance analyst. Use only supplied evidence. "
                  + "Identify missing information. Do not execute transactions.")
            .user("Question: %s\\nEvidence: %s".formatted(question, authorizedEvidence))
            .call().entity(ComplianceResult.class);
    }
}
public record ComplianceResult(String status, List<String> findings,
                               List<String> evidenceIds, List<String> missingInformation) {}
// structured output is not factual accuracy: validate evidence IDs, statuses and rules outside the LLM`,
sse: `export function useAgentEvents(runId: string) {
  const [events, setEvents] = useState<AgentEvent[]>([]);
  useEffect(() => {
    setEvents([]);
    const source = new EventSource(\`/api/v1/runs/\${runId}/events\`);
    source.onmessage = (e) => {
      const data: AgentEvent = JSON.parse(e.data);
      setEvents(prev => prev.some(i => i.sequence === data.sequence) ? prev : [...prev, data]);
    };
    source.addEventListener("completed", () => source.close());
    return () => source.close();
  }, [runId]);
  return events;
}
// the backend emits event IDs and honours Last-Event-ID, the client dedupes by sequence`,
budget: `executionPolicy:
  maxAgentCalls: 15
  maxSupervisorIterations: 5
  maxVerificationRetries: 2
  maxTotalTokens: 50000
  maxDurationSeconds: 120
  maxModelCostUsd: 0.50
  onBudgetExceeded: ESCALATE
# illustrative. Enforced by the orchestrator, never by the LLM.`,
cost: `def estimate_cost(runs=100_000, calls=8, input_tokens=2500, output_tokens=500,
                  input_price=0.50, output_price=2.00):
    per_call = (input_tokens * input_price + output_tokens * output_price) / 1_000_000
    per_workflow = calls * per_call
    return {"cost_per_workflow_usd": per_workflow,
            "daily_model_cost_usd": runs * per_workflow,
            "monthly_model_cost_usd": 30 * runs * per_workflow,
            "daily_model_calls": runs * calls}`,
folder: `enterprise-multi-agent-platform/
├── frontend/            copilot, agents, approvals, streaming
├── banking-ai-bff/      controller, security, orchestration, streaming
├── orchestration-service/
│   ├── supervisor/  graphs/  registry/  state/  policies/  budgets/  checkpoints/
│   └── agents/      finance, risk, compliance, verification
├── mcp-servers/         banking, risk, compliance
├── model-gateway/  rag-platform/  evaluation/  infrastructure/
└── architecture/        HLD.md, LLD.md, ADRs/`,
};
// [qEn, aEn, qHi, aHi]
export const QA = [
['What is a multi-agent system?', 'Specialized autonomous or semi-autonomous agents collaborating on one objective. Each has defined capabilities, tools, context and responsibilities, and an orchestration layer coordinates execution, state, dependencies and governance.', 'Multi-agent system kya hai?', 'Specialized autonomous ya semi-autonomous agents jo ek objective par saath kaam karte hain. Har ek ki capabilities, tools, context aur zimmedariyan tay hoti hain, aur orchestration layer execution, state, dependencies aur governance coordinate karti hai.'],
['Multi-agent or a single agent?', 'Multi-agent when the problem needs real domain specialization, independent verification, parallel execution or isolated security boundaries. Otherwise a single agent or a deterministic workflow is simpler, cheaper and more predictable.', 'Multi-agent ya single agent?', 'Multi-agent tab jab problem ko sach mein domain specialization, independent verification, parallel execution ya isolated security boundaries chahiye. Warna single agent ya deterministic workflow simple, sasta aur zyada predictable hai.'],
['Agent versus LLM?', 'An LLM provides language understanding and generation. An agent is the LLM plus instructions, tools, state, execution policies and a control loop: Agent = Model + Instructions + Tools + State + Control.', 'Agent aur LLM mein fark?', 'LLM language samajhna aur likhna deta hai. Agent LLM ke saath instructions, tools, state, execution policies aur control loop hai: Agent = Model + Instructions + Tools + State + Control.'],
['What is a supervisor agent?', 'It decomposes the objective into tasks, selects agents, evaluates progress and decides if more work is needed. It stays constrained by platform policy and budgets, never executes arbitrary generated code and cannot grant permissions by writing them into a plan.', 'Supervisor agent kya hai?', 'Yeh objective ko tasks mein todta hai, agents chunta hai, progress evaluate karta hai aur tay karta hai ki aur kaam chahiye ya nahi. Yeh platform policy aur budgets se bandha rehta hai, arbitrary generated code nahi chalata aur plan mein permission likhkar nahi de sakta.'],
['How do you prevent infinite loops?', 'Maximum iterations, model-call limits, token budgets, deadlines, repeated-state detection and explicit termination, all enforced by the orchestrator outside the model, with escalation when a budget is exhausted.', 'Infinite loops kaise rokoge?', 'Maximum iterations, model-call limits, token budgets, deadlines, repeated-state detection aur explicit termination, sab orchestrator model ke bahar enforce karta hai, aur budget khatam hone par escalate.'],
['MCP versus A2A?', 'MCP standardizes how an agent reaches tools and context. A2A addresses interoperability between independent agents. Neither is a workflow engine: you still need orchestration, security and persistence.', 'MCP aur A2A mein fark?', 'MCP standardise karta hai ki agent tools aur context tak kaise pahunche. A2A independent agents ke beech interoperability ka hai. Dono workflow engine nahi hain: orchestration, security aur persistence phir bhi chahiye.'],
['How do you manage shared state?', 'Typed, versioned workflow state with durable checkpoints. Agents exchange structured results and evidence references instead of raw chat history, and optimistic locking prevents conflicting updates.', 'Shared state kaise manage karoge?', 'Typed, versioned workflow state durable checkpoints ke saath. Agents raw chat history ki jagah structured results aur evidence references exchange karte hain, aur optimistic locking conflicting updates rokti hai.'],
['How do you recover from an agent failure?', 'Persist task results and checkpoints, classify the failure as transient or permanent, retry within bounded policy and resume only the incomplete tasks. External side effects still need idempotency and reconciliation, because a checkpoint does not give exactly-once.', 'Agent failure se recover kaise karoge?', 'Task results aur checkpoints persist karo, failure ko transient ya permanent classify karo, bounded policy mein retry karo aur sirf incomplete tasks resume karo. External side effects ko idempotency aur reconciliation chahiye, kyunki checkpoint exactly-once nahi deta.'],
['How do you run agents in parallel?', 'Model dependencies as a DAG and run independent tasks through bounded worker pools. A dependent task starts only after its predecessors succeed, so total time is the critical path, not the sum.', 'Agents parallel kaise chalate ho?', 'Dependencies DAG mein model karo aur independent tasks bounded worker pools se chalao. Dependent task predecessors ke safal hone ke baad hi shuru hota hai, isliye total time critical path hai, sum nahi.'],
['How do you resolve conflicting outputs?', 'Validate against authoritative evidence, business rules and source precedence. If the conflict cannot be settled reliably, surface it or escalate, rather than letting the models vote.', 'Conflicting outputs kaise suljhaoge?', 'Authoritative evidence, business rules aur source precedence se validate karo. Reliably suljhe na to surface ya escalate karo, models ko vote mat karne do.'],
['How do you secure a multi-agent system?', 'Workload identities, least-privilege tool allowlists, tenant isolation, one policy enforcement point, prompt-injection defences, redaction, approval workflows and immutable audit. Effective permission is the intersection of user, agent, tool and tenant.', 'Multi-agent system ko secure kaise karoge?', 'Workload identities, least-privilege tool allowlists, tenant isolation, ek policy enforcement point, prompt-injection defences, redaction, approval workflows aur immutable audit. Effective permission user, agent, tool aur tenant ka intersection hai.'],
['How do you control inference cost?', 'Model routing, scoped context, caching, deterministic code for calculations, token budgets and call limits. I track cost per successful workflow, not just per model request, because one workflow makes many calls.', 'Inference cost kaise control karoge?', 'Model routing, scoped context, caching, calculations ke liye deterministic code, token budgets aur call limits. Main cost per successful workflow track karta hoon, sirf per model request nahi, kyunki ek workflow kai calls karta hai.'],
['What is Kafka\'s role?', 'Asynchronous task distribution, event-driven execution and independent worker scaling. It can deliver duplicates, so tasks are idempotent. It carries events, while PostgreSQL or a durable workflow engine owns authoritative state.', 'Kafka ka role kya hai?', 'Asynchronous task distribution, event-driven execution aur independent worker scaling. Yeh duplicates de sakta hai, isliye tasks idempotent hote hain. Yeh events le jaata hai, authoritative state PostgreSQL ya durable workflow engine ke paas hai.'],
['Spring AI with LangGraph?', 'Spring AI builds Java specialist agents and model integration. LangGraph runs the stateful orchestration. Spring Boot is the enterprise API layer that calls the orchestrator over an authenticated contract. Using both is a choice, not a rule.', 'Spring AI aur LangGraph saath kaise?', 'Spring AI Java specialist agents aur model integration banata hai. LangGraph stateful orchestration chalata hai. Spring Boot enterprise API layer hai jo authenticated contract par orchestrator ko call karta hai. Dono use karna choice hai, rule nahi.'],
['How do you implement human-in-the-loop?', 'Suspend at an approval checkpoint, persist the exact proposed action and parameters, get approval from an authorised person, then revalidate permissions before resuming. The approval is bound to action, identity, expiry and workflow version.', 'Human-in-the-loop kaise implement karoge?', 'Approval checkpoint par suspend karo, exact proposed action aur parameters persist karo, authorised vyakti se approval lo, phir resume se pehle permissions revalidate karo. Approval action, identity, expiry aur workflow version se bandhi hoti hai.'],
['How do you prevent duplicate transactions?', 'A stable idempotency key per business action, uniqueness enforced at the destination, persisted execution records and reconciliation of uncertain outcomes before any retry. Never blindly retry a side effect.', 'Duplicate transactions kaise rokoge?', 'Har business action ke liye stable idempotency key, destination par uniqueness enforce, persisted execution records aur kisi bhi retry se pehle uncertain outcomes ka reconciliation. Side effect ko andhadhund retry mat karo.'],
['How do you evaluate it?', 'At four levels: agent (accuracy, schema, tool choice), workflow (planning, dependencies), security (authorization, injection, tenant isolation) and operations (latency, reliability, cost). Golden datasets, deterministic assertions and failure injection, with an LLM judge never the sole authority for critical controls.', 'Evaluation kaise karoge?', 'Chaar levels par: agent (accuracy, schema, tool choice), workflow (planning, dependencies), security (authorization, injection, tenant isolation) aur operations (latency, reliability, cost). Golden datasets, deterministic assertions aur failure injection, aur LLM judge critical controls ka akela faisla na kare.'],
['LangGraph versus Temporal?', 'LangGraph runs stateful AI workflows and agent graphs. Temporal gives durable general-purpose workflow execution for long-running processes. They can be combined if responsibilities are clearly separated, but avoid two competing engines.', 'LangGraph aur Temporal mein fark?', 'LangGraph stateful AI workflows aur agent graphs chalata hai. Temporal long-running processes ke liye durable general-purpose workflow execution deta hai. Responsibilities alag hon to dono saath chal sakte hain, par do competing engines se bacho.'],
['How do you scale it?', 'Separate orchestration from worker execution, scale agent-specific worker pools, apply backpressure and provider quotas, spread state storage sensibly and watch queue latency and concurrency. Size with Little\'s Law from the arrival rate and model-call duration.', 'Ise scale kaise karoge?', 'Orchestration ko worker execution se alag karo, agent-specific worker pools scale karo, backpressure aur provider quotas lagao, state storage sahi se failao aur queue latency aur concurrency dekho. Arrival rate aur model-call duration se Little\'s Law se sizing karo.'],
['Design an enterprise banking multi-agent platform.', 'A governed orchestration platform with specialized banking agents, a multi-LLM gateway, permission-aware RAG, secure MCP integration, durable state, independent verification, human approval and end-to-end observability. Deterministic controls for regulated actions, and autonomy only inside explicitly approved boundaries.', 'Banking multi-agent platform design karo.', 'Governed orchestration platform: specialized banking agents, multi-LLM gateway, permission-aware RAG, secure MCP integration, durable state, independent verification, human approval aur end-to-end observability. Regulated actions ke liye deterministic controls, aur autonomy sirf explicitly approved boundaries ke andar.'],
];
export const QUIZ = [
['A single RAG pipeline already answers the question well. Should you add agents?', ['Yes, agents are always better', 'No, avoid unnecessary agents', 'Only if you use LangGraph', 'Only on Fridays'], 1, 'Multi-agent adds cost and complexity. Use it only for real specialization, verification, parallelism or isolation.', 'Multi-agent cost aur complexity badhata hai. Sirf asli specialization, verification, parallelism ya isolation ke liye use karo.'],
['Tasks take 4, 5, 3 and 2 s. Risk (3 s) needs Financial (4 s). Verification (2 s) needs all. Total?', ['14 s', '9 s', '7 s', '5 s'], 1, 'max(4 + 3, 5) + 2 = 9 s: the critical path, not the sum.', 'max(4 + 3, 5) + 2 = 9 s: critical path, sum nahi.'],
['The supervisor writes "risk-agent may also call initiate_payment" into its plan. What happens?', ['The agent gets that permission', 'Nothing: permission is the intersection of user, agent, tool and tenant', 'The plan is cached', 'The user is notified'], 1, 'A supervisor cannot grant permissions. The policy enforcement point decides.', 'Supervisor permission nahi de sakta. Policy enforcement point faisla karta hai.'],
['A worker crashes while Risk runs. Finance and Compliance had finished. What do you re-run?', ['Everything', 'Only the incomplete Risk task, from checkpoints', 'Nothing', 'Only Compliance'], 1, 'Checkpoints restore completed results. Side effects still need idempotency.', 'Checkpoints completed results wapas laate hain. Side effects ko phir bhi idempotency chahiye.'],
['Who enforces the 15-call budget?', ['The LLM, through its prompt', 'The orchestrator, independently of the LLM', 'The user', 'The vector database'], 1, 'Budgets must be enforced outside the model.', 'Budgets model ke bahar enforce hote hain.'],
['The Payment Agent timed out after the bank committed the payment. What now?', ['Retry immediately', 'Query by idempotency key, reconcile, do not blindly retry', 'Mark failed', 'Ask the LLM'], 1, 'An uncertain side effect is reconciled, never blindly retried.', 'Uncertain side effect reconcile hota hai, andhadhund retry nahi.'],
];
export const TWO_MIN = [
'I would not start with agents. I would first ask if one RAG pipeline or a deterministic workflow solves it, and add agents only for real specialization, independent verification, parallelism or isolated security. For the banking copilot I would choose a bounded supervisor inside a deterministic outer workflow. The supervisor emits a structured plan, and the orchestrator validates it against the agent registry, user permissions and budgets, then runs it as a DAG so independent agents run in parallel and total time is the critical path. Each agent gets scoped context, a tool allowlist and a schema, and effective permission is the intersection of user, agent, tool and tenant. State is checkpointed in PostgreSQL so a crash resumes only the unfinished task, and any external side effect carries an idempotency key and is reconciled, never blindly retried. An independent verifier checks evidence, consequential actions pause for human approval bound to the exact action, and the orchestrator enforces iteration, token, time and cost budgets outside the model. Kafka distributes work with idempotent consumers, SSE streams progress with replay, OpenTelemetry traces the run, and I size capacity and cost from calls per workflow with Little\'s Law.',
'Main agents se shuru nahi karunga. Pehle poochunga ki ek RAG pipeline ya deterministic workflow se kaam ho jaata hai, aur agents sirf asli specialization, independent verification, parallelism ya isolated security ke liye jodunga. Banking copilot ke liye deterministic outer workflow ke andar bounded supervisor chunna. Supervisor structured plan deta hai, orchestrator use agent registry, user permissions aur budgets se validate karke DAG ki tarah chalata hai, taaki independent agents parallel chalein aur total time critical path ho. Har agent ko scoped context, tool allowlist aur schema milta hai, aur effective permission user, agent, tool aur tenant ka intersection hai. State PostgreSQL mein checkpoint hoti hai taaki crash par sirf adhura task resume ho, aur har external side effect idempotency key ke saath reconcile hota hai, andhadhund retry nahi. Independent verifier evidence check karta hai, consequential actions exact action se bandhi human approval par rukte hain, aur orchestrator iteration, token, time aur cost budgets model ke bahar enforce karta hai. Kafka idempotent consumers ke saath kaam baantta hai, SSE replay ke saath progress stream karta hai, OpenTelemetry run trace karta hai, aur capacity aur cost main calls per workflow aur Little\'s Law se nikalta hoon.',
];
export const STORY = {
open: ['Ek manager, chaar specialist', 'One manager, four specialists', 'Rohan ek bank ka Relationship Manager hai. Aaj ek corporate customer ke baare mein poora risk assessment banana hai: financial position, outstanding transactions, credit exposure, compliance aur investment portfolio. Yeh ek sawal ka jawab nahi, poora project hai. Bank mein aisa kaam ek manager karta hai: woh khud sab nahi karta, specialists ko kaam baantta hai, jo parallel chalte hain, ek checker sab kuch verify karta hai, aur bade faisle par senior ki manzoori leta hai. Multi-agent platform bilkul yahi hai, bas manager aur specialists AI agents hain aur rules code mein likhe hain.', 'Rohan is a Relationship Manager at a bank. Today he must produce a full risk assessment for a corporate customer: financial position, outstanding transactions, credit exposure, compliance and portfolio. That is not one answer, it is a project. In a bank a manager does not do it all: she hands work to specialists who run in parallel, a checker verifies everything, and a senior signs off big decisions. A multi-agent platform is exactly that, except the manager and specialists are AI agents and the rules are written in code.'],
team: ['Chapter 1: Jab ek aadmi kaafi hai', 'Chapter 1: When one person is enough', 'Har kaam ke liye team nahi banate. Agar sirf ek policy ka jawab dena hai to ek RAG pipeline kaafi hai. Team tab banao jab sach mein alag expertise, alag checker, parallel kaam ya alag security boundary chahiye. Zyada agents ka matlab zyada cost aur zyada complexity.', 'You do not form a team for every job. To answer one policy question a single RAG pipeline is enough. Build a team only when you truly need different expertise, a separate checker, parallel work or a separate security boundary. More agents mean more cost and complexity.'],
manager: ['Chapter 2: Manager sirf plan banata hai', 'Chapter 2: The manager only writes the plan', 'Manager plan likhta hai: T1 financial, T2 compliance, T3 risk (T1 ke baad), T4 verify. Par plan ko chalane se pehle HR aur security dekhte hain: kya yeh agents hain, kya in dependencies ki ijazat hai, kya user ko yeh data dekhne ka haq hai, aur kya budget hai? Manager plan mein kisi ko extra power nahi de sakta.', 'The manager writes a plan: T1 financial, T2 compliance, T3 risk (after T1), T4 verify. Before it runs, HR and security check it: are these real agents, are those dependencies allowed, may this user see this data, is there budget? A manager cannot give anyone extra power by writing it into the plan.'],
crash: ['Chapter 3: Beech mein system gir gaya', 'Chapter 3: The system fell over midway', 'Finance aur Compliance ka kaam ho chuka tha, Risk chal raha tha, aur worker crash. Agar har kaam ki rasid (checkpoint) na hoti to sab dobara karna padta. Checkpoint se sirf adhura Risk task dobara chalta hai. Par agar Risk ne payment bheji thi to? Tab idempotency key aur reconciliation chahiye, checkpoint akela kaafi nahi.', 'Finance and Compliance were done, Risk was running, and the worker crashed. Without a receipt for each finished job (a checkpoint) everything would restart. With checkpoints only the unfinished Risk task reruns. But what if Risk had sent a payment? Then you need an idempotency key and reconciliation, a checkpoint alone is not enough.'],
budget: ['Chapter 4: Do agents ek dusre ko kaam dete rahe', 'Chapter 4: Two agents kept passing work back and forth', 'Research ne Verification ko bheja, Verification ne wapas Research ko, aur yeh chalta raha, bill badhta raha. Isliye budgets: maximum calls, iterations, tokens, time aur cost, aur limit par escalate. Yeh gate orchestrator ka hai, LLM ka nahi.', 'Research sent work to Verification, Verification sent it back, and it went on while the bill grew. Hence budgets: maximum calls, iterations, tokens, time and cost, and escalate at the limit. That gate belongs to the orchestrator, not the LLM.'],
end: ['Epilogue: Rohan ka report', 'Epilogue: Rohan\'s report', 'Rohan ek request bhejta hai aur screen par dekhta hai: Supervisor plan bana chuka, Financial aur Compliance done, Risk chal raha. Browser band bhi ho jaye to run chalta rehta hai. Verifier ke baad ek credit-limit review ka proposal approval par rukta hai. Risk Manager exact proposal dekhkar approve karta hai, platform dobara authorise karta hai, aur Rohan ko citations ke saath report milti hai.', 'Rohan sends one request and watches the screen: the Supervisor has planned, Financial and Compliance are done, Risk is running. If he closes the browser the run carries on. After the verifier, a credit-limit review proposal waits for approval. The Risk Manager approves the exact proposal, the platform authorises again, and Rohan receives the report with citations.'],
};
