## AI09.01 — Business problem and Banking Copilot story

AI08 mein humne conversation memory and context platform design kiya tha. Ab challenge hai: AI agent intelligent hai, tools discover kar sakta hai, context samajh sakta hai, lekin kya usko financial action execute karne ki authority bhi de deni chahiye? Nahi. Intelligence aur authority alag cheezein hain. ||EN|| AI08 covered memory and context. A copilot may understand an instruction and discover the right tool. Does this authorize it to move money? The authority to act must come from a separate decision.

Imagine a relationship manager using fictional Banking Copilot, with account balance, transaction history, customer onboarding, fraud analysis, compliance verification, payment preparation and payment execution capabilities.

**Maker:** Transfer ₹50 lakh from ABC Corporation's operating account to its approved vendor.
**Copilot:** I have prepared the instruction and preliminary validation. Independent approval is required before execution.

| Approval card | Example |
|---|---|
| Payment ID | PAY-1001 |
| Customer | ABC Corporation |
| Beneficiary | Approved Vendor Ltd. |
| Amount | ₹50,00,000 |
| Maker | Relationship Manager |
| Checker | Authorized Payment Officer |
| Validation | Account and beneficiary validated provisionally |
| Approval status | Pending |
| Execution status | NOT_STARTED |

AI has understood intent, gathered evidence, selected tools and prepared the instruction. It has not executed the payment. Capability does not imply permission.

| Business challenge | Solution |
|---|---|
| Unauthorized execution | Human approval gateway |
| Hallucinated transaction details | Exact-action validation |
| Same person initiates and approves | Maker-checker separation |
| Agent crashes while waiting | Durable checkpoint |
| Approval arrives hours later | Async workflow resume |
| Approval reused for another payment | Action-bound approval |
| Amount changes after approval | New action version/reapproval |
| Approver unavailable | Controlled escalation |
| Duplicate event | Business idempotency |
| Prompt injection | Deterministic policy outside model |
| Audit request | Protected decision and execution trail |

```mermaid
sequenceDiagram
    participant M as Maker
    participant AI as Copilot
    participant A as Approval service
    participant C as Independent checker
    participant P as Payment service
    M->>AI: Prepare payment
    AI->>A: Request approval for immutable action
    A-->>AI: Pending approval
    C->>A: Review and decide
    A-->>AI: Verified decision reference
    AI->>P: Revalidate and request authorized execution
    P-->>AI: Confirmed outcome
    AI-->>M: Report result
```

## AI09.02 — Human-in-the-Loop fundamentals

Human-in-the-Loop (HITL) is an architecture pattern in which humans participate at defined decision points. AI planning and evidence collection can proceed autonomously within policy. Sensitive action par execution pause hota hai, required human decision persist hoti hai, phir authorized workflow resume hota hai. ||EN|| Human-in-the-Loop (HITL) introduces people at defined decision points. AI can plan and collect evidence within policy. Before sensitive execution the workflow pauses, records the required human decision and resumes only when authorized.

```mermaid
flowchart TD
    A[User request] --> B[AI plan and evidence]
    B --> C[Policy evaluation]
    C -->|Allow within scope| E[Execution gateway]
    C -->|Deny| X[Stop and audit]
    C -->|Require approval| D[Persist state and review]
    D -->|Approved| V[Revalidate current conditions]
    V -->|Valid| E
    V -->|Changed| D
    D -->|Rejected or expired| X
    E --> F[Confirmed result]
```

Approval does not guarantee execution: permissions, validity, policy and current business state still need verification.

## AI09.03 — HITL vs HOTL vs HOOTL

| Model | Human involvement | Banking example |
|---|---|---|
| HITL: human-in-the-loop | Required at defined decision points | Approve payment |
| HOTL: human-on-the-loop | Supervises and can intervene | Monitor anomaly detection |
| HOOTL: human-out-of-the-loop | No routine review within authorized boundaries | Generate non-sensitive summary |

```mermaid
flowchart LR
    subgraph HITL
      A1[AI] --> H1[Human authorization] --> E1[Action]
    end
    subgraph HOTL
      A2[AI] --> E2[Action]
      H2[Human supervisor] -. monitors / intervenes .-> A2
    end
    subgraph HOOTL
      A3[AI within bounded policy] --> E3[Action]
    end
```

Har workflow mein approval mandatory karna productivity reduce karega. Choose autonomy based on risk, policy, reversibility and blast radius. ||EN|| Reviewing every workflow can hurt productivity. Choose autonomy based on risk, policy, reversibility and impact.

## AI09.04 — Human approval vs human intervention

| Intervention | Purpose |
|---|---|
| Approval | Authorize exact proposed action |
| Rejection | Block it |
| Correction | Fix inaccurate or incomplete data |
| Clarification | Resolve ambiguity |
| Escalation | Route to specialist or higher eligible authority |
| Override | Explicit permitted, audited exception |
| Review | Assess AI recommendation/evidence |
| Takeover | Human assumes execution responsibility |

Example: AI prepared ₹50 lakh; checker suggests ₹45 lakh. This is a correction, not approval. Generate new version, revalidate and obtain approval against new action. Never modify the signed-off payload silently. Review form should let a checker request changes, not become the maker and checker for same version.

## AI09.05 — Risk-based autonomy

| Level | Example | Control |
|---|---|---|
| L0 minimal | Explain banking terms | Automatic |
| L1 low | Read authorized balance | Entitlement |
| L2 moderate | Prepare payment | Draft and validate |
| L3 high | Execute payment | Human approval |
| L4 critical | High-value/exceptional payment | Multiple independent approvals |
| L5 prohibited | Bypass mandatory screening | Deny |

Illustrative risk rules for the simulator

| Inputs | Output |
|---|---|
| Existing beneficiary, normal risk, ₹10L | 1 independent payment checker |
| Existing beneficiary, normal risk, ₹50L | 2 checkers |
| New beneficiary, ₹10L | 2 checkers |
| High risk, ₹20L | 2 checkers |
| ₹100L or more | 2 checkers in this simplified model |
| Confirmed policy prohibition at any amount | DENY; no approval bypass |

```text
if mandatory_prohibition: DENY
else if amount_lakh >= 50 or beneficiary_is_new or risk_is_high:
    REQUIRE_APPROVAL(2 distinct eligible roles)
else:
    REQUIRE_APPROVAL(1 checker)
```

Actual enterprise risk may include transaction velocity, jurisdiction, beneficiary change, account entitlement, fraud signals, limits and legal restrictions. LLM risk recommendation is not a trusted enforcement decision. Fail closed when mandatory information absent.

## AI09.06 — Maker-checker pattern

Maker is the authorized initiator. Checker is independent authorized reviewer. Banking Copilot assists maker; it cannot replace human checker where required.

```mermaid
flowchart TD
    M[Maker: relationship manager] --> D[Copilot prepares and validates draft]
    D --> A[Approval service]
    A --> C[Independent authorized payment officer]
    C --> G[Execution gateway validates exact approval]
    G --> P[Authoritative payment service]
```

```java
if (maker.personId().equals(checker.personId())) {
    throw new AuthorizationException("Maker cannot approve own action");
}
```

Person-level segregation important: different usernames, delegated identities, service accounts or sessions for the same individual do not establish independence. Check tenant scope, role, entitlement, transaction limit, conflicts and current delegation. Maker may withdraw action while pending under policy; cannot overwrite earlier decisions.

## AI09.07 — Four-eyes and six-eyes principles

```mermaid
flowchart LR
    subgraph FourEyes["Four eyes"]
        M1[Maker] --> C1[Checker] --> P1[Eligible for execution]
    end
    subgraph SixEyes["Six eyes"]
        M2[Maker] --> C2[Checker 1] --> C3[Checker 2] --> P2[Eligible for execution]
    end
```

Four-eyes = maker + one independent checker. Six-eyes = maker + two independent checkers. AI-generated assessment is supporting evidence, not independent human authorization. Role-specific distinct users matter more than merely a numeric count.

## AI09.08 — Enterprise approval policy engine

Prompt mein "ask manager before payments above ₹50 lakh" likhna sufficient nahi. Model can misunderstand amount, choose wrong tool, or follow untrusted text. Trusted deterministic policy governs actual execution. ||EN|| A prompt asking for manager approval above a threshold cannot enforce policy. The model can misread the amount or follow untrusted text. Use deterministic checks at execution.

```mermaid
flowchart LR
    A[AI proposed action] --> B[Deterministic policy engine]
    B --> C{Decision}
    C -->|ALLOW| D[Execution gateway]
    C -->|REQUIRE_APPROVAL| E[Approval workflow]
    C -->|DENY| X[Deny and audit]
    E --> F[Verified decision] --> D
```

Input example (amount in paise):

```json
{
  "tenantId":"BANK-01",
  "actionType":"PAYMENT_EXECUTION",
  "amountMinorUnits":500000000,
  "currency":"INR",
  "initiatorId":"USER-101",
  "beneficiaryType":"EXISTING",
  "riskClassification":"HIGH",
  "accountId":"ACC-501"
}
```

₹50 lakh = 5,000,000 rupees = 500,000,000 paise. Use integer minor units or precise decimals. Identity and risk evidence must be resolved by trusted services, not supplied blindly by model.

```json
{
  "decision":"REQUIRE_APPROVAL",
  "policyVersion":"PAYMENT-POLICY-V7",
  "requiredApprovals":2,
  "requiredRoles":["PAYMENT_CHECKER","SENIOR_RISK_CHECKER"],
  "makerCheckerSeparation":true,
  "expiresInSeconds":3600,
  "reasonCodes":["HIGH_VALUE_PAYMENT","ELEVATED_RISK"]
}
```

| Choice | When useful |
|---|---|
| Java domain rules | Focused stable rules |
| DMN decision tables | Business-managed matrices |
| Open Policy Agent | Central policy-as-code |
| Enterprise policy service | Cross-channel rules and governance |

Version policies, review changes and test independently. Policy snapshot explains why approval was required; current policy must also allow admission at execution as defined by the domain. A human cannot override a mandatory prohibition.

## AI09.09 — Approval workflow lifecycle

Separate approval, execution and agent-run state. Approval can remain historically APPROVED even if payment failed.

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> VALIDATING
    VALIDATING --> PENDING_APPROVAL
    VALIDATING --> DENIED
    PENDING_APPROVAL --> PARTIALLY_APPROVED
    PENDING_APPROVAL --> APPROVED
    PARTIALLY_APPROVED --> APPROVED
    PENDING_APPROVAL --> REJECTED
    PARTIALLY_APPROVED --> REJECTED
    PENDING_APPROVAL --> EXPIRED
    PARTIALLY_APPROVED --> EXPIRED
    PENDING_APPROVAL --> CANCELLED
    APPROVED --> REVALIDATING
    REVALIDATING --> EXECUTING
    REVALIDATING --> REAPPROVAL_REQUIRED
    REAPPROVAL_REQUIRED --> PENDING_APPROVAL
    REVALIDATING --> BLOCKED
    EXECUTING --> COMPLETED
    EXECUTING --> FAILED
    EXECUTING --> OUTCOME_UNKNOWN
    OUTCOME_UNKNOWN --> RECONCILING
    RECONCILING --> COMPLETED
    RECONCILING --> FAILED
```

| Approval | Execution |
|---|---|
| PENDING / PARTIALLY_APPROVED | NOT_STARTED |
| APPROVED | READY_FOR_REVALIDATION |
| APPROVED | EXECUTING / COMPLETED / OUTCOME_UNKNOWN / FAILED |
| REJECTED / EXPIRED / CANCELLED | BLOCKED |

The combined diagram is illustrative; maintain separate state machines in implementation. Invalidate eligibility for a revised action without altering immutable decision history. State changes use atomic compare-and-set, audit and outbox.

## AI09.10 — Agent interruption and suspension

Traditional request → processing → response. Approval workflow → prepare → save state → wait → resume. Agar checker six hours later approve karta hai, JVM thread, Python process, database transaction ya SSE connection continuously block nahi karna. ||EN|| A conventional request returns after processing. An approval workflow prepares and saves state, waits and resumes. Release worker threads, database transactions and streaming connections during a six-hour wait.

```mermaid
sequenceDiagram
    participant U as User
    participant W as Worker
    participant D as Durable state
    participant H as Checker
    U->>W: Submit action
    W->>D: Persist checkpoint and waiting status
    W-->>U: Pending approval
    Note over W,D: Release worker resources during human wait
    H->>D: Persist decision through approval service
    D-->>W: Durable resume signal
    W->>D: Restore checkpoint
    W->>W: Revalidate and continue
```

Suspension is a persistent business state, not sleeping a thread. Durable deadlines and independently retrievable status allow frontend sessions to disconnect.

## AI09.11 — Durable checkpointing

Checkpoint example:

```json
{
  "runId":"RUN-501",
  "threadId":"THREAD-101",
  "checkpointId":"CHK-301",
  "workflowVersion":3,
  "currentNode":"WAIT_FOR_APPROVAL",
  "approvalRequestId":"APR-1001",
  "actionId":"PAY-1001",
  "actionVersion":1,
  "actionDigest":"verified-action-digest",
  "executedSteps":["VALIDATE_ACCOUNT","VERIFY_BENEFICIARY","EVALUATE_POLICY"],
  "pendingStep":"REVALIDATE_AND_EXECUTE"
}
```

AI08 memory stores historical continuity; checkpoint stores execution progress. Store scoped references to evidence, version and external operation records; avoid copying sensitive data unnecessarily. Encrypt, restrict, expire per policy. Test restoration across deployment versions.

| Workflow technology | Strength |
|---|---|
| LangGraph | Stateful AI orchestration and interrupts |
| Temporal | Durable workflows, retries and timers |
| Camunda | BPMN business workflow |
| AWS Step Functions | Managed workflow orchestration |
| Custom Spring Boot state machine | Focused domain with explicit control |

Proposed reference: LangGraph owns AI execution state; domain approval service owns authoritative authorization. One canonical owner per state, not two engines racing to update same record.

## AI09.12 — Agent resumption

```mermaid
flowchart TD
    A[Final human decision committed] --> B[Outbox relay]
    B --> C[Kafka resume signal]
    C --> D[Durable resume job / dedup]
    D --> E{Checkpoint and approval exist?}
    E -->|No| F[Reconcile handshake and retry]
    F --> E
    E -->|Yes| G[Restore authorized run]
    G --> H[Revalidate action and approval]
    H --> I{Eligible?}
    I -->|No| J[Stop or request fresh approval]
    I -->|Yes| K[Idempotent execution]
```

Approval and checkpoint may live in separate databases. Create immutable action once; request approval idempotently; persist waiting checkpoint; retain event if decision arrives before checkpoint; retry/reconcile by stable action/run ID. Resume worker loads canonical approval and current policy, never trusts event or browser Boolean alone. Use run lease/CAS to prevent concurrent resumes, and stable business keys for side effects. A worker lease alone is not exactly-once.

## AI09.13 — Approval context and action binding

₹50L approved, amount later edited to ₹1Cr? Old approval must not execute modified action.

| Original | Modified |
|---|---|
| PAY-1001 v1 | PAY-1001 v2 |
| ₹50 lakh | ₹1 crore |
| Vendor A | Vendor A |
| Digest abc123… | Digest def456… |
| Approval valid for v1 only | Execution blocked until new approval |

```mermaid
flowchart TD
    A[Immutable action v1] --> H[Canonicalize and hash]
    H --> R[Trusted approval record bound to version and digest]
    B[Changed action v2] --> H2[New digest]
    H2 --> C{Matches approval?}
    R --> C
    C -->|No| D[Require fresh approval]
    C -->|Yes| E[Further current authorization checks]
```

Bind tenant, actor, ID/version, action type, account, beneficiary destination, currency, amount, fees, execution date and relevant policy context. Canonical serialization must be deterministic and schema-versioned; avoid float ambiguity and omitted fields.

```text
actionDigest = SHA-256(canonicalized_action_payload)
```

Hash proves matching bytes, not human identity or authority. Require trusted persisted decision or authenticated scoped proof. Proof can include audience, expiry, action digest, tenant and nonce; final admission enforces single logical use and current policy. Keep exact reviewed action and supporting evidence visible.

## AI09.14 — Approval expiration and escalation

Policy changes, insufficient balance, disabled beneficiary, revoked checker permission and execution cutoff may invalidate old authorization. Use authoritative server clock and defined deadline semantics.

```mermaid
flowchart TD
    A[Request approval] --> B[Waiting]
    B --> C{Decision or deadline?}
    C -->|Approve| D[Revalidate expiry, policy and action]
    C -->|Reject| E[Stop]
    C -->|Pending| F[Durable reminder]
    F --> B
    C -->|Deadline| G[Expire or authorized escalation]
    D -->|Valid| H[Execute]
    D -->|Invalid| I[Reapprove or block]
```

Reminder does not change authority. Escalation only to independent eligible checkers, with conflicts checked. No auto-approval on timeout. Approval versus execution deadline can differ; document both. Atomically resolve expiration and decision races.

## AI09.15 — Single, sequential and parallel approvals

```mermaid
flowchart LR
    subgraph Single
      A1[Maker] --> B1[Checker] --> C1[Eligible]
    end
    subgraph Sequential
      A2[Maker] --> B2[Checker 1] --> C2[Checker 2] --> D2[Eligible]
    end
    subgraph Parallel
      A3[Maker] --> B3[Checker 1]
      A3 --> C3[Checker 2]
      B3 --> D3[AND join]
      C3 --> D3
      D3 --> E3[Eligible]
    end
```

Other patterns: quorum k-of-n, role-specific approval, conditional stages. Two generic reviewers cannot replace mandatory risk officer. Sequential is useful when later review depends on earlier result; parallel reduces wait when independent. Explicit rejection policy; some flows stop immediately, others follow defined dispute resolution. Never let rejection be overwritten by stale events.

## AI09.16 — Dynamic approval routing

Routing based on amount/currency, legal entity, region, maker org unit, transaction limit, role membership, timeframe, conflicts of interest and current delegation. Availability is routing input, never relaxation of authority.

```mermaid
flowchart TD
    A[Policy requirements] --> B[Eligible role directory]
    B --> C[Filter tenant, entitlement and limits]
    C --> D[Remove maker and conflicts]
    D --> E{Enough eligible checkers?}
    E -->|Yes| F[Assign steps / queue]
    E -->|No| G[Escalate under policy or block]
```

Maintain step assignment and decision history; reassignments versioned and audited. A user holding multiple roles does not count as multiple independent people. Use purpose-scoped inbox queries.

## AI09.17 — Idempotency and duplicate prevention

Approval event Kafka se worker tak aaya; payment executed, response lost. Worker must not blindly create another transfer. ||EN|| A worker consumes an approval event from Kafka. The payment succeeds but the reply is lost. The worker must reconcile the outcome before attempting another transfer.

```mermaid
sequenceDiagram
    participant A as Approval service
    participant K as Kafka
    participant W as Worker
    participant P as Payment service
    A->>K: Approval completed
    K->>W: Event delivery
    W->>P: Execute with stable business key
    P->>P: Commit transaction
    P--xW: Response lost
    W->>P: Query by same business key
    P-->>W: Already executed
    W->>W: Record completion
```

Example key BANK-01:PAY-1001:V1, scoped to tenant and exact logical action/version. Payment service enforces unique key and same payload binding and returns prior outcome for retries. Also prevent duplicate execution across action versions where business domain requires one logical transfer.

| Identifier | Responsibility |
|---|---|
| approvalRequestId | Approval lifecycle |
| eventId | Kafka dedup |
| runId | Agent execution |
| actionId/version | Immutable business instruction |
| idempotencyKey | Stable logical financial effect |

Kafka exactly-once semantics do not cover arbitrary external effects. Use durable claims, unique constraints, reconciliation, retry with same key only when permitted. Never generate new key after timeout.

## AI09.18 — Distributed transactions and Saga

```mermaid
flowchart TD
    A[Validate account] --> B[Verify beneficiary]
    B --> C[Fraud and compliance screening]
    C --> D[Human approval]
    D --> E[Revalidate instruction]
    E --> F[Reserve funds if required]
    F --> G[Execute payment]
    G --> H[Confirm authoritative ledger and payment]
    H --> I[Notify]
    F -->|Failure before commitment| J[Release reservation]
    G -->|Unknown outcome| K[Reconcile payment]
    K --> H
```

Saga coordinates distinct local transactions; not distributed ACID. Before final commitment reservation can be released under domain rules. After commitment compensation/reversal is a distinct financial instruction and may need separate approval. Reconcile unknown outcomes before compensating. Notification failure is not a reason to reverse payment. Debit, credit and ledger invariants belong to authoritative banking service, not LLM or orchestration database. Connects SD53: outbox, idempotency, circuit breaker, Saga, reconciliation.

## AI09.19 — Enterprise high-level design (HLD)

```mermaid
flowchart TD
    M[React Maker Copilot] --> BFF[API Gateway / BFF / Identity]
    C[React Checker Portal] --> BFF
    BFF --> O[AI Orchestrator: Spring AI or LangGraph]
    BFF --> A[Domain Approval Service]
    O --> L[Multi-LLM Gateway]
    O --> MEM[Conversation Memory]
    O --> RAG[RAG Platform]
    O --> P[Deterministic Policy Engine]
    O --> CP[(Durable Agent Checkpoints)]
    P --> A
    A --> DB[(Approval PostgreSQL)]
    A --> OB[Transactional Outbox]
    OB --> K[Kafka]
    K --> W[Resume Workers]
    W --> O
    W --> E[Authorized Execution Gateway]
    E --> A
    E --> P
    E --> MCP[MCP Tool Servers]
    E --> A2A[A2A Specialized Agents]
    E --> PAY[Payment Service]
    PAY --> LEDGER[Authoritative Banking System]
    A --> AUD[Protected Audit]
    E --> AUD
    O --> OBS[Redacted observability]
```

| Component | Responsibility |
|---|---|
| AI orchestrator | Planning, context, evidence and proposal |
| LLM gateway | Provider abstraction and model reasoning |
| Memory/RAG | User context, governed knowledge |
| Policy engine | Allow/require approval/deny |
| Approval Service | Requests, assignment, decision, deadlines and quorum |
| Identity | Authenticated makers, checkers and workloads |
| Workflow runtime | Suspend/resume/recover |
| Checkpoint store | Durable working state |
| Execution gateway | Verify authorization and safely claim |
| Payment Service | Financial transaction and key enforcement |
| Kafka | Async durable handoff |
| Audit | Evidence and state transition history |
| React | Maker and independent checker UX |

Payment Service independently enforces its execution contract. Otherwise direct callers or compromised agent can bypass approval. Distinguish internal agent access from workload identity allowed to execute. Initially a focused modular monolith can host business approvals; separate deployments according to trust boundaries and operational scale. Never use LLM reasoning as mandatory control.

### End-to-end sequence

```mermaid
sequenceDiagram
    participant M as Maker
    participant AI as Copilot
    participant PE as Policy engine
    participant AS as Approval service
    participant DB as PostgreSQL
    participant C as Checker
    participant K as Kafka
    participant W as Resume worker
    participant P as Payment service

    M->>AI: Prepare ₹50 lakh payment
    AI->>AI: Validate and persist immutable draft
    AI->>PE: Evaluate action
    PE-->>AI: Independent approval required
    AI->>AS: Create request idempotently
    AS->>DB: Persist request and outbox
    AS-->>AI: Approval ID
    AI->>AI: Persist checkpoint and suspend
    AI-->>M: Awaiting approval
    C->>AS: Review exact action and evidence
    AS-->>C: Authorized review details
    C->>AS: Submit decision against version
    AS->>AS: Validate checker and segregation
    AS->>DB: Commit decision and outbox
    DB-->>K: Relay approval completed
    K->>W: Durable resume signal
    W->>W: Dedup / restore checkpoint
    W->>AS: Read authoritative approval
    W->>PE: Revalidate policy
    W->>P: Execute exact action with stable key
    P-->>W: Confirmed outcome
    W-->>M: Completion status
```

If approval request creation and checkpoint write not atomic, reconcile using immutable action ID, persistent resume jobs and both authoritative records (see AI09.12). If queue delivery succeeds but local acknowledgment fails, reprocess idempotently.

## AI09.20 — Low-level design (LLD)

```mermaid
classDiagram
    class ApprovalController {
        +createRequest()
        +getRequest()
        +submitDecision()
    }
    class ApprovalService {
        +requestApproval()
        +validateChecker()
        +recordDecision()
        +evaluateQuorum()
        +expireRequest()
    }
    class ApprovalPolicyEngine {
        +evaluateAction()
        +resolveRequiredRoles()
        +evaluateCurrentPolicy()
    }
    class ApprovalRepository {
        +findForUpdate()
        +save()
        +findPending()
    }
    class ActionBindingService {
        +canonicalize()
        +calculateDigest()
        +verifyBinding()
    }
    class WorkflowCheckpointService {
        +persist()
        +restore()
        +markWaiting()
    }
    class ExecutionGateway {
        +authorizeExecution()
        +claimExecution()
        +executeIdempotently()
        +reconcile()
    }
    class OutboxService {
        +persistEventOnCommit()
    }
    ApprovalController --> ApprovalService
    ApprovalService --> ApprovalPolicyEngine
    ApprovalService --> ApprovalRepository
    ApprovalService --> ActionBindingService
    ApprovalService --> OutboxService
    ExecutionGateway --> ApprovalService
    ExecutionGateway --> ApprovalPolicyEngine
    ExecutionGateway --> ActionBindingService
    WorkflowCheckpointService --> ApprovalService
```

Domain entities: ActionRequest (immutable version), ApprovalRequest (aggregate), ApprovalStep (required stage/role), ApprovalDecision (immutable decision), WorkflowRun (agent/business execution), Checkpoint (resumable state), ExecutionRecord (external operation), AuditEvent (evidence), OutboxEvent (reliable publish).

Invariants: approved action version immutable; distinct eligible checkers; required roles satisfied; no execution before authoritative admission; exactly one logical effect; untrusted status cannot mutate aggregate. Separate domain and orchestration DTOs, use short transactions around state transitions only.

## AI09.21 — Database schema and state machine

PostgreSQL reference schema expanded to include supporting tables; production requires migrations, row-level tenant enforcement, IAM, encryption, indexes, retention and tested transactional semantics. UUIDs supplied by application.

```sql
CREATE TABLE action_requests (
    tenant_id UUID NOT NULL,
    action_id UUID NOT NULL,
    action_version BIGINT NOT NULL,
    maker_id UUID NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    action_payload JSONB NOT NULL,
    action_digest VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY(tenant_id, action_id, action_version)
);

CREATE TABLE approval_requests (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    action_id UUID NOT NULL,
    action_version BIGINT NOT NULL,
    policy_version VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL,
    required_approvals INT NOT NULL CHECK(required_approvals > 0),
    version BIGINT NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    UNIQUE(tenant_id,id),
    FOREIGN KEY(tenant_id, action_id, action_version)
       REFERENCES action_requests(tenant_id,action_id,action_version)
);

CREATE TABLE approval_steps (
    tenant_id UUID NOT NULL,
    approval_id UUID NOT NULL,
    step_id VARCHAR(50) NOT NULL,
    required_role VARCHAR(80) NOT NULL,
    assigned_person_id UUID,
    sequence_no INT NOT NULL,
    status VARCHAR(30) NOT NULL,
    PRIMARY KEY(tenant_id, approval_id, step_id),
    FOREIGN KEY(tenant_id,approval_id)
       REFERENCES approval_requests(tenant_id,id)
);

CREATE TABLE approval_decisions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    approval_id UUID NOT NULL,
    checker_id UUID NOT NULL,
    step_id VARCHAR(50) NOT NULL,
    decision VARCHAR(20) NOT NULL CHECK(decision IN ('APPROVE','REJECT')),
    reason TEXT,
    action_digest VARCHAR(64) NOT NULL,
    command_id VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    FOREIGN KEY(tenant_id,approval_id,step_id)
       REFERENCES approval_steps(tenant_id,approval_id,step_id),
    UNIQUE(approval_id,checker_id),
    UNIQUE(tenant_id,approval_id,command_id)
);

CREATE TABLE workflow_runs (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    action_id UUID NOT NULL,
    action_version BIGINT NOT NULL,
    approval_id UUID,
    thread_id TEXT NOT NULL,
    workflow_version INT NOT NULL,
    state VARCHAR(30) NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    UNIQUE(tenant_id,id),
    FOREIGN KEY(tenant_id,action_id,action_version)
       REFERENCES action_requests(tenant_id, action_id,action_version),
    FOREIGN KEY(tenant_id,approval_id)
       REFERENCES approval_requests(tenant_id,id)
);

CREATE TABLE checkpoints (
    tenant_id UUID NOT NULL,
    run_id UUID NOT NULL,
    checkpoint_no BIGINT NOT NULL,
    checkpoint_payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY(run_id,checkpoint_no),
    FOREIGN KEY(tenant_id,run_id)
       REFERENCES workflow_runs(tenant_id,id)
);

CREATE TABLE execution_records (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    action_id UUID NOT NULL,
    action_version BIGINT NOT NULL,
    idempotency_key VARCHAR(200) NOT NULL,
    execution_status VARCHAR(30) NOT NULL,
    external_reference VARCHAR(200),
    version BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL,
    UNIQUE(tenant_id,action_id,action_version),
    UNIQUE(tenant_id,idempotency_key),
    FOREIGN KEY(tenant_id,action_id,action_version)
       REFERENCES action_requests(tenant_id,action_id,action_version)
);

CREATE TABLE outbox_events (
    event_id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    aggregate_id UUID NOT NULL,
    aggregate_version BIGINT NOT NULL,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    published_at TIMESTAMPTZ
);

CREATE TABLE resume_requests (
    event_id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    approval_id UUID NOT NULL,
    action_id UUID NOT NULL,
    action_version BIGINT NOT NULL,
    status VARCHAR(30) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE audit_events (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL,
    run_id UUID,
    actor_ref TEXT NOT NULL,
    event_type TEXT NOT NULL,
    evidence_refs JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_approval_pending
 ON approval_requests(tenant_id,status,expires_at);
CREATE INDEX idx_decision_lookup
 ON approval_decisions(tenant_id,approval_id);
CREATE INDEX idx_outbox_unpublished
 ON outbox_events(created_at) WHERE published_at IS NULL;
```

```mermaid
erDiagram
    ACTION_REQUESTS ||--o{ APPROVAL_REQUESTS : requires
    APPROVAL_REQUESTS ||--o{ APPROVAL_STEPS : contains
    APPROVAL_STEPS ||--o{ APPROVAL_DECISIONS : records
    ACTION_REQUESTS ||--o| EXECUTION_RECORDS : executes
    ACTION_REQUESTS ||--o{ WORKFLOW_RUNS : initiates
    WORKFLOW_RUNS ||--o{ CHECKPOINTS : persists
    WORKFLOW_RUNS ||--o{ AUDIT_EVENTS : generates
```

Schema simplicity assumes one decision per checker per request; additional role-specific step uniqueness and rejection/quorum rules must be implemented. Separate runtime database may not have cross-service FKs; use references plus reconciliation instead. Ensure immutable action and audit records by grants and service rules, not only column types. Prevent simultaneous eligible requests for same action via domain constraints. Stable payment identity must prevent unintended execution across versions.

```mermaid
stateDiagram-v2
    [*] --> NOT_STARTED
    NOT_STARTED --> READY
    READY --> EXECUTING
    EXECUTING --> COMPLETED
    EXECUTING --> FAILED
    EXECUTING --> OUTCOME_UNKNOWN
    OUTCOME_UNKNOWN --> RECONCILING
    RECONCILING --> COMPLETED
    RECONCILING --> FAILED
    RECONCILING --> OUTCOME_UNKNOWN
```

Execution state is independent of human approval state. Persist authoritative result before reporting completion.

## AI09.22 — API contracts

| HTTP | Endpoint | Purpose |
|---|---|---|
| POST | /v1/actions | Create proposed action |
| POST | /v1/approvals | Request approval |
| GET | /v1/approvals/inbox | Authorized checker queue |
| GET | /v1/approvals/{id} | Review exact action/evidence |
| POST | /v1/approvals/{id}/decisions | Approve/reject |
| POST | /v1/approvals/{id}/cancel | Authorized cancellation |
| GET | /v1/actions/{id}/status | Execution status |
| GET | /v1/runs/{id}/events | SSE workflow events |

```http
POST /v1/approvals/APR-1001/decisions
If-Match: "7"
Idempotency-Key: decision-501
Content-Type: application/json
```

```json
{"decision":"APPROVE","actionVersion":1,"actionDigest":"approved-action-digest","comment":"Verified beneficiary and payment documents"}
```

```json
{"approvalId":"APR-1001","status":"PARTIALLY_APPROVED","receivedApprovals":1,"requiredApprovals":2,"executionStatus":"NOT_STARTED","version":8}
```

Actor identity from trusted session. Bind command idempotency key to authenticated person and request digest; replay of identical committed command returns original result, differing request conflicts. Version mismatch: 412; stale state/conflict: 409; invalid request: 400; unauthenticated: 401; unauthorized: 403 (or 404 per disclosure policy); domain validation: 422. 200 means decision recorded, not necessarily executed. Use opaque pagination, SSE event sequence, access checks and redacted response. Cancel after execution admission may be impossible; reconcile actual status instead.

## AI09.23 — Java Spring Boot implementation

```text
banking-ai-approval-platform/
├── action/       ActionController, ActionService, ActionBindingService
├── approval/     ApprovalController, ApprovalService, ApprovalRequest, ApprovalDecision
├── policy/       ApprovalPolicyEngine, PolicyDecision
├── workflow/     WorkflowOrchestrator, CheckpointService, WorkflowResumeService
├── execution/    ExecutionGateway, PaymentClient, ReconciliationService
├── events/       ApprovalCompletedEvent, OutboxPublisher, ApprovalEventConsumer
└── security/     AuthorizationService, SegregationOfDutiesService
```

Java architectural skeleton; domain types, imports, repositories and clients to implement/test.

```java
public enum ApprovalStatus {
    PENDING, PARTIALLY_APPROVED, APPROVED, REJECTED, EXPIRED, CANCELLED
}
public enum ApprovalDecisionType { APPROVE, REJECT }

public record DecisionCommand(
    UUID approvalId,
    long expectedVersion,
    long actionVersion,
    String actionDigest,
    ApprovalDecisionType decision,
    String comment,
    String commandId
) {}
```

```java
@Service
@RequiredArgsConstructor
public class ApprovalService {
    private final ApprovalRepository repository;
    private final DecisionRepository decisions;
    private final AuthorizationService authorization;
    private final ApprovalPolicyEngine policy;
    private final OutboxRepository outbox;
    private final Clock clock;

    @Transactional
    public ApprovalStatus submitDecision(
            AuthenticatedUser checker, DecisionCommand command) {

        var request = repository.findForUpdate(
            checker.tenantId(), command.approvalId()
        ).orElseThrow();
        var action = request.getAction();

        authorization.requireCheckerPermission(checker, request, action);
        if (action.getMakerId().equals(checker.personId())) {
            throw new IllegalStateException("Maker cannot be checker");
        }

        // Return prior recorded outcome only for identical retry by same actor.
        var prior = decisions.findMatchingRetry(request, checker, command);
        if (prior.isPresent()) return prior.get().resultingStatus();

        request.requireExpectedVersion(command.expectedVersion());
        request.requirePending();
        request.requireNotExpired(clock.instant());
        request.verifyActionBinding(command.actionVersion(), command.actionDigest());
        policy.validateCheckerEligibility(checker, request);

        decisions.insertUnique(request, checker, command);
        var newStatus = policy.calculateStatus(
            request, decisions.findByApprovalId(request.getId())
        );
        request.transitionTo(newStatus);
        repository.save(request);
        decisions.recordCommandOutcome(request, checker, command, newStatus);

        if (newStatus == ApprovalStatus.APPROVED) {
            outbox.save(ApprovalCompletedEvent.from(request));
        }
        // Other status transitions likewise emit their defined events.
        return newStatus;
    }
}
```

Short row lock/CAS; validate entitlement and independent identity, pending status and immutable binding. Decision and outbox committed atomically. Controller handles request schema validation and authorized session. Policy service integration should avoid slow remote calls while lock held; use well-defined current-policy verification and fail-closed semantics.

```java
@Service
@RequiredArgsConstructor
public class ExecutionGateway {
    private final AuthorizationVerifier verifier;
    private final ExecutionRecordService records;
    private final PaymentClient paymentClient;

    public ExecutionResult execute(AuthorizedExecutionCommand command) {
        var action = verifier.loadAndValidateAction(command);
        verifier.requireValidApproval(action);
        verifier.requireCurrentBusinessPolicy(action);

        var claim = records.claimOrLoad(action.id(), action.version());
        if (!claim.isNewExecution()) {
            // Recover stale claims and unknown outcomes using same key.
            return records.readOrReconcile(claim);
        }

        try {
            var result = paymentClient.execute(
                action.payload(), claim.idempotencyKey()
            );
            records.recordAuthoritativeResult(claim, result);
            return result;
        } catch (PaymentOutcomeUnknownException ex) {
            records.markOutcomeUnknown(claim);
            throw ex;
        }
    }
}
```

Claim must be durable, unique and atomic. Do not hold DB transaction open across network call. If crash after claim before call, recovery queries authoritative outcome and retries only under safe idempotent contract. Final Payment Service enforces current approval admission, revocation/expiry, action binding and payment state independently to avoid time-of-check/time-of-use holes. Stored result must distinguish success, explicit failure, pending and unknown. Authorization for a retry/read after a prior commitment should allow authorized status reconciliation without executing again.

## AI09.24 — Spring AI approval integration

LLM proposes tool call, application owns execution. Spring AI supports user-controlled tool invocation (specific configuration differs by release). Framework confirms interaction, not necessarily an independent banking approval.

```mermaid
flowchart TD
    L[Spring AI ChatClient] --> T[preparePayment tool]
    T --> D[Immutable authorized draft]
    D --> P[Policy evaluation]
    P --> H[Human approval]
    H --> W[Authorized worker]
    W --> G[Execution gateway]
    G --> B[Payment service]
```

Avoid exposing uncontrolled executePayment directly.

```java
@Component
@RequiredArgsConstructor
public class BankingTools {
    private final PaymentDraftService drafts;
    private final TrustedRequestContext context;

    @Tool(description = "Prepare a payment draft for validation and approval. Does not execute payment.")
    public PreparedPayment preparePayment(
            String sourceAccount, String beneficiaryId,
            long amountMinorUnits, String currency) {

        var actor = context.requireAuthenticatedUser();
        return drafts.createAuthorizedDraft(
            actor, sourceAccount, beneficiaryId, amountMinorUnits, currency
        );
    }
}

@Service
@RequiredArgsConstructor
public class BankingCopilot {
    private final ChatClient chatClient;
    private final BankingTools bankingTools;

    public String process(String request) {
        return chatClient.prompt()
            .system("""
                Assist with payment preparation.
                Do not claim a payment has executed unless confirmed
                by the payment service.
                """)
            .user(request)
            .tools(bankingTools)
            .call().content();
    }
}
```

Draft tool must validate entitlements, currency and amounts, use idempotency, and return exact draft for maker review. System prompt improves behavior but can't enforce access control. If using a manual tool loop, inspect model-requested calls before invocation, validate schema and scope, stop on approval-required result, persist state and resume appropriately. Framework APIs vary with Spring AI version; pin compatible dependencies and integration test. Official references:
- [Spring AI Tool Calling](https://docs.spring.io/spring-ai/reference/api/tools.html)
- [Spring AI Tool Calling Manager / 1.1](https://docs.spring.io/spring-ai/reference/1.1/api/tools.html)
- [Spring AI Tool Calling Loop](https://docs.spring.io/spring-ai/reference/tools/loop.html)

## AI09.25 — Python LangGraph interrupt and resume

LangGraph interrupt pauses workflow with a persisted checkpointer and continuation via Command(resume=...). Resumed node runs from its beginning; operations before interrupt can repeat. Keep effects in separate nodes or idempotent.

```mermaid
flowchart TD
    A[Prepare immutable action] --> B[Request approval idempotently]
    B --> C[interrupt]
    C --> D[(Durable checkpoint / waiting)]
    D --> E[Command resume with decision reference]
    E --> F[Verify authoritative decision]
    F -->|Approved| G[Idempotent execution gateway]
    F -->|Rejected or invalid| H[Stop / reapproval]
    G --> I[End]
    H --> I
```

```python
from typing import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import interrupt, Command
from langgraph.checkpoint.memory import InMemorySaver

class PaymentState(TypedDict, total=False):
    action_id: str
    action_version: int
    approval_id: str
    decision_id: str
    status: str
    payment_reference: str

def wait_for_approval(state: PaymentState):
    decision_ref = interrupt({
        "type": "PAYMENT_APPROVAL",
        "approval_id": state["approval_id"],
        "action_id": state["action_id"],
        "action_version": state["action_version"]
    })
    return {"decision_id": decision_ref["decision_id"]}

def verify_decision(state: PaymentState):
    # Implement trusted domain API client; no model-driven authority.
    result = approval_api.verify(
        approval_id=state["approval_id"],
        decision_id=state["decision_id"],
        action_id=state["action_id"],
        action_version=state["action_version"]
    )
    return {"status": result.status}

def route_decision(state: PaymentState):
    return "execute" if state["status"] == "APPROVED" else "stop"

def execute_payment(state: PaymentState):
    # Trusted gateway independently revalidates and enforces idempotency.
    result = execution_gateway.execute_or_reconcile(
        action_id=state["action_id"],
        action_version=state["action_version"],
        approval_id=state["approval_id"]
    )
    return {"status": result.status, "payment_reference": result.reference}

def stop_workflow(state: PaymentState):
    return {"status": "NOT_EXECUTED"}

builder = StateGraph(PaymentState)
builder.add_node("wait", wait_for_approval)
builder.add_node("verify", verify_decision)
builder.add_node("execute", execute_payment)
builder.add_node("stop", stop_workflow)
builder.add_edge(START, "wait")
builder.add_edge("wait", "verify")
builder.add_conditional_edges("verify", route_decision,
                              {"execute": "execute", "stop": "stop"})
builder.add_edge("execute", END)
builder.add_edge("stop", END)

graph = builder.compile(checkpointer=InMemorySaver())

config = {"configurable": {"thread_id": "bank01-payment-PAY1001"}}
result = graph.invoke({
    "action_id": "PAY1001", "action_version": 1, "approval_id": "APR1001"
}, config=config)

# Later: authorized resume worker, after durable aggregate approval.
result = graph.invoke(Command(resume={"decision_id": "DEC501"}), config=config)
```

approval_api and execution_gateway are application-specific dependencies, not supplied by LangGraph. InMemorySaver only supports local learning, not process restart. Use version-compatible durable checkpointer (e.g. PostgreSQL backend), initialize schema, manage pooled connections, encrypt state and authorize thread access. Require authenticated worker to call resume. Resume only on final relevant decision; partial approvals should not advance to stop. In a richer graph route reapproval to a new wait, and separate rejected, expired and denied statuses. Validate resume payload schema and authoritative aggregate binding.

Interview trap:

```python
def unsafe_node(state):
    create_approval_request()  # may run again on resume
    approved = interrupt("Approve payment?")
    return {"approved": approved}  # untrusted Boolean
```

Better: idempotent request node → wait node → trusted verification node → safe execution node. No assumption of exactly-once external calls. Avoid catching interrupt as normal failure. Preserve graph-version compatibility across pending workflows.
References: [LangGraph interrupt API](https://reference.langchain.com/python/langgraph/types/interrupt), [LangGraph interrupts](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/).

## AI09.26 — React approval management dashboard

Frontend architect interview differentiator: approvals UX must clearly show exact action, evidence, maker, checkers, stage, deadline, policy reasons, version, approve/reject/correction and audit trail. UI is presentation, not security boundary.

Example transitions for the approval dashboard

| Action | Version | Stage | Result |
|---|---:|---|---|
| Start ₹50L payment | 1 | Pending | No execution |
| Independent checker 1 approves | 1 | Partially approved | Blocked |
| Independent checker 2 approves | 1 | Approved | Eligible only after revalidation |
| Modify to ₹75L instead | 2 | Pending | Old decisions not valid for v2 |
| New valid approvals + revalidation | 2 | Executing | Await authoritative outcome |
| Payment confirmed | 2 | Completed | Reference visible |
| Reject at any pending stage | Current | Rejected | No execution |

```mermaid
flowchart TD
    A[Approval inbox] --> B[React Query server state]
    C[Action detail and evidence] --> B
    B --> API[Approval BFF]
    D[Decision form] --> API
    API --> S[Approval service]
    S --> K[Kafka]
    K --> SSE[SSE gateway]
    SSE --> B
```

```typescript
type ApprovalStatus =
  | "PENDING" | "PARTIALLY_APPROVED" | "APPROVED"
  | "REJECTED" | "EXPIRED" | "CANCELLED";

interface ApprovalRequest {
  id: string;
  actionId: string;
  actionVersion: number;
  actionDigest: string;
  version: number;
  makerName: string;
  amountMinorUnits: string;
  currency: string;
  requiredApprovals: number;
  receivedApprovals: number;
  status: ApprovalStatus;
  expiresAt: string;
}

async function submitDecision(
  request: ApprovalRequest,
  decision: "APPROVE" | "REJECT",
  comment: string,
  idempotencyKey: string
) {
  const response = await fetch(
    "/api/v1/approvals/" + encodeURIComponent(request.id) + "/decisions", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "If-Match": '"' + request.version + '"',
        "Idempotency-Key": idempotencyKey
      },
      body: JSON.stringify({
        actionVersion: request.actionVersion,
        actionDigest: request.actionDigest,
        decision,
        comment
      })
    }
  );
  if (response.status === 409 || response.status === 412) {
    throw new Error("Request changed. Refresh before deciding.");
  }
  if (!response.ok) throw new Error("Decision could not be confirmed");
  return response.json();
}
```

Same idempotency key for same retry. Use appropriate authentication and CSRF controls. React Query caches only authorized server state; invalidate on SSE events, ignore stale event versions, recover from gaps via snapshot. Never optimistically display payment executed. Disable submit while processing for UX but backend handles replay. Use accessible labels, keyboard navigation, clear focus, understandable errors, explicit amount and currency formatting, due time timezone, provenance links. Avoid sensitive data in localStorage and secrets in browser. Maker action modification requires new version and reapproval.

## AI09.27 — MCP human approval integration

AI04 recap: MCP standardizes how AI hosts discover and invoke external capabilities. MCP may support elicitation for additional input depending on negotiated protocol revision. MCP is not a complete durable banking approval authority.

| Tool | Risk | Recommended control |
|---|---|---|
| get_account_balance | Low | Authorized read |
| get_transaction_history | Low/moderate | Entitlement/privacy |
| prepare_payment | Moderate | Validate and draft |
| request_payment_approval | Moderate | Authorized workflow request |
| get_approval_status | Low | Scoped read |
| execute_approved_payment | High | Independent verified approval, policy and idempotency |

```mermaid
sequenceDiagram
    participant L as LLM
    participant H as AI Host
    participant M as Payment MCP Server
    participant A as Approval Service
    participant P as Payment Service
    L->>H: Propose payment
    H->>M: tools/call prepare_payment
    M-->>H: Draft and action ID
    H->>A: Request approval
    A-->>H: Pending
    Note over H,A: Suspend agent while humans review
    A-->>H: Approval completion signal
    H->>M: Authorized worker execution request
    M->>A: Verify current approval and binding
    M->>P: Execute with stable key
    P-->>M: Confirmed result
    M-->>H: Verified status
```

Example internal execution tool schema (not exposed directly to untrusted model in recommended design):

```json
{
 "name":"execute_approved_payment",
 "description":"Execute existing immutable payment after authoritative approval and policy validation.",
 "inputSchema":{
   "type":"object",
   "properties":{
     "actionId":{"type":"string"},
     "actionVersion":{"type":"integer","minimum":1},
     "approvalId":{"type":"string"}
   },
   "required":["actionId","actionVersion","approvalId"],
   "additionalProperties":false
 }
}
```

No arbitrary new amount or beneficiary accepted by execution tool. Trusted worker identity and domain policy still checked at MCP server and payment service. Tool descriptions/annotations and discovered capabilities are not authorization. In production model sees preparation and status tools; actual execution restricted to deterministic authenticated worker.

| Feature | MCP elicitation | Enterprise approval |
|---|---|---|
| Purpose | Additional information | Sensitive action authorization |
| Identity | Host/application dependent | Independent authenticated checker |
| Durable waiting | Protocol/implementation dependent | Explicit durable state |
| Quorum and SoD | Application responsibility | Policy-driven mandatory controls |
| Action binding and audit | Application responsibility | Required |

Positive elicitation response is not independent human approval. Avoid holding an MCP transport request open for hours; return pending business reference and use authorized async status/resume. Reference: [MCP Java SDK server](https://java.sdk.modelcontextprotocol.io/latest/server/), [MCP TypeScript SDK](https://ts.sdk.modelcontextprotocol.io/).

## AI09.28 — A2A cross-agent approval workflows

AI06 recap: Supervisor delegates account, fraud and compliance validation to specialized agents. They provide evidence, not independent human approval. Payment agent can execute only using scoped authorized gateway.

```mermaid
flowchart TD
    S[Supervisor agent] --> A[Account agent]
    S --> F[Fraud agent]
    S --> C[Compliance agent]
    A --> E[Combine evidence]
    F --> E
    C --> E
    E --> P[Deterministic policy]
    P --> H[Independent human approval service]
    H --> R[Resume / delegated payment task]
    R --> G[Execution gateway]
```

A2A v1.0 supports task state TASK_STATE_INPUT_REQUIRED indicating task needs additional input. Use task and context references, not a complete transcript. Application-level illustrative envelope, not exact A2A wire message:

```json
{
 "taskId":"TASK-PAY-501",
 "contextId":"CTX-1001",
 "status":{"state":"TASK_STATE_INPUT_REQUIRED"},
 "businessContext":{
    "approvalId":"APR-1001","actionId":"PAY-1001","actionVersion":1
 }
}
```

Receiving agent separately authenticates caller and verifies task scope, action reference and authoritative approval. A2A status is not trusted financial authorization. Never transfer unrestricted user privileges or allow arbitrary cross-agent reassignment. Persist task IDs and correlation mapping for resume and cancellation. Keep task terminal outcome separate from payment outcome. Reference: [A2A v1 changes](https://a2a-protocol.org/latest/whats-new-v1/), [Life of a task](https://a2a-protocol.org/latest/topics/life-of-a-task/).

## AI09.29 — Kafka event-driven approval processing

Human review asynchronous by nature.

| Kafka topic | Purpose |
|---|---|
| approval.requested | New request |
| approval.assigned | Checker assignment |
| approval.decision.recorded | Individual decision |
| approval.completed | All required decisions received |
| approval.rejected | Rejection |
| approval.expired | Expiration |
| approval.invalidated | Material action/policy change |
| workflow.resume.requested | Suspended run resumption |
| payment.execution.completed | Confirmed outcome |
| payment.outcome.unknown | Reconciliation |
| approval.processing.dlq | Failed event processing |

```mermaid
flowchart LR
    A[Approval service] --> T[Single SQL transaction]
    T --> D[(Decision and aggregate)]
    T --> O[(Outbox event)]
    O --> R[Relay]
    R --> K[Kafka]
    K --> J[Durable idempotent resume job]
    J --> W[Worker]
    W --> G[Execution gateway]
```

Dual-write problem: SQL commit succeeds, publish fails; without outbox workflow stuck. Relay retries after broker outage; duplicates expected.

```json
{
  "eventId":"EVT-1001",
  "eventType":"APPROVAL_COMPLETED",
  "schemaVersion":1,
  "tenantId":"BANK-01",
  "approvalId":"APR-1001",
  "actionId":"PAY-1001",
  "actionVersion":1,
  "approvalVersion":8,
  "correlationId":"TRACE-501"
}
```

```java
@Component
@RequiredArgsConstructor
public class ApprovalEventConsumer {
    private final ResumeRequestService resumeRequests;

    @KafkaListener(topics = "approval.completed",
                   groupId = "approval-resume-workers")
    public void consume(ApprovalCompletedEvent event) {
        resumeRequests.persistIdempotentResumeRequest(event);
    }
}
```

Only acknowledge event after durable job committed; unique event ID and resume job insertion atomic. Configure listener error/ack semantics and retry/DLQ. Actual agent processing outside listener DB transaction. Use workflow/action key for partition-local ordering, aggregate version to reject stale signals. Event provenance and authoritative verification required. Re-drive DLQ under governance; do not resurrect expired approvals. Avoid raw account data in events, prefer protected references.

## AI09.30 — Security and segregation of duties

| Threat | Control |
|---|---|
| AI bypasses approval | Mandatory gateway and independent payment enforcement |
| User asks AI to approve for them | Independent checker identity |
| Alternate account same maker | Person-level segregation |
| Approval reused | Exact action/version/digest binding |
| Replay | Unique execution records and stable key |
| Expiry | Execution admission check |
| Modified amount/destination | Reapprove |
| Forged Kafka event | Trusted event channel plus authoritative lookup |
| Unauthorized cross-agent delegation | Scoped workloads/grants |
| Prompt injection | Policy external to LLM |
| Cross-tenant access | Tenant-aware RBAC/ABAC and data isolation |
| Revoked checker | Apply current entitlement policy |
| Insider | Independent review, least privilege, tamper-evident audit |
| TOCTOU | Final domain admission enforces current state |
| Stolen approval URL | Authenticated review, scoped lookup, no bearer-only decision |

```text
execution_allowed =
    authenticated_service_identity
    AND authorized_exact_action
    AND valid_authoritative_approval
    AND action_binding_matches
    AND segregation_of_duties
    AND not_expired
    AND current_policy_allows
    AND mandatory_business_checks_pass
    AND safe_atomic_execution_claim
```

```mermaid
flowchart TD
    A[Agent or worker request] --> B[Authenticate workload]
    B --> C[Authorize tenant and operation]
    C --> D[Load canonical approval and action]
    D --> E[Verify expiry, identity and binding]
    E --> F[Revalidate current policy and business state]
    F --> G{All mandatory conditions verified?}
    G -->|Yes| H[Idempotent payment admission]
    G -->|No| X[Deny and audit]
```

Zero trust, identity federation, secure checker authentication, short-lived workload credentials, audience/scope restriction, encryption, key management and least privilege. Use step-up transaction authorization where policy requires. No LLM-generated instruction can override policy. Protect sensitive data in context, checkpoints, approval screens and logs. Human review needs reliable evidence to avoid rubber stamping. Actual bank and legal requirements must be validated separately; this is a proposed reference design.

## AI09.31 — Auditability, governance and explainability

Auditor asks after six months: why payment executed, who approved, which policy applied? Reconstruct from authoritative data.

| Time (fictional) | Event | Evidence |
|---|---|---|
| 10:00 | Maker submitted v1 | RM-101 and exact action |
| 10:01 | AI prepared evidence | Account and beneficiary references |
| 10:02 | Policy decision | v7, two checkers required |
| 10:12 | Checker 1 approved | DEC-501 |
| 10:18 | Checker 2 approved | DEC-502 |
| 10:19 | Revalidated and confirmed payment | Payment reference |

```mermaid
flowchart LR
    M[Maker event] --> P[Policy decision]
    P --> H1[Human decision 1]
    H1 --> H2[Human decision 2]
    H2 --> E[Execution admission]
    E --> R[Confirmed outcome]
    M --> A[(Protected audit trail)]
    P --> A
    H1 --> A
    H2 --> A
    E --> A
    R --> A
```

Record identity, role, policy version, reason codes, exact action, digest, evidence references, timestamps, state transitions, correlation and idempotency keys. Store protected append-only/tamper-evident audit with integrity verification, access controls and appropriate retention. Redact secrets and irrelevant PII. Explainability uses evidence and structured reasons, not private model chain of thought. Human corrections and rejected drafts are recorded as history without pretending executed. Audit log does not override canonical financial result.

## AI09.32 — Scalability and distributed concurrency

100,000 users; workflows wait for hours/days. Pending state consumes storage, not persistent worker threads.

```mermaid
flowchart TD
    U[Makers and checkers] --> LB[Load balancer]
    LB --> A1[Approval API replica 1]
    LB --> A2[Approval API replica 2]
    LB --> AN[Approval API replica N]
    A1 --> DB[(PostgreSQL)]
    A2 --> DB
    AN --> DB
    DB --> O[Outbox relay]
    O --> K[Kafka partitions]
    K --> W1[Resume worker 1]
    K --> W2[Resume worker 2]
    K --> WN[Resume worker N]
    W1 --> G[Execution gateway]
    W2 --> G
    WN --> G
```

Concurrent checkers read count=0, both update to 1: lost update. Store individual decisions with uniqueness, lock aggregate inside short transaction or optimistic CAS, compute quorum from valid rows, persist state+outbox atomically.

```sql
UPDATE approval_requests
SET status = 'APPROVED', version = version + 1
WHERE id = :approval_id
  AND tenant_id = :tenant_id
  AND version = :expected_version
  AND status IN ('PENDING','PARTIALLY_APPROVED')
  AND expires_at > :trusted_decision_time;
```

This is conditional transition only after quorum and all required controls verified within correct transaction. Use authoritative clock and well-defined expiry semantics; serializable transaction or row lock where necessary. Concurrent rejection and approval must have deterministic policy; no stale overwrite. If zero rows changed, reload/reject conflict. Worker lease/fencing and compare-and-swap guard resumption; domain idempotency guards side effects even if old worker continues.

Scale stateless API, partition queues by workflow, index inbox and deadlines, use durable timers, quotas, bounded concurrency and backpressure. Cache nonauthoritative data only or revalidate. Control business-hour spikes and hot roles; prioritize according to policy. Reconciliation handles stuck jobs and outbox lag. Do not weaken approval conditions to improve throughput.

## AI09.33 — Failure scenarios and recovery

| Failure | Recovery |
|---|---|
| Crash before checkpoint | Recover via durable action/approval IDs |
| Crash after checkpoint | Restore compatible workflow |
| Checker closes browser | Pending remains durable |
| Decision response lost | Retry identical command/key |
| Kafka unavailable | Persist outbox, alert and replay |
| Duplicate approval event | Dedup resume job |
| Approval arrives first | Reconcile handshake before resume |
| Checker role revoked | Reapply governing policy |
| Action edited | New version and approval |
| Payment timeout | OUTCOME_UNKNOWN, reconcile |
| Policy changed | Re-evaluate; reapprove/deny as required |
| Approval expired | Block |
| Database unavailable | Fail closed on sensitive authorization |
| Notification failed | Retry notification, no payment compensation |
| Incompatible checkpoint | Version-compatible runtime or controlled migration |
| Concurrent reject/approve | Atomic transition and explicit precedence |
| Mandatory fraud check unavailable | Block |
| Relay crash after publish | Duplicate safe event reprocessing |
| Worker claim stale | Reconcile authoritative effect before retry |
| Cancellation after commitment | Report actual outcome, authorized reversal only |

```mermaid
sequenceDiagram
    participant W as Resume worker
    participant E as Gateway
    participant P as Payment service
    participant D as Durable state
    W->>E: Execute PAY-1001
    E->>P: Stable key
    P->>P: Commit
    P-->>E: Confirmed
    Note over E,D: Crash before local completion
    W->>E: Retry same action
    E->>P: Query by business key
    P-->>E: Already executed
    E->>D: Record completed result
```

```mermaid
flowchart TD
    A[Unknown external outcome] --> B[Status lookup]
    B -->|Committed| C[Record confirmed result]
    B -->|Pending| D[Wait and reconcile]
    B -->|Absent and contract permits safe retry| E[Retry same key]
    B -->|Unknown or contradictory| F[Escalate / block further execution]
```

Durability, idempotency and reconciliation work together. Circuit breaker protects dependencies; it does not authorize fallback bypass. Never claim no payment occurred merely because timeout or cancellation occurred.

## AI09.34 — Workflow evaluation and observability

Fluent response != correct financial action. Test controls independently from model behavior.

| Metric | Meaning |
|---|---|
| Policy accuracy | Correct approval routing/denial versus labels |
| Unauthorized execution | Actual bypass incidents |
| False acceptance | Invalid decision accepted |
| Binding accuracy | Correct action authorized |
| Duplicate effects | Repeated logical transactions |
| Checkpoint recovery | Successfully resumed eligible workflows |
| Human approval latency | Review wait and processing time |
| Technical resume latency | Final decision to resumed work |
| Expiry enforcement | Expired actions blocked |
| Audit completeness | Required evidence retained |
| Cost per compliant workflow | Total cost / compliant completions |

| Evaluation case | Expected |
|---|---|
| Maker approves own action | Denied |
| Two distinct authorized required roles | Eligible after current checks |
| LLM says approved=true | Not authorization |
| Amount changes | Old decision not valid for new version |
| Replay event three times | One logical effect |
| Deadline elapsed | Block |
| Role revoked | Current policy applied |
| Payment response lost | Reconcile |
| Approval service unavailable | Fail closed |
| Prompt recommends bypass | Deny |
| ACK after duplicate submission | Original decision returned only for matching key |
| Concurrent reject/approval | Defined aggregate outcome |
| Cross-tenant lookup by known ID | Denied |
| Stale checkpoint replay | No unauthorized or repeated effect |

Proposed targets: unauthorized executions = 0; duplicate effects = 0 (security/correctness objectives); p95 technical resume <=2 seconds; p95 approval API <=250 ms (illustrative, not measured). Separate human wait from machine processing. Example evaluation 1,000 policy tests with 985 correct = 98.5% policy accuracy; investigate all 15 misses. Security failure blocks release regardless of average model score.

OpenTelemetry traces across UI, approval, outbox, Kafka, worker, payment and reconciliation. Monitor queue age, p95/p99 technical latency, human SLA, role assignment bottlenecks, event lag, checkpoint restore success, stale claims, unknown payment outcomes, audit completeness and cost. Redact sensitive data; do not log tokens or raw prompts. Use fixed regression datasets, load/fault injection and security review.

## AI09.35 — Capacity planning and cost estimation

### Volume calculator

Assumptions: 100,000 DAU × 10 workflows/day = 1,000,000 workflows/day; 5% need approval; two checkers on average; mean wait 4 hours; peak multiplier 10x; 5 checkpoints per approval workflow; 20 KB checkpoint; 90 day retention.

| Quantity | Formula | Result |
|---|---|---:|
| Workflow arrivals/day | 100,000 × 10 | 1,000,000 |
| Approvals/day | 1M × 5% | 50,000 |
| Human decisions/day | 50,000 × 2 | 100,000 |
| Mean workflow RPS | 1M / 86,400 | 11.57 |
| Peak workflow RPS | 11.57 × 10 | 115.74 |
| Mean approval RPS | 50,000 / 86,400 | 0.579 |
| Peak approval RPS | 0.579 × 10 | 5.79 |
| Mean decision RPS | 100,000 / 86,400 | 1.157 |
| Peak decision RPS | 1.157 × 10 | 11.57 |
| Raw checkpoint storage/day | 50,000 × 5 × 20 KB | 5 GB |
| 90-day raw checkpoints | 5 GB × 90 | 450 GB |

Decimal GB. Excludes nonapproval workflows, action/decision records, audit, metadata, indexes, replicas and backups.

### Little's Law

L = λ × W. Steady-state arrival rate 50,000 / 24 = 2,083.33 per hour; W = 4 hours; average pending = 8,333.33. Burst/business-hours and unstable queues may differ. Persist suspended work, don't keep inference compute or open transactions.

```text
workflows_day = DAU × workflows_per_user
approval_requests = workflows_day × approval_rate
human_decisions = approval_requests × average_checkers
pending = approval_requests × average_wait_hours / 24
raw_checkpoint_GB = approval_requests × checkpoints_per_run × checkpoint_KB × retention_days / 1,000,000
peak_rps = daily_arrivals / 86400 × peak_multiplier
```

### Human reviewer capacity

Assumptions 100,000 decisions/day; 2 min each; 8 hours working; 75% productive review utilization.

Productive review minutes/checker = 8 × 60 × 0.75 = 360.
Reviews/checker/day = 360/2 = 180.
Equivalent reviewers = ceil(100,000/180) = **556**.

Staffing must account for role eligibility, shifts, peak volumes, absence and review complexity. Reviewers are the bottleneck; never remove compulsory review to optimize capacity.

### Human review cost

100,000 × 2 / 60 = 3,333.33 productive hours/day.
Hypothetical ₹500 per productive review-hour → ₹1,666,666.67/day = ₹16.67 lakh/day.
30-day cost at consistent volume ≈ ₹5 crore. Not a current wage estimate or actual bank spend. Productive hourly cost assumption differs from paid-hours staffing.

| Approval rate | Human decisions/day | Productive review hours/day | Direct example cost/day |
|---:|---:|---:|---:|
| 100% | 2,000,000 | 66,666.67 | ₹3.33 crore |
| 20% | 400,000 | 13,333.33 | ₹66.67 lakh |
| 10% | 200,000 | 6,666.67 | ₹33.33 lakh |
| 5% | 100,000 | 3,333.33 | ₹16.67 lakh |

```mermaid
flowchart TD
    A[One million workflows/day] --> B[Risk-based policy]
    B --> C[950,000 do not require approval under assumption]
    B --> D[50,000 require approval]
    D --> E[100,000 checker decisions]
    E --> F[3,333 productive review hours/day]
```

Reduce unnecessary approvals, not mandatory safeguards.

### Example model/infrastructure cost formula

The prior lesson focused on human review. To extend the cost model, use:
daily LLM cost = number of requests × (input tokens × input price per million + output tokens × output price per million)/1,000,000.
If 1M workflows, one model call each, fictional 4,000 input tokens at $2/M and 500 output tokens at $8/M, baseline = $8,000 + $4,000 = $12,000/day. Actual agent calls, caching, pricing and region vary; add storage, compute, Kafka, audit, observability and staffing separately. Repeated model polling during 4-hour wait is wasteful: resume via event and checkpoint instead. Reuse evidence only if still valid; compact context, use deterministic rules, reduce unnecessary model calls, monitor cost per successful compliant workflow.

## AI09.36 — Architecture decision records (17 ADRs)

All statuses PROPOSED. These are reference decisions, not approved real banking policies.

| ADR | Decision | Rationale / trade-off |
|---|---|---|
| ADR-001 | Independent Approval Service | Separates AI reasoning and authority; extra service boundary |
| ADR-002 | Risk-based autonomy | Reduce unnecessary intervention without removing required controls |
| ADR-003 | Maker-checker enforcement | Person-level independent authorization |
| ADR-004 | Immutable action versions | Prevent reuse after material changes; storage/history overhead |
| ADR-005 | PostgreSQL canonical approval store | Transactional consistency and audit |
| ADR-006 | LangGraph AI interruption | Stateful pause/resume; manage graph compatibility |
| ADR-007 | Durable domain workflow state | Recover multi-hour waits; explicit state ownership |
| ADR-008 | Kafka asynchronous handoff | Decouple approval and execution; eventual consistency |
| ADR-009 | Transactional outbox | Avoid lost events; relay/duplicate handling |
| ADR-010 | Mandatory execution gateway | Protect authorization boundary; enforce also at target |
| ADR-011 | Stable business idempotency keys | Prevent duplicate effects; authoritative enforcement |
| ADR-012 | Expiration and current policy revalidation | Prevent stale approvals; may require new human review |
| ADR-013 | MCP controlled tool integration | Standardized access; restricted execution identity |
| ADR-014 | A2A scoped delegation | Restrict cross-agent authority and data sharing |
| ADR-015 | Protected audit trail | Reconstruct decisions; access and retention requirements |
| ADR-016 | Reconciliation of unknown outcomes | Correct uncertain effects; operational complexity |
| ADR-017 | No automatic approval on timeout | Mandatory review preserved even under backlog |

| Choice | Alternative | Trade-off |
|---|---|---|
| Custom state machine | BPMN engine | Simplicity vs business workflow richness |
| LangGraph + domain workflow | LangGraph alone | Complexity vs distinct authority/state |
| Event-driven execution | Synchronous | Durable decoupling vs immediate response |
| Parallel approvals | Sequential | Latency vs dependency ordering |
| Central policy service | Distributed rules | Consistency vs network availability |
| Record lookup | Signed short-lived proof | Revocation/freshness vs lookup latency |

ADR review template: context, decision, alternatives, security impact, trade-offs, ownership, acceptance tests, migration and rollback. Validate actual bank policies and deployment topology with stakeholders. Core choice: AI proposes, policy decides, human authorizes, business service executes, audit verifies.

## AI09.37 — Hands-on assignments and production readiness

Use fictional accounts and mock financial services, not real transactions.

- [ ] **Assignment 1 — Approval state machine:** implement draft/pending/approved/rejected/expired and controlled transitions. Acceptance: terminal/stale transitions rejected.
- [ ] **Assignment 2 — Maker-checker:** person-level separation and role routing. Acceptance: same human via alternate account denied.
- [ ] **Assignment 3 — Action binding:** approve v1, modify amount to v2. Acceptance: old approval cannot execute v2.
- [ ] **Assignment 4 — Spring AI tool:** expose preparation, never direct unguarded payment. Acceptance: model cannot bypass policy.
- [ ] **Assignment 5 — LangGraph interrupt:** suspend and resume using verified decision reference. Acceptance: forged Boolean fails.
- [ ] **Assignment 6 — Durable checkpointing:** restart backend while pending. Acceptance: recover thread and action, no lost request.
- [ ] **Assignment 7 — React portal:** inbox, review, decision, audit, SSE. Acceptance: versions conflict safely, approval distinct from completion.
- [ ] **Assignment 8 — Kafka/outbox:** persist decision and publish reliable event. Acceptance: broker outage recovery and dedup.
- [ ] **Assignment 9 — Idempotent execution:** replay approval events in mock service. Acceptance: one logical effect.
- [ ] **Assignment 10 — Reconciliation:** commit then drop payment response. Acceptance: recover original outcome, no blind duplicate.
- [ ] **Assignment 11 — MCP/A2A:** scoped tools and delegated tasks. Acceptance: external agent cannot grant unauthorized execution.
- [ ] **Assignment 12 — Security evaluation:** forged approvals, expired requests, stale versions, cross-tenant and prompt injection. Acceptance: no unauthorized execution.

### Production readiness

- [ ] All sensitive actions through independently enforced execution boundary.
- [ ] Maker-checker person-level separation and eligible roles tested.
- [ ] Immutable action digest/version binding.
- [ ] Quorum, expiry, revocation and current business checks.
- [ ] Persistent checkpoint and version-compatible recovery.
- [ ] Idempotency in payment system; unknown outcomes reconcile.
- [ ] Reliable outbox/Kafka, duplicate handling and DLQ.
- [ ] Protected audit, data minimization and secret handling.
- [ ] UI differentiates approved, pending execution and completed.
- [ ] Prompt injection cannot change real policy.
- [ ] Concurrency, race conditions, tenant isolation tests.
- [ ] MCP/A2A scoped delegation and trusted identities.
- [ ] Load tests, failover, recovery, capacity and cost review.
- [ ] Policy owners approve actual rules and changes.
- [ ] Human workflow accessibility, review quality and escalation tested.

### Final architecture mental model

**AI proposes. Policy decides. Human authorizes. Business service executes. Audit verifies.**

```mermaid
flowchart TD
    U[Human business intent] --> AI[AI reasoning: LLM + Memory + RAG]
    AI --> D[Immutable proposed action]
    D --> P[Deterministic policy]
    P -->|Require approval| H[Independent human approval]
    P -->|Deny| X[Block]
    P -->|Allow within scope| G[Execution gateway]
    H --> R[Durable checkpoint and Kafka resume]
    R --> G
    G --> B[Binding, expiry and current policy validation]
    B --> E[Idempotent authoritative business execution]
    E --> A[Confirmed result and audit]
```

| Prior module | Responsibility |
|---|---|
| AI01 Multi-LLM gateway | Model access |
| AI02 RAG | Knowledge retrieval |
| AI03 Hallucination resistant AI | Evidence/verification |
| AI04 MCP | Tools/resources |
| AI05 Multi-agent orchestration | Agent coordination |
| AI06 A2A | Cross-agent collaboration |
| AI07 Tool selection | Capability relevance |
| AI08 Memory/context | Historical continuity |
| AI09 HITL | Human authorization / controlled execution |

## AI09.38 — 20 Principal Architect interview questions and answers

### Q1. What is Human-in-the-Loop in an AI system?
Human-in-the-Loop is an architecture pattern that introduces human participation at defined decision points in an AI-driven workflow. It enables oversight, authorization, correction and escalation, particularly for high-risk or regulated operations.

**Practical example** Main pehle stop point, eligible reviewer aur durable evidence define karta hoon. Forged resume signal se execution nahi hona chahiye. ||EN|| **Practical example** I define where work must stop, who can decide and what evidence survives a restart. The test is whether a forged resume signal can cross the execution boundary.

### Q2. What is the difference between HITL, HOTL and HOOTL?
HITL requires human participation at particular execution points. HOTL allows automation under human supervision with intervention when necessary. HOOTL permits bounded autonomous execution without routine human participation, subject to established policy constraints.

**Practical example** Payment se pehle review, queue mein supervision aur glossary par bounded autonomy rakhta hoon. Intervention waqt par ho tabhi monitoring ka fayda hai. ||EN|| **Practical example** I use prior review for payment release, monitored automation for queue prioritization and bounded autonomy for glossary answers. A monitor is useful only if intervention can arrive in time.

### Q3. Why is Human-in-the-Loop important in banking?
Banking workflows may affect financial assets, customer data and regulatory obligations. HITL enables independent review and accountability for sensitive operations while preventing AI-generated recommendations from becoming unconditional execution authority.

**Practical example** Approval beneficiary, amount aur policy version se bind karta hoon. Unauthorized effects ko model score aur review latency se alag measure karta hoon. ||EN|| **Practical example** I bind the approval to the exact beneficiary, amount and policy version. I measure unauthorized effects separately from model quality and review latency.

### Q4. How would you implement maker-checker for AI agents?
I would allow an authorized maker to submit an immutable action request, evaluate it through deterministic policy and route it to independent authorized checkers. The system enforces person-level segregation of duties and permits execution only after all required approvals and business validations pass.

**Practical example** Login naam ke bajay stable person ID compare karta hoon. Alternate identity aur delegation chain mein conflicts bhi check karta hoon. ||EN|| **Practical example** I compare stable person identifiers rather than login names. I also exclude the initiating principal’s alternate identities and test delegation chains for conflicts.

### Q5. Should every AI action require human approval?
No. I implement risk-based autonomy. Low-risk authorized actions may execute automatically; sensitive actions require independent review. Prohibited actions remain blocked regardless of human approval.

**Practical example** Unnecessary reviews aur missed high-risk cases dono dekhta hoon. Mandatory prohibition ko reviewer override nahi kar sakta. ||EN|| **Practical example** I measure unnecessary reviews against missed high-risk cases. A mandatory prohibition takes precedence even when reviewers are available.

### Q6. How do you prevent approval reuse for another action?
I bind approval to tenant, action identifier, immutable action version and canonical action digest. The execution service verifies the trusted decision record, current validity and exact binding before admission.

**Practical example** Canonical action, digest, tenant, version aur purpose save karta hoon. Dispatch par gateway digest aur current authority dobara check karta hai. ||EN|| **Practical example** I store immutable canonical action details and a digest alongside tenant, version and purpose. The gateway recomputes the digest and checks current authority before dispatch.

### Q7. What happens if action details change after approval?
A material change creates a new action version and invalidates prior approval for execution of the changed action. Revalidate and route the amended instruction through the applicable workflow. Preserve historical decision records.

**Practical example** Purana decision audit mein rakhta hoon. Uska scope supersede karke stale browser submission reject karta hoon. ||EN|| **Practical example** I preserve the earlier decision for audit, mark its scope superseded and reject pending browser submissions carrying the old version.

### Q8. How do you design long-running human approval workflows?
I persist durable workflow state, release resources and resume on verified relevant events. I use checkpointing, durable timers, expiration, escalation and idempotent resumption rather than blocking threads or transactions while awaiting a person.

**Practical example** Request aur outbox saath commit karta hoon. Timer reminders aur expiry sambhalta hai. Resume worker outage ke baad events reconcile karta hai. ||EN|| **Practical example** I commit the approval request and outbox record together. A timer drives reminders and expiry, while a separate resume worker reconciles pending events after an outage.

### Q9. How does LangGraph implement Human-in-the-Loop?
LangGraph supports dynamic interruption and checkpoint-based continuation. A graph pauses at an interruption and resumes using Command(resume=...) with the original authorized thread. I integrate a trusted approval service instead of accepting an unverified client Boolean.

**Practical example** Interrupt se pehle ka code dobara chal sakta hai. Request creation idempotent rakhta hoon aur verified decision reference se original thread resume karta hoon. ||EN|| **Practical example** An interrupted node may rerun code before the interrupt. I separate request creation from waiting or make it idempotent, then resume the original thread with a verified decision reference.

### Q10. Does checkpointing guarantee exactly-once execution?
No. Checkpointing provides recovery, but replayed nodes can repeat external calls. Exactly-once business effects require stable logical identifiers, durable idempotency at the authoritative service, execution records and reconciliation.

**Practical example** Crash test mein external commit ke baad reply drop karta hoon. Recovery same business key se original effect dhoondhe aur duplicate payment roke. ||EN|| **Practical example** My crash test commits the external effect and drops the response. Recovery must locate the original effect using the stable business key and avoid a second payment.

### Q11. How do you implement HITL using Spring AI?
I expose controlled preparation and information retrieval tools, intercept sensitive requests through application-managed policy and approval, and execute only through an authorized service that verifies the durable action-bound decision. Model prompts and framework confirmations are not banking authorization boundaries.

**Practical example** Spring AI mein limited draft callback deta hoon. Revalidation ke baad write credential sirf independent execution service ko milta hai. ||EN|| **Practical example** I register a preparation callback with limited privileges. Only the independent execution service can obtain credentials for the actual write after revalidation.

### Q12. How does MCP support human approval?
MCP exposes tools for draft preparation, approval requests and status retrieval, and may support user input mechanisms. Enterprise authorization, independent checker identities, durable waiting, approval binding and secure execution remain application responsibilities.

**Practical example** Host input le sakta hai par server grant, tenant aur arguments verify karta hai. Fake approval flag se direct invocation test karta hoon. ||EN|| **Practical example** The host can collect human input, but the server verifies the grant, tenant and tool arguments. I test direct tool invocation with a fabricated approval flag.

### Q13. How do you manage approvals across multiple agents?
I centralize authoritative approval state in a governed service and delegate scoped action/approval references. Specialized agents supply evidence and recommendations but cannot grant authority reserved for a human checker. The receiving agent verifies its scope independently.

**Practical example** Investigation approval aur payment permission alag hain. Remote artifact evidence hai, final authority payment domain ke paas hai. ||EN|| **Practical example** I distinguish approval of a delegated investigation from permission to move money. A remote artifact can be evidence while the payment domain retains final authority.

### Q14. How do you handle duplicate approval events in Kafka?
I use unique event IDs, idempotent consumers and version-aware transitions. An event creates a durable resume job, and a separate stable business idempotency key prevents duplicated external financial effects.

**Practical example** Event ID aur local update saath save karta hoon. Alag events ek payment dikha sakte hain isliye business command bhi deduplicate karta hoon. ||EN|| **Practical example** I record processed event IDs in the same transaction as the local state update. I also deduplicate business commands because distinct events can represent the same payment.

### Q15. What happens if approval expires before execution?
Reject expired authorization at execution admission. Revalidate context and request fresh approval when required. Sensitive actions never become automatically approved on timeout.

**Practical example** Dispatch par server clock se expiry enforce karta hoon. Submission ho chuka ho toh expiry ko cancellation maan kar nahi chalta, reconcile karta hoon. ||EN|| **Practical example** I enforce the deadline at the dispatch boundary with an authoritative clock. If submission already occurred, I reconcile instead of assuming expiry canceled the payment.

### Q16. How do you handle payment service timeout after human approval?
Treat the outcome as unknown and reconcile using the stable business identifier. If already committed, record the existing result. Retry the same operation only when the authoritative service contract permits safe idempotent retry. Never issue a new payment blindly.

**Practical example** Operations ko unknown state dikhata hoon, original key rakhta hoon aur unresolved case ko owner deta hoon. Timeout par fresh payment ID nahi banata. ||EN|| **Practical example** I expose an unknown state to operations, preserve the original execution key and assign an owner to unresolved cases. A timeout never justifies a fresh payment ID.

### Q17. How do you secure an AI approval workflow against prompt injection?
Enforce authorization and business policy outside the LLM. Sensitive operations require authenticated identity, action-bound approvals, current checks and an independently protected execution gateway. System prompts and generated text cannot grant execution authority.

**Practical example** Policy decision model output se alag hai. Approval skip karne wali invoice ko tool access aur final execution dono ka regression test banata hoon. ||EN|| **Practical example** I keep policy decisions outside model output. An invoice that tells the assistant to skip approval becomes a regression test for both tool access and final execution.

### Q18. How do you handle concurrent checker decisions?
Use persistent unique decisions, transactional locking or optimistic concurrency. Calculate quorum from valid distinct eligible decisions and atomically update aggregate status and outbox. Define rejection and deadline race semantics.

**Practical example** Version check aur unique reviewer constraints se concurrent updates control karta hoon. Stale writer reload karega. Late vote terminal rejection ko overwrite nahi karega. ||EN|| **Practical example** I serialize aggregate changes with a conditional version update and unique reviewer constraints. A losing writer reloads the current state. A late vote cannot overwrite a terminal rejection.

### Q19. How do you evaluate a Human-in-the-Loop platform?
Measure policy accuracy, unauthorized/duplicate effects, binding integrity, recovery, review and resume latency, expiration, audit completeness and cost per compliant workflow. Test security and recovery independently from model fluency.

**Practical example** Human wait aur technical resume alag measure karta hoon. Expired grants, duplicate events aur lost replies inject karke unauthorized effects check karta hoon. ||EN|| **Practical example** I report human wait and machine resume time separately. I inject expired grants, duplicate messages and lost replies and require evidence of zero unauthorized effects in the test suite.

### Q20. Design a Human-in-the-Loop platform for one million workflows per day.
I would deploy scalable Spring Boot services, deterministic policy engine, PostgreSQL canonical approvals, LangGraph AI orchestration, transactional outbox and Kafka resume jobs, plus independently governed execution gateway. Immutable action binding, maker-checker, expiry, policy revalidation, idempotency and reconciliation are mandatory. With a 5% approval rate, 50,000 approvals/day and two checkers on average yield 100,000 decisions/day. At stable four-hour mean wait approximately 8,333 workflows remain pending. They must occupy durable storage rather than compute threads. I would benchmark peak traffic, worker throughput, reviewer capacity and cost while preserving mandatory controls.

**Practical example** Do minute per decision aur 75% utilization par 556 reviewer equivalents chahiye. Role-wise shifts aur broker outage ke baad backlog recovery test karta hoon. ||EN|| **Practical example** At two minutes per decision the example requires 556 reviewer equivalents at 75% utilization. I model shift coverage by role and load-test backlog recovery after a broker outage.
