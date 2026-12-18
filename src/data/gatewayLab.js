// AI01 Enterprise Multi-LLM Gateway: diagrams, tables and Q&A for the interactive lab.
// Architecture is proposed; capacity, pricing and evaluation numbers are illustrative, not measured.
export const FLOWS = {
  before: `flowchart TB
    B["Banking Copilot"] --> BA["Custom adapter, keys, retries, metrics"]
    F["Fraud Agent"] --> FA["Custom adapter, keys, retries, metrics"]
    C["Compliance Agent"] --> CA["Custom adapter, keys, retries, metrics"]
    D["Document Agent"] --> DA["Custom adapter, keys, retries, metrics"]
    BA --> O["OpenAI"]
    FA --> BD["AWS Bedrock"]
    CA --> AN["Anthropic API"]
    DA --> P["Private model"]`,
  after: `flowchart TB
    B["Banking Copilot"] --> G
    F["Fraud Agent"] --> G
    C["Compliance Agent"] --> G
    D["Document Agent"] --> G
    G["Enterprise Multi-LLM Gateway: unified contract, policies, routing, cost, telemetry"]
    G --> O["OpenAI"]
    G --> BD["AWS Bedrock"]
    G --> AN["Anthropic API"]
    G --> P["Private model"]`,
  three: `flowchart TD
    R["React Banking Copilot"] --> API["API Gateway"]
    API --> H["AI Host / Agent Orchestrator"]
    H --> L["Multi-LLM Gateway"]
    H --> M["MCP Gateway"]
    L --> P["Approved LLM deployments"]
    M --> S["MCP servers and business tools"]`,
  hld: `flowchart TD
    U["React / Enterprise AI Apps"] --> W["WAF / ALB / API Gateway"]
    W --> H["AI Host / Agent Orchestrator"]
    H --> A
    subgraph G["Multi-LLM Gateway: Data Plane"]
        A["Identity and access policy"] --> D["PII and data classification"]
        D --> Q["Quota and token budget"]
        Q --> R["Model routing and fallback"]
        R --> B["Provider bulkheads, circuit breakers, adapters"]
        B --> N["Stream normalisation and output checks"]
    end
    B <--> O["OpenAI API"]
    B <--> BE["Bedrock"]
    B <--> AN["Anthropic API"]
    B <--> PR["Private model"]
    N --> H
    H --> U
    subgraph CP["Control Plane"]
        MR["Model registry"]
        RP["Routing policies"]
        PC["Pricing catalog"]
        EV["Evaluation and rollout"]
    end
    MR -.-> R
    RP -.-> A
    PC -.-> Q
    EV -.-> R
    A --> OBS["Audit and telemetry"]
    N --> OBS
    Q <--> RED[("Redis quotas / cache")]
    Q <--> PG[("Durable budget ledger")]
    CP --> PG`,
  route: `flowchart TD
    R["Inference request"] --> C["Classify task and data"]
    C --> E["Hard eligibility: identity, region, data policy, capabilities, context window"]
    E --> X{"Eligible deployments?"}
    X -->|No| F["Fail closed"]
    X -->|Yes| H["Filter health and quota"]
    H --> B["Estimate cost and reserve budget"]
    B --> S{"Available within budget?"}
    S -->|No| F
    S -->|Yes| P["Rank quality, latency and cost"]
    P --> I["Invoke selected model within deadline"]
    I --> T{"Failure before visible output?"}
    T -->|Eligible retry| H
    T -->|Not retryable| O["Controlled error or completed result"]`,
  lld: `flowchart TD
    C["InferenceController"] --> G["InferenceGatewayService"]
    G --> P["RequestPolicyEngine"]
    P --> R["ModelRouter"]
    R --> REG["ModelRegistry"]
    G --> E["FallbackExecutor"]
    R --> E
    E --> A["ModelProviderAdapter"]
    A --> O["OpenAIAdapter"]
    A --> B["BedrockAdapter"]
    A --> L["LocalModelAdapter"]
    E --> M["UsageMeter"]
    G --> U["BudgetService"]
    G --> S["StreamEventNormalizer"]
    G --> AU["AuditLogger"]`,
  seq: `sequenceDiagram
    participant R as React
    participant H as AI Host
    participant G as LLM Gateway
    participant P as Model Provider
    participant M as MCP Server
    R->>H: User query
    H->>G: Inference request and approved tool definitions
    Note over G: Validate policy, reserve budget, select model
    G->>P: Provider-specific request
    P-->>G: Tool-call intent
    G-->>H: Normalised model response
    Note over H: Validate and authorise tool
    H->>M: tools/call
    M-->>H: Authorised transaction result
    H->>G: Next inference with tool result
    G->>P: Provider request
    P-->>G: Streaming response chunks
    G-->>H: Normalised model events
    H-->>R: Application SSE / tokens
    P-->>G: Final usage if available
    Note over G: Reconcile every attempt
    G-->>H: Completion
    H-->>R: Run complete`,
  fail: `flowchart TD
    R["Inference request"] --> P["Primary deployment"]
    P --> S{"Outcome"}
    S -->|Success| C["Return response"]
    S -->|Retryable failure before visible output| F{"Eligible alternate and budget/time remain?"}
    F -->|Yes| A["Invoke fallback with new attempt ID"]
    F -->|No| E["Controlled error"]
    A --> Z["Return result or terminal error"]
    S -->|Mid-stream interruption| I["Mark partial answer interrupted"]
    S -->|Safety refusal or invalid input| E`,
  aws: `flowchart TD
    U["React / AI Host"] --> A["WAF / ALB"]
    A --> G1["Gateway replica AZ1"]
    A --> G2["Gateway replica AZ2"]
    A --> G3["Gateway replica AZ3"]
    G1 --> D["Distributed admission and quota policies"]
    G2 --> D
    G3 --> D
    D <--> R[("Redis / ElastiCache")]
    D <--> P[("Aurora PostgreSQL budget ledger")]
    D --> B["Bedrock"]
    D --> O["OpenAI API"]
    D --> M["Private model"]
    G1 -.-> S["Secrets Manager / IAM"]
    G2 -.-> S
    G3 -.-> S
    G1 -.-> T["CloudWatch / OpenTelemetry"]
    G2 -.-> T
    G3 -.-> T`,
  sec: `flowchart TD
    A["Identity: validate caller"] --> B["Model access policy"]
    B --> C["Data classification and minimisation"]
    C --> D["Approved provider and geography"]
    D --> E["Input controls and prompt separation"]
    E --> F["Inference with server-side credentials"]
    F --> G["Output validation / controlled disclosure"]
    G --> H["Audit and usage"]`,
  er: `erDiagram
    TENANT_POLICY ||--o{ ROUTING_POLICY : constrains
    ROUTING_POLICY }o--o{ MODEL_DEPLOYMENT : permits
    MODEL_ALIAS }o--o{ MODEL_DEPLOYMENT : maps_to
    MODEL_DEPLOYMENT ||--o{ PRICING_CATALOG : priced_by
    MODEL_DEPLOYMENT ||--o{ MODEL_EVALUATION : evaluated_by
    TENANT_POLICY ||--o{ BUDGET_RESERVATION : limits
    BUDGET_RESERVATION ||--o{ USAGE_LEDGER : reconciles
    MODEL_DEPLOYMENT ||--o{ USAGE_LEDGER : meters
    USAGE_LEDGER ||--o{ AUDIT_EVENT : correlates`,
};

export const APPS = [['Banking Copilot', 'Customer and account queries'], ['Fraud Investigation Agent', 'Suspicious transaction analysis'], ['Compliance Assistant', 'Regulatory policy analysis'], ['Document Processing Agent', 'Financial document extraction'], ['Developer Copilot', 'Code generation and analysis']];
export const PROBLEMS = [
  ['Vendor lock-in', 'Provider-independent contract and adapters', 'Provider replace karne par multiple apps change karni padti hain.'],
  ['High inference cost', 'Cost-aware model routing with quality constraints', 'Simple FAQs expensive models par run ho rahi hain.'],
  ['Provider downtime', 'Circuit breakers and approved fallback deployments', 'Provider outage hone par application fail ho jati hai.'],
  ['Inconsistent security', 'Central model-access and data-handling policies', 'Sensitive banking data wrong provider ko send hone ka risk.'],
  ['Quota exhaustion', 'Distributed rate limits, admission and quota management', 'Ek team ka burst baaki sab ka quota kha jata hai.'],
  ['Unpredictable model quality', 'Task-specific routing and evaluation', 'Same model har task ke liye achha nahi hota.'],
  ['Limited observability', 'Central tokens, costs, latency and quality tracking', 'Token consumption aur model quality centrally visible nahi hain.'],
];
export const COMPONENTS = [
  ['API Gateway', 'Application traffic, authentication and API routing', 'Is this user allowed to call the application at all?'],
  ['LLM Gateway', 'Model inference, model routing, cost, failover', 'Which approved model answers this prompt, at what cost, with what fallback?'],
  ['MCP Gateway', 'Govern access to tools and external contextual resources', 'May this agent call this business tool with these arguments?'],
  ['Orchestrator', 'Plan tasks, select tools, manage dependencies and state', 'What is the next step, and which of the above do I need?'],
];
export const FR = ['Unified inference API', 'Multiple LLM providers', 'Dynamic model selection', 'Policy-aware fallback', 'Text, structured outputs and tool calling', 'Real-time streaming', 'Central prompt templates', 'Input/output safety policy', 'Token and cost accounting', 'Application and tenant quotas', 'Registry and version management', 'Approved response caching', 'Administrative dashboard', 'Model evaluation and quality tracking', 'Audit and distributed tracing'];
export const NFR = [['Registered users', '100,000'], ['Active at peak', '10,000'], ['Gateway availability', '99.95%'], ['Gateway processing overhead', 'p95 below 100 ms (excluding inference and external policy checks)'], ['Time to first token', 'p95 below 2 s for eligible interactive workloads'], ['Security', 'Enterprise SSO and tenant isolation'], ['Scalability', 'Horizontal scaling'], ['Observability', 'Trace correlation per request'], ['Data residency', 'Approved processing region/provider only'], ['Cost controls', 'Application and tenant budget limits']];
export const PLANE = [
  ['Control plane is down; last-known policy is still valid and reviewed', 'Continue', 'good', 'Use the still-valid, reviewed last-known policy where permitted. Raise an alert and stop any rollout.'],
  ['Control plane is down; the cached policy has expired', 'Fail closed', 'warn', 'An expired policy is not a policy. Deny or degrade to a pre-approved static route.'],
  ['A user’s permission was revoked while the control plane is unreachable', 'Fail closed', 'warn', 'Revoked permissions must never be honoured from a stale cache; check revocation state or deny.'],
  ['Residency of a deployment is unknown after a config change', 'Fail closed', 'warn', 'Unknown residency is treated as not approved. Availability cannot override data policy.'],
  ['The admin console token is also used as the inference credential', 'Redesign', 'warn', 'Separate administrative privileges from inference credentials so a leaked inference key cannot change policy.'],
];
export const ROUTES = [
  ['Static', 'Configured alias'], ['Task-based', 'Classification, summarisation, extraction, reasoning'], ['Cost-aware', 'Estimated cost'], ['Latency-aware', 'Observed latency and availability'], ['Capability-aware', 'Vision, context window, tool calling, structured output'], ['Security-aware', 'Data class, approved deployment and geography'], ['Quality-aware', 'Task-specific eval scores'], ['Weighted', 'Canary rollout / A/B test'],
];
export const PATTERNS = [['Adapter', 'Provider-specific protocols'], ['Strategy', 'Routing algorithms'], ['Factory / Registry', 'Adapter and deployment lookup'], ['Chain of Responsibility', 'Policy validation'], ['Decorator', 'Metrics and resilience'], ['Circuit breaker', 'Isolate a failing provider'], ['Bulkhead', 'Isolate concurrency'], ['Facade', 'Unified inference API']];
export const CODE = {
  req: `POST /v1/inference/chat
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "modelAlias": "banking-general",
  "taskType": "SUMMARIZATION",
  "messages": [
    {"role": "user", "content": "Summarize these transaction records"}
  ],
  "maxOutputTokens": 500,
  "stream": false
}`,
  res: `{
  "requestId": "REQ-101",
  "modelAlias": "banking-general",
  "resolvedModel": "approved-model-v2",
  "content": "Transaction summary...",
  "finishReason": "STOP",
  "usage": {"inputTokens": 1500, "outputTokens": 300}
}`,
  adapter: `public interface ModelProviderAdapter {
    ModelResult generate(ModelRequest request, ModelDeployment deployment);
    Flux<ModelEvent> stream(ModelRequest request, ModelDeployment deployment);
}

public record ModelDeployment(
    String deploymentId, String provider, String modelId, String region,
    int contextWindow, Set<String> capabilities,
    Set<String> approvedDataClasses, boolean enabled
) {}`,
  router: `public class ModelRouter {
    public ModelDeployment select(RoutingContext context, List<ModelDeployment> deployments) {
        return deployments.stream()
            .filter(ModelDeployment::enabled)
            .filter(context::isProviderAuthorized)
            .filter(m -> context.isRegionAllowed(m.region()))
            .filter(context::hasRequiredCapabilities)
            .filter(context::fitsContextWindow)
            .filter(context::isAffordable)
            .filter(context::isHealthy)
            .max(Comparator.comparingDouble(context::routingScore))
            .orElseThrow(NoEligibleModelException::new);
    }
}`,
  service: `@Service
public class InferenceGatewayService {
    public ModelResult generate(ModelRequest request, AuthenticatedPrincipal principal) {
        var approved = policyEngine.validateAndPrepare(request, principal);
        var reservation = budgetService.reserve(approved);
        try {
            var result = fallbackExecutor.execute(approved, modelRouter.eligibleModels(approved));
            outputPolicy.validate(result);
            return result;
        } finally {
            budgetService.reconcile(reservation);
        }
    }
}`,
  ts: `type AgentEvent =
  | { type: "started"; requestId: string }
  | { type: "status"; message: string }
  | { type: "token"; content: string }
  | { type: "usage"; inputTokens: number; outputTokens: number }
  | { type: "error"; code: string; message: string }
  | { type: "completed" };`,
};
export const FANOUT = [
  ['Relationship manager asks', 'React sends "Summarise C101’s latest transactions" to the AI host.', [0, 0, 0, 0]],
  ['Host calls the gateway', 'The host sends an inference request with approved tool definitions.', [1, 0, 1, 0]],
  ['Gateway governs', 'Policy validated, budget reserved, eligible model selected, attempt metered.', [0, 0, 2, 1]],
  ['Provider returns tool intent', 'The model asks to read transactions. This is intent, not authorisation.', [0, 0, 0, 0]],
  ['Host authorises the tool', 'The host validates and authorises the tool call before anything runs.', [0, 0, 1, 0]],
  ['MCP tools/call', 'The MCP server returns authorised transaction data.', [0, 1, 0, 0]],
  ['Second inference', 'The host sends the tool result back for the next model call. Another budget reservation and attempt.', [1, 0, 2, 1]],
  ['Streaming answer', 'Provider chunks are normalised and streamed to React as application events.', [0, 0, 0, 0]],
  ['Reconcile every attempt', 'Final usage is matched to each attempt in the ledger. Unknown usage is not released as zero.', [0, 0, 0, 0]],
  ['Run complete', 'One chat message produced several model calls, tool executions and policy checks: this fan-out drives capacity and cost.', [0, 0, 0, 0]],
];
export const STAGES = [
  ['Before visible token', 'Eligible fallback within deadline', 'Retry once on an eligible alternate. Re-run every hard filter, check the remaining budget and the deadline, and use a new attempt ID.'],
  ['After partial output', 'Interrupt, explicit retry/restart', 'Mark the partial answer interrupted. Do not silently append another model’s continuation: it may repeat or contradict.'],
  ['After a tool side effect', 'Preserve the durable execution record; do not repeat', 'The tool already acted. Keep the record and use business idempotency, never blindly re-run.'],
  ['Policy or safety rejection', 'Do not bypass by switching model', 'A refusal or policy denial is the answer. Switching models to dodge it would defeat the control.'],
  ['Invalid user input', 'Correct the request; no blind cross-provider retry', 'Fix the request. Retrying elsewhere only repeats the error and the cost.'],
];
export const EVAL = [['Economical', 87, 1.0, 1], ['Balanced', 94, 2.1, 3], ['Advanced', 97, 4.5, 8]];
export const METRICS = [['TTFT', 'Time to first token, perceived responsiveness'], ['Time per output token', 'Generation speed'], ['End-to-end latency', 'User experience'], ['Input / output tokens', 'Resource consumption'], ['Cost per successful task', 'Business efficiency'], ['Provider failure / fallback rate', 'Reliability'], ['Queue wait / active streams', 'Saturation'], ['Tool-call accuracy', 'Agent correctness'], ['Structured output validity', 'Contract correctness'], ['Safety violations', 'Security risk'], ['Task success', 'Business usefulness']];
export const TABLES = [['model_deployment', 'Provider, model, region, capabilities'], ['model_alias', 'Stable application-facing name'], ['routing_policy', 'Versioned decisions'], ['tenant_policy', 'Permissions, data classes, quotas'], ['pricing_catalog', 'Versioned token rates'], ['usage_ledger', 'Actual and estimated per-attempt usage'], ['budget_reservation', 'Atomic concurrent spend reservations'], ['model_evaluation', 'Task-specific quality and version'], ['audit_event', 'Routing and access decisions']];
export const TECH = [
  ['Java-first, custom governance', 'Custom Spring AI gateway', 'Specific control', 'Engineering and maintenance'],
  ['Need a ready-made multi-provider proxy', 'LiteLLM Proxy', 'Fast start', 'Verify licensing and policy depth'],
  ['Want a managed gateway and observability', 'Portkey', 'Faster adoption', 'Platform dependence'],
  ['AWS-centric managed access', 'Amazon Bedrock', 'Managed models and IAM', 'AWS coupling'],
  ['Azure-centric API governance', 'Azure API Management AI gateway', 'Fits existing APIM', 'Azure coupling'],
  ['Already run Kong', 'Kong AI Gateway', 'Reuse the platform', 'Check AI feature depth'],
];
export const TRADE = [['Central gateway', 'Reuse and governance', 'Additional hop, shared blast radius'], ['Custom', 'Specific control', 'Engineering and maintenance'], ['Managed', 'Faster adoption', 'Platform dependence'], ['Multiple providers', 'Redundancy', 'Different semantics and operational complexity'], ['Fallback', 'Availability', 'Quality variation and duplicate cost'], ['Cost routing', 'Savings', 'Requires task evaluations'], ['Semantic caching', 'Less repeated inference', 'Privacy and stale results'], ['WebFlux', 'Streaming efficiency', 'Reactive complexity'], ['MVC + virtual threads', 'Simpler blocking code', 'Still requires limits']];
export const RECOVERY = [
  ['Provider 429', 'Admission control, bounded backoff with jitter, eligible alternate'], ['Provider 503', 'Circuit breaker, approved fallback'], ['Interrupted stream', 'Mark incomplete, explicit restart'], ['Context window exceeded', 'Retrieve less context, summarise, eligible larger model'], ['Budget exhausted', 'Deny or permitted lower-cost alias'], ['Invalid structured output', 'Schema validation and bounded repair or error'], ['Safety refusal', 'Respect the refusal; no bypass'], ['Unknown usage', 'Persist the attempt and reconcile provider billing'], ['Credentials expired', 'Authorised refresh'], ['Redis outage', 'Restrictive degraded mode; no unlimited bypass'], ['Control plane down', 'Valid last-known configuration only'], ['Residency mismatch', 'Fail closed'], ['Agent already executed a tool', 'Preserve the record, business idempotency'], ['Model version drift', 'Contract tests, evaluation and controlled canary or rollback'],
];
export const QA = [
  ['What is a Multi-LLM Gateway?', 'An integration and governance layer providing a unified interface to multiple models. It manages routing, access policies, provider abstractions, fallback, metering and observability.'],
  ['Why not integrate every app directly with OpenAI or Bedrock?', 'Direct integrations are simpler for small applications. At enterprise scale they duplicate credentials, security, model configuration, resilience and usage tracking. A shared gateway standardises these concerns while teams focus on workflows.'],
  ['How do you route models?', 'First enforce hard eligibility constraints: authorisation, data classification, residency, capabilities and context limits. Then rank eligible healthy models by evaluated quality, latency, cost and remaining quota.'],
  ['LLM Gateway versus MCP Gateway?', 'The LLM Gateway governs model inference and provider access. The MCP Gateway governs tool and resource integrations. The orchestrator may use both.'],
  ['How do you handle provider failure?', 'Per-provider timeouts, circuit breakers, bulkheads and bounded retries. Fallback only to deployments that satisfy the original capability and security requirements.'],
  ['Can you switch providers after streaming begins?', 'Transparent switching after externally visible output risks inconsistent continuations. I distinguish pre-stream and mid-stream failures; for mid-stream failures I normally mark the answer incomplete and support explicit retry.'],
  ['How do you prevent excessive LLM costs?', 'Model tiering, token estimation, maximum output budgets, quotas, atomic reservation, appropriate caching and agent-iteration limits. Track actual cost per successful task.'],
  ['How do you scale to one lakh users?', 'Estimate request rates, inference fan-out, token throughput and in-flight calls. Apply horizontal scaling, async I/O or virtual threads, bounded concurrency, distributed admission and provider quota planning.'],
  ['How do you keep sensitive data from unauthorised providers?', 'Enforce data classification, entitlements, allowed providers, residency and data-handling requirements before routing. Fail closed when no eligible deployment exists.'],
  ['How do you handle differing provider features?', 'Common internal requests and events with capability metadata and provider-specific adapters. Preserve meaningful provider metadata and reject unsupported features rather than silently degrading.'],
  ['How do you evaluate routing quality?', 'Representative task datasets; task success, factual correctness, structured validity, tool accuracy, safety, latency and cost. Evaluate changes before rollout and monitor regression.'],
  ['Which design patterns?', 'Adapter, Strategy, Registry/Factory, Chain of Responsibility, Decorator, Facade, Circuit Breaker and Bulkhead.'],
];
export const QUIZ = [
  ['Security and capability constraints in routing are…', ['Weighted factors', 'Hard filters applied before ranking', 'Optional hints', 'Only for restricted data'], 1, 'Only eligible deployments are ranked. A cheaper unapproved model must never win on score.'],
  ['The approved private model is down for confidential records, but a cheap external model is up. You…', ['Use the external model', 'Fail closed', 'Ask the user to choose', 'Cache the last answer'], 1, 'Availability cannot override data policy.'],
  ['A provider drops the stream after 200 tokens. The gateway should…', ['Silently continue on another model', 'Mark the answer interrupted and support explicit retry', 'Delete the partial answer', 'Double the timeout'], 1, 'Another model may repeat or contradict what the user already saw.'],
  ['Why is caching a response by prompt alone dangerous?', ['It is slow', 'Same prompt can mean different authorised data per user', 'Prompts are too long', 'Redis cannot store text'], 1, '“What is my balance?” is the same prompt for different customers. Key on tenant, scope and data version.'],
  ['Does adding more Spring Boot pods fix provider quota exhaustion?', ['Yes, linearly', 'No, the limit is at the provider', 'Only with WebFlux', 'Only with virtual threads'], 1, 'You need quota planning, admission, fairness and alternate capacity.'],
  ['What is a request ID?', ['A business idempotency key', 'A trace and attempt identifier, not a business idempotency key', 'A user ID', 'A budget ID'], 1, 'Business idempotency needs its own key so retries do not repeat effects.'],
  ['Where do spend limits belong?', ['Eventual dashboard counters', 'Atomic reservation plus a durable ledger', 'Browser local storage', 'Logs only'], 1, 'Reserve before concurrent calls, then reconcile with actual usage.'],
  ['Which is control plane and which is data plane?', ['Routing policies versus live inference requests', 'Both are the same', 'React versus Java', 'Redis versus Postgres'], 0, 'Control plane decides rules; data plane processes live requests.'],
];
export const PROJECT = ['Create the Spring Boot inference gateway', 'Integrate OpenAI and Bedrock adapters', 'Implement unified request, response and event contracts', 'Implement model registry and aliases', 'Implement task and capability-aware routing', 'Add security and residency hard filters', 'Implement token budgeting and attempt-level usage metering', 'Configure timeout, circuit breaker and bulkhead', 'Implement safe pre-stream fallback', 'Handle interrupted streaming', 'Build React streaming chat', 'Apply tenant-specific rate limits', 'Add OpenTelemetry tracing and safe audit', 'Create the model evaluation test suite', 'Simulate provider quota exhaustion and outages', 'Run staged concurrency and throughput load tests', 'Document architecture decisions and trade-offs'];
export const ACCEPT = ['Restricted requests never route to an unapproved model or region.', 'A retryable pre-output provider failure can trigger policy-eligible fallback within the deadline.', 'A partial stream cannot silently merge unrelated responses.', 'Concurrent users cannot bypass tenant budgets.', 'Model alias changes do not require React changes.', 'Every inference attempt is traceable; actual and unknown usage is reconciled.', 'Routing changes pass quality and security regression tests.', 'Load tests confirm bounded concurrency and controlled degradation.'];
export const ESSENCE = [['Provider-specific coupled application', 'Stable contract + adapters'], ['Duplicated credentials management', 'Centralised secure provider identity'], ['Premium model for every query', 'Task-aware policy-driven routing'], ['Provider outage fails the app', 'Bounded approved fallback and degradation'], ['No central usage accounting', 'Metering and durable token budget'], ['Sensitive data sent without governance', 'Hard data and deployment eligibility filters'], ['Fragmented monitoring', 'Central AI observability'], ['Model changes require UI changes', 'Versioned aliases and controlled rollout']];
export const ROADMAP = ['AI01 Enterprise Multi-LLM Gateway (this lab)', 'AI02 Enterprise RAG Platform (next)', 'AI03 Hallucination-resistant AI Assistant', 'AI04 Enterprise MCP Platform', 'AI05 Multi-agent Orchestration Platform', 'AI06 A2A Delegation', 'AI07 Tool Selection and Evaluation Engine', 'AI08 Conversation Memory and Context Management', 'AI09 Enterprise AI Authentication and Authorization', 'AI10 AI Security and Governance Platform', 'AI11 Scale AI Platform to 100,000 Users', 'AI12 Reliable Agent-driven Transactions', 'AI13 AI Evaluation and Observability', 'AI14 Cost-optimized LLM Architecture', 'AI15 React-based Agentic AI Frontend'];
export const REFS = [['Spring AI ChatModel', 'https://docs.spring.io/spring-ai/reference/api/chatmodel.html'], ['Spring AI ChatClient', 'https://docs.spring.io/spring-ai/reference/api/chatclient.html'], ['Bedrock Converse and ConverseStream', 'https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html'], ['Bedrock capacity best practices', 'https://docs.aws.amazon.com/bedrock/latest/userguide/scaling-throughput-best-practices.html'], ['Bedrock geographic inference', 'https://docs.aws.amazon.com/bedrock/latest/userguide/geographic-cross-region-inference.html'], ['OWASP GenAI Security', 'https://genai.owasp.org/'], ['Resilience4j', 'https://resilience4j.readme.io/docs/getting-started'], ['OpenTelemetry', 'https://opentelemetry.io/docs/'], ['LiteLLM', 'https://docs.litellm.ai/']];
export const TWO_MIN = 'I would design an enterprise Multi-LLM Gateway as a centralised, policy-driven model integration layer between AI applications and multiple approved LLM providers. It exposes a unified inference API for synchronous and streaming responses. Internally I use provider adapters and a model registry describing capabilities, version, region, pricing and access restrictions. The routing engine first applies hard security and capability constraints, then selects an eligible model on evaluated quality, cost, latency and availability. I separate the control plane, which manages model configuration and routing policies, from the data plane, which processes inference requests. For scalability I use horizontal scaling, distributed admission, bounded concurrency and provider token quotas. For resilience I use timeouts, circuit breakers and policy-aware fallback, with special handling of partially streamed responses. React consumes a stable application-level event stream, independent of provider. Token metering, tenant budgets, distributed tracing, model evaluation and auditing make the platform cost-efficient, secure and production-ready.';

/* Routing simulator registry (illustrative deployments, prices per million tokens) */
export const DEPS = [
  { id: 'oa-premium', name: 'OpenAI premium', provider: 'OpenAI', region: 'US', ctx: 128000, caps: ['text', 'tools', 'json', 'vision'], classes: ['public', 'internal'], q: { faq: 90, extraction: 93, reasoning: 97, code: 96 }, lat: 2.4, pin: 3, pout: 15 },
  { id: 'oa-economy', name: 'OpenAI economy', provider: 'OpenAI', region: 'US', ctx: 128000, caps: ['text', 'tools', 'json'], classes: ['public', 'internal'], q: { faq: 88, extraction: 84, reasoning: 78, code: 80 }, lat: 1.0, pin: 0.3, pout: 1.2 },
  { id: 'br-balanced', name: 'Bedrock balanced (EU)', provider: 'Bedrock', region: 'EU', ctx: 200000, caps: ['text', 'tools', 'json', 'vision'], classes: ['public', 'internal', 'confidential'], q: { faq: 90, extraction: 92, reasoning: 94, code: 92 }, lat: 2.1, pin: 1.5, pout: 7.5 },
  { id: 'br-private', name: 'Bedrock private endpoint', provider: 'Bedrock', region: 'PRIV', ctx: 32000, caps: ['text', 'tools', 'json'], classes: ['public', 'internal', 'confidential', 'restricted'], q: { faq: 88, extraction: 86, reasoning: 90, code: 88 }, lat: 3.0, pin: 2, pout: 10 },
  { id: 'local', name: 'Private local model', provider: 'On-prem', region: 'PRIV', ctx: 8000, caps: ['text'], classes: ['public', 'internal', 'confidential', 'restricted'], q: { faq: 82, extraction: 70, reasoning: 65, code: 70 }, lat: 1.6, pin: 0.05, pout: 0.05 },
  { id: 'doc-vision', name: 'Document multimodal', provider: 'Bedrock', region: 'EU', ctx: 100000, caps: ['text', 'vision', 'json'], classes: ['public', 'internal', 'confidential'], q: { faq: 80, extraction: 96, reasoning: 85, code: 70 }, lat: 3.2, pin: 2.5, pout: 10 },
];
