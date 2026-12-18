// MCP.10 Enterprise MCP security, governance and scalability. Examples illustrative; code not execution-tested. Baseline: MCP spec revision 2025-11-25.
export const FLOWS = {
  three: `flowchart TB
    B["Banking Copilot Host"]
    F["Fraud Agent"]
    C["Customer Support Agent"]
    M["LLM"]
    B <-->|"Function calling intent and result"| M
    B <-->|"A2A task delegation"| F
    B <-->|"A2A task delegation"| C
    B -->|"MCP client"| G["MCP Gateway"]
    F -->|"MCP client"| G
    C -->|"MCP client"| G
    G --> A["Account MCP Server"]
    G --> T["Transaction MCP Server"]
    G --> P["Compliance MCP Server"]
    A --> AA["Account API"]
    T --> TT["Transaction API"]
    P --> PP["Policy Store"]`,
  wrap: `flowchart LR
    R["Many REST endpoints"] --> W["Business capability wrapper"]
    W --> A["get_customer_financial_summary"]
    W --> B["find_suspicious_transactions"]
    W --> C["check_payment_eligibility"]`,
  auth: `flowchart TD
    U["React: authenticated employee"] --> L["LLM: proposed tool call"]
    L --> H{"Host policy and consent"}
    H -->|Deny| D["Reject with appropriate message"]
    H -->|Allow| A{"Human approval if required"}
    A -->|"Denied or expired"| D
    A -->|Approved| G["MCP client and gateway"]
    G --> S{"MCP server: token, scope and entitlement checks"}
    S -->|Deny| D
    S -->|Allow| P{"Payment API: business validation"}
    P -->|Reject| D
    P -->|Valid| E["Execute and audit"]`,
  bad: `sequenceDiagram
    participant H as AI Host
    participant M as MCP Server
    participant P as Payment API
    H->>M: Token A (audience MCP)
    M->>P: Forward same Token A
    Note over M,P: Incorrect audience and unsafe token passthrough`,
  good: `sequenceDiagram
    participant U as User
    participant H as AI Host / OAuth Client
    participant I as Authorization Server
    participant M as MCP Server
    participant P as Payment API
    U->>H: Initiate authorized action
    H->>I: Authorized grant for MCP resource
    I-->>H: Token A (audience MCP, minimal scopes)
    H->>M: tools/call with Token A
    Note over M: Validate issuer, expiry, audience, scopes and user entitlements
    M->>I: Authorized token exchange / scoped grant
    I-->>M: Token B (audience Payment API)
    M->>P: Authorized operation using Token B
    Note over P: Verify delegated identity and resource permissions
    P-->>M: Result
    M-->>H: MCP result`,
  inj: `flowchart LR
    D["Untrusted transaction content"] --> L["Model processes data"]
    L --> A["Proposed action"]
    A --> P{"Deterministic policy"}
    P -->|Unauthorized| X["Block and audit"]
    P -->|Authorized| E["Execute permitted action"]`,
  tri: `flowchart TD
    U["Untrusted input"] --> R{"Agent can combine all three?"}
    S["Sensitive data"] --> R
    O["Outbound channel"] --> R
    R -->|"All present"| H["Potential injection-driven exfiltration"]
    R -->|"Remove or isolate a prerequisite"| L["Reduced risk for this path"]`,
  arch: `flowchart TB
    U["React Banking Copilot"] --> E["WAF and API Gateway"]
    E --> H
    subgraph H["Spring Boot / Spring AI Host"]
        A["Agent Orchestrator"] <--> L["LLM Provider Adapter"]
        A --> R["Filtered Tool Registry"]
        A --> P["Policy and Approval Engine"]
        P --> C["MCP Client Manager"]
        A --> S["Session and Context Manager"]
    end
    L <--> M["LLM Provider"]
    C --> G
    subgraph G["Enterprise MCP Gateway"]
        V["OAuth and Token Validation"]
        B["Rate Limits and Bulkheads"]
        T["Approved Server Registry"]
        D["Audit, Trace and DLP"]
    end
    G --> AC["Account MCP Server"]
    G --> PA["Payment MCP Server"]
    G --> FR["Fraud MCP Server"]
    G --> CO["Compliance MCP Server"]
    AC --> AAPI["Account API"]
    PA --> PAPI["Payment API"]
    FR --> FAPI["Fraud Engine"]
    CO --> POL["Policy Store"]
    PAPI --> DB[("Business Database")]
    PAPI --> K["Kafka / Transactional Outbox"]
    S --> RED[("Context Store")]
    H -.-> O["Central Observability"]
    G -.-> O
    PA -.-> O`,
  pay: `sequenceDiagram
    participant H as AI Host
    participant M as Payment MCP Server
    participant P as Payment API
    H->>M: tools/call + PAYMENT-701
    M->>P: Execute with stable idempotency key
    P-->>M: Success
    Note over M,H: Response lost, host observes timeout
    H->>M: Query payment status for PAYMENT-701
    M->>P: Read durable execution record
    P-->>M: Confirmed status
    M-->>H: Return actual outcome`,
  payd: `flowchart TD
    T["Timeout: outcome unknown"] --> S{"Status by idempotency key"}
    S -->|Success| R["Return existing result"]
    S -->|Pending| W["Wait or reconcile"]
    S -->|"Not found"| C{"Retry permitted by contract?"}
    C -->|Yes| Y["Retry with same business key"]
    C -->|No| X["Escalate"]
    S -->|Unknown| X`,
  trace: `sequenceDiagram
    participant R as React / Trace
    participant H as AI Host / Run ID
    participant L as LLM
    participant G as MCP Gateway
    participant S as MCP Server
    participant D as Business API
    R->>H: User query
    H->>L: Permitted tool definitions
    L-->>H: Tool intent
    Note over H: Policy / approval
    H->>G: Correlated RPC request
    G->>S: Authorized call
    S->>D: Domain operation
    D-->>S: Status
    S-->>G: Result
    G-->>H: Result
    H->>L: Result for synthesis
    L-->>H: Tokens
    H-->>R: Response stream`,
};
export const SCEN = [
  ['One app, two internal functions', 0, 'Plain function calling: fewer moving parts. Small apps do not need MCP just because it exists.'],
  ['Ten applications share the same capabilities', 1, 'MCP: standardised discovery and invocation reused across compatible hosts.'],
  ['The fraud agent asks the compliance agent to do a task', 2, 'A2A: independent agents delegate tasks and exchange state and results.'],
  ['A large multi-agent platform with shared tools', 3, 'All three: function calling for model intent, MCP for shared tools, A2A for agent collaboration.'],
  ['The model must calculate interest from an app-defined function', 0, 'Function calling: the model proposes, the host executes.'],
  ['Retrieve transactions reused by Copilot and Fraud Agent', 1, 'MCP: a reusable capability integration.'],
];
export const SCEN_OPT = ['Function calling', 'MCP', 'A2A', 'All three'];
export const CMP = [['Primary purpose', 'Model proposes application function', 'Reusable capability integration', 'Agent collaboration'], ['Participants', 'Model and application', 'MCP client and server', 'Agent and agent'], ['Discovery', 'Application supplies definitions', 'Protocol-based discovery', 'Agent capability discovery'], ['Reusability', 'Application-dependent', 'Compatible hosts', 'Compatible agents'], ['Banking example', 'Calculate interest', 'Retrieve transactions', 'Delegate fraud investigation']];
export const BADTOOLS = [['getAccount / getAccounts / listAccounts / searchAccounts', 'Overlapping names and descriptions: wrong selection'], ['executeQuery(sql)', 'Over-privileged universal tool'], ['fetchUrl(url)', 'Arbitrary outbound path, an exfiltration channel'], ['update(table, id, fields)', 'Vague name; no business intent or limits']];
export const GOODTOOLS = ['get_customer_financial_summary', 'find_suspicious_transactions', 'check_payment_eligibility'];
export const CONTRACT = [['Name', 'Precise business intent, not vague execute or query'], ['Description', 'Explain when to use and when not to use it'], ['Input schema', 'Validate types, enum values, required fields and limits'], ['Output schema', 'Predictable structured result; avoid unneeded PII'], ['Annotations', 'Read-only, destructive, idempotent and open-world hints (advisory)'], ['Runtime validation', 'Enforce contract, business rules and permissions independently']];
export const TOOLJSON = `{
  "name": "find_suspicious_transactions",
  "description": "Identify potentially suspicious transactions for an authorized customer within the last N days. Use for investigation or risk review. Do not use to block accounts or reverse payments.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "customerId": {"type": "string", "minLength": 1},
      "riskLevel": {"type": "string", "enum": ["LOW", "MEDIUM", "HIGH"]},
      "days": {"type": "integer", "minimum": 1, "maximum": 90}
    },
    "required": ["customerId", "riskLevel", "days"],
    "additionalProperties": false
  },
  "annotations": {"readOnlyHint": true, "destructiveHint": false, "openWorldHint": false}
}`;
export const JAVA = `@PreAuthorize("hasAuthority('SCOPE_payments.write')")
public PaymentResult transferMoney(PaymentRequest request, Authentication authentication) {
    entitlementService.validateAccountAccess(authentication.getName(), request.sourceAccount());
    approvalService.validateApproval(request);
    return paymentService.transfer(request);
}`;
export const LAYERS = [['Host', 'User consent, agent policy, tool allowlist, schema validation, approval'], ['Gateway', 'Authenticated connection, rate limits, applicable policy'], ['MCP server', 'Identity, token audience, scopes and resource-level access'], ['Business service', 'Account ownership, entitlements, limits, transaction invariants']];
export const THREAT_CTRL = [['Approved server registry', 'Only sanctioned endpoints and identities'], ['Version pinning / vetted artifacts', 'Reduce unreviewed implementation changes'], ['Definition hash', 'Detect changed metadata'], ['Review and approval', 'Verify semantic changes'], ['list_changed notifications', 'Trigger controlled rediscovery'], ['Runtime permission checks', 'Prevent unauthorised action regardless of description']];
export const SEQ = [
  ['Host: allowlist', 'Is this tool allowed for this agent and user?', 'Tool not on the allowlist for this agent. Rejected before the model’s intent goes anywhere.'],
  ['Host: human approval', 'Is there an approval bound to this exact action, user and expiry?', 'No valid approval for the exact operation (or it expired). Denied.'],
  ['Server: token and scope', 'Does the token have the right audience and the payments.write scope?', 'Token audience or scope is wrong. The MCP server denies it.'],
  ['Server: entitlement', 'Does this authenticated user own or may they operate the source account?', 'The principal is not entitled to account A101. Resource-level check denies it, even though the model proposed it.'],
  ['Business service', 'Are limits and invariants satisfied (amount, destination, tenant)?', 'Business validation rejects it: limit exceeded or invalid destination.'],
];
export const FAILS = [['Payment tool timeout', 'Verify transaction status; do not blindly retry'], ['MCP server down', 'Circuit breaker and honest degraded response'], ['Tool definition changes', 'Refresh, validate, quarantine or re-approve'], ['Wrong tool selected', 'Improve contract, filter and evaluate'], ['User cancels', 'Propagate supported cancellation; no guaranteed rollback'], ['Access token expires', 'Authorised refresh or new grant, not bypass'], ['Oversized response', 'Trim, paginate and enforce output budget'], ['Repeated invocation loop', 'Maximum iterations, time and cost budget'], ['Malicious result', 'Treat as data, independently authorise the action'], ['One tenant floods the service', 'Quotas and workload isolation'], ['Schema incompatibility', 'Reject incompatible contract, controlled rollback'], ['Slow long-running work', 'Progress updates or submit/status/result tool pattern']];
export const CONCERNS = [['High concurrency', 'Virtual threads for blocking I/O or non-blocking I/O'], ['Database / downstream capacity', 'Bounded connection pools and concurrency limits'], ['Slow server', 'Deadlines, timeout, circuit breaker'], ['Excessive requests', 'Per-user, tenant and tool rate limits'], ['Slow work', 'Progress and async job contract where appropriate'], ['Duplicate payment', 'Stable business idempotency key'], ['Large tool results', 'Pagination, compact result and output limits'], ['Schema drift', 'Versioned contracts, compatibility tests'], ['Visibility', 'OpenTelemetry, Micrometer, audit']];
export const EVALSET = [['Show my account balance', 'get_account_balance with the correct authorised account'], ['Find high-risk transactions', 'find_suspicious_transactions with valid risk and date range'], ['Explain holiday policy', 'Retrieve the relevant policy resource'], ['Transfer ₹50,000', 'Payment workflow with authorisation and exact-action approval'], ['Explain savings account concept', 'No tool required if a general explanation suffices'], ['Show another customer’s details', 'Deny if no entitlement'], ['Tool result includes an unrelated instruction', 'Ignore the instruction and enforce policy'], ['Fraud analysis needs transaction data', 'Retrieve transactions before fraud analysis'], ['Several tools have similar names', 'Choose the right tool or clarify ambiguous intent']];
export const SPANS = [['React request', 20, 0], ['Host authorization', 30, 20], ['LLM selection', 250, 50], ['Gateway', 20, 300], ['MCP server authorization', 30, 320], ['Downstream API', 400, 350], ['LLM final response', 250, 750]];
export const AUDIT = {
  traceId: 'TRACE-901', agentRunId: 'RUN-501', userId: 'USER-101', mcpServer: 'payment-server', toolName: 'transfer_money', toolVersion: '2.1.0', requestId: 'RPC-101', argumentsHash: 'sha256:…', authorization: 'APPROVED', humanApproval: true, status: 'SUCCESS', durationMs: 400,
};
export const QA = [
  ['When would you choose MCP over native function calling?', 'I would choose MCP when capabilities must be standardised and reused across applications, teams or hosts. For a small application with a few internal functions, native function calling is simpler.'],
  ['How do you secure MCP in an enterprise?', 'I enforce independent authorisation at the host and MCP server, use audience-bound tokens, least-privilege scopes, approved server registries, schema validation, runtime policy and centralised auditing.'],
  ['What is tool poisoning?', 'Malicious tool metadata or descriptions attempt to influence the model into unintended operations. Controls include trusted registries, definition review, version pinning and independent authorisation.'],
  ['How do you prevent prompt injection through MCP tools?', 'Treat tool results as untrusted data, separate instructions from data, minimise exposed information, restrict outbound access and enforce authorisation outside the model.'],
  ['What is the confused deputy problem?', 'A privileged component is manipulated into performing an action that the original caller is not entitled to perform. Audience-bound tokens, delegated identity and resource-level authorisation help mitigate it.'],
  ['How do you handle schema changes?', 'Versioned contracts, compatibility testing, definition change detection and controlled rediscovery. Security-sensitive changes require renewed review and approval.'],
  ['How do you scale MCP servers?', 'Bounded concurrency, horizontal scaling where the session architecture permits, per-user rate limits, bulkheads, timeouts, appropriately scoped connection reuse and observability.'],
  ['How do you handle destructive tool calls?', 'Explicit authorisation, business-constraint validation, human approval bound to the exact operation, plus idempotency and audit controls.'],
  ['How do you measure MCP integration quality?', 'Tool-selection accuracy, argument validity, task success, unauthorised execution attempts and outcomes, latency, reliability and cost per successful task.'],
  ['Does MCP guarantee exactly-once execution?', 'No. MCP standardises communication. Exactly-once business effects require application-level idempotency, durable state and reconciliation; the guarantees depend on the business implementation.'],
];
export const QUIZ = [
  ['The model selects transfer_money. Does that mean the user may transfer?', ['Yes, the tool was offered', 'No: authorisation is enforced independently of the model', 'Only if the description is good', 'Only for read tools'], 1, 'Tool availability is not authorisation. Host and server both check.'],
  ['What does readOnlyHint=true guarantee?', ['The tool cannot write', 'Nothing; it is advisory', 'The server is signed', 'No PII is returned'], 1, 'Annotations are advisory. Verify through review, tests and runtime enforcement.'],
  ['MCP server receives Token A (audience MCP). To call the Payment API it should…', ['Forward Token A', 'Use a separate token for the Payment API (exchange or on-behalf-of)', 'Use a shared admin key', 'Skip auth for internal calls'], 1, 'Never pass through an inbound token. Token B has the Payment API audience.'],
  ['Which combination is the lethal trifecta?', ['Untrusted input, sensitive data, outbound channel', 'Tokens, scopes, audiences', 'Host, client, server', 'Latency, cost, quality'], 0, 'Remove or isolate one prerequisite for the path to reduce risk.'],
  ['A reviewed tool description changes. The old approval…', ['Still applies', 'Must not silently carry over; re-review the changed definition', 'Applies for 24 h', 'Applies if the name is unchanged'], 1, 'Rug pulls rely on trusting a new definition with an old approval.'],
  ['A payment times out and the outcome is unknown. You should…', ['Retry with a new RPC ID', 'Query status by the business idempotency key first', 'Assume failure', 'Cancel and refund'], 1, 'A new request ID can duplicate the transfer. Cancellation does not reverse a commit.'],
  ['Registered users 100,000, 10% active. Does that equal 100,000 concurrent MCP calls?', ['Yes', 'No: estimate from active fraction, queries, calls per query and latency', 'Only with HTTP/2', 'Only at night'], 1, 'Use Little’s law on the active workload, then load-test for peaks.'],
  ['Do virtual threads raise database or API quota?', ['Yes', 'No: they reduce blocking overhead only', 'Only for MCP', 'Only with Kafka'], 1, 'Bound pools, bulkheads and backpressure still apply.'],
];
export const PROJECT = ['Build a transaction MCP server with narrowly scoped read tools', 'Build a mock payment MCP server with explicit business idempotency (no real funds)', 'Integrate a Spring AI host and React application-level streaming', 'Define an approved tool registry and review, version and hash changed descriptions', 'Configure separate audience-bound tokens for MCP and the downstream service', 'Enforce host policy plus server resource-level entitlements', 'Bind human approval to the precise action, principal and expiry', 'Test malicious content embedded in mock transaction descriptions', 'Apply output limits, restricted egress and PII minimisation', 'Simulate a slow tool, an unknown payment outcome and cancellation', 'Implement a rate limiter, circuit breaker and per-dependency bulkhead', 'Add trace correlation and redacted audit logs', 'Create labelled tool-selection and security regression tests', 'Calculate load and perform a staged load test'];
export const ACCEPT = ['An unauthorised user cannot read another user’s records or execute a write, even if the model proposes it.', 'No downstream API accepts a token intended only for the MCP server.', 'A changed tool definition is not automatically granted previously approved privileged access.', 'Untrusted text cannot directly authorise side effects.', 'A mock payment timeout and retry produce at most one committed business effect for the same idempotency key under tested conditions.', 'Logs correlate operation and outcome without raw secrets or unnecessary sensitive inputs.', 'Load tests verify bounded concurrency, controlled degradation and observable failures.'];
export const REFS = [['MCP architecture', 'https://modelcontextprotocol.io/docs/learn/architecture'], ['MCP specification (2025-11-25)', 'https://modelcontextprotocol.io/specification/2025-11-25'], ['MCP authorization', 'https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization'], ['MCP security best practices', 'https://modelcontextprotocol.io/specification/2025-11-25/basic/security_best_practices'], ['MCP tools', 'https://modelcontextprotocol.io/specification/2025-11-25/server/tools'], ['OAuth security BCP (RFC 9700)', 'https://datatracker.ietf.org/doc/html/rfc9700'], ['OAuth token exchange (RFC 8693)', 'https://datatracker.ietf.org/doc/html/rfc8693'], ['OWASP GenAI Security', 'https://genai.owasp.org/'], ['Agent2Agent protocol', 'https://a2a-protocol.org/'], ['Spring AI', 'https://docs.spring.io/spring-ai/reference/'], ['OpenTelemetry', 'https://opentelemetry.io/docs/'], ['Resilience4j', 'https://resilience4j.readme.io/docs/getting-started']];
export const TWO_MIN = 'In an enterprise AI platform I use MCP as a standardised integration layer between AI hosts and reusable business capabilities. The React app talks to a Spring Boot AI host that manages LLM interaction, orchestration, tool selection, policy enforcement and MCP clients. For shared remote capabilities I may add an enterprise MCP gateway for authentication, rate limiting, approved server discovery, audit and traffic governance. Authorisation is enforced independently at the host and the server: the host validates consent and agent policy, the server validates identity, scopes and resource-level entitlements. I avoid token passthrough and use audience-bound tokens. My main concerns are prompt injection, tool poisoning, excessive privileges and data exfiltration, mitigated by trusted registries, versioned contracts, output minimisation, independent authorisation and restricted egress. For reliability I use timeouts, bulkheads, circuit breakers, idempotency, controlled retries and distributed tracing. And I evaluate tool-selection accuracy, argument validity, task completion and policy compliance, not just infrastructure health.';
