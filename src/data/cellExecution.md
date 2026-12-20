# V5.03 — Enterprise Cell-Based Execution Architecture

**Enterprise AI Platform V5 | Principal AI Solution Architect Masterclass**
**Lesson date:** 19 December 2026; saved 20 December 2026
**Status:** Proposed architecture, design only; not production-certified. No implementation or deployment.

Companion baselines: [V5.01 — Complete Enterprise Master HLD](./V5.01-Complete-Enterprise-Master-HLD.md) and [V5.02 — Centralized Control Plane Architecture](./V5.02-Centralized-Control-Plane-Architecture.md). All 45 sections of V5.03 are preserved here as portable learning notes. Interactive illustrations are converted to Mermaid diagrams, Markdown tables, formulas and checklists. The four gateway types, five domains, three proposed cells, six logical knowledge bases, five initial agents and 65 proposed ADRs remain unchanged. Examples, costs, SLOs, identities, test cases and deployment values are illustrative assumptions, not actual bank data, price quotations or validated results.

# Part A — Cell-Based Architecture Fundamentals

## 1. Banking story — Cell architecture ki zaroorat kyun hai?

Imagine karo aap large bank ke Principal AI Solution Architect ho. Five departments same enterprise AI platform use karte hain.

| Department | Primary use case |
|---|---|
| Compliance | Regulatory policies and audit |
| Risk | Risk assessment and exposure analysis |
| Protection | Fraud and security investigations |
| Customer Support | Customer queries and complaints |
| Customer Feedback | Sentiment and feedback analytics |

Suppose Feedback team large batch job start karti hai: thousands of documents process, many LLM requests, CPU/memory/token usage and database/search load. Shared execution environment mein Feedback workload Risk and Protection ko impact kar sakta hai. Protection urgent investigation kar rahi ho aur Feedback ne all shared capacity consume kar li ho — this is a noisy-neighbor problem.

Objective: high availability, failure isolation, department-level security, independent scaling, shared dependency isolation, safe DR and predictable cost.

**Solution: cell-based architecture**, backed by centralized governance.

## 2. Traditional shared architecture vs cell-based architecture

```mermaid
flowchart TB
    subgraph SHARED["Traditional shared architecture"]
        D1["Five departments"] --> S["One runtime: shared compute, RAG, MCP, LLM quota, state"]
        S --> F["Larger potential failure impact"]
    end
    subgraph CELLS["Cell-based architecture"]
        D2["Five departments"] --> A["Cell A: Risk + Compliance"]
        D2 --> B["Cell B: Protection"]
        D2 --> C["Cell C: Support + Feedback"]
        A --> A1["Own execution resources"]
        B --> B1["Own execution resources"]
        C --> C1["Own execution resources"]
    end
```

Traditional shared architecture mein individual services scale karte hain. Cell architecture complete workload execution boundary independently operate and scale karti hai. Bulkhead principle: limit failure scope to affected cells. AWS Well-Architected describes isolated workload instances for fault containment (see official references).

## 3. What exactly is an execution cell?

An independently managed, bounded execution environment:

- AI orchestrator
- RAG, MCP, LLM gateways
- Local authorization/policy evaluation
- Compute and resource quotas
- Conversation/workflow state
- Search indexes and caches
- Queues
- Workload identity
- Observability
- Recovery mechanisms

**Cell sirf Kubernetes namespace nahi hai.** Namespace groups resources; cell requires independently enforceable data, capacity, network, identities, configuration and dependency boundaries. Shared dependencies can still correlate failures.

## 4. Final V5 domain-to-cell mapping

| Cell | Domains and agents | Proposed security | Workload |
|---|---|---|---|
| A — Governance and Risk | Compliance Agent, Risk Agent | Restricted | Knowledge, policies, financial exposure, analytics |
| B — Protection | Protection Agent | Highly restricted | Investigations, fraud intelligence, controlled actions |
| C — Customer Operations | Support Agent, Feedback Agent | Classification-dependent | High-volume interactive and separate batch pools |

```mermaid
flowchart TB
    CP["Centralized Control Plane"]
    CP -. "Scoped config and leases" .-> A["Cell A: Compliance + Risk"]
    CP -. "Scoped config and leases" .-> B["Cell B: Protection"]
    CP -. "Scoped config and leases" .-> C["Cell C: Support + Feedback"]
    A --> AA["Two governed agents"]
    B --> AB["Protection agent"]
    C --> AC["Support + Feedback agents; interactive/batch isolation"]
```

Actual security classification, criticality and bank policy authoritative. Protection scope is assumed and must be confirmed. Existing Risk solution unnecessarily rebuild nahi karenge; assess and expose approved capabilities through Cell A interfaces.

## 5. Why three cells, not five?

| Approach | Advantages | Challenges |
|---|---|---|
| One shared cell | Lower fixed infrastructure | Larger blast radius |
| Three proposed cells | Balance isolation and cost | Within-cell domain isolation still necessary |
| Five dedicated cells | Stronger potential department isolation | Higher fixed cost and operational overhead |
| Multiple cells per domain | Large-scale partitioning | Advanced routing, state placement, migration |

Three initial cells are business-domain isolation cells, not an immutable final count. Future horizontal sharding possible. If Customer Support grows, split Cell C after evaluation.

```mermaid
flowchart LR
    C["Original Cell C"] --> C1["Cell C1: Customer Support"]
    C --> C2["Cell C2: Customer Feedback"]
    C1 --> S1["Support shard 01"]
    C1 --> S2["Support shard 02"]
```

Validate actual workload, data locality, business impact, isolation and cost before split.

# Part B — Complete High-Level Architecture

## 6. Enterprise Cell-Based Master HLD

V5.01 four gateways and V5.02 centralized Control Plane retained.

```mermaid
flowchart TB
    U["Five Banking Departments"] --> UI["React Enterprise AI Portal"]
    UI --> EDGE["DNS / WAF / Load Balancer"] --> API["G01 — Enterprise API Gateway"]
    API --> BFF["Spring Boot AI BFF"] --> AD["Input Security + Admission Control"] --> ROUTER["Domain and Cell Router"]
    subgraph MANAGEMENT["Centralized Control Plane — V5.02"]
        CP["Model, RAG, MCP, Agent and Policy Registries"] --> CFG["Signed Configuration Publisher"]
        QUOTA["Distributed Quota Coordinator"]
        CR["Cell Registry and Placement"]
    end
    subgraph A["CELL A — Risk + Compliance"]
        AP["Local Policy Enforcement"] --> AO["Spring AI / Approved Risk Runtime"]
        AO <--> AR["G02 RAG Gateway"] & AT["G03 MCP Gateway"] & AL["G04 LLM Gateway"]
        AO <--> AS[("Cell A State and Indexes")]
    end
    subgraph B["CELL B — Protection"]
        BP["Local Policy Enforcement"] --> BO["Python LangGraph"]
        BO <--> BR["G02 RAG"] & BT["G03 MCP"] & BL["G04 LLM"]
        BO <--> BS[("Cell B State and Indexes")]
    end
    subgraph C["CELL C — Support + Feedback"]
        CPOL["Local Policy Enforcement"] --> CO["Spring AI / Python Workers"]
        CO --> CQ["Separate Interactive and Batch Capacity"] --> CG["G02 RAG | G03 MCP | G04 LLM"]
        CO <--> CS[("Cell C State and Indexes")]
    end
    ROUTER --> AP & BP & CPOL
    CFG -. "Signed configuration" .-> AP & BP & CPOL
    QUOTA -. "Bounded quota leases" .-> AD & AP & BP & CPOL
    CR -. "Approved cell mapping" .-> ROUTER
    AO & BO & CO --> VERIFY["Response Verification and Output Policy"] --> RESPONSE["Authorized Answer via BFF"]
    AO <-.-> X["Governed Inter-Cell Interface"]
    BO <-.-> X
    CO <-.-> X
```

Routing arrows indicate alternatives, not three sequential hops. G02–G04 invoked only when needed. Configuration and management not mandatory synchronous inference hops.

| Gateway | Logical deployment count |
|---|---:|
| G01 Enterprise API | 1 |
| G02 RAG | 3 |
| G03 MCP | 3 |
| G04 LLM | 3 |
| **Total** | **10** |

Counts exclude HA replicas. Three G04 deployments with three replicas each = nine G04 replicas, not nine gateway types.

## 7. Complete single-cell reference architecture

```mermaid
flowchart TB
    IN["Authorized request from router"]
    subgraph CELL["Execution Cell Boundary"]
        IN --> ENTRY["Private Cell Entry"] --> AUTH["Identity and Policy Enforcement"]
        AUTH --> ADM["Local Admission Controller"] --> MAN["Execution Manifest Resolver"] --> ORCH["Workflow Orchestrator"]
        ORCH <--> RAG["G02 RAG"] & MCP["G03 MCP"] & LLM["G04 LLM"]
        RAG --> SEARCH[("Domain Search Index")]
        MCP --> TOOLS["Approved Business Tools"]
        LLM --> MODELS["Approved Model Endpoints"]
        ORCH <--> STATE[("PostgreSQL Workflow State")] & CACHE[("Scoped Cache")] & QUEUE["Durable Workflow Queue"]
        CFG["Local Signed Configuration"] --> MAN
        PDP["Local Policy Decision Engine"] --> AUTH
        QL["Local Quota Lease Manager"] --> ADM
        ORCH --> VERIFY["Verification and Response Release"] --> OUT["Cell Response"]
    end
    CTRL["Central Control Plane"] -.-> CFG & QL
    VERIFY -. "Sanitized telemetry" .-> OBS["Enterprise Observability"]
```

| Logical capability | Responsibility |
|---|---|
| Private entry | Approved entry routes |
| Identity validator | User and workload identity |
| Policy enforcement | Authorization and obligations |
| Admission controller | Capacity and concurrency |
| Manifest resolver | Approved execution versions |
| Orchestrator | Workflow planning/execution |
| RAG Gateway | Knowledge retrieval |
| MCP Gateway | Governed tools |
| LLM Gateway | Approved inference |
| State manager | Workflow/checkpoints |
| Cache manager | Scoped caching |
| Queue manager | Async capacity/recovery |
| Configuration agent | Signed snapshot activation |
| Quota manager | Local leases/reservations |
| Verification service | Answer/output checks |

15 capabilities do not imply 15 mandatory microservices.

## 8. Cell isolation dimensions

| Dimension | Required isolation |
|---|---|
| Compute | CPU, memory, pods, independent worker pools |
| Network | Private routing, default-deny, controlled egress |
| Data | Scoped databases, indexes, objects, caches |
| Identity | Distinct workloads, credentials, permissions |
| Capacity | Queues, concurrency, quota leases |
| Operational | Releases, incident containment, recovery |

Three namespaces using same unrestricted DB credentials, Redis keys, MCP identity and network do not equal isolated cells. Prove through negative security and fault injection tests.

## 9. Blast radius — Quantifying failure impact

Compare the simulated impact with these worked examples.

| Cell | Default traffic weight/share |
|---|---:|
| A | 30% |
| B | 20% |
| C | 50% |

If weights wA, wB, wC are positive, normalized share_i = w_i / (wA+wB+wC). For failed cell set F, impacted request share (%) = 100 × sum of normalized shares of F. Unaffected = 100 − impacted. If a mandatory shared entry point fails without an alternative, impact = 100% regardless of cell health.

| Failed cells | Impacted share | Unaffected share |
|---|---:|---:|
| None | 0% | 100% |
| A | 30% | 70% |
| B | 20% | 80% |
| C | 50% | 50% |
| A + B | 50% | 50% |
| A + C | 80% | 20% |
| B + C | 70% | 30% |
| All | 100% | 0% |
| Mandatory shared dependency (e.g., sole entry) | 100% | 0% |

```mermaid
pie showData
    title Cell C outage at default weights
    "Affected Cell C" : 50
    "Unaffected Cell A" : 30
    "Unaffected Cell B" : 20
```

Original inputs: each weight 5–100 (normalized), individual failed cell toggles and shared dependency toggle. Example alternate weights 40/35/25, B down → 35% affected. Assumes independent functioning, no authorized failover, no cross-cell dependency failures. Traffic share not business criticality: Protection may represent 20% volume but higher business impact.

## 10. Shared dependency architecture

| Dependency | Sharing recommendation | Remaining risk |
|---|---|---|
| G01 API Gateway | Common logical HA service | Entry outage |
| Enterprise IdP | Centrally governed | Authentication |
| Control Plane | Central logical authority | Config freshness/lease expiry |
| Model provider | Approved shared/dedicated pools | Correlated provider outage |
| PostgreSQL workflow state | Cell-specific | Local DB outage |
| Cache/Redis | Cell-specific | Recovery/counter durability |
| Search | Cell/domain-specific | Search capacity |
| Kafka | Shared only with validated isolation | Broker/cluster outage |
| DNS/network | Resilient common infrastructure | Region connectivity |
| Observability | Central aggregation/local buffer | Telemetry outage |
| CI/CD | Common tooling, stagger rollout | Bad global deploy |

Shared services not always cost-effective to duplicate. Identify actual mandatory dependencies and correlated failure scope; design safeguards.

# Part C — Routing and Execution

## 11. Intelligent Cell Routing Architecture

Cell router load balancer se zyada hai: correct data/workflow ownership and authorization boundary.

```mermaid
flowchart TD
    A["Authenticated request"] --> B["Validate domain entitlement"]
    B --> C["Identify intent and risk tier"] --> D["Resolve approved resource/workflow placement"]
    D --> E["Find eligible cell"] --> F["Check health, freshness and capacity"]
    F --> G{"Authorized healthy cell available?"}
    G -->|Yes| H["Route with immutable execution context"]
    G -->|No| I["Authorized fallback, abstention or escalation"]
```

Factors: authenticated permissions, domain, customer/resource ownership, classification, residency, approved workflow, health, capacity, policy/config freshness, approved recovery placement. LLM classification is a routing signal only; never authorization authority.

## 12. Sticky routing and cell affinity

Risk conversation started in A; subsequent requests cannot randomly use C, which does not own Risk state.

| Resource | Placement key |
|---|---|
| Domain | Domain ID |
| Conversation | Authorized owning cell + conversation ID |
| Workflow | Execution ID + owning cell |
| Customer shard | Approved customer/partition key |
| Batch job | Domain + workload partition |

Browser-provided cell ID never trusted. Trusted placement registry resolves owning cell. Future same-domain shards may use consistent hashing or explicit shard mapping; migration requires authoritative placement update and ownership fencing, not random rerouting.

## 13. Complete runtime sequence — Standard RAG request

```mermaid
sequenceDiagram
    participant U as React
    participant E as G01 API + BFF
    participant R as Cell Router
    participant C as Cell A
    participant P as Local Policy Engine
    participant Q as Local Quota Manager
    participant K as G02 RAG Gateway
    participant L as G04 LLM Gateway
    U->>E: Ask authorized Risk question
    E->>E: Authenticate and screen input
    E->>R: Resolve authorized placement
    R-->>E: Cell A and routing metadata
    E->>C: Request with delegated identity
    C->>P: Evaluate authorization
    P-->>C: Allow with obligations
    C->>Q: Reserve execution capacity
    Q-->>C: Reservation accepted
    C->>K: Retrieve permitted evidence
    K-->>C: Authorized evidence and citations
    C->>L: Generate within approved model budget
    L-->>C: Candidate response and usage
    C->>C: Verify claims and output policy
    C->>Q: Settle reservation
    C-->>E: Verified authorized answer
    E-->>U: Response / controlled SSE
```

No mandatory Control Plane call per request: local snapshots and leases from V5.02. Actual model-call reservation and settlement follow provider-specific quota rules.

## 14. Inter-cell communication

Support asks if a customer account has a restriction. C cannot directly query B's investigation DB.

```mermaid
sequenceDiagram
    participant U as Support Employee
    participant C as Cell C Support Agent
    participant G as Governed Inter-Cell Interface
    participant B as Cell B Protection Service
    participant M as Approved MCP Capability
    participant DB as Authoritative Business Service
    U->>C: Query restriction status
    C->>G: Scoped capability request
    G->>B: Delegated identity and authorized purpose
    B->>B: Validate caller, user, scope, resource
    B->>M: Authorized status enquiry
    M->>DB: Retrieve permitted status
    DB-->>M: Authoritative result
    M-->>B: Validated result
    B->>B: Field-level filtering and output policy
    B-->>G: Permitted status only
    G-->>C: Scoped response
    C-->>U: Authorized answer
```

```json
{
  "accountRestrictionStatus": "RESTRICTED",
  "customerSupportAction": "REFER_TO_AUTHORIZED_TEAM"
}
```

Protection notes, detailed fraud indicators and unrelated customer records not returned automatically. Interface requires workload identity, delegated user auth, audience/purpose, allowlisted capability, deadline, resource ownership, field filtering and audit/trace. A2A may support agent delegation; MCP exposes business tools. Neither protocol grants permissions by itself.

# Part D — Kubernetes and Physical Deployment

## 15. Physical cell isolation options

| Model | Cost | Isolation potential | Operational complexity |
|---|---|---|---|
| Namespaces shared cluster | Lower | Logical | Lower |
| Dedicated nodes per cell | Moderate | Stronger compute | Moderate |
| Dedicated clusters | Higher | Stronger cluster failure isolation | Higher |
| Dedicated cloud account/network | Higher | Stronger administrative boundary | Higher |
| Dedicated region | Highest | Geographic/region isolation | Highest |

Kubernetes namespace multi-tenancy needs additional controls and compatible CNI for NetworkPolicy enforcement. See official references.

Proposed starting topology:
- A: dedicated execution cluster or approved equivalent.
- B: stronger isolation, preferably dedicated cluster and restricted account where required.
- C: separate execution cluster or validated capacity-isolated runtime.
- Management: independent Control Plane deployment.

Three execution clusters proposed, not approved requirement. Existing enterprise runtime can be reused where equivalent isolation demonstrated.

## 16. Kubernetes deployment architecture

```mermaid
flowchart TB
    CP["Centralized Control Plane"]
    subgraph A["Execution Cluster A"]
        AN1["Namespace: compliance"]
        AN2["Namespace: risk"]
        AG["Namespace: cell-a-gateways"]
        AP["Namespace: platform-system"]
    end
    subgraph B["Restricted Execution Cluster B"]
        BN["Namespace: protection"]
        BG["Namespace: cell-b-gateways"]
        BP["Namespace: platform-system"]
    end
    subgraph C["Execution Cluster C"]
        CN1["Namespace: support-interactive"]
        CN2["Namespace: feedback-batch"]
        CG["Namespace: cell-c-gateways"]
        CSP["Namespace: platform-system"]
        CNQ["Dedicated batch node pool"]
        CN2 --> CNQ
    end
    CP -. "Scoped signed config" .-> AP & BP & CSP
    A --> DBA[("Cell A data stores")]
    B --> DBB[("Cell B data stores")]
    C --> DBC[("Cell C data stores")]
```

| Kubernetes resource | Use |
|---|---|
| Namespace | Workload management |
| Deployment | Stateless services and workers |
| Service | Private discovery |
| ServiceAccount | Workload identity |
| NetworkPolicy | Allowed traffic |
| ResourceQuota | Namespace capacity |
| LimitRange | Container requests/limits |
| HorizontalPodAutoscaler | Scaling |
| PodDisruptionBudget | Controlled voluntary disruptions |
| Topology spread constraints | Replica placement |
| PriorityClass | Scheduling priority |
| Secrets integration | Secure credential retrieval |

Managed PostgreSQL/search preferred where approved; stateful K8s possible with operational/recovery burden.

## 17. Kubernetes representative LLD — Workload configuration

Design-only YAML, not deployed or validated on a cluster.

### 17.1 Default-deny network policy

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny
  namespace: protection
spec:
  podSelector: {}
  policyTypes:
    - Ingress
    - Egress
```

Explicitly allow necessary approved ingress, DNS, G02/G03/G04, cell DB, identity, telemetry, controlled external egress. Test actual enforcement; default deny alone is not complete connectivity policy.

### 17.2 Namespace resource quota

```yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: feedback-compute-budget
  namespace: feedback-batch
spec:
  hard:
    requests.cpu: "24"
    requests.memory: "48Gi"
    limits.cpu: "48"
    limits.memory: "96Gi"
    pods: "40"
```

Illustrative values; determine via load tests. Quota CPU/memory not provider tokens, DB connections or network.

### 17.3 Pod disruption budget

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: protection-orchestrator-pdb
  namespace: protection
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: protection-orchestrator
```

PDB constrains eligible voluntary disruptions, not hardware/region outages or every disruption path.

### 17.4 Horizontal scaling

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: protection-orchestrator-hpa
  namespace: protection
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: protection-orchestrator
  minReplicas: 3
  maxReplicas: 12
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 65
```

CPU useful first signal; AI needs concurrency/queue age/model capacity as well. CPU utilization scaling needs resource requests and metrics. Custom metrics infrastructure may be required.

## 18. Multi-AZ deployment and availability

```mermaid
flowchart TB
    L["Cell B private regional load balancer"] --> A["AZ1: orchestrator, G02/G03/G04, local policy"]
    L --> B["AZ2: orchestrator, G02/G03/G04, local policy"]
    L --> C["AZ3: orchestrator, G02/G03/G04, local policy"]
    A & B & C <--> D[("Multi-AZ cell data services: PostgreSQL, search, cache, queues")]
```

If AZ1 unavailable, surviving zones need sufficient capacity. Three replicas alone not sufficient. Use topology spread, test N-1 compute, network and downstream capacity. See section 29 calculator.

# Part E — Execution Framework and Database LLD

## 19. Java Spring Boot execution architecture

```mermaid
flowchart TB
    API["Spring Boot Cell API"] --> AUTH["Trusted Execution Context"] --> ADM["Policy and Admission Service"] --> ORCH["Java Workflow Orchestrator"]
    ORCH --> RAG["RAG Gateway Client"] --> G2["G02"]
    ORCH --> MCP["MCP Gateway Client"] --> G3["G03"]
    ORCH --> LLM["LLM Gateway Client"] --> G4["G04"]
    ORCH --> STATE["Workflow State Repository"] --> DB[("Cell PostgreSQL")]
```

Package structure:

```text
enterprise-ai-execution-cell/
├── api/
├── identity/
├── authorization/
├── admission/
├── orchestration/
├── configuration/
├── rag-client/
├── mcp-client/
├── llm-client/
├── workflow-state/
├── memory/
├── verification/
├── streaming/
├── reconciliation/
└── observability/
```

Reuse common libraries, but don't force simultaneous upgrades across cells.

```java
public record ExecutionContext(
    UUID executionId,
    String authenticatedUserId,
    String workloadIdentity,
    String domainId,
    String cellId,
    long configVersion,
    Instant deadline
) {}

@Service
public class CellAdmissionService {
    private final CellIdentity cellIdentity;
    private final LocalPolicyEngine policyEngine;
    private final ConfigurationResolver resolver;
    private final LocalCapacityManager capacityManager;

    public AdmissionResult admit(
        ExecutionContext context, ExecutionCommand command) {
        cellIdentity.requireLocalCell(context.cellId());
        ExecutionManifest manifest = resolver.resolve(context, command);
        policyEngine.requireAuthorized(context, manifest);
        validateDeadline(context.deadline());
        CapacityReservation reservation = capacityManager.reserve(
            context.executionId(), command.estimatedResourceUsage());
        return new AdmissionResult(manifest, reservation);
    }
}
```

Server trusted identity and approved placement constructs context. Browser cell ID not authorization. Representative code only; constructors, reservation release, cancellation, concurrent admission, durable state and uncertain usage reconciliation abbreviated.

## 20. Spring AI execution flow

```mermaid
flowchart LR
    A["Authorized Execution"] --> B["Spring AI ChatClient"] --> C["Approved Advisor Chain"] --> D["Cell-local G04 Adapter"] --> E["Approved Model"]
    C <--> R["G02 Authorized Retrieval"]
    C <--> T["G03 Controlled Tool Call"]
```

Spring AI supports advisors, prompts, structured outputs and tool integration; policy enforcement explicit, not framework magic.

```java
@Service
public class ComplianceAnswerService {
    private final ChatClient governedChatClient;
    private final ApprovedRetrievalService retrievalService;
    private final ExecutionGuard executionGuard;
    private final ResponseVerifier verifier;

    public VerifiedAnswer answer(ExecutionContext context, String question) {
        executionGuard.requireAllowed(context);
        EvidenceBundle evidence = retrievalService.retrieve(context, question);
        String candidate = governedChatClient.prompt()
            .system("Answer using authorized evidence. Do not invent unsupported facts.")
            .user(buildEvidencePrompt(question, evidence))
            .call()
            .content();
        return verifier.verify(context, candidate, evidence);
    }
}
```

governedChatClient uses cell-specific G04 adapter. No agent raw provider credentials or unrestricted ChatModel fallback; bounded steps/budget, G03 policy per call, untrusted evidence, risk-tier verification. Code illustrative, not compiled.

## 21. Python LangGraph execution architecture

Protection retrieves authorized investigation evidence, analyzes, proposes action, waits for approval, reauthorizes, executes, reconciles.

```mermaid
flowchart TD
    S["START"] --> A["Validate identity and budget"] --> B["Retrieve authorized evidence"] --> C["Analyze"] --> D{"Consequential action?"}
    D -->|No| I["Verify response"] --> Z["END"]
    D -->|Yes| E["Human approval"] --> F{"Fresh approval and auth valid?"}
    F -->|Yes| G["Execute via MCP"] --> H["Reconcile"] --> I
    F -->|No| X["Abstain / reject / escalate"] --> Z
```

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import interrupt

class InvestigationState(TypedDict, total=False):
    execution_id: str
    cell_id: str
    manifest_version: int
    evidence_ref: str
    proposal_id: str
    proposal_hash: str
    approval_ref: str
    outcome: str

def request_approval(state: InvestigationState):
    result = interrupt({
        "proposal_id": state["proposal_id"],
        "proposal_hash": state["proposal_hash"],
        "message": "Authorized human review required"
    })
    return {"approval_ref": result["approval_ref"]}

def execute_approved_action(state: InvestigationState):
    verify_current_authorization(state)
    verify_durable_approval(state)
    check_execution_budget(state)
    outcome = governed_mcp_client.execute(
        proposal_id=state["proposal_id"],
        idempotency_key=state["execution_id"] + ":" + state["proposal_id"]
    )
    return {"outcome": outcome.status}
```

Graph/wiring and enterprise ports abbreviated. LangGraph checkpoint and interrupt support resume but not exactly-once external effect. Node restarts/replays require idempotency; approval reference checked against trusted durable record, approver identity, exact proposal hash, expiry, current permissions, revocation, deadline/budget. Never trust arbitrary client boolean.

## 22. Durable workflow state architecture

```mermaid
stateDiagram-v2
    [*] --> ACCEPTED
    ACCEPTED --> RUNNING
    RUNNING --> WAITING_APPROVAL
    WAITING_APPROVAL --> RUNNING: Reauthorized resume
    RUNNING --> RECONCILING: Unknown external outcome
    RECONCILING --> RUNNING: Safe continuation
    RECONCILING --> MANUAL_REVIEW: Unresolved
    RUNNING --> SUCCEEDED
    RUNNING --> FAILED
    WAITING_APPROVAL --> EXPIRED
    RUNNING --> CANCEL_REQUESTED
    CANCEL_REQUESTED --> RECONCILING: Unknown side effect
    CANCEL_REQUESTED --> CANCELLED: No outstanding side effect
```

One authoritative owning cell. Local healthy worker may resume; cross-region requires fenced authority. Invariants: unique execution, idempotency key bound to payload, minimize sensitive checkpoint, reject stale worker commit, track consequential actions, no blind retry or false failure for unknown outcome.

## 23. Cell data isolation and database architecture

CP PostgreSQL management metadata; cell PostgreSQL runtime state.

```mermaid
flowchart TB
    CP[("Control Plane: registries/config")]
    subgraph A["Cell A"]
        A1[("Workflow state")]
        A2[("Compliance index")]
        A3[("Risk index")]
        A4[("Scoped cache")]
    end
    subgraph B["Cell B"]
        B1[("Restricted workflow state")]
        B2[("Protection index")]
        B3[("Restricted cache")]
    end
    subgraph C["Cell C"]
        C1[("Workflow state")]
        C2[("Support index")]
        C3[("Feedback index")]
        C4[("Scoped cache")]
    end
    CP -. "Approved config only" .-> A & B & C
```

| KB | Placement |
|---|---|
| Enterprise | Approved shared interface/controlled replication |
| Compliance | A |
| Risk | A |
| Protection | B |
| Support | C |
| Feedback | C |

Within same cell domain ACL remains essential.

| Isolation option | Appropriate context |
|---|---|
| Tables/schemas | Lower-risk approved shared infra |
| Separate DB and roles | Stronger domain separation |
| Separate instances/clusters | Failure/admin isolation |
| Separate account and keys | Highly restricted |

Cell B stronger physical boundary proposed.

## 24. Representative PostgreSQL database schemas

### 24.1 Conversation ownership
```sql
CREATE TABLE conversation (
    conversation_id UUID PRIMARY KEY,
    cell_id TEXT NOT NULL,
    domain_id TEXT NOT NULL,
    owner_subject TEXT NOT NULL,
    data_classification TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (conversation_id, domain_id, cell_id)
);
```

### 24.2 Execution state
```sql
CREATE TABLE workflow_execution (
    execution_id UUID PRIMARY KEY,
    conversation_id UUID,
    cell_id TEXT NOT NULL,
    domain_id TEXT NOT NULL,
    request_key TEXT NOT NULL,
    request_hash TEXT NOT NULL,
    requested_by TEXT NOT NULL,
    workflow_revision BIGINT NOT NULL,
    config_version BIGINT NOT NULL,
    manifest JSONB NOT NULL,
    state TEXT NOT NULL,
    deadline_at TIMESTAMPTZ NOT NULL,
    owner_epoch BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    FOREIGN KEY (conversation_id, domain_id, cell_id)
        REFERENCES conversation(conversation_id, domain_id, cell_id),
    UNIQUE (domain_id, requested_by, request_key)
);
```
Composite FK protects conversation ownership; DB write roles enforce fixed cell.

### 24.3 Workflow checkpoint
```sql
CREATE TABLE workflow_checkpoint (
    execution_id UUID NOT NULL REFERENCES workflow_execution(execution_id),
    checkpoint_seq BIGINT NOT NULL,
    owner_epoch BIGINT NOT NULL,
    state_ref TEXT NOT NULL,
    state_digest TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (execution_id, checkpoint_seq)
);
```
Protected object reference for large state; not a replacement for framework-native LangGraph persistence.

### 24.4 MCP operation ledger
```sql
CREATE TABLE tool_operation (
    operation_id UUID PRIMARY KEY,
    execution_id UUID NOT NULL REFERENCES workflow_execution(execution_id),
    tool_id TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    request_hash TEXT NOT NULL,
    status TEXT NOT NULL,
    external_operation_ref TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (tool_id, idempotency_key)
);
```

### 24.5 Human approval
```sql
CREATE TABLE action_approval (
    approval_id UUID PRIMARY KEY,
    execution_id UUID NOT NULL REFERENCES workflow_execution(execution_id),
    proposal_hash TEXT NOT NULL,
    approved_by TEXT NOT NULL,
    decision TEXT NOT NULL,
    approved_at TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    CHECK (expires_at > approved_at),
    CHECK (decision IN ('APPROVED', 'REJECTED'))
);
```
Service validates separation of duties, role, exact proposal and freshness.

### 24.6 Cell usage ledger
```sql
CREATE TABLE execution_usage (
    usage_id UUID PRIMARY KEY,
    execution_id UUID NOT NULL REFERENCES workflow_execution(execution_id),
    lease_id TEXT NOT NULL,
    model_alias TEXT NOT NULL,
    operation_key TEXT NOT NULL,
    input_tokens BIGINT NOT NULL,
    output_tokens BIGINT NOT NULL,
    estimated_cost_micros BIGINT NOT NULL,
    currency CHAR(3) NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (execution_id, operation_key),
    CHECK (input_tokens >= 0),
    CHECK (output_tokens >= 0),
    CHECK (estimated_cost_micros >= 0)
);
```

Provider invoice and quota accounting separately reconcile. Distinct DB identities, least privilege, domain/resource authorization, RLS where appropriate, restricted migrations, scoped encryption and audit/retention. SQL is design only, not applied.

## 25. Cell API contracts

| Method | Public endpoint | Purpose |
|---|---|---|
| POST | /v1/ai/executions | Start |
| GET | /v1/ai/executions/{id} | Status |
| GET | /v1/ai/executions/{id}/events | SSE |
| POST | /v1/ai/executions/{id}/cancel | Cancellation |
| POST | /v1/ai/executions/{id}/approval | Reviewed decision |
| POST | /v1/ai/executions/{id}/feedback | Feedback |

```http
POST /v1/ai/executions
Authorization: Bearer <user-access-token>
Idempotency-Key: request-123
Content-Type: application/json
```
```json
{
  "domainId": "COMPLIANCE",
  "conversationId": "conversation-123",
  "message": "Summarize applicable policy requirements",
  "mode": "STANDARD_RAG"
}
```
```json
{
  "executionId": "execution-456",
  "status": "ACCEPTED",
  "eventsUrl": "/v1/ai/executions/execution-456/events"
}
```

IDs simplified, use actual UUIDs with SQL. Server validates requested mode, chooses approved strategy.

| Method | Internal endpoint |
|---|---|
| POST | /internal/v1/executions |
| POST | /internal/v1/retrieval/search |
| POST | /internal/v1/tools/invoke |
| POST | /internal/v1/inference |
| POST | /internal/v1/delegations |
| GET | /internal/v1/operations/{id} |

mTLS and workload auth, delegated identity, resource authorization at destination.

## 26. Kafka events and asynchronous execution

```mermaid
flowchart LR
    A["Cell workflow state"] --> B[("Transaction + outbox")] --> C["Relay"] --> K["Cell-scoped Kafka events"]
    K --> W["Workers"] & E["Audit/evaluation"] & R["Reconciliation"]
    W --> A
```

| Event | Partition key |
|---|---|
| EXECUTION_ACCEPTED | Execution ID |
| EXECUTION_STARTED | Execution ID |
| APPROVAL_REQUESTED | Execution ID |
| APPROVAL_DECIDED | Execution ID |
| TOOL_OPERATION_UNKNOWN | Operation ID |
| EXECUTION_COMPLETED | Execution ID |
| EXECUTION_FAILED | Execution ID |
| USAGE_RECORDED | Lease/execution ID |
| BATCH_JOB_ACCEPTED | Job ID |

```json
{
  "eventId":"event-001",
  "eventType":"EXECUTION_COMPLETED",
  "schemaVersion":1,
  "cellId":"CELL_A",
  "domainId":"COMPLIANCE",
  "executionId":"execution-456",
  "sequence":8,
  "payload":{
    "status":"SUCCEEDED",
    "configVersion":43,
    "resultRef":"authorized-result-reference"
  }
}
```
No unnecessary raw records/prompts/tool responses. Topic ACLs, quotas and shared blast radius validate. Partitioning is not security isolation. Consumers idempotent.

# Part F — Frontend and Streaming

## 27. React Enterprise AI Portal

User selects authorized domain; backend resolves cell. Illustrative UI converted:

| Workspace | Placement |
|---|---|
| Compliance | Cell A |
| Risk | Cell A |
| Protection | Cell B |
| Customer Support | Cell C |
| Customer Feedback | Cell C |

Example Compliance workspace: available; prompt "Summarize approved onboarding policy for enterprise customers"; verified response with authorized citations.

```mermaid
flowchart TB
    UI["React portal"] --> NAV["Authorized domain navigation"]
    NAV --> CHAT["Conversation, citations and status"]
    NAV --> APPROVAL["Exact proposal approval"]
    CHAT & APPROVAL --> BFF["Spring Boot BFF: stable execution API"]
    BFF --> R["Authorized cell router"]
```

| Feature | Design |
|---|---|
| Navigation | React Router, authorized domain catalog |
| Execution tracking | Execution ID |
| Server state | TanStack Query or equivalent |
| Streaming | SSE via BFF |
| Cancellation | Authorized endpoint |
| Approval | Exact proposal review |
| Errors | Domain-specific degradation |
| Visualization | Citations and structured results |

Cell ID normally operational metadata, not user-facing.

```mermaid
sequenceDiagram
    participant R as React
    participant B as Spring Boot BFF
    participant C as Owning Cell
    R->>B: Start execution
    B->>C: Authorized request
    C-->>B: Execution ID
    B-->>R: Execution ID
    R->>B: Subscribe SSE
    B->>C: Subscribe authorized events
    C-->>B: Status
    B-->>R: Status
    Note over R,B: Network disconnect
    R->>B: Reconnect with event cursor
    B->>C: Reauthorize and replay permitted events
    C-->>B: Replay
    B-->>R: Resume
```
Reconnect not new inference. Authorized sequence/cursor; release only content satisfying output controls.

# Part G — Scalability and Capacity Engineering

## 28. Enterprise workload assumptions — 100,000 users

| Parameter | V5.01 value |
|---|---:|
| Registered users | 100,000 |
| DAU | 30,000 |
| Queries/active user/day | 10 |
| Daily requests | 300,000 |
| Active hours | 10 |
| Peak multiplier | 5x |
| Peak RPS | 41.67 |
| Mean LLM calls/request | 2 |
| Peak model calls/sec | 83.33 |
| Mean input tokens/call | 4000 |
| Mean output tokens/call | 600 |
| Peak raw TPM | 23M |
| Monthly requests (22 days) | 6.6M |

| Cell | Traffic share | Peak RPS | LLM calls/sec | Raw TPM |
|---|---:|---:|---:|---:|
| A | 30% | 12.50 | 25.00 | 6.9M |
| B | 20% | 8.33 | 16.67 | 4.6M |
| C | 50% | 20.83 | 41.67 | 11.5M |
| Total | 100% | 41.67 | 83.33 | 23M |

Assumes homogeneous average tokens/calls per request; real domains differ. RPS = daily /(hours×3600) × peak factor. Raw TPM = RPS × calls × (input + output) × 60.

Little's Law L = arrival rate × mean duration for steady state. At sustained illustrative peak and mean 8s:
| Cell | Mean in-flight |
|---|---:|
| A | 100 |
| B | 66.67 |
| C | 166.67 |
| Total | 333.33 |

Mean, not required maximum slots or burst/tail guarantee.

## 29. Portable Kubernetes replica sizing calculator

Inputs R = peak RPS; W = mean seconds; C = tested concurrency per pod; u = target utilization fraction; Z = zones (2 or 3).
- In-flight L = R × W.
- Effective pod capacity = C × u.
- Minimum pods = ceil(L/(C×u)).
- Evenly distributed one-AZ-resilient warm pods = Z × ceil(minimum pods/(Z−1)).
- Surviving pods = (Z−1) × ceil(minimum pods/(Z−1)).

| RPS | Duration | Pod concurrency | Utilization | AZs | Mean in-flight | Min pods | HA pods |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 21 | 8 | 25 | 70% | 3 | 168 | 10 | 15 |
| 21 | 8 | 25 | 70% | 2 | 168 | 10 | 20 |
| 12.5 | 8 | 25 | 70% | 3 | 100 | 6 | 9 |
| 8.33 | 8 | 25 | 70% | 3 | 66.64 | 4 | 6 |
| 40 | 10 | 25 | 70% | 3 | 400 | 23 | 36 |

```mermaid
flowchart TB
    A["Cell C: 15 warm pods"] --> Z1["AZ1: 5"]
    A --> Z2["AZ2: 5"]
    A --> Z3["AZ3: 5"]
    Z1 -. "One AZ loss" .-> X["10 surviving pods"]
    Z2 --> X
    Z3 --> X
```
Default calculator input 21 RPS, 8s, 25 concurrency, 70%, 3 AZs. Original ranges RPS 5–200, duration 1–30, concurrency 5–100, utilization 40–90%. This covers only orchestrator and assumes tested capacity, even distribution and healthy dependent quota/database/network. Validate load and fault tests.

## 30. AI-aware autoscaling

| Component | Scaling signal |
|---|---|
| BFF | Active SSE, RPS |
| Orchestrator | Active workflows, queue age |
| RAG gateway | Retrieval concurrency/search latency |
| MCP gateway | Active downstream calls |
| LLM gateway | Active reservations, token demand |
| Ingestion | Queue age/Kafka lag |
| Evaluation | Backlog and SLA |
| Feedback | Batch age, available capacity |

```mermaid
flowchart TD
    M["Collect metrics"] --> P["Predict compute need"] --> Q{"Approved downstream capacity available?"}
    Q -->|Yes| S["Scale replicas"] --> V["Validate dependency health"]
    Q -->|No| B["Backpressure / shed lower priority"] --> V
    V --> M
```
Remote inference wait can lead low CPU despite high concurrency and latency. Scale actual bottleneck, not just containers.

## 31. Cell-specific quota leasing

V5.02 24M illustrative quota TPM with 10% reserve gives 21.6M normal allocation; V5.01 23M raw demand. Also imbalance:

| Cell | V5.02 allocation | V5.03 demand |
|---|---:|---:|
| A | 8.64M | 6.9M |
| B | 7.56M | 4.6M |
| C | 5.4M | 11.5M |

Cell C overloaded even if A/B idle. Minimum guarantee by critical workload, borrow only uncommitted capacity, central reserve, separate batch budget, provider accounting, no reuse uncertain commitments.

Illustrative increased 30M pool, 10% reserve:

| A | B | C | Reserve | Total |
|---:|---:|---:|---:|---:|
| 8M | 6M | 13M | 3M | 30M |

Raw tokens not necessarily provider quota units. Validate contracted limits and provider accounting.

# Part H — Security, Resilience and Disaster Recovery

## 32. Complete cell security architecture

```mermaid
flowchart TB
    U["Authenticated user"] --> E["G01 / WAF"] --> B["BFF"] --> I["Audience-bound delegated identity"] --> C["Authorized cell entry"] --> P["Local decision/enforcement"] --> W["Bounded agent"] --> G["RAG / MCP / LLM gateways"] --> R["Authoritative resource authorization"] --> O["Output DLP and verification"]
```

| Threat | Required mitigation |
|---|---|
| Unauthorized domain | RBAC/ABAC + resource permission |
| Unauthorized agent tool | Registry allowlist/G03 enforcement |
| RAG injection | Untrusted evidence and action controls |
| A attempts B DB | Network/identity restrictions |
| Compromised identity | Short-lived scoped credential |
| Model data exfiltration | Approved endpoints/classification egress |
| Cache leakage | Domain/resource/ACL/version-aware cache |
| Batch overload | Independent capacity/queues |
| Cross-cell impersonation | Audience-bound delegation |
| Unsafe output | Verification/DLP/release |

Residency: approved processing, storage, backup and inference destination, provider retention, cross-region replication approval and contractual policy. Failure never authorizes unapproved jurisdiction or infrastructure.

## 33. Resilience failure scenarios

Portable simulator:

| Scenario | Expected recovery | Must not happen |
|---|---|---|
| Orchestrator pod crash | Same cell checkpoint, fence old worker, reconcile | Duplicate consequential action |
| One AZ fails | Healthy zones with enough resources | Assume pod count guarantees HA |
| LLM provider unavailable | Circuit breaker, approved fallback/abstain | Restricted data sent to unapproved model |
| Vector search unavailable | Current authorized alternative or abstain | Fabricated policy/financial facts |
| MCP write timeout | UNKNOWN; authoritative status query | Blind retry |
| CP outage | Valid snapshots/leases for eligible work | Stale policy/unlimited capacity |
| Protection B down | A/C healthy if dependencies healthy; approved B recovery | Move investigations to C |
| Region unavailable | Fenced DR; validate data/quota/policy | Split-brain/unapproved movement |

| Failure pattern | Response |
|---|---|
| Transient safe read | Bounded retry |
| Slow inference | Timeout/circuit breaker |
| Overloaded cell | Backpressure/load shedding |
| Pod failure | Durable recovery |
| DB primary failed | Controlled failover |
| Unknown write | Reconciliation |
| Poison message | Quarantine/DLQ |
| Bad release | Canary rollback |
| Leakage risk | Fail closed |
| Shared dependency | Bulkhead/approved degradation |

## 34. Transactional tool execution and reconciliation

```mermaid
sequenceDiagram
    participant A as LangGraph Agent
    participant L as Cell Operation Ledger
    participant M as G03 MCP
    participant B as Authoritative Business Service
    A->>L: Persist authorized operation intent
    A->>M: Execute with idempotency key
    M->>B: Authorized business operation
    B->>B: Commit action and operation record
    Note over B,M: Response lost
    M-->>A: UNKNOWN
    A->>L: RECONCILING
    A->>B: Governed operation status enquiry
    B-->>A: Confirm committed
    A->>L: Confirm success
```
Agent timeout not proof business failed; MCP timeout not rollback; Kafka retry not exactly-once. Business API authoritative idempotency/status.

## 35. Disaster Recovery Architecture

```mermaid
flowchart TB
    G["Regional traffic router"]
    subgraph P["Approved primary region"]
        A["Cell A primary"] --> PA[("A state")]
        B["Cell B primary"] --> PB[("B restricted state")]
        C["Cell C primary"] --> PC[("C state")]
    end
    subgraph R["Approved recovery region"]
        DA["Cell A recovery"] --> RA[("A recovered state")]
        DB["Cell B restricted recovery"] --> RB[("B recovered state")]
        DC["Cell C recovery"] --> RC[("C recovered state")]
    end
    G --> A & B & C
    G -. "Controlled failover" .-> DA & DB & DC
    PA -. "Authorized replication" .-> RA
    PB -. "Authorized replication" .-> RB
    PC -. "Authorized replication" .-> RC
    F["Fenced recovery authority"] --> G
```

Preserve distinct cell identities, policy, state and placement. AZ failure, cell failure and regional disaster are different.

| Strategy | Cost tendency | Recovery |
|---|---|---|
| Backup/restore | Lower | Longer recovery |
| Pilot light | Moderate | Core data ready/runtime starts during recovery |
| Warm standby | Higher | Operational lower-capacity stack |
| Active-active | Highest | Distributed consistency/authority complexity |

Risk-based warm standby critical workloads; backup/restore only where business allows. No unrestricted active-active writes.

| Workload | Candidate RTO | Candidate RPO |
|---|---:|---:|
| Critical Protection | 15 min | 1 min or stronger |
| Risk/Compliance | 30 min | 5 min |
| Support | 30 min | 5 min |
| Lower-priority Feedback batch | Business impact dependent | Business impact dependent |

Protection refinement proposed, not change to general V5.01 30 min/5 min. Consequential actions, quota and authorization may require stronger recovery controls: reconcile and fence uncertainty.

## 36. Safe failover and failback

```mermaid
stateDiagram-v2
    [*] --> PRIMARY_ACTIVE
    PRIMARY_ACTIVE --> INCIDENT_DETECTED
    INCIDENT_DETECTED --> FENCING_PRIMARY
    FENCING_PRIMARY --> VALIDATING_RECOVERY
    VALIDATING_RECOVERY --> RECOVERY_BLOCKED: Unsafe
    VALIDATING_RECOVERY --> RECOVERY_ACTIVE: Authorized/ready
    RECOVERY_ACTIVE --> RECONCILING_PRIMARY
    RECONCILING_PRIMARY --> CONTROLLED_FAILBACK
    CONTROLLED_FAILBACK --> PRIMARY_ACTIVE
```
Runbook: detect/classify; identify affected dependencies; fence old writer; confirm permitted recovery region; verify replication watermark; restore/promote state; validate fresh policy/revocation; reconcile business actions; reconcile quotas/provider usage; verify approved tools/models; check capacity; gradual traffic; monitor; reconcile before failback.

Split brain: primary partitioned yet workers remain active. Single writer, monotonic epoch, fencing enforced at commit boundaries, idempotency, authoritative reconciliation. TTL lock alone not enough if paused worker resumes.

# Part I — Cost, Observability and Evaluation

## 37. Cell-based architecture cost analysis

Each added cell brings fixed compute replicas, DB/search/cache, network, monitoring, HA/DR and operations. Compare benefits of independent scaling and reduced business failure impact.

Illustrative inputs only, not actual AWS quotations:

| Monthly category | One shared cell | Three cells | Five cells |
|---|---:|---:|---:|
| Runtime compute | $1,500 | $2,700 | $4,000 |
| PostgreSQL/cache | $1,200 | $2,400 | $4,000 |
| Search infrastructure | $1,200 | $2,100 | $3,000 |
| Network/operations allocation | $600 | $1,200 | $2,000 |
| **Total** | **$4,500** | **$8,400** | **$13,000** |

```mermaid
xychart-beta
    title "Illustrative monthly execution infrastructure (USD)"
    x-axis ["1 cell", "3 cells", "5 cells"]
    y-axis "USD" 0 --> 14000
    bar [4500, 8400, 13000]
```

Excludes full DR, staff, licensing, inference and control plane unless attributed. If portable viewer does not render chart, use table.

| Prior assumption | Monthly |
|---|---:|
| V5.01 optimized inference | $66,000 |
| V5.02 control plane | $3,500 |
| V5.03 execution infra | $8,400 |
| **Illustrative subtotal** | **$77,900** |

At 6.6M monthly requests, cost per incoming request = 77900/6600000 = $0.011803, approximately 1.18 US cents. Not full TCO or cost per successful task; real pricing/mix/guards/retries/DR/operations and shared category double counting need validation. Three vs five: $13,000 − $8,400 = $4,600/month illustrative difference; never trade mandatory security for cost.

## 38. Cell architecture observability

```mermaid
flowchart TB
    A["Cell A collector"] & B["Cell B collector"] & C["Cell C collector"] --> O["OpenTelemetry central aggregation"]
    O --> M["Metrics"] & T["Traces"] & L["Sanitized logs"] & S["Security audit"]
    M & T & L --> D["Operations dashboard"]
```

Telemetry outage should not unnecessarily block runtime; mandatory audit obligations still enforced, e.g. durable local audit or fail closed for consequential operations.

| Metric | Purpose |
|---|---|
| cell_request_rate | Throughput |
| cell_execution_duration_seconds | Latency |
| cell_active_executions | Concurrency |
| cell_queue_age_seconds | Backlog |
| cell_admission_rejected_total | Pressure |
| cell_quota_remaining_units | Available capacity |
| cell_provider_throttled_total | Provider constraint |
| cell_checkpoint_age_seconds | Recovery freshness |
| cell_config_version | Drift |
| cell_policy_denied_total | Authorization |
| cell_reconciliation_pending | Unknown operations |
| cell_cross_domain_denied_total | Boundary violation |
| cell_dr_replication_lag_seconds | DR readiness |

```mermaid
flowchart LR
    B["BFF"] --> R["Router"] --> A["Admission"] --> O["Orchestrator"]
    O --> K["RAG"] & M["MCP"] & L["LLM"]
    K & M & L --> V["Verify"] --> S["Release"]
```

Gateways invoked on demand. Sanitized trace/cell/domain metadata; no unrestricted sensitive prompts, documents or customer data.

Portable operations dashboard example (not live):

| Cell | Domain | RPS | p95 | Availability | Quota used | Status |
|---|---|---:|---:|---:|---:|---|
| A | Risk/Compliance | 12.5 | 4.2s | 99.95% | 68% | Healthy |
| B | Protection | 8.3 | 3.1s | 99.99% | 52% | Healthy |
| C | Customer Operations | 20.8 | 5.8s | 99.90% | 92% | Capacity pressure |

Investigate CPU, active requests, quota lease, provider throttles, DB connections, queues and batch interference; scaling CPU alone insufficient.

## 39. Cell-specific evaluation and release strategy

```mermaid
flowchart TD
    A["Candidate runtime release"] --> B["Contract/security tests"] --> C["Domain-specific evaluation"] --> D["Selected cell canary"] --> E{"Gates passed?"}
    E -->|Yes| F["Progressive rollout"] --> G["Next authorized cell"]
    E -->|No| H["Stop and safe rollback"]
```

| Gate | Purpose |
|---|---|
| API contracts | Compatibility |
| Domain quality | Correctness |
| RAG eval | Relevance/citations |
| MCP security | Unauthorized action rejection |
| Load | Peak and sustained traffic |
| Isolation | Leakage prevention |
| Chaos | Fault containment |
| Recovery | Checkpoint/DR |
| Cost regression | Inference/infrastructure effects |

Cell C canary success does not prove Protection safety. Each cell domain-specific evaluation. Shared code should not mean simultaneous deployment.

# Part J — Architecture Decisions and Production Readiness

## 40. V5.03 Architecture Trade-offs

| Decision | Benefit | Trade-off |
|---|---|---|
| Three cells | Failure containment | Fixed infra |
| Dedicated Protection cluster | Stronger isolation | Ops cost |
| Cell-local PostgreSQL | State/recovery isolation | DB operations |
| Local gateways | Independent scaling | More deployments |
| Local policy | Low latency/resilience | Freshness |
| Sticky ownership | Consistent state | Migration |
| Cross-cell APIs | Governed collaboration | Network latency |
| Independent batch | Interactive protection | Stranded capacity |
| Quota leases | Avoid central bottleneck | Accounting |
| Multi-AZ warm capacity | AZ tolerance | Spare cost |
| Warm standby DR | Faster recovery | Extra infrastructure |
| Progressive releases | Smaller deployment impact | Longer rollout |

Don't overengineer every workload; classification, criticality, capacity and business loss determine boundary.

## 41. Architecture Decision Records

Existing V5.01 ADR identifiers retained; all proposed, 26 relevant decisions elaborated, 65 baseline catalog unchanged.

| ADR | Decision | Status |
|---|---|---|
| ADR-001 | Federated enterprise AI platform | Proposed |
| ADR-003 | Cell-based execution architecture | Proposed |
| ADR-004 | Four core logical gateways | Proposed |
| ADR-005 | Domain-isolated hybrid RAG | Proposed |
| ADR-008 | Spring AI + selective LangGraph | Proposed |
| ADR-010 | Zero-trust security | Proposed |
| ADR-015 | Isolated conversation memory | Proposed |
| ADR-018 | Multi-AZ resilience and DR | Proposed |
| ADR-021 | Control-plane failure independence | Proposed |
| ADR-022 | Inter-cell communication protocol | Proposed |
| ADR-023 | Delegated identity propagation | Proposed |
| ADR-026 | Transactional tool execution | Proposed |
| ADR-031 | Distributed workflow recovery | Proposed |
| ADR-033 | Data residency and network egress | Proposed |
| ADR-034 | Hierarchical resource quotas | Proposed |
| ADR-041 | Independent batch execution | Proposed |
| ADR-042 | AI-specific autoscaling metrics | Proposed |
| ADR-047 | Priority-based scheduling | Proposed |
| ADR-048 | Backpressure and load shedding | Proposed |
| ADR-049 | Multi-AZ capacity and failover | Proposed |
| ADR-052 | Distributed capacity and quota leasing | Proposed |
| ADR-054 | Graceful degradation strategy | Proposed |
| ADR-055 | Shared dependency failure isolation | Proposed |
| ADR-057 | Immutable execution manifests | Proposed |
| ADR-063 | Risk-based multi-region recovery | Proposed |
| ADR-065 | Architecture simplification and unit economics | Proposed |

## 42. Production acceptance criteria

Use the 25 criteria to practise a readiness review. Checks are saved in this browser. Production sign-off requires independent evidence.

### Isolation/security
- [ ] Unauthorized inter-cell database access rejected.
- [ ] Unauthorized domain/tool execution rejected.
- [ ] Workload credentials independently scoped.
- [ ] Default-deny network isolation verified.
- [ ] Data residency enforced.
- [ ] Sensitive cache and retrieval isolated.

### Scalability/capacity
- [ ] 100,000-user workload assumptions validated.
- [ ] Peak and sustained load tested.
- [ ] One-AZ loss capacity validated.
- [ ] Batch overload does not exhaust interactive capacity.
- [ ] Provider quota reservations reconciled.
- [ ] Backpressure/load shedding tested.

### Resilience/DR
- [ ] Pod crash/checkpoint recovery tested.
- [ ] DB failover tested.
- [ ] Unknown business outcomes reconciled.
- [ ] Control Plane outage behavior validated.
- [ ] Regional failover/failback exercised.
- [ ] Stale writer fencing verified.
- [ ] Approved RTO/RPO demonstrated.

### Quality/operations
- [ ] Domain golden dataset evaluation passed.
- [ ] Output verification/citation correctness validated.
- [ ] Staggered release and rollback tested.
- [ ] Cell SLOs validated.
- [ ] Audit/incident runbooks reviewed.
- [ ] Business/security/model-risk sign-offs obtained.

| SLO | Proposed target |
|---|---|
| Core API | 99.99% |
| End-to-end AI | 99.9–99.99% workload dependent |
| Standard RAG p95 | Under 6s |
| Complex workflow p95 | Under 15s excluding human approval |
| Unauthorized disclosure | Zero tolerated |
| Consequential action audit | 100% |
| One-AZ tolerance | Validate against peak |
| General RTO/RPO | 30 min / 5 min |

Define per-domain success denominator separately for safe abstentions, correct security denials, failures of valid requests. Checklist not certification.

## 43. Proposed implementation roadmap

Design roadmap only; no implementation/deployment.

| Phase | Work |
|---|---|
| 1 Discovery | Existing Risk integration, domains, dependencies |
| 2 Isolation | Classification, trust boundaries and identities |
| 3 Foundation | Private network, Kubernetes, local infra |
| 4 Routing | G01, BFF and authorized placement |
| 5 Execution | Spring AI, LangGraph, local gateways |
| 6 Capacity | Leases, concurrency, separate batch |
| 7 Resilience | Recovery, failover, reconciliation |
| 8 Quality/security | Domain evaluation, isolation and red team |
| 9 Certification | Evidence, SLO, DR rehearsal, approvals |

# Part K — Principal Architect Interview Preparation

## 44. Twenty English interview questions and answers

### Q1. What is cell-based architecture?
Cell-based architecture divides a platform into independently operated execution environments, each handling an authorized subset of workloads. It limits the blast radius of failures, supports independent scaling and enables stronger security boundaries.

### Q2. What is the difference between a cell and a microservice?
A microservice implements a business or technical capability. A cell is a broader execution and failure boundary containing the services, state, capacity, identities and dependencies needed to process an assigned workload.

### Q3. Is a Kubernetes namespace sufficient for cell isolation?
No. Namespaces provide logical organization and policy scope. Strong cell isolation also requires appropriate network controls, workload identities, resource quotas, data boundaries and, where justified, dedicated clusters or administrative accounts.

### Q4. Why did you choose three cells for five business departments?
Three cells provide a proposed balance between business criticality, data sensitivity, workload characteristics, operating cost and failure isolation. Departments with compatible requirements can share an execution boundary while retaining domain-level authorization.

### Q5. How do you calculate blast radius?
Estimate the proportion of authorized request demand affected by the failed cell, then account for shared dependencies, cross-cell calls and approved failover. Business impact must also be assessed independently of traffic volume.

### Q6. How does the cell router select a cell?
The router evaluates authenticated entitlements, resource ownership, approved placement, data classification, residency, health and capacity. It never chooses an unauthorized cell merely because that cell is healthy.

### Q7. Why is sticky routing important for AI workflows?
AI workflows maintain conversation state, checkpoints, approvals and pending operations. Stable ownership prevents inconsistent reads, unauthorized data movement and duplicate workflow execution.

### Q8. How do you prevent noisy-neighbor problems?
Use cell-specific compute, concurrency, database connection limits, independent queues, provider quota allocations, backpressure and priority-based scheduling. Separate batch workloads from latency-sensitive interactive requests.

### Q9. How do you manage shared LLM provider quotas across cells?
An authoritative coordinator distributes bounded capacity leases to eligible cells. Cell-local gateways reserve and reconcile usage within those allocations while respecting provider-specific token accounting and other resource limits.

### Q10. How do different cells communicate securely?
Use governed capability interfaces with workload authentication, delegated user identity, resource authorization, purpose restrictions, deadlines and field-level response filtering. Do not grant unrestricted access to another cell's database.

### Q11. What happens if the centralized Control Plane fails?
Eligible cell workloads continue using validated local configuration, fresh authorization and unexpired capacity allocations. New configuration changes or requests depending on unavailable authorization are blocked or safely degraded.

### Q12. How would you handle an LLM provider outage?
Open a circuit breaker for the affected endpoint, select only an approved and evaluated fallback if permitted, and otherwise return a safe degraded response or abstain.

### Q13. How do you recover a LangGraph workflow after failure?
Restore its durable checkpoint in the owning cell, acquire valid execution ownership, reauthorize the next operation and reconcile any outstanding external actions before continuing.

### Q14. How do you prevent duplicate MCP transactions?
Assign durable operation identifiers and idempotency keys, persist operation intent, enforce idempotency in the authoritative business service and reconcile ambiguous outcomes before attempting another consequential action.

### Q15. How do you scale AI applications on Kubernetes?
Combine workload concurrency, request rate, queue age, latency and resource utilization with downstream and provider capacity limits. Scale the bottleneck rather than indiscriminately increasing pod counts.

### Q16. What is N-1 capacity planning?
N-1 planning provisions sufficient remaining capacity to handle the target workload when one expected failure unit, such as an availability zone, becomes unavailable.

### Q17. What is the difference between high availability and disaster recovery?
High availability maintains service during expected component failures. Disaster recovery restores an authorized workload after a larger disruption, potentially using a separate recovery environment under defined RTO and RPO objectives.

### Q18. How do you prevent split-brain execution during disaster recovery?
Establish a single authoritative writer, use monotonically increasing ownership epochs, enforce fencing at commit boundaries and reconcile outstanding operations before allowing recovered workloads to execute.

### Q19. How do you deploy changes without affecting all departments?
Use immutable versioned releases, domain-specific tests, cell-level canaries, progressive rollout, configuration compatibility and controlled rollback that preserves current security restrictions.

### Q20. Is cell-based architecture always the best enterprise approach?
No. It introduces infrastructure duplication, operational overhead, state-placement complexity and distributed governance requirements. It should be selected when security, availability, workload isolation and scalability benefits justify those costs.

## 45. Final V5.03 Architecture Recommendation

```mermaid
flowchart TB
    CP["V5.02 central CP: registries, signed policy, quotas, placement, governance"]
    UI["React banking copilot"] --> G["Common G01 and BFF: authorized routing/admission/streaming"]
    G --> A & B & C
    CP -. "Config, quotas, status" .-> A & B & C
    subgraph A["Cell A: Risk/Compliance"]
        A1["Local policy, orchestration"] --> A2["G02/G03/G04"] --> A3["Isolated state, quotas, Multi-AZ/recovery"]
    end
    subgraph B["Cell B: Protection"]
        B1["Local policy, orchestration"] --> B2["G02/G03/G04"] --> B3["Isolated state, quotas, Multi-AZ/recovery"]
    end
    subgraph C["Cell C: Support/Feedback"]
        C1["Local policy, orchestration"] --> C2["G02/G03/G04"] --> C3["Isolated state, quotas, Multi-AZ/recovery"]
    end
```

| Component | Proposed count |
|---|---:|
| Enterprise platform | 1 |
| Logical CP | 1 |
| Domains | 5 |
| Initial cells | 3 |
| Initial logical agents | 5 |
| Logical KBs | 6 |
| Core gateway types | 4 |
| Logical gateway deployment units | 10, excluding HA replicas |
| Execution clusters | 3 recommended, validation pending |
| Management environment | Independent deployment |
| Authoritative workflow boundaries | 3 |
| ADR catalog | 65 proposed |

**Centralized Governance + Distributed Cell Execution + Isolated State + Local Policy Enforcement + Bounded Capacity + Authorized Recovery = Resilient Enterprise AI Platform.**

V5.01 and V5.02 preserved; physical cluster separation, traffic mix, costs, DR targets and deployment details are proposed refinements rather than approved decisions. No compile, execution, migration or deployment. Production certification needs tests and approvals.

### Next module
V5.04 — Enterprise API Gateway, BFF and Intelligent Request Routing Architecture.

---

## Official references from the lesson

- AWS bulkhead architecture: https://docs.aws.amazon.com/wellarchitected/2023-04-10/framework/rel_fault_isolation_use_bulkhead.html
- Kubernetes multi-tenancy: https://kubernetes.io/docs/concepts/security/multi-tenancy/
- Kubernetes disruptions: https://kubernetes.io/docs/concepts/workloads/pods/disruptions/
- HPA: https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale-walkthrough/
- Kubernetes scheduling: https://kubernetes.io/docs/concepts/scheduling-eviction/
- Spring AI ChatClient: https://docs.spring.io/spring-ai/reference/agents/chat-client.html
- Spring AI advisors: https://docs.spring.io/spring-ai/reference/advisors/index.html
- Spring AI tool loop: https://docs.spring.io/spring-ai/reference/tools/loop.html
- LangGraph persistence: https://docs.langchain.com/oss/python/langgraph/persistence
- LangGraph interrupts: https://docs.langchain.com/oss/python/langgraph/interrupts
- AWS DR guidance: https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/plan-for-disaster-recovery-dr.html
- AWS recovery strategies: https://docs.aws.amazon.com/wellarchitected/2024-06-27/framework/rel_planning_for_recovery_disaster_recovery.html
