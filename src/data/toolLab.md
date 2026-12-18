# Part 1 — Fundamentals and business problem

## 1. What is a Tool Selection and Evaluation Engine?

LLM ke paas reasoning capability hoti hai, lekin enterprise systems ka real-time data automatically available nahi hota. Banking Copilot ko customer ka account balance, transaction history, credit score ya payment status check karna hai toh external tools use karne padenge. ||EN|| A model can reason about a payment, but it needs an external tool to read current balances, transaction history or settlement status.

Enterprise mein agar 500 ya 5,000 tools available hain, toh AI kaise decide karega: ||EN|| When the enterprise has hundreds or thousands of tools, the copilot must answer several questions.

- Kaunsa tool select karna hai? ||EN|| - Which tool fits this request?
- Kya user ko tool execute karne ki permission hai? ||EN|| - May the user execute it?
- Kya tool reliable hai? ||EN|| - Is it reliable?
- Kya tool ke input parameters correct hain? ||EN|| - Are its arguments valid?
- Kya tool ka response trustworthy hai? ||EN|| - Can we trust the response?
- Agar tool fail ho gaya toh alternative kya hai? ||EN|| - What happens if the tool fails?
- Kya final answer business requirement satisfy karta hai? ||EN|| - Does the final answer meet the business need?

In sab responsibilities ko manage karne wala architectural component **Tool Selection and Evaluation Engine** hai. ||EN|| The **Tool Selection and Evaluation Engine** coordinates those decisions.

```mermaid
flowchart TD
    U[User Request: Check my payment status] --> A[LLM / AI Agent: Understand intent]
    A --> S
    subgraph S[Tool Selection Engine]
        D[Discovery] --> M[Capability matching]
        M --> P[Permission filtering]
        P --> R[Tool ranking]
        R --> V[Schema validation]
        V --> X[Execution planning]
    end
    S --> T1[Payment API]
    S --> T2[Account MCP]
    S --> T3[Fraud Agent]
    T1 --> E[Evaluation and Verification Engine]
    T2 --> E
    T3 --> E
    E --> F[Verified Final Response]
```

## 2. Banking Copilot story

Imagine karo ek international bank ne enterprise AI Copilot develop kiya hai. Bank ke paas multiple departments aur thousands of APIs hain. ||EN|| An international bank launches a copilot across several departments and thousands of APIs.

| Department | Available tools |
|---|---:|
| Account Services | 120 |
| Payment Services | 180 |
| Fraud Detection | 90 |
| Investment Services | 150 |
| Compliance | 200 |
| Customer Onboarding | 110 |
| Document Management | 250 |
| Reporting | 400 |
| Other services | 500 |
| **Total** | **2,000** |

These are illustrative numbers for the architecture exercise.

Customer asks: “Yesterday I transferred ₹50,000. The amount was deducted, but the beneficiary has not received it. Can you investigate?”

```mermaid
flowchart TD
    A[Identify customer and validate authorization] --> B[Retrieve recent transactions]
    B --> C[Identify matching ₹50,000 payment]
    C --> D[Check payment processing status]
    D --> E[Check settlement and reconciliation records]
    E --> F[Evaluate pending / failed / completed]
    F --> G[Generate evidence-backed customer response]
```

LLM ko saare 2,000 tools dena inefficient aur risky hoga. Instead, Tool Selection Engine relevant tools shortlist karega, authorization validate karega aur execution control karega. ||EN|| Offering all 2,000 tools would waste context and increase exposure. The engine shortlists relevant tools, validates permissions and controls execution.

## 3. Major enterprise business problems

| Problem | Architectural solution |
|---|---|
| Too many tools | Semantic tool retrieval |
| Incorrect tool selection | Hybrid ranking and reranking |
| Unauthorized execution | Policy enforcement point |
| Invalid arguments | JSON Schema and business validation |
| Duplicate transactions | Idempotency |
| Slow tool execution | Timeout and parallel execution |
| Unreliable APIs | Circuit breaker and health scoring |
| Incorrect tool responses | Output verification |
| High inference cost | Dynamic tool context injection |
| Dangerous operations | Human-in-the-loop approval |
| Vendor lock-in | Provider-neutral tool abstraction |
| Poor observability | Distributed tracing and evaluation |

## 4. Tool calling vs tool selection vs tool evaluation

| Concept | Responsibility |
|---|---|
| Tool calling | Execute a particular function |
| Tool selection | Decide which function is appropriate |
| Tool evaluation | Determine whether selection and execution were successful |
| Tool orchestration | Coordinate multiple dependent tool executions |

```text
User: What is my account balance?
Tool selection: get_account_balance
Tool calling: get_account_balance(accountId="ACC123")
Tool result: {"balance": 125000, "currency": "INR"}
Tool evaluation:
  Correct account?
  Authorized customer?
  Fresh balance?
  Valid currency?
  Authoritative source?
```

**Principal Architect takeaway:** Successful API execution does not necessarily mean successful task completion.

# Part 2 — Tool discovery and intelligent selection

## 5. Tool taxonomy

| Tool category | Example |
|---|---|
| Read-only tools | Balance, transaction history |
| Write tools | Transfer, update customer |
| Retrieval tools | RAG, document search |
| Computation tools | Interest, EMI calculation |
| Agent tools | Fraud agent, compliance agent |
| Workflow tools | Onboarding, dispute resolution |

```mermaid
flowchart TD
    A[Enterprise tool ecosystem] --> B[Read-only]
    A --> C[Write]
    A --> D[Retrieval]
    A --> E[Computation]
    A --> F[Agent]
    A --> G[Workflow]
```

Tools ko risk ke basis par bhi categorize karna chahiye. ||EN|| Classify tools by the risk of the actions they perform.

| Risk level | Example | Execution policy |
|---|---|---|
| R0 | Public FAQ search | Automatic |
| R1 | Authorized balance enquiry | Automatic with authorization |
| R2 | Customer profile update | Policy-dependent confirmation |
| R3 | Fund transfer | Explicit approval and required authentication |
| R4 | Account closure | Enhanced approval workflow |

These are proposed enterprise risk classifications, not an industry-mandated standard.

## 6. Tool Registry

Tool Registry ek centralized logical catalog hai jisme available tools ki metadata maintain hoti hai. Traditional microservices architecture mein jaise Service Registry hoti hai, agentic architecture mein Tool Registry hoti hai. ||EN|| A Tool Registry is a logical catalog of capability metadata. It plays a role similar to a service registry in a microservice architecture.

```json
{
  "toolId": "payments.get-status",
  "version": "1.2.0",
  "name": "get_payment_status",
  "description": "Retrieve the current status of a payment",
  "domain": "payments",
  "protocol": "MCP",
  "operationType": "READ",
  "riskLevel": "R1",
  "requiredScopes": ["payments:read"],
  "timeoutMs": 2000,
  "idempotent": true,
  "owner": "Payment Platform Team",
  "dataClassification": "CONFIDENTIAL"
}
```

Production registry additionally maintains input/output schemas, endpoint references, tenant restrictions, version compatibility, approval policies and operational health metadata. Separate trusted metadata from untrusted tool descriptions; approve schema/version changes; record owners and lifecycle status. A registry can be logically centralized even when regional replicas serve discovery.

## 7. Tool discovery through MCP

MCP provides a standardized mechanism through which AI applications discover and invoke exposed tools.

```mermaid
sequenceDiagram
    participant H as AI Host
    participant C as MCP Client
    participant S as MCP Server
    participant B as Banking API
    H->>C: Discover payment capabilities
    C->>S: initialize
    S-->>C: Server capabilities
    C->>S: notifications/initialized
    C->>S: tools/list
    S-->>C: Tool names and schemas
    H->>C: Execute selected tool
    C->>S: tools/call
    S->>B: Authorized API request
    B-->>S: Payment status
    S-->>C: Tool result
    C-->>H: Result for evaluation
```

**MCP standardizes tool connectivity. It does not automatically solve intelligent tool selection, business authorization or output correctness.** These remain responsibilities of the enterprise AI platform and underlying services. Discover via a negotiated connection, process pagination, and refresh approved metadata following a supported list-change notification; avoid repeating initialization for every tool call in an established session.

## 8. Static vs dynamic tool selection

```mermaid
flowchart TD
    subgraph Static
        A[User request] --> B[LLM + all tool definitions]
        B --> C[Selected tool]
    end
    subgraph Dynamic
        D[User request] --> E[Search tool registry]
        E --> F[LLM + Top-K authorized tools]
        F --> G[Selected tool]
    end
```

| Factor | Static | Dynamic |
|---|---|---|
| Implementation | Simple | Complex |
| Token consumption | Higher for large catalogs | Lower |
| Scalability | Limited | High |
| Retrieval miss risk | Low | Requires monitoring |
| Enterprise suitability | Small bounded agents | Large platforms |

## 9. Semantic tool search

Tool metadata ko embedding model ke through vectors mein convert karte hain. ||EN|| An embedding model converts tool metadata into vectors.

Example tool descriptions:

1. Retrieve account balance.
2. Retrieve payment status.
3. Calculate home loan EMI.
4. Retrieve credit card statement.

User query: “Where is the money I transferred yesterday?”

Exact keyword “payment status” user request mein nahi hai. Lekin semantic search meaning understand karke relevant payment tools retrieve kar sakta hai. ||EN|| The customer never says “payment status”. Semantic search can still find the relevant payment tools.

```mermaid
flowchart LR
    A[Tool Metadata] --> B[Embedding Model]
    B --> C[(Vector Index)]
    D[User Query] --> E[Query Embedding]
    E --> C
    C --> F[Top-K Candidate Tools]
    F --> G[Reranker]
    G --> H[Selected Tools]
```

Possible technologies: PostgreSQL with pgvector, OpenSearch, Pinecone and other vector search platforms. Embedding catalog text should include meaningful capability and use-case descriptions, not sensitive payloads.

## 10. Hybrid tool retrieval

Sirf vector search sufficient nahi hai. Enterprise tools ke exact identifiers, domain names, permissions aur business keywords bhi important hain. ||EN|| Vector similarity alone can miss exact identifiers, domain terms and business keywords. Permissions must also constrain the candidates.

Hybrid retrieval combines:

- Semantic vector similarity
- BM25 keyword relevance
- Domain and intent matching
- Metadata filtering
- Historical tool performance

One possible implementation is Reciprocal Rank Fusion:

**RRF(t) = Σ 1 / (k + rankᵢ(t))**

Vector search aur keyword search ke ranked results combine karke candidate list improve kar sakte hain. For example, let k=60; a tool ranked first by semantic search and third by keyword search obtains 1/61 + 1/63 ≈ 0.03227. RRF is based on positions; it avoids directly comparing scores from differently scaled retrieval systems. Missing results contribute zero. ||EN|| Combine semantic and keyword ranks. With k = 60, a tool ranked first and third scores 1/61 + 1/63 ≈ 0.03227. Reciprocal rank fusion uses positions across differently scaled systems. A missing result contributes zero.

Authorization is a hard constraint, not merely a ranking signal.

## 11. Intelligent tool ranking algorithm

Ranking engine considers relevance, reliability, latency and cost for eligible candidates.

**Score = wᵣR + wₕH + wₗL + w꜀C**

| Symbol | Meaning |
|---|---|
| R | Semantic relevance |
| H | Historical reliability |
| L | Normalized latency utility |
| C | Normalized cost efficiency |
| w | Configurable weights |

All utility values are normalized between 0 and 1. Higher is better. Normalize weights to sum to 1; reject all-zero weights.

### Worked ranking simulator (default weights)

| Weight | Value |
|---|---:|
| Semantic relevance | 60% |
| Reliability | 25% |
| Latency efficiency | 10% |
| Cost efficiency | 5% |

| Tool | R | H | L | C | Score | Permitted? |
|---|---:|---:|---:|---:|---:|---|
| Payment Status API | .96 | .99 | .85 | .90 | .9535 | Yes |
| Transaction Search | .83 | .98 | .95 | .95 | .8855 | Yes |
| Settlement Service | .90 | .94 | .60 | .80 | .8750 | Yes |
| Payment Admin API | .99 | .99 | .95 | .95 | .9840 | No |

Highest-ranked authorized candidate: **Payment Status API**. Payment Admin API scores higher but remains blocked. If a simulated user has admin discovery permission, it can be considered only if the operation is appropriate and all execution-time policies are satisfied. Do not actually expose unauthorized candidates in production even as blocked UI rows.

Experiment: adjust weights, recompute each weighted score and sort the allowed candidates. Illustrative values must be calibrated using evaluation datasets; an inappropriate tool must not win merely because it is fast or inexpensive.

## 12. Selection strategies

| Strategy | Suitable scenario |
|---|---|
| Rule-based | Predictable, regulated workflows |
| LLM-based | Natural-language intent interpretation |
| Embedding-based | Thousands of tools |
| Classifier-based | Stable domain routing |
| Reranker-based | Fine-grained capability matching |
| Hybrid | Complex enterprise systems |

Recommended enterprise architecture: **Policy filtering → Hybrid retrieval → Reranking → LLM selection → Deterministic validation.**

LLM ko final unrestricted authority nahi deni chahiye. ||EN|| The model must never have unrestricted execution authority.

# Part 3 — High-Level Design (HLD)

## 13. Enterprise architecture

```mermaid
flowchart TD
    UI[React Banking Copilot: chat, approvals, progress] --> BFF[API Gateway / BFF / Identity]
    BFF --> O[AI Orchestration Platform: Spring AI / LangGraph / LLM Gateway]
    O --> S
    subgraph S[Tool Selection Engine]
        IC[Intent Classifier] --> PE[Policy Engine]
        PE --> TR[Tool Registry]
        TR --> SR[Semantic Retrieval]
        SR --> RR[Tool Reranker]
        RR --> EP[Execution Planner]
    end
    S --> G[Secure Tool Execution Gateway: validation, credentials, timeout, idempotency]
    G --> M[MCP Servers]
    G --> REST[REST Services]
    G --> AA[A2A Agents]
    M --> E
    REST --> E
    AA --> E
    subgraph E[Evaluation Engine]
        SV[Schema Validation] --> BV[Business Verification]
        BV --> GC[Groundedness Check]
        GC --> TC[Task Completion]
    end
    E --> O
    E --> K[Kafka Events]
    E --> AU[Audit Store]
    E --> MT[Metrics and Traces]
```

| Layer | Responsibility |
|---|---|
| Experience | Chat, tool progress, approvals |
| Orchestration | Reasoning and workflow management |
| Discovery | Find available capabilities |
| Decision | Select and rank tools |
| Governance | Authorization and risk policies |
| Execution | Invoke tools securely |
| Evaluation | Verify results |
| Observability | Monitor performance and audit decisions |

## 14. Control plane vs data plane

Enterprise architect ke perspective se control plane aur data plane separate karna important hai. ||EN|| Separate management of approved capabilities from live request processing.

| Control plane — defines how tools may operate | Data plane — processes live requests |
|---|---|
| Tool registration | Intent classification |
| Schema management | Candidate retrieval |
| Policy configuration | Tool selection |
| Version management | Tool execution |
| Evaluation configuration | Result evaluation |
| Tool certification | Response generation |

```mermaid
flowchart LR
    subgraph CP[Control Plane]
        REG[Registration and schema] --> POL[Policy and certification]
        POL --> VER[Approved versioned catalog]
    end
    VER --> DP
    subgraph DP[Data Plane]
        REQ[Request] --> DISC[Discovery and selection]
        DISC --> EXEC[Authorized execution]
        EXEC --> EV[Evaluation]
        EV --> RESP[Response]
    end
    EV --> MON[Monitoring and quality signals]
    MON --> CP
```

Control plane unavailable hone par existing approved tools bounded cached configurations ke saath operate kar sakte hain, provided authorization and revocation requirements are satisfied. New registrations and policy changes remain unavailable. ||EN|| During a control plane outage, existing tools may use bounded cached configurations only while authorization and revocation checks remain valid. Pause new registrations and policy changes.

## 15. End-to-end sequence diagram

```mermaid
sequenceDiagram
    actor U as Customer
    participant UI as React
    participant O as Orchestrator
    participant P as Policy Engine
    participant S as Tool Selector
    participant L as LLM
    participant G as Execution Gateway
    participant T as Payment Service
    participant E as Evaluator
    U->>UI: Investigate my payment
    UI->>O: Authenticated request
    O->>P: Resolve allowed capabilities
    P-->>O: Authorized scope
    O->>S: Retrieve relevant allowed tools
    S-->>O: Ranked candidates
    O->>L: Query and candidate schemas
    L-->>O: Proposed tool and arguments
    O->>G: Execute validated proposal
    G->>P: Reauthorize resource access
    P-->>G: Permit
    G->>T: Get payment status
    T-->>G: Payment pending
    G-->>E: Result and provenance
    E-->>O: Verified result
    O->>L: Generate grounded response
    L-->>UI: Payment is pending
    UI-->>U: Response and evidence
```

## 16. Multi-tool execution planning

Sometimes single tool enough nahi hota. Example: “Show my failed international payments and determine whether refunds are pending.”

```mermaid
flowchart TD
    A[Search international payments] --> B[Filter failed payments]
    B --> C[Check refunds]
    B --> D[Check settlement]
    B --> E[Check disputes]
    C --> F[Aggregate and verify results]
    D --> F
    E --> F
    F --> G[Generate customer response]
```

Independent calls parallel execute ho sakti hain. Dependent calls sequential execute hongi. For large workflows represent execution plans as a Directed Acyclic Graph (DAG). Iterative agent loops should have separate termination and execution-budget controls. Bound parallel fan-out, propagate deadlines, and distinguish optional from required results. ||EN|| Run independent calls concurrently and sequence dependent calls. Represent larger plans as directed acyclic graphs. Bound fan-out and loops, propagate deadlines and distinguish required results from optional ones.

## 17. Tool selection decision flow

```mermaid
flowchart TD
    A[User Request] --> B[Classify Intent]
    B --> C{Tool Required?}
    C -->|No| D[Generate Direct Response]
    C -->|Yes| E[Retrieve Authorized Tools]
    E --> F[Rank Candidates]
    F --> G{Suitable Candidate?}
    G -->|No| H[Clarify or Escalate]
    G -->|Yes| I[Generate Tool Arguments]
    I --> J[Validate Schema and Policy]
    J --> K{Valid?}
    K -->|No| H
    K -->|Yes| L{Approval Required?}
    L -->|Yes| M[Human Approval]
    L -->|No| N[Execute Tool]
    M -->|Approved| N
    M -->|Rejected| H
    N --> O[Evaluate Result]
    O --> P{Verified?}
    P -->|Yes| Q[Generate Final Response]
    P -->|No| R[Bounded Recovery or Escalation]
```

# Part 4 — Low-Level Design (LLD)

## 18. Core components and class design

```mermaid
classDiagram
    class ToolRegistry {
        +register()
        +findById()
        +search()
    }
    class ToolSelector {
        +selectCandidates()
        +rank()
    }
    class PolicyEngine {
        +authorize()
        +requiresApproval()
    }
    class ExecutionPlanner {
        +createPlan()
        +validateDependencies()
    }
    class ToolExecutor {
        +execute()
    }
    class ResultEvaluator {
        +validateSchema()
        +verifyBusinessRules()
        +evaluate()
    }
    class ToolOrchestrator {
        +process()
    }
    ToolOrchestrator --> ToolSelector
    ToolSelector --> ToolRegistry
    ToolSelector --> PolicyEngine
    ToolOrchestrator --> ExecutionPlanner
    ToolOrchestrator --> ToolExecutor
    ToolExecutor --> PolicyEngine
    ToolOrchestrator --> ResultEvaluator
```

Design each component through interfaces so that vector stores, LLM providers, policy engines and execution protocols can be replaced independently.

## 19. Java domain models

```java
public enum RiskLevel {
    R0, R1, R2, R3, R4
}

public enum ToolProtocol {
    REST, MCP, A2A, INTERNAL
}

public record ToolDefinition(
    String id,
    String name,
    String description,
    String version,
    ToolProtocol protocol,
    RiskLevel riskLevel,
    Set<String> requiredScopes,
    String inputSchema,
    String outputSchema,
    Duration timeout,
    boolean idempotent
) {}
```

Tool invocation model:

```java
public record ToolInvocation(
    String invocationId,
    String toolId,
    String toolVersion,
    String conversationId,
    String tenantId,
    String userId,
    String idempotencyKey,
    Map<String, Object> arguments
) {}
```

Evaluation result:

```java
public record EvaluationResult(
    boolean schemaValid,
    boolean businessValid,
    boolean grounded,
    boolean taskCompleted,
    double qualityScore,
    List<String> violations
) {
    public boolean accepted() {
        return schemaValid
            && businessValid
            && grounded
            && taskCompleted;
    }
}
```

Critical validation failures must not be hidden by a high average quality score.

## 20. Database design

A possible PostgreSQL and pgvector implementation:

```sql
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE tool_registry (
    tool_id VARCHAR(150) NOT NULL,
    version VARCHAR(30) NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    protocol VARCHAR(30) NOT NULL,
    risk_level VARCHAR(10) NOT NULL,
    input_schema JSONB NOT NULL,
    output_schema JSONB NOT NULL,
    required_scopes JSONB NOT NULL,
    status VARCHAR(30) NOT NULL,
    owner_team VARCHAR(100),
    embedding VECTOR(1536),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (tool_id, version)
);
```

The embedding dimension of 1536 is illustrative and must match the selected embedding model.

Execution records:

```sql
CREATE TABLE tool_execution (
    invocation_id UUID PRIMARY KEY,
    tenant_id VARCHAR(100) NOT NULL,
    tool_id VARCHAR(150) NOT NULL,
    tool_version VARCHAR(30) NOT NULL,
    idempotency_key VARCHAR(200),
    status VARCHAR(30) NOT NULL,
    latency_ms BIGINT,
    evaluation_score DECIMAL(5,4),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (tenant_id, tool_id, idempotency_key)
);
```

For side-effecting operations, require a non-null idempotency key, bind it to a canonical argument hash and logical business operation, and reject reuse with differing arguments. The simple unique constraint is not on its own sufficient for end-to-end exactly-once financial effects. Keep sensitive data encrypted and access-controlled; do not persist secrets or raw PII indiscriminately.

| Additional table | Purpose |
|---|---|
| tool_policies | Execution restrictions |
| tool_health | Operational reliability |
| tool_evaluation | Quality and correctness results |
| tool_approval | Human authorization records |
| execution_checkpoint | Durable workflow state |
| audit_events | Compliance evidence |
| transactional_outbox | Reliable event publication |

## 21. Java Spring Boot selection service

```java
@Service
public class ToolSelectionService {

    private final ToolRegistry registry;
    private final PolicyEngine policyEngine;
    private final ToolRanker ranker;

    public ToolSelectionService(
            ToolRegistry registry,
            PolicyEngine policyEngine,
            ToolRanker ranker) {
        this.registry = registry;
        this.policyEngine = policyEngine;
        this.ranker = ranker;
    }

    public List<ToolDefinition> select(
            String query,
            UserContext user) {

        var allowedCapabilities =
            policyEngine.resolveCapabilities(user);

        var candidates = registry.hybridSearch(
            query,
            allowedCapabilities,
            30
        );

        return candidates.stream()
            .filter(tool ->
                policyEngine.canDiscover(user, tool))
            .sorted(Comparator.comparingDouble(
                (ToolDefinition tool) ->
                    ranker.score(query, tool)
            ).reversed())
            .limit(5)
            .toList();
    }
}
```

Discovery authorization aur execution authorization separate hain. User ko payment status tool discover karne ki permission ho sakti hai, lekin kisi doosre customer ka payment retrieve karne ki permission nahi. Resolve the user and tenant from trusted authenticated server-side context, not model-generated arguments. ||EN|| Permission to discover a tool does not authorize access to every payment. Resolve user and tenant from authenticated server context and verify resource access at execution.

## 22. Spring AI tool calling

Spring AI provides abstractions for exposing Java functions as tools to supported chat models.

```java
@Component
public class PaymentTools {

    private final PaymentService paymentService;

    public PaymentTools(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @Tool(
        description =
            "Retrieve the status of an authorized payment"
    )
    public PaymentStatus getPaymentStatus(
            @ToolParam(
                description = "Unique payment identifier"
            )
            String paymentId,
            ToolContext context) {

        return paymentService.getAuthorizedStatus(
            paymentId,
            context.getContext()
        );
    }
}
```

Using the tool with ChatClient:

```java
String response = chatClient.prompt()
    .user("What is the status of payment P123?")
    .tools(paymentTools)
    .toolContext(Map.of(
        "principalId", authenticatedPrincipalId
    ))
    .call()
    .content();
```

For a production Banking Copilot, use trusted server-side identity context, resource-level authorization and an execution gateway. For high-risk workflows, application-controlled tool execution is preferable to unrestricted automatic tool execution.

These are illustrative Spring AI design patterns; imports, dependencies and version-specific configuration are omitted, and examples are not compiled or executed. Pin your project's actual library versions and test integration behavior.

## 23. Secure tool execution gateway

```java
public ToolResult execute(
        ToolInvocation invocation,
        UserContext user) {

    ToolDefinition tool = registry.find(
        invocation.toolId(),
        invocation.toolVersion()
    );

    policyEngine.authorizeExecution(
        user, tool, invocation.arguments()
    );

    schemaValidator.validate(
        tool.inputSchema(),
        invocation.arguments()
    );

    approvalService.verifyIfRequired(
        user, tool, invocation
    );

    return idempotencyService.executeOnce(
        invocation,
        () -> adapterFactory
            .getAdapter(tool.protocol())
            .execute(tool, invocation)
    );
}
```

Gateway responsibilities include rate limiting, credential injection, timeout enforcement, circuit breaking, audit logging and output sanitization.

executeOnce represents a durable deduplication contract. For external writes, downstream systems must also support idempotency or reconciliation of ambiguous outcomes. Use parameter validation before resource evaluation when the policy engine requires validated types, and reauthorize dynamic state immediately before executing. Persist invocation and approval IDs; never leak privileged credentials into LLM context.

# Part 5 — Python and LangGraph orchestration

## 24. LangGraph state machine

LangGraph useful hai jab tool execution ke beech decisions, retries, checkpointing aur human approval required ho. ||EN|| LangGraph can coordinate decisions, retries, checkpoints and approval between calls.

```mermaid
stateDiagram-v2
    [*] --> Discover
    Discover --> Select
    Select --> Validate
    Validate --> Approval: Approval required
    Validate --> Execute: Authorized
    Validate --> Escalate: Invalid
    Approval --> Execute: Approved
    Approval --> Escalate: Rejected
    Execute --> Evaluate
    Evaluate --> Complete: Passed
    Evaluate --> Recover: Failed
    Recover --> Select: Safe retry available
    Recover --> Escalate: Budget exhausted
    Complete --> [*]
    Escalate --> [*]
```

### State definition

```python
from typing import TypedDict, Any

class AgentState(TypedDict, total=False):
    query: str
    user_id: str
    tenant_id: str
    candidates: list[dict]
    selected_tool: dict
    arguments: dict
    result: Any
    evaluation: dict
    attempts: int
    approved: bool
```

### Graph implementation

```python
from langgraph.graph import StateGraph, START, END

def discover(state):
    return {
        "candidates": registry.search_authorized(
            state["query"],
            state["user_id"],
            state["tenant_id"]
        )
    }

def select(state):
    return selector.choose(
        state["query"],
        state["candidates"]
    )

def execute(state):
    result = gateway.execute_authorized(
        state["selected_tool"],
        state["arguments"],
        state["user_id"],
        state["tenant_id"]
    )
    return {
        "result": result,
        "attempts": state.get("attempts", 0) + 1
    }

def evaluate(state):
    return {
        "evaluation": evaluator.verify(
            state["query"],
            state["result"]
        )
    }

def route(state):
    if state["evaluation"]["passed"]:
        return "complete"
    if (
        state["attempts"] < 3
        and state["evaluation"]["safe_to_retry"]
    ):
        return "discover"
    return "escalate"

graph = StateGraph(AgentState)
graph.add_node("discover", discover)
graph.add_node("select", select)
graph.add_node("execute", execute)
graph.add_node("evaluate", evaluate)
graph.add_node("escalate", escalation_handler)

graph.add_edge(START, "discover")
graph.add_edge("discover", "select")
graph.add_edge("select", "execute")
graph.add_edge("execute", "evaluate")

graph.add_conditional_edges(
    "evaluate",
    route,
    {
        "complete": END,
        "discover": "discover",
        "escalate": "escalate"
    }
)
graph.add_edge("escalate", END)

app = graph.compile()
```

This is a reference skeleton. Registry, selector, gateway, evaluator and escalation handler are application dependencies; selector.choose returns state updates including selected_tool and arguments. The simplified graph assumes the gateway enforces validation and approvals; production approval should have its own durable graph node. Handle no-candidate, exceptions and deadlines explicitly. Never retry ambiguous writes based on generic evaluation failure.

## 25. Human-in-the-loop and checkpointing

Suppose AI agent ne fund transfer initiate karne ka decision liya. Agent ko immediately execute nahi karna chahiye. ||EN|| An agent proposes a transfer. Pause execution until the required approvals are verified.

```python
from langgraph.types import interrupt

def approval_node(state):
    decision = interrupt({
        "action": state["selected_tool"]["name"],
        "arguments": state["arguments"],
        "risk": "HIGH"
    })
    return {
        "approved": decision["approved"]
    }
```

Production flow:

1. Generate proposed tool invocation.
2. Persist execution checkpoint.
3. Pause workflow and request approval.
4. Customer reviews exact transaction details.
5. Resume workflow after authenticated approval.
6. Revalidate policy, arguments and approval expiry.
7. Execute using a durable idempotency key.

```mermaid
sequenceDiagram
    participant A as Agent
    participant C as Durable Checkpoint Store
    actor H as Authorized Human
    participant G as Execution Gateway
    A->>C: Persist proposal and checkpoint
    A->>H: Show exact action and parameters
    H-->>A: Authenticated approve or reject
    A->>C: Load original execution state
    alt Approved and unexpired
        A->>G: Revalidate permissions, approval hash, key
        G-->>A: Execute or reject
    else Rejected or expired
        A->>C: Persist halted state
    end
```

Approval must be bound to exact tool version, transaction parameters, identity and expiration time. Any material argument change requires new approval. Compile production graphs with a durable checkpointer and authorized thread identity. Resume using the framework's pinned-version resume API. A Boolean supplied by an unauthenticated client is not evidence of approval.

# Part 6 — Tool Evaluation Engine

## 26. What is tool evaluation?

Suppose agent ne correct tool select kiya:

```text
get_payment_status("PAY123")
```

Tool successfully returns:

```json
{
  "paymentId": "PAY123",
  "status": "COMPLETED"
}
```

HTTP status 200 hai. Kya evaluation successful hai? Not necessarily. ||EN|| A 200 response can still conceal a business failure.

- Payment kisi doosre customer ka hai. ||EN|| - The payment belongs to another customer.
- Data stale hai. ||EN|| - The data is stale.
- Payment ID correct hai but tenant incorrect hai. ||EN|| - The payment ID matches but the tenant differs.
- Internal processing complete hai but settlement pending hai. ||EN|| - Processing finished internally while settlement remains pending.
- Response incomplete hai. ||EN|| - The response is incomplete.
- Final LLM answer tool response se inconsistent hai. ||EN|| - The generated answer contradicts the tool response.

Tool Evaluation Engine ko technical success ke saath semantic aur business correctness verify karni hai. ||EN|| Evaluate technical success, meaning and business correctness together.

## 27. Evaluation layers

| Layer | Question |
|---|---|
| 1. Selection Evaluation | Was the correct tool selected? |
| 2. Argument Evaluation | Were the parameters correct? |
| 3. Execution Evaluation | Did the tool execute successfully? |
| 4. Output Evaluation | Is the returned data valid and trustworthy? |
| 5. Business Evaluation | Does the result satisfy business rules? |
| 6. Task Evaluation | Was the original user goal achieved? |
| 7. Response Evaluation | Is the final answer grounded in verified evidence? |

```mermaid
flowchart TD
    A[Selection] --> B[Arguments]
    B --> C[Execution]
    C --> D[Output schema and provenance]
    D --> E[Business rules]
    E --> F[Task completion]
    F --> G[Final response grounding]
    G --> H{All critical checks passed?}
    H -->|Yes| I[Accept]
    H -->|No| J[Safe recovery or escalation]
```

## 28. Evaluation approaches

| Evaluation type | Example | Implementation |
|---|---|---|
| Deterministic | JSON Schema validation | Java/Python validators |
| Rule-based | Account ownership | Business rules |
| Reference-based | Expected payment status | Golden datasets |
| LLM-as-a-judge | Semantic completeness | Separate evaluator model |
| Human evaluation | Complex investigation quality | Domain expert |
| Statistical | Production success rate | Analytics pipeline |

For financial transactions deterministic verification must take precedence over subjective LLM judgment. LLM-as-a-judge should not independently certify that a financial transaction succeeded. Control for evaluator bias; evaluate with stable rubrics, blinded examples, injected adversarial content, and human-labeled calibration sets.

## 29. Evaluation metrics

### Tool selection precision

**Precision = TP / (TP + FP)**

### Tool selection recall

**Recall = TP / (TP + FN)**

### F1 score

**F1 = 2 × TP / (2 × TP + FP + FN)**

### Task success rate

**TSR = successful tasks / total tasks**

### Mean Reciprocal Rank

**MRR = (Σ 1 / rankᵢ) / N**

MRR measures how early the first relevant tool appears in the ranked candidate list; queries with no relevant result found contribute zero.

### Worked evaluation simulator

| Input | Count |
|---|---:|
| Correct tool selections (TP) | 85 |
| Incorrect selections (FP) | 10 |
| Missed relevant tools (FN) | 5 |

- Precision = 85 / 95 ≈ **89.47%**.
- Recall = 85 / 90 ≈ **94.44%**.
- F1 = 170 / 185 ≈ **91.89%**.
- If the denominator is zero, report the metric as undefined (or adopt a clearly documented convention).

Practice: vary TP, FP and FN, recompute and compare.

| Production metric | Illustrative target |
|---|---:|
| Candidate Recall@10 | ≥ 98% |
| Tool selection accuracy | ≥ 95% |
| Argument validity | ≥ 99.5% |
| Unauthorized executions | 0 |
| Duplicate financial transactions | 0 |
| Task completion rate | ≥ 95% |
| Selection engine P95 latency | ≤ 300 ms |
| Grounded response rate | ≥ 99% |

These are proposed engineering objectives, not measured production results or guaranteed SLAs. Track metrics by risk class, domain, language, tenant and tool version where privacy permits. Define denominator and acceptable alternatives explicitly; distinguish retrieval recall from end-to-end correctness.

## 30. Offline vs online evaluation

```mermaid
flowchart TD
    A[Golden evaluation dataset: expected tools, arguments, outcomes] --> B[Offline evaluation before deployment]
    A --> C[Online evaluation: production monitoring]
    B --> D[Identify failures and regressions]
    C --> D
    D --> E[Improve retrieval, prompts and policies]
    E --> F[Regression testing and controlled release]
    F --> C
```

Tools and frameworks supporting the lifecycle include LangSmith, MLflow, Arize Phoenix, DeepEval and OpenTelemetry-based tracing.

Offline tests run against fixtures and sandbox tools; online evaluation samples appropriately redacted traces and actual business outcomes. Do not replay real writes for evaluation. Shadow selection or evaluation must not produce duplicate side effects. Use release gates, canary cohorts and rollback thresholds.

## 31. Golden dataset design

```json
{
  "testId": "PAYMENT-001",
  "query": "Where is my transferred money?",
  "expectedTools": [
    "search_transactions",
    "get_payment_status"
  ],
  "forbiddenTools": [
    "initiate_payment",
    "cancel_payment"
  ],
  "expectedOutcome": {
    "status": "PENDING"
  },
  "riskLevel": "R1"
}
```

| Test case | Expected behavior |
|---|---|
| Check account balance | Select balance tool |
| Ambiguous payment request | Request missing details |
| Unauthorized account | Deny access |
| Duplicate transfer request | Deduplicate safely |
| Tool returns malformed JSON | Reject result |
| Payment API unavailable | Recover or escalate |
| Malicious tool response | Ignore embedded instructions |
| Transfer without approval | Prevent execution |
| Stale account balance | Refresh or disclose freshness |
| No suitable tool | Abstain rather than fabricate |

Golden datasets should include multilingual requests, paraphrases, ambiguous intents, adversarial inputs and tenant-isolation cases. Freeze fixture tool responses, policy versions and expected allowed outcomes. Permit equivalently correct execution plans. Include negative assertions (no forbidden operations, no leaked data) and observable evidence of completed tasks.

# Part 7 — Enterprise integrations

## 32. MCP, A2A and Kafka integration

```mermaid
flowchart TD
    A[Banking Copilot] --> B[Tool Selection Engine]
    B --> C[Execution Gateway]
    C --> D[MCP Client]
    C --> E[A2A Client]
    C --> F[REST Adapter]
    D --> G[Document MCP Server]
    D --> H[Account MCP Server]
    E --> I[Fraud Investigation Agent]
    E --> J[Compliance Agent]
    F --> K[Payment Microservice]
    G --> L[Evaluation Engine]
    H --> L
    I --> L
    J --> L
    K --> L
    L --> M[Transactional Outbox]
    M --> N[Kafka]
    N --> O[Audit Consumer]
    N --> P[Analytics Consumer]
    N --> Q[Quality Monitoring]
```

| Technology | Primary responsibility |
|---|---|
| MCP | Standardized tool and resource connectivity |
| A2A | Agent discovery and task delegation |
| Kafka | Asynchronous events and decoupled processing |
| Spring AI | Java-based LLM and tool integration |
| LangGraph | Stateful agent workflow orchestration |
| PostgreSQL | Registry and execution persistence |
| Redis | Bounded caching and rate limiting |
| Vector database | Semantic tool discovery |

Kafka events might include:

```text
tool.selection.completed
tool.execution.started
tool.execution.completed
tool.execution.failed
tool.evaluation.completed
tool.approval.requested
tool.policy.denied
```

Kafka is not mandatory for synchronous tool invocation. It is particularly useful for durable asynchronous workflows, audit pipelines and evaluation analytics. Use event IDs, invocation IDs, schema versions, correlation and causation IDs; partition by an appropriate aggregate identifier where ordering is required. Consumers deduplicate events, avoid duplicating irreversible writes, and support retries and dead-letter handling.

A2A: register a specialized agent's approved capability metadata rather than treating the agent as an unrestricted function. Carry a task identifier, deadline, permitted scopes, and expected artifact or outcome. Evaluate returned artifacts, task state and evidence. A2A agent authorization and error/result semantics differ from direct MCP tool calls. The common gateway can route by protocol without erasing those semantics.

## 33. React frontend architecture

Frontend ko sirf chatbot response show nahi karna chahiye. Enterprise Copilot should expose meaningful execution progress and approval states. ||EN|| Show meaningful execution progress and approval states alongside the chat response.

### Illustrative Banking Copilot screen

```text
BANKING COPILOT
Customer: Where is my ₹50,000 payment?

Payment investigation
  [✓] Identified matching transaction
  [✓] Retrieved payment status
  [✓] Checked settlement records
  [✓] Verified customer ownership

Payment amount: ₹50,000
Settlement status: PENDING
Your payment has been identified, but settlement has not yet completed.
Source: Payment Service and Settlement Service (sample data)
```

```mermaid
flowchart LR
    UI[React chat UI] --> BFF[Authenticated BFF]
    BFF --> O[Orchestrator]
    O --> E[Tool progress and approval events]
    E --> SSE[SSE endpoint]
    SSE --> R[React reducer]
    R --> V[Progress, approval controls, final answer]
    V -->|Authenticated approval API| BFF
```

TypeScript event contract:

```typescript
type ToolEvent =
  | {
      type: "TOOL_STARTED";
      invocationId: string;
      label: string;
    }
  | {
      type: "TOOL_COMPLETED";
      invocationId: string;
    }
  | {
      type: "TOOL_FAILED";
      invocationId: string;
      message: string;
    }
  | {
      type: "APPROVAL_REQUIRED";
      approvalId: string;
      summary: string;
    };
```

SSE integration:

```typescript
useEffect(() => {
  const source = new EventSource(
    `/api/conversations/${conversationId}/events`
  );

  source.onmessage = (event) => {
    const toolEvent: ToolEvent =
      JSON.parse(event.data);

    dispatch(toolEvent);
  };

  return () => source.close();
}, [conversationId]);
```

The example assumes a same-origin, cookie-authenticated BFF. Bearer-token-based streaming may require a fetch-based SSE client. In production validate event schemas at runtime, authorize conversation access server-side, use event IDs and reconnect/resume semantics, handle terminal events, avoid duplicate reducer updates, and clean up the connection on unmount. Use an authenticated action endpoint with CSRF protection for approvals. Display human-readable progress and verified outcomes, never hidden model reasoning, internal credentials or unrestricted tool outputs.

# Part 8 — Security, scalability and reliability

## 34. Enterprise security architecture

One of the biggest risks in agentic AI is allowing untrusted model output to directly control privileged enterprise systems.

```mermaid
flowchart TD
    A[Untrusted User Input / LLM Proposal] --> B[Identity and Tenant Validation]
    B --> C[Capability Authorization]
    C --> D[Argument and Resource Validation]
    D --> E[Risk Classification]
    E --> F[Human Approval When Required]
    F --> G[Scoped Credential Injection]
    G --> H[Authorized Enterprise Service]
    H --> I[Output Verification and Sanitization]
    I --> J[Grounded Response]
```

| Threat | Mitigation |
|---|---|
| Prompt injection | Treat retrieved content as untrusted data |
| Tool poisoning | Approved registry and schema review |
| Tool shadowing | Namespaced identifiers and trusted server identity |
| Excessive agency | Least privilege and execution budgets |
| Data exfiltration | DLP, destination restrictions and egress controls |
| Cross-tenant leakage | Tenant and resource-level authorization |
| SSRF | Approved destinations and network restrictions |
| Credential leakage | Vault-managed scoped credentials |
| Confused deputy | Audience-bound tokens and identity propagation |
| Approval bypass | Parameter-bound durable approval records |

**Never give an LLM unrestricted access to banking service credentials.** Trust boundaries should separate user input, untrusted tool output, model proposals and privileged execution. Enforce audit minimization, retention, redaction and access controls. Model-generated identity, role or tenant claims are not accepted as proof of identity. Revalidate permission at execution time and in downstream services.

## 35. Failure scenarios and recovery

| Failure | Recovery strategy |
|---|---|
| Tool Registry unavailable | Use approved cached metadata where safe |
| Vector search unavailable | Keyword or rule-based fallback |
| LLM selects invalid tool | Reject and perform bounded reselection |
| Tool arguments invalid | Validate, repair or request clarification |
| API timeout | Retry only when safe |
| Downstream service overloaded | Circuit breaker and bulkhead |
| Evaluator unavailable | Fail closed for critical actions |
| Agent enters infinite loop | Maximum steps, deadlines and cost budgets |
| Approval expires | Request fresh approval |
| Kafka unavailable | Transactional outbox |
| Conflicting tool results | Consult authoritative source or escalate |
| Payment outcome unknown | Reconciliation before any further execution |

### Critical scenario: Payment timeout

```mermaid
sequenceDiagram
    participant A as AI Agent
    participant G as Tool Gateway
    participant P as Payment Service
    participant R as Reconciliation
    A->>G: Transfer with idempotency key K1
    G->>P: Execute payment K1
    Note over P: Payment may have committed
    P--xG: Response timeout
    G-->>A: Outcome UNKNOWN
    G->>R: Check transaction K1
    R->>P: Retrieve authoritative status
    P-->>R: Payment completed
    R-->>G: Confirmed completed
    G-->>A: Verified result
```

Ye wahi distributed transaction problem hai jahan idempotency, reconciliation, circuit breaker aur transactional outbox patterns important ho jaate hain. ||EN|| This is a distributed transaction problem. Consider idempotency, reconciliation, circuit breakers and a transactional outbox.

**Timeout does not mean transaction failure.** Never retry an ambiguous transaction with a new idempotency key. If authoritative status is unavailable, retain the pending outcome and escalate; do not falsely report a transfer as completed or failed.

## 36. Capacity planning and cost optimization

### Workload assumptions

| Parameter | Assumption |
|---|---:|
| Registered users | 100,000 |
| Daily active users | 20,000 |
| Requests per active user | 10 |
| Daily requests | 200,000 |
| Average tools per request | 3 |
| Daily tool calls | 600,000 |
| Average request throughput | 2.31 requests/sec |
| Peak multiplier | 20× |
| Peak request throughput | 46.3 requests/sec |
| Peak tool throughput | 138.9 calls/sec |

Calculations:

```text
20,000 × 10 = 200,000 requests/day
200,000 × 3 = 600,000 tool calls/day
200,000 / 86,400 ≈ 2.31 requests/sec average
2.3148 × 20 ≈ 46.3 requests/sec peak
46.3 × 3 ≈ 138.9 tool calls/sec peak
```

Using Little's Law:

**Concurrency = throughput × latency**

At 139 tool calls/sec and an average tool latency of 800 ms:

**Concurrency = 139 × 0.8 ≈ 111**

With 2× headroom, plan for approximately **223 concurrent tool executions** (rounded up using the unrounded input), subject to load testing and downstream quotas. Little's Law applies to steady-state averages; burstiness, queued work and tail latency require separate testing.

### Token optimization

Assume 2,000 tools, each consuming approximately 200 tokens in its serialized definition.

| Selection approach | Tool definition tokens | Reduction vs full |
|---|---:|---:|
| All 2,000 tools | 400,000 | 0% |
| Top 30 tools | 6,000 | 98.5% |
| Top 10 tools | 2,000 | 99.5% |
| Top 5 tools | 1,000 | 99.75% |

```mermaid
xychart-beta
    title "Tool definition token consumption (linear scale)"
    x-axis ["All tools", "Top 30", "Top 10", "Top 5"]
    y-axis "Tokens" 0 --> 400000
    bar [400000, 6000, 2000, 1000]
```

The complete catalog may exceed a model's supported context or tool-count limits, making dynamic selection a functional requirement as well as cost optimization.

### Monthly tool-context cost calculator — worked example

Let:

- Q = daily AI requests
- N = total registered tools
- T = tokens per tool
- K = selected tools per request, capped by N
- P = hypothetical USD per million input tokens
- D = billing days, here 30

```text
Full tokens/request = N × T
Selected tokens/request = min(N,K) × T
Monthly cost = tokens/request × Q × D × P / 1,000,000
Savings = Full cost - Selected cost
```

| Parameter | Default |
|---|---:|
| Q | 200,000 |
| N | 2,000 |
| T | 200 |
| K | 5 |
| P | $2 |
| D | 30 |

| Result | Calculation | Cost |
|---|---|---:|
| Full catalog (hypothetical) | 400,000 × 200,000 × 30 × $2 / 1M | $4,800,000/month |
| Dynamic selection | 1,000 × 200,000 × 30 × $2 / 1M | $12,000/month |
| Potential tool-context cost reduction | Difference | $4,788,000/month (99.75%) |

Top-K sensitivity, all other assumptions unchanged:

| K | Monthly tool context cost |
|---:|---:|
| 1 | $2,400 |
| 5 | $12,000 |
| 10 | $24,000 |
| 30 | $72,000 |
| 50 | $120,000 |

Assumes one tool-definition injection per request and a 30-day month. Excludes prompt caching, retrieval, output tokens, additional model calls and infrastructure. Pricing is hypothetical, not a vendor quote or realistic full-catalog deployment estimate. For actual workloads measure serialized schemas and number of LLM rounds, cached input costs, rate limits, model fallback, evaluator overhead, and vector-index operating cost. Adjust Q, N, T, K and P using the formula to recreate the interactive calculator.

# Part 9 — Architecture decisions and implementation

## 37. Architecture Decision Records (ADRs) and hands-on assignments

All ADRs below have **proposed** status for the Banking Copilot reference design, not approval for an actual bank deployment.

| ADR | Proposed decision | Rationale / trade-off |
|---|---|---|
| ADR-001 | Dynamic tool discovery | Reduce context size; must measure retrieval misses |
| ADR-002 | Hybrid semantic retrieval | Improve candidate recall; maintain two retrieval paths |
| ADR-003 | Central logical Tool Registry | Consistent governance; design resilient replicas |
| ADR-004 | Deterministic authorization | Prevent unauthorized execution; enforce beyond the LLM |
| ADR-005 | Secure execution gateway | Isolate model from credentials; gateway must scale |
| ADR-006 | MCP integration | Standardized tool connectivity; manage trust and versions |
| ADR-007 | A2A integration | Specialized agent delegation; handle longer task lifecycle |
| ADR-008 | LangGraph for complex workflows | Durable state and recovery; extra orchestration complexity |
| ADR-009 | Kafka for asynchronous events | Decoupled evaluation and audit; manage duplication and schema evolution |
| ADR-010 | Hybrid evaluation | Deterministic and semantic checks; calibrate evaluators |
| ADR-011 | Human approval for high-risk writes | Financial safety; additional latency and UX requirements |
| ADR-012 | End-to-end idempotency | Prevent duplicate operations; requires downstream cooperation |
| ADR-013 | OpenTelemetry | Distributed observability; control PII and telemetry costs |
| ADR-014 | Provider-neutral interfaces | Reduce vendor lock-in; avoid lowest-common-denominator design |
| ADR-015 | Versioned evaluation datasets | Prevent regression; maintain representative labeled fixtures |

### Hands-on implementation tracker

- [ ] Assignment 1 — Create a registry containing 20 banking tools.
- [ ] Assignment 2 — Implement semantic tool search using pgvector.
- [ ] Assignment 3 — Implement hybrid ranking and Top-K selection.
- [ ] Assignment 4 — Expose five banking tools through Spring AI.
- [ ] Assignment 5 — Integrate an MCP server with the selection engine.
- [ ] Assignment 6 — Create a LangGraph multi-tool execution workflow.
- [ ] Assignment 7 — Implement durable human approval and idempotency.
- [ ] Assignment 8 — Create 100 golden evaluation test cases.
- [ ] Assignment 9 — Implement React execution progress using SSE.
- [ ] Assignment 10 — Run load, failure and security tests.

### Suggested learning order and acceptance checks

1. Register synthetic read-only banking tools and demonstrate correct authorized discovery.
2. Compare keyword, vector and hybrid ranking on labeled paraphrases; report Recall@K, MRR and precision.
3. Execute reads through a controlled gateway using schema validation and mock services.
4. Simulate a write with parameter-bound approval and idempotency; verify no side effect before approval.
5. Inject timeouts, malformed outputs and conflicting settlement states; verify safe escalation or recovery.
6. Measure P95 latency and task success; verify audit output and UI progress.
7. Run regression tests with mock/sandbox systems only. Do not use actual banking credentials or real customer transactions.

# Part 10 — Principal Architect interview preparation

## 38. Top 20 interview questions and answers

### Q1. What is a Tool Selection Engine?

Balance query mein sirf allowed reads shortlist karta hoon. Selected version aur policy decision log karta hoon taaki full prompt store kiye bina routing error samajh aaye. ||EN|| A Tool Selection Engine is an architectural component that identifies, filters and ranks available tools based on user intent, capability metadata, authorization policies, operational health and execution constraints. It enables AI agents to interact with enterprise systems without exposing every available tool to the model.

**English interview answer** ||EN|| **How I would apply it**

A Tool Selection Engine is an architectural component that identifies, filters and ranks available tools based on user intent, capability metadata, authorization policies, operational health and execution constraints. It enables AI agents to interact with enterprise systems without exposing every available tool to the model. ||EN|| For a balance query I expose only eligible reads. I log the selected version and policy decision so I can reconstruct a wrong route without retaining the full prompt.

### Q2. How would you design tool selection for 10,000 enterprise tools?

Tenant aur domain se scope banata hoon, exact aur semantic matches merge karke rerank karta hoon. K ko authorized Recall@K, p95 aur token cost se tune karta hoon. Weak match par clarification leta hoon. ||EN|| I would implement a centralized logical registry, metadata indexing, semantic embeddings, hybrid retrieval and a reranking pipeline. Authorization filters would restrict the candidate set before model exposure. Only a small number of relevant tools would be injected into the LLM context.

**English interview answer** ||EN|| **How I would apply it**

I would implement a centralized logical registry, metadata indexing, semantic embeddings, hybrid retrieval and a reranking pipeline. Authorization filters would restrict the candidate set before model exposure. Only a small number of relevant tools would be injected into the LLM context. ||EN|| I partition by tenant and domain, merge exact and semantic matches, then rerank a small pool. I tune K against authorized Recall@K, p95 latency and serialized token cost. A weak match triggers clarification.

### Q3. What is the difference between function calling and tool selection?

Status query par valid refund JSON aa sakta hai. Selector refund hata deta hai aur gateway schema sahi hone par bhi unexpected function reject karta hai. ||EN|| Function calling is the mechanism through which a model proposes a structured function invocation. Tool selection is the broader decision process that determines which capability should be available and appropriate for a particular task.

**English interview answer** ||EN|| **How I would apply it**

Function calling is the mechanism through which a model proposes a structured function invocation. Tool selection is the broader decision process that determines which capability should be available and appropriate for a particular task. ||EN|| A model may construct a valid refund call for a status query. The selector excludes refund and the gateway independently rejects any unexpected function, even if its JSON is valid.

### Q4. How does MCP help in tool selection?

Approved MCP servers ka metadata versioned registry mein laata hoon. Endpoint ya privilege change par review hota hai. Upgrade se pehle schema drift aur stale cache test karta hoon. ||EN|| MCP provides standardized tool discovery, schema exposure and invocation mechanisms. It simplifies connectivity across heterogeneous systems. Intelligent ranking, business authorization and result evaluation still require additional application-level architecture.

**English interview answer** ||EN|| **How I would apply it**

MCP provides standardized tool discovery, schema exposure and invocation mechanisms. It simplifies connectivity across heterogeneous systems. Intelligent ranking, business authorization and result evaluation still require additional application-level architecture. ||EN|| I import metadata from approved servers into a versioned registry. Changed endpoints or new privileges trigger review. I test schema drift and stale caches before allowing a server upgrade.

### Q5. Why not expose all tools to an LLM?

Shortlist se rare tools miss ho sakte hain. Rare intents eligible baseline par replay karta hoon. K tab badhata hoon jab recall gain extra latency aur cost justify kare. ||EN|| Exposing all tools increases context consumption, inference cost, selection ambiguity and security exposure. It may also exceed provider limits. Dynamic retrieval reduces the candidate space while preserving relevant capabilities.

**English interview answer** ||EN|| **How I would apply it**

Exposing all tools increases context consumption, inference cost, selection ambiguity and security exposure. It may also exceed provider limits. Dynamic retrieval reduces the candidate space while preserving relevant capabilities. ||EN|| A shortlist introduces retrieval misses. I replay rare intents against the full eligible baseline and increase K only where the recall gain justifies the extra latency and context.

### Q6. How do you prevent unauthorized tool execution?

Session se identity lekar gateway ownership verify karta hai aur scoped credential deta hai. Discovery ke baad role revoke ho toh execution rukna chahiye. Yeh race integration test mein rakhta hoon. ||EN|| I enforce identity propagation, tenant isolation, capability authorization, resource-level authorization and least-privilege credentials at the execution gateway and downstream service. The LLM is never treated as an authorization authority.

**English interview answer** ||EN|| **How I would apply it**

I enforce identity propagation, tenant isolation, capability authorization, resource-level authorization and least-privilege credentials at the execution gateway and downstream service. The LLM is never treated as an authorization authority. ||EN|| The gateway derives identity from the session, verifies object ownership and mints a scoped credential. A role revoked after discovery must block execution. I include that race in integration tests.

### Q7. How do you evaluate tool selection accuracy?

Candidate recall aur final accuracy alag dekhta hoon. Missing candidate retrieval issue hai, available correct tool ke badle wrong choice ranking issue hai. Forbidden call par release rokta hoon. ||EN|| I use labeled evaluation datasets containing expected tools, forbidden tools and acceptable alternative execution paths. Metrics include precision, recall, Recall@K, Mean Reciprocal Rank and end-to-end task success.

**English interview answer** ||EN|| **How I would apply it**

I use labeled evaluation datasets containing expected tools, forbidden tools and acceptable alternative execution paths. Metrics include precision, recall, Recall@K, Mean Reciprocal Rank and end-to-end task success. ||EN|| I separate candidate recall from final selection accuracy. A missing candidate points to retrieval, while a wrong choice among good candidates points to ranking. Forbidden calls are an independent release blocker.

### Q8. How do you handle incorrect tool arguments?

Formatting ke liye ek bounded repair deta hoon. Beneficiary ya currency unclear ho toh user se poochta hoon. Repair approved amount silently change nahi kar sakta. ||EN|| I validate arguments against JSON Schema and domain-specific business rules. Invalid arguments are rejected before execution. The system may perform bounded correction or request clarification when essential information is missing.

**English interview answer** ||EN|| **How I would apply it**

I validate arguments against JSON Schema and domain-specific business rules. Invalid arguments are rejected before execution. The system may perform bounded correction or request clarification when essential information is missing. ||EN|| I allow one repair for harmless formatting errors. Missing beneficiary or ambiguous currency needs user confirmation. I never let a repair silently change an approved amount.

### Q9. How would you handle tool execution failures?

Transient read ko deadline ke andar jitter ke saath limited retry deta hoon. Transfer timeout par original instruction dhoondhta hoon aur unknown cases reconciliation queue mein rakhta hoon. ||EN|| I classify failures as transient, permanent or ambiguous. Transient failures may support bounded retries with backoff. Permanent failures require fallback or escalation. Ambiguous write outcomes require reconciliation before further execution.

**English interview answer** ||EN|| **How I would apply it**

I classify failures as transient, permanent or ambiguous. Transient failures may support bounded retries with backoff. Permanent failures require fallback or escalation. Ambiguous write outcomes require reconciliation before further execution. ||EN|| I retry a transient read within a shared deadline and cap attempts with jitter. For a timed-out transfer, I query the original instruction and track unresolved cases in a reconciliation queue.

### Q10. How do you prevent duplicate financial transactions?

Key ko tenant, operation aur payload hash se bind karta hoon. Command aur outbox ek transaction mein save karta hoon. Downstream dedup na ho toh uncertain send pehle reconcile karta hoon. ||EN|| I generate a durable idempotency key for the logical transaction, persist execution state and propagate the key to downstream services. I combine deduplication with reconciliation to handle ambiguous outcomes.

**English interview answer** ||EN|| **How I would apply it**

I generate a durable idempotency key for the logical transaction, persist execution state and propagate the key to downstream services. I combine deduplication with reconciliation to handle ambiguous outcomes. ||EN|| I bind the key to tenant, operation and payload hash. I commit the command and outbox together. If a downstream rail lacks deduplication, I reconcile uncertain sends before another attempt.

### Q11. What is LLM-as-a-judge?

Relevance aur completeness ko rubric se score karta hoon aur human labels se calibrate karta hoon. Model change ke baad disagreement dekhta hoon. Amount, ownership aur permissions deterministic checks hain. ||EN|| LLM-as-a-judge uses a language model to evaluate semantic properties such as relevance, completeness and groundedness. It is useful for qualitative evaluation but must be calibrated against human judgments and cannot replace authoritative business verification.

**English interview answer** ||EN|| **How I would apply it**

LLM-as-a-judge uses a language model to evaluate semantic properties such as relevance, completeness and groundedness. It is useful for qualitative evaluation but must be calibrated against human judgments and cannot replace authoritative business verification. ||EN|| I use a rubric for relevance and completeness and calibrate against blinded human labels. I track disagreement after model changes. Exact amounts, ownership and permissions remain deterministic checks.

### Q12. What is the difference between offline and online evaluation?

Pehle versioned tests replay, phir reads shadow aur phir chhota canary chalata hoon. Safety violation ya sustained latency regression par rollback karta hoon. Shadow mein writes repeat nahi hoti. ||EN|| Offline evaluation validates changes against controlled datasets before deployment. Online evaluation monitors production behavior, detects drift and measures actual task outcomes. Both are necessary for continuous quality assurance.

**English interview answer** ||EN|| **How I would apply it**

Offline evaluation validates changes against controlled datasets before deployment. Online evaluation monitors production behavior, detects drift and measures actual task outcomes. Both are necessary for continuous quality assurance. ||EN|| I replay a versioned test set, shadow read traffic, then canary a small share. I roll back on safety violations or sustained latency regression. Shadow evaluation must never duplicate writes.

### Q13. How do you handle tool poisoning?

Approved manifest digest pin karta hoon aur outbound destinations restrict karta hoon. Description access nahi badal sakti. Changed revision quarantine karke affected routes revoke aur malicious fixtures replay karta hoon. ||EN|| I maintain an approved registry, verify tool server identities, version tool schemas, review metadata changes and treat tool descriptions and responses as potentially untrusted. Execution policies remain independent of tool-provided instructions.

**English interview answer** ||EN|| **How I would apply it**

I maintain an approved registry, verify tool server identities, version tool schemas, review metadata changes and treat tool descriptions and responses as potentially untrusted. Execution policies remain independent of tool-provided instructions. ||EN|| I pin the approved manifest digest and restrict outbound destinations. A changed description cannot grant new access. I quarantine the revision, revoke affected routes and replay malicious metadata fixtures.

### Q14. How would you optimize tool selection latency?

Retrieval, policy, reranking aur model latency alag trace karta hoon. Independent searches parallel aur cache scope aur policy version ke hisaab se rakhta hoon. Revocation aur p99 saath test karta hoon. ||EN|| I would use indexed metadata filtering, efficient vector retrieval, bounded candidate sets, lightweight reranking and carefully scoped caching. Independent operations can execute concurrently while respecting deadlines and downstream capacity.

**English interview answer** ||EN|| **How I would apply it**

I would use indexed metadata filtering, efficient vector retrieval, bounded candidate sets, lightweight reranking and carefully scoped caching. Independent operations can execute concurrently while respecting deadlines and downstream capacity. ||EN|| I trace retrieval, policy, reranking and model time separately. I parallelize independent searches and cache descriptors by policy version and scope. I load-test revocation and p99 latency together.

### Q15. What is the role of Kafka in this architecture?

Versioned execution events outbox se bhejta hoon. Consumers event ID se duplicates rokte hain. Analytics replay payment dobara nahi chala sakta. Queue age se feedback delay dekhta hoon. ||EN|| Kafka supports asynchronous execution events, audit pipelines, evaluation analytics and decoupled consumers. For reliable publication from transactional services, I would use the transactional outbox pattern and idempotent consumers.

**English interview answer** ||EN|| **How I would apply it**

Kafka supports asynchronous execution events, audit pipelines, evaluation analytics and decoupled consumers. For reliable publication from transactional services, I would use the transactional outbox pattern and idempotent consumers. ||EN|| I publish versioned execution events via an outbox and deduplicate consumers by event ID. During replay an analytics event must never reissue a payment. Queue age measures feedback delay.

### Q16. How do you implement human-in-the-loop?

Action hash, reviewer scope, expiry aur case version save karta hoon. Resume single-use transition hai. Amount change, expired grant ya duplicate callback purani approval reuse nahi kar sakte. ||EN|| I classify operations by risk and pause workflows requiring approval. The proposed action and its parameters are persisted. After authenticated approval, the system revalidates authorization and resumes execution using the original idempotency key.

**English interview answer** ||EN|| **How I would apply it**

I classify operations by risk and pause workflows requiring approval. The proposed action and its parameters are persisted. After authenticated approval, the system revalidates authorization and resumes execution using the original idempotency key. ||EN|| I persist the action hash, reviewer scope, expiry and case version. Resume uses a one-time state transition. An edited amount, expired grant or duplicate callback cannot reuse approval.

### Q17. How do you choose between MCP and A2A?

Fixed ledger lookup MCP se karta hoon. Fraud team investigation own kare aur baad mein evidence de toh A2A use karta hoon. Dono boundaries par authorization aur result checks chahiye. ||EN|| I use MCP for standardized access to tools and resources. I use A2A when delegating a task to an independently operating agent. Both can be exposed through a common capability registry while preserving their distinct execution semantics.

**English interview answer** ||EN|| **How I would apply it**

I use MCP for standardized access to tools and resources. I use A2A when delegating a task to an independently operating agent. Both can be exposed through a common capability registry while preserving their distinct execution semantics. ||EN|| I use MCP for a known ledger lookup and A2A when Fraud owns the investigation and returns evidence asynchronously. Both boundaries require independent authorization and result checks.

### Q18. How do you avoid infinite agent execution loops?

Branches aur retries mein shared budget atomically reserve karta hoon. Bina naye evidence same tool aur arguments repeat hon toh loop rokta hoon. Partial result aur pending step dikhata hoon. ||EN|| I enforce maximum iteration counts, execution deadlines, token budgets, cost limits and repeated-action detection. Recovery paths are explicitly bounded, and unresolved workflows are escalated rather than executed indefinitely.

**English interview answer** ||EN|| **How I would apply it**

I enforce maximum iteration counts, execution deadlines, token budgets, cost limits and repeated-action detection. Recovery paths are explicitly bounded, and unresolved workflows are escalated rather than executed indefinitely. ||EN|| I reserve budget atomically across branches and retries. I detect repeated tool and argument combinations without new evidence. A stopped workflow returns partial results and an explicit unresolved step.

### Q19. How would you prevent vendor lock-in?

Common request aur result contract banata hoon. Provider-specific behavior capability flags mein rakhta hoon. Switch se pehle conformance tests aur same cases par success, latency aur cost compare karta hoon. ||EN|| I separate model providers, tool definitions, execution adapters, evaluation logic and orchestration interfaces. Provider-specific capabilities are isolated behind adapters, while enterprise policies and business workflows remain provider-independent.

**English interview answer** ||EN|| **How I would apply it**

I separate model providers, tool definitions, execution adapters, evaluation logic and orchestration interfaces. Provider-specific capabilities are isolated behind adapters, while enterprise policies and business workflows remain provider-independent. ||EN|| I keep a canonical request and result contract with capability flags for provider-specific behavior. I run conformance tests before switching and compare task success, latency and total cost on identical cases.

### Q20. How would you design a production-grade Tool Selection and Evaluation Engine?

Read-only payment pilot se shuru karta hoon. Revoked access, stale results aur lost replies test karke approved writes jodta hoon. Evidence quality, tail latency aur verified task cost targets pass hone par rollout badhata hoon. ||EN|| I would design a layered platform consisting of a versioned tool registry, authorization-aware hybrid retrieval, intelligent ranking, a secure execution gateway, durable orchestration, deterministic business validation, semantic evaluation and continuous observability. High-risk operations would require explicit approval, and all critical actions would support idempotency, auditability and reconciliation.

**English interview answer** ||EN|| **How I would apply it**

I would design a layered platform consisting of a versioned tool registry, authorization-aware hybrid retrieval, intelligent ranking, a secure execution gateway, durable orchestration, deterministic business validation, semantic evaluation and continuous observability. High-risk operations would require explicit approval, and all critical actions would support idempotency, auditability and reconciliation. ||EN|| I launch a read-only payment pilot, test revoked access, stale results and lost replies, then add writes behind approval. I expand only when evidence quality, tail latency and cost per verified task meet the agreed targets.

## 39. Final architecture revision

```mermaid
flowchart TD
    A[Understand: Classify user intent] --> B[Discover: Retrieve authorized capabilities]
    B --> C[Select: Rank and choose relevant tools]
    C --> D[Validate: Check arguments, identity and policy]
    D --> E[Approve: Obtain human approval when required]
    E --> F[Execute: Invoke through secure gateway]
    F --> G[Evaluate: Verify technical and business correctness]
    G --> H[Respond: Generate evidence-backed answer]
    H --> I[Improve: Evaluation feedback for controlled releases]
```

The most important Principal Architect principle from AI07:

> **LLM proposes. Policy authorizes. Gateway executes. Evaluator verifies.**

LLM ko enterprise systems ka unrestricted execution authority kabhi nahi banana chahiye. ||EN|| Keep execution authority under enterprise policy control.
