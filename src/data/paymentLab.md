## 1. Business requirements

Imagine karo hum Banking Payment Platform design kar rahe hain. Customer Account A se Account B mein ₹50,000 transfer karta hai. Humko correctness, availability aur recovery ek saath design karni hai. ||EN|| A customer transfers ₹50,000 from Account A to Account B. The bank must keep balances correct, remain available and recover interrupted work.

| Requirement | Expected behavior |
|---|---|
| Financial correctness | Debit/credit correct amount aur beneficiary ke liye hon; balanced ledger posting. | ||EN|| | Financial correctness | Post a balanced debit and credit for the correct amount and beneficiary. |
| Duplicate prevention | Same logical payment do baar execute na ho. | ||EN|| | Duplicate prevention | Execute each logical payment once. |
| High availability | Single server failure se platform down na ho. | ||EN|| | High availability | Survive a single server failure. |
| Fault isolation | Ek service failure doosri independent service ko unnecessarily impact na kare. | ||EN|| | Fault isolation | Contain a failed service so independent work continues. |
| Data durability | Acknowledged transactions lose na hon within defined fault model. | ||EN|| | Data durability | Preserve acknowledged transactions within the fault model. |
| Recovery | Interrupted workflow durable state se resume ho. | ||EN|| | Recovery | Resume interrupted work from durable state. |
| Scalability | Peak traffic safely handle ho. | ||EN|| | Scalability | Handle peak traffic safely. |
| Observability | Har transaction traceable ho. | ||EN|| | Observability | Trace every payment. |
| Security | Unauthorized transfers, replays and status reads prevented. |

### Proposed non-functional requirements

| Metric | Illustrative target |
|---|---|
| Payment acceptance API availability SLO | 99.99% |
| Peak platform traffic | 10,000 requests/s |
| Payment acceptance p95 | 500 ms |
| Duplicate effective financial debits | Zero tolerated |
| Committed ledger data loss | Zero tolerated within explicitly stated durability guarantees |

Payment acceptance aur payment completion different SLIs hain. HTTP 202 means durable acceptance, not settlement. Measure completion time, unresolved payment age and financial invariants separately. ||EN|| Measure acceptance and completion separately. This API returns HTTP 202 after durable acceptance. Track settlement time, unresolved payment age and ledger integrity independently.

For a balanced ledger transaction, total debits = total credits (per currency or accounting model). Use decimal money types, immutable ledger entries and a unique transaction reference. Financial correctness must survive retries and failover.

## 2. Complete high-level architecture (HLD)

```mermaid
flowchart TD
    U["React / Mobile Banking: error boundary, idempotency key"]
    Edge["CDN, DNS, WAF: DDoS protection"]
    LB["Load Balancer: health checks, failover"]
    GW["API Gateway / BFF: auth, rate limit, deadline"]
    U --> Edge --> LB --> GW
    subgraph AZ["Multi-AZ Kubernetes cluster"]
        P1["Payment Service AZ-1"]
        P2["Payment Service AZ-2"]
        P3["Payment Service AZ-3"]
    end
    GW --> P1
    GW --> P2
    GW --> P3
    P1 --> PD[("Payment DB: payments, saga, outbox")]
    P2 --> PD
    P3 --> PD
    P1 --> Client["Resilient clients: timeout, retry, backoff, jitter, CB, bulkhead, fallback"]
    P2 --> Client
    P3 --> Client
    Client --> A["Account Service"]
    Client --> L["Ledger Service"]
    Client --> S["Settlement Service"]
    A --> AD[("Account DB + replica")]
    L --> LD[("Ledger DB + replica")]
    S --> SD[("Settlement DB + replica")]
    PD --> Relay["Outbox relay / CDC"]
    Relay --> K["Kafka: replication, retry topics, DLQ"]
    K --> P1
    K --> P2
    K --> P3
    K --> N["Notification workers"]
    R["Reconciliation workers"] --> PD
    R --> L
    R --> S
    O["Observability: OpenTelemetry, Prometheus, Grafana, alerts"]
    O -.-> GW
    O -.-> P1
    O -.-> PD
    O -.-> LD
    O -.-> K
```

This is a logical diagram: resilient client is a library/policy inside each service, not a separate mandatory network hop. Outbox tables are colocated with the business records they protect. Reconciliation can poll durable state independently of Kafka. For an internal same-ledger transfer, ledger owns both postings and balances atomically; external settlement and FX are additional participants only where needed.

| Layer | Technology (proposed baseline) |
|---|---|
| Frontend | React, TypeScript |
| API Gateway | Spring Cloud Gateway |
| Backend | Java 21, Spring Boot |
| Resilience | Resilience4j |
| Database | PostgreSQL |
| Event streaming | Apache Kafka |
| CDC | Debezium or polling outbox relay |
| Cache | Redis (non-authoritative reads only) |
| Container orchestration | Kubernetes / AWS EKS |
| Load balancing | AWS ALB |
| DB infrastructure | AWS RDS Multi-AZ, appropriate topology |
| Monitoring | Prometheus, Grafana |
| Distributed tracing | OpenTelemetry |
| Load testing | k6, JMeter |
| Chaos engineering | Chaos Mesh, AWS Fault Injection Service |

## 3. Seven layers of resilience

| Layer | Responsibility | Patterns |
|---|---|---|
| L1 Frontend | Customer experience | Error Boundary, timeout, safe retry |
| L2 Gateway | Traffic protection | Authentication, authorization, rate limiting, load shedding |
| L3 Infrastructure | Availability | Redundancy, health check, failover |
| L4 Communication | Dependency protection | Timeout, retry, circuit breaker, bulkhead, fallback |
| L5 Business | Financial consistency | Saga, idempotency, ACID |
| L6 Data and events | Durable processing | Outbox, Inbox, Kafka replication |
| L7 Recovery | Failure resolution | Reconciliation, DLQ, checkpointing |

Har layer different problem solve karti hai. Sirf Circuit Breaker laga dene se complete banking system resilient nahi banta. Reliability = correct operation; availability = accessible when needed; resilience = failure absorb, isolate and recover. Fault tolerance = specified faults ke bawajood correct service continue karna; high availability = downtime minimize karna. ||EN|| Each layer handles a different failure. A circuit breaker alone cannot protect a payment end to end.

## 4. Normal payment flow — happy path

```mermaid
sequenceDiagram
    participant UI as React
    participant GW as API Gateway
    participant PS as Payment Service
    participant DB as Payment DB
    participant R as Outbox Relay
    participant K as Kafka
    participant LS as Ledger Service
    participant NS as Notification
    UI->>GW: POST payment + Idempotency-Key
    GW->>GW: Authenticate, authorize, rate limit
    GW->>PS: Create payment
    PS->>DB: Save payment and outbox atomically
    DB-->>PS: Commit successful
    PS-->>GW: 202 Accepted, PENDING
    GW-->>UI: Payment reference and status
    R->>DB: Read committed outbox
    R->>K: Publish PaymentCreated
    K->>PS: Consume PaymentCreated
    PS->>LS: Execute transfer with stable payment ID
    LS->>LS: Atomic debit and credit
    LS-->>PS: COMMITTED
    PS->>DB: Mark COMPLETED + completion outbox
    R->>K: Publish PaymentCompleted
    K->>NS: Send notification
    UI->>GW: GET payment status
    GW->>PS: Query payment
    PS-->>GW: COMPLETED
    GW-->>UI: COMPLETED
```

| Step | Operation | Pattern |
|---:|---|---|
| 1 | Customer clicks transfer | Stable idempotency key |
| 2 | Validate customer and account ownership | AuthN/AuthZ |
| 3 | Control traffic | Rate limiting |
| 4 | Route to healthy instance | Load balancing |
| 5 | Check same logical payment | Idempotency |
| 6 | Save record and outgoing event | Transactional Outbox |
| 7 | Return PENDING | Async acceptance |
| 8 | Publish and deliver event | Kafka, durable messaging |
| 9 | Execute business workflow | Saga when independent steps needed |
| 10 | Call ledger | Timeout, Circuit Breaker, Bulkhead |
| 11 | Commit debit and credit | ACID |
| 12 | Mark completed + event atomically | State management, outbox |
| 13 | Send notification | Event-driven processing |

Client ko status endpoint ka URL and payment ID return karo. Persist before acknowledging. If acceptance response itself lost, recover reference with original client idempotency key, scoped to customer and authorized request. ||EN|| Persist the payment before returning its ID and status URL. If the response is lost, recover the reference using the original customer-scoped key after checking authorization.

## 5. Payment failure simulator

Initial transfer amount ₹50,000. Each scenario is independent and assumes no duplicate effects when idempotency is properly enforced.

| Scenario | Impact location | Protection | Initial payment state | Ledger state | Debited |
|---|---|---|---|---|---:|
| Normal payment | None | Normal flow | COMPLETED | COMMITTED | ₹50,000 |
| Ledger response lost | Ledger call/network | Timeout + Reconciliation | UNKNOWN | COMMITTED | ₹50,000 |
| Ledger unavailable before execution | Ledger call | Circuit Breaker + Bulkhead | PENDING | NOT EXECUTED | ₹0 |
| Duplicate payment | Payment Service | Idempotency | COMPLETED | COMMITTED | ₹50,000 |
| Kafka unavailable | Outbox relay | Transactional Outbox | PENDING | NOT EXECUTED | ₹0 |
| Pod crashes after acceptance | Payment instance | Health Check + Failover | PENDING | NOT EXECUTED | ₹0 |
| Excess traffic before acceptance | Gateway | Rate Limiting + Load Shedding | NOT ACCEPTED | NOT EXECUTED | ₹0 |
| Notification provider fails | Notification worker | Graceful Degradation + DLQ | COMPLETED | COMMITTED | ₹50,000 |

### Scenario execution and recovery steps

- **Normal:** Validate request/key → persist payment and outbox → execute ledger → update status → notify.
- **Ledger response lost:** Ledger commits → response lost → timeout → UNKNOWN → reconcile by payment ID → confirm completion without second debit.
- **Ledger down:** Payment accepted → eligible calls fail → breaker opens after configured threshold → bulkhead limits concurrency → half-open probe succeeds → controlled worker resumes. Before retry, establish outcome or use ledger's durable idempotency.
- **Duplicate request:** First transfer commits → customer retries same logical request/key → unique constraint finds existing payment → existing result returned. A changed payload under same key is a conflict, not a new transfer.
- **Kafka unavailable:** DB commit succeeds → publish fails → outbox retained → Kafka recovers → relay publishes → consumer processes idempotently.
- **Pod failure:** DB record already committed → pod crashes → unhealthy endpoint removed → healthy pod processes new calls → leased worker resumes accepted work.
- **Traffic spike:** Incoming traffic exceeds safe admission rate → 429 or 503 as appropriate → rejected request was not accepted; existing work protected. Retry requires new admission and same logical idempotency key.
- **Notification failure:** Financial transaction stays completed → notification retry independently → DLQ/alert if exhausted. Never reverse a valid financial transfer because SMS failed.

For successful recovery of timeout/down/Kafka/pod scenarios, final state is COMPLETED, ledger COMMITTED, ₹50,000 debited once, duplicate debit ₹0. This is a teaching assumption, not an unconditional guarantee. If ledger definitively rejects, final state is FAILED; unresolved outcomes remain UNKNOWN or manual review.

```mermaid
flowchart TD
    A[Inject failure] --> B{Failure type}
    B -->|Timeout after dispatch| C[UNKNOWN]
    C --> R[Reconcile authoritative outcome]
    B -->|Dependency unavailable before dispatch| D[Pending and controlled reschedule]
    B -->|Kafka outage| E[Retain outbox]
    B -->|Pod crash| F[Lease expiry and resume]
    B -->|Duplicate| G[Return existing result]
    B -->|Overload before acceptance| H[Reject safely]
    B -->|Notification failure| I[Retry notification independently]
    D --> J[Resume with stable transaction ID]
    E --> J
    F --> J
    J --> R
    R --> K{Confirmed outcome?}
    K -->|Committed| L[COMPLETED]
    K -->|Rejected| M[FAILED]
    K -->|Unknown| N[Schedule verification or manual review]
```

## 6. Most important scenario — payment committed but response lost

```mermaid
sequenceDiagram
    participant P as Payment Service
    participant L as Ledger Service
    participant D as Payment DB
    participant R as Reconciliation Worker
    P->>L: Transfer PAY-1001, INR 50000
    L->>L: Debit and credit committed
    L--xP: Response lost
    P->>P: Timeout after 2 seconds
    P->>D: Mark UNKNOWN
    R->>D: Find unresolved payments
    R->>L: GET status PAY-1001
    L-->>R: COMMITTED
    R->>D: Mark COMPLETED + outbox
    Note over R,D: No additional debit
```

| Pattern | Responsibility |
|---|---|
| Timeout | Caller wait terminate karta hai; backend transaction may continue. | ||EN|| | Timeout | End the caller’s wait while backend work may continue. |
| Circuit Breaker | Repeated unhealthy dependency calls stop karta hai. | ||EN|| | Circuit Breaker | Pause calls to an unhealthy dependency. |
| Bulkhead | Independent workloads ke resources protect karta hai. | ||EN|| | Bulkhead | Protect resources for independent workloads. |
| Idempotency | Same logical payment ka duplicate debit prevent karta hai. | ||EN|| | Idempotency | Prevent duplicate debits for the same payment. |
| Fallback | Customer ko honest pending or verifying status show karta hai. | ||EN|| | Fallback | Show the customer a pending or verifying state. |
| Reconciliation | Actual outcome authoritative ledger se verify karta hai. | ||EN|| | Reconciliation | Verify the outcome against the authoritative ledger. |
| Saga | Remaining workflow safely continue or compensate karta hai. | ||EN|| | Saga | Continue or compensate the remaining workflow safely. |

Timeout ka matlab failure nahi; caller ko definitive result nahi mila. Ledger NOT_FOUND bhi immediate failure prove nahi karta if processing may be in flight or status read is stale. Check authoritative status and retry only under robust idempotency and known semantics. Reconcile discrepancies and audit each change. ||EN|| A timeout leaves the result uncertain. Even NOT_FOUND can reflect an in-flight request or stale read. Verify authoritative status, retry only with known idempotency guarantees, reconcile discrepancies and audit changes.

## 7. Payment state machine

```mermaid
stateDiagram-v2
    [*] --> RECEIVED
    RECEIVED --> PENDING: durable acceptance
    PENDING --> PROCESSING: worker claims lease
    PROCESSING --> COMPLETED: confirmed commit
    PROCESSING --> FAILED: definitive rejection
    PROCESSING --> PENDING: no dispatch, controlled reschedule
    PROCESSING --> UNKNOWN: ambiguous response or crash after possible dispatch
    UNKNOWN --> RECONCILING
    RECONCILING --> COMPLETED: authoritative commit
    RECONCILING --> FAILED: authoritative rejection
    RECONCILING --> UNKNOWN: still unresolved, backoff
    RECONCILING --> PENDING: safe to resume, verified or idempotent
    RECONCILING --> MANUAL_REVIEW: exceeded policy
    PROCESSING --> COMPENSATING: saga failure confirmed; prior steps need reversal
    COMPENSATING --> COMPENSATED: confirmed reversal
    UNKNOWN --> MANUAL_REVIEW: escalation
    COMPENSATING --> MANUAL_REVIEW: reversal uncertain
```

| State | Meaning |
|---|---|
| RECEIVED | Request reached server; not yet durably accepted |
| PENDING | Payment durably accepted |
| PROCESSING | Worker claimed execution |
| UNKNOWN | Actual financial outcome uncertain |
| RECONCILING | Authoritative outcome being verified |
| COMPLETED | Confirmed successful payment |
| FAILED | Definitive failure confirmed |
| COMPENSATING | Auditable compensating steps in progress |
| COMPENSATED | Required compensating steps confirmed |
| MANUAL_REVIEW | Automated recovery insufficient |

Persist conditional state changes using version columns and fencing/lease tokens. Crash in PROCESSING may mean operation did or did not execute. Expired leases must trigger verification before unsafe replay. Don't overwrite terminal outcomes with stale worker responses. Audit changes, reason codes and timestamps.

## 8. Timeout, Retry and Circuit Breaker internally

### Illustrative dependency policy

| Configuration | Example |
|---|---:|
| Overall operation deadline | 3 s |
| Connection timeout | 200 ms |
| Total per-attempt time budget | 800 ms |
| Maximum attempts (initial + retries) | 3 |
| First backoff | 100 ms |
| Second backoff | 200 ms |
| Circuit breaker window | 100 calls |
| Minimum measured calls | 20 |
| Failure threshold | 50% |
| Open duration | 10 s |
| Half-open probes | 5 |
| Concurrent calls per service instance | 40 |

```mermaid
flowchart TD
    A[Overall deadline] --> B[Retry controller: bounded attempts + backoff + jitter]
    B --> C{Circuit breaker permits?}
    C -->|No| X[Fail fast or schedule safely]
    C -->|Yes| D{Bulkhead slot available?}
    D -->|No| X
    D -->|Yes| E[HTTP client: bounded attempt / connect / read]
    E --> F[Ledger Service: idempotent operation]
    F --> G{Result}
    G -->|Success| H[Return result]
    G -->|Safe transient error, budget remains| B
    G -->|Ambiguous financial write| I[Persist UNKNOWN and reconcile]
    G -->|Definitive rejection or exhausted budget| J[Controlled result]
```

This is one possible explicit composition; choose and test aspect ordering. In this model breaker observes eligible attempts, and each attempt obtains and releases a bulkhead slot. Backoff should not hold scarce slots. Respect remaining deadline and avoid retrying breaker-open and bulkhead rejection blindly. Retry only classified transient errors; business validation errors are not dependency failures. A GET status lookup is often safer to retry than a financial write.

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN: failure or slow call threshold exceeded
    OPEN --> HALF_OPEN: cooldown elapsed and probe permitted
    HALF_OPEN --> CLOSED: probe criteria satisfied
    HALF_OPEN --> OPEN: probe criteria failed
```

### Deadline calculator

For N attempts, per-attempt budget T milliseconds, initial exponential backoff B milliseconds, multiplier 2, and no jitter:

Total modeled worst duration = N × T + B × (2^(N-1) − 1).

Remaining budget = end-to-end deadline − total modeled duration. Include scheduling, queueing, DNS, TLS, serialization and other overhead in actual design. Backoff cap and jitter modify formula.

| Attempts | Per attempt | Initial backoff | Deadline | Total duration | Remaining |
|---:|---:|---:|---:|---:|---:|
| 3 | 800 ms | 100 ms | 3000 ms | 2700 ms | 300 ms |
| 4 | 800 ms | 100 ms | 3000 ms | 3900 ms | −900 ms |
| 2 | 800 ms | 100 ms | 3000 ms | 1700 ms | 1300 ms |
| 3 | 1000 ms | 200 ms | 3000 ms | 3600 ms | −600 ms |

A negative remaining budget means attempts must be skipped or shortened, not that system may exceed deadline. Simple connect/read timeout settings do not enforce a total end-to-end attempt deadline. Full jitter gives a random delay from 0 to capped backoff; set a retry budget globally to avoid amplification across layers.

**Pattern difference:** timeout bounds one operation; retry recovers transient problems; breaker evaluates dependency health across calls; bulkhead limits concurrent resource use; fallback handles alternative safe result. A financial write is retried only under durable downstream idempotency and a safe policy, otherwise status verification and reconciliation.

## 9. Low-level design (LLD) and database schema

```mermaid
classDiagram
    class PaymentController {
        +createPayment()
        +getPaymentStatus()
    }
    class PaymentApplicationService {
        +acceptPayment()
        +processPayment()
    }
    class IdempotencyService {
        +reserveKey()
        +findExistingPayment()
    }
    class SagaOrchestrator {
        +executeStep()
        +compensate()
        +resume()
    }
    class ResilientLedgerClient {
        +executeTransfer()
        +getTransferStatus()
    }
    class PaymentRepository {
        +save()
        +findById()
        +updateStatus()
        +claim()
    }
    class OutboxRepository {
        +saveEvent()
        +findUnpublishedEvents()
    }
    class ReconciliationWorker {
        +findUnresolvedPayments()
        +verifyLedgerStatus()
        +resolveMismatch()
    }
    PaymentController --> PaymentApplicationService
    PaymentApplicationService --> IdempotencyService
    PaymentApplicationService --> PaymentRepository
    PaymentApplicationService --> OutboxRepository
    PaymentApplicationService --> SagaOrchestrator
    SagaOrchestrator --> ResilientLedgerClient
    ReconciliationWorker --> ResilientLedgerClient
    ReconciliationWorker --> PaymentRepository
```

### API contracts

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/v1/payments | Validate, authorize, durably accept |
| GET | /api/v1/payments/{id} | Customer-scoped payment status |
| POST | /internal/transfers | Idempotent ledger posting |
| GET | /internal/transfers/{id} | Authoritative status |
| GET | /actuator/health/readiness | Traffic eligibility |
| GET | /actuator/health/liveness | Process health |

Example request:

```http
POST /api/v1/payments
Authorization: Bearer <token>
Content-Type: application/json
Idempotency-Key: transfer-20261219-001

{
  "sourceAccountId": "ACC-1001",
  "destinationAccountId": "ACC-2001",
  "amount": "50000.00",
  "currency": "INR"
}
```

Example response:

```json
{
  "paymentId": "PAY-1001",
  "status": "PENDING",
  "amount": "50000.00",
  "currency": "INR",
  "message": "Payment accepted for processing"
}
```

HTTP 202 for durable acceptance. Use HTTP 409 for key/payload conflict; 400/422 for applicable invalid business input; 401/403 for auth failures; 429 for rate limits; 503 when unavailable before acceptance. A client-side ambiguous timeout should prompt status recovery, not a blind new payment.

### Database ownership

| Table | Responsibility |
|---|---|
| payments | Payment state, customer-scoped durable idempotency |
| ledger_transactions / ledger_entries | Immutable financial records, transaction uniqueness |
| outbox_events | Durable outgoing events |
| inbox_events | Processed event deduplication |
| saga_instances | Distributed workflow state and version |
| saga_steps | Individual steps and compensation state |
| reconciliation_jobs | Unresolved transaction recovery |
| audit_logs | Business and operational audit trail |

### PostgreSQL example schema — Payment database

```sql
CREATE TABLE payments (
    payment_id UUID PRIMARY KEY,
    customer_id UUID NOT NULL,
    idempotency_key VARCHAR(100) NOT NULL,
    request_hash VARCHAR(128) NOT NULL,
    source_account VARCHAR(50) NOT NULL,
    destination_account VARCHAR(50) NOT NULL,
    amount DECIMAL(19,4) NOT NULL CHECK (amount > 0),
    currency CHAR(3) NOT NULL,
    status VARCHAR(30) NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    lease_token UUID,
    lease_until TIMESTAMPTZ,
    next_attempt_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(customer_id, idempotency_key)
);

CREATE TABLE outbox_events (
    event_id UUID PRIMARY KEY,
    aggregate_id UUID NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ
);
CREATE INDEX idx_outbox_pending
    ON outbox_events(created_at)
    WHERE status = 'NEW';

CREATE TABLE inbox_events (
    consumer_name VARCHAR(100) NOT NULL,
    event_id UUID NOT NULL,
    processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (consumer_name, event_id)
);

CREATE TABLE saga_instances (
    saga_id UUID PRIMARY KEY,
    payment_id UUID NOT NULL REFERENCES payments(payment_id),
    status VARCHAR(30) NOT NULL,
    current_step VARCHAR(100),
    version BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE saga_steps (
    saga_id UUID NOT NULL REFERENCES saga_instances(saga_id),
    step_name VARCHAR(100) NOT NULL,
    operation_key VARCHAR(200) UNIQUE NOT NULL,
    status VARCHAR(30) NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    response JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (saga_id, step_name)
);

CREATE TABLE reconciliation_jobs (
    payment_id UUID PRIMARY KEY REFERENCES payments(payment_id),
    status VARCHAR(30) NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    next_check_at TIMESTAMPTZ NOT NULL,
    lease_token UUID,
    lease_until TIMESTAMPTZ,
    last_error TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_reconciliation_due
    ON reconciliation_jobs(next_check_at);

CREATE TABLE audit_logs (
    audit_id UUID PRIMARY KEY,
    payment_id UUID NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    actor VARCHAR(100) NOT NULL,
    detail JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### Separate Ledger database (simplified schema)

```sql
CREATE TABLE ledger_transactions (
    transaction_id UUID PRIMARY KEY,
    payment_id UUID NOT NULL UNIQUE,
    request_hash VARCHAR(128) NOT NULL,
    status VARCHAR(30) NOT NULL,
    currency CHAR(3) NOT NULL,
    posted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ledger_entries (
    entry_id UUID PRIMARY KEY,
    transaction_id UUID NOT NULL REFERENCES ledger_transactions(transaction_id),
    account_id VARCHAR(50) NOT NULL,
    entry_type VARCHAR(6) NOT NULL CHECK (entry_type IN ('DEBIT', 'CREDIT')),
    amount DECIMAL(19,4) NOT NULL CHECK (amount > 0),
    currency CHAR(3) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_ledger_account ON ledger_entries(account_id, created_at);
```

Illustrative schema, not a complete accounting engine. Unique payment ID and hash must be checked atomically in the ledger service; enforce balanced accounting and account concurrency inside one transaction, use appropriate locking/isolation, and prohibit mutable historical financial postings. No cross-service foreign keys. Reversals are distinct, auditable business transactions. DDL should be refined for authorization, currency precision, status constraints, indexing, retention and migration strategy.

Example fenced update:

```sql
UPDATE payments
SET status = 'COMPLETED', version = version + 1, updated_at = NOW()
WHERE payment_id = :id
  AND version = :observed_version
  AND lease_token = :active_lease_token
  AND status IN ('PROCESSING', 'RECONCILING');
```

If zero rows affected, re-read state and avoid overwriting a newer owner's work. Terminal update and completion outbox should be atomic.

## 10. Java Spring Boot — complete application flow

Java 21, Spring Boot, Spring Web, Spring Data JPA, Spring Boot Actuator, Resilience4j Spring Boot integration, Spring Kafka, PostgreSQL JDBC and Micrometer Prometheus registry are illustrative dependencies. Use compatible pinned versions when building. Code below is conceptual, not compiled/deployed.

### 10.1 Payment Controller

```java
@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
public class PaymentController {
    private final PaymentApplicationService service;

    @PostMapping
    public ResponseEntity<PaymentResponse> create(
            @RequestHeader("Idempotency-Key") String key,
            @Valid @RequestBody PaymentRequest request,
            Principal principal) {
        PaymentResponse response = service.acceptPayment(
            principal.getName(), key, request);
        return ResponseEntity.accepted().body(response);
    }
}
```

Authentication alone insufficient: validate customer owns source account; authorize beneficiary/amount, and scope status retrieval and idempotency to customer. Apply appropriate transfer limits and fraud checks.

### 10.2 Durable idempotency and Outbox

```java
@Service
@RequiredArgsConstructor
public class PaymentApplicationService {
    private final PaymentRepository payments;
    private final OutboxRepository outbox;

    @Transactional
    public PaymentResponse acceptPayment(
            String customerId, String key, PaymentRequest request) {

        String hash = RequestHasher.hash(request);

        // Atomic INSERT ... ON CONFLICT DO NOTHING.
        boolean inserted = payments.insertIfAbsent(
            customerId, key, hash, request);

        Payment payment = payments.findByCustomerAndKey(
            customerId, key).orElseThrow();

        if (!payment.getRequestHash().equals(hash)) {
            throw new IdempotencyConflictException();
        }

        if (inserted) {
            outbox.save(OutboxEvent.paymentCreated(payment));
        }
        return PaymentResponse.from(payment);
    }
}
```

A plain find-then-save can race under concurrent requests. Unique constraint and atomic reservation are essential. Canonicalize request body and hash all semantic payment fields; never log sensitive payload or token. If insert fails because unrelated database error, do not pretend duplicate. If outbox write fails, transaction rolls back.

### 10.3 Resilient Ledger Client

```java
@Configuration
public class LedgerClientConfig {
    @Bean
    RestClient ledgerRestClient() {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(200);
        factory.setReadTimeout(800);
        return RestClient.builder()
            .baseUrl("http://ledger-service")
            .requestFactory(factory)
            .build();
    }
}

@Service
@RequiredArgsConstructor
public class ResilientLedgerClient {
    private final RestClient ledgerRestClient;

    @CircuitBreaker(name = "ledger")
    @Bulkhead(name = "ledger", type = Bulkhead.Type.SEMAPHORE)
    public LedgerResponse transfer(Payment payment) {
        return ledgerRestClient.post()
            .uri("/internal/transfers")
            .header("Idempotency-Key", payment.getId().toString())
            .body(LedgerRequest.from(payment))
            .retrieve()
            .body(LedgerResponse.class);
    }
}
```

Connect and read timeouts alone may not implement total deadline. Use bounded connection-pool acquisition, pooled client and deadline enforcement in production. Deliberately no unconditional @Retry on financial write. Durable ledger idempotency must be enforced server-side, not merely sent as a header.

```yaml
resilience4j:
  circuitbreaker:
    instances:
      ledger:
        slidingWindowType: COUNT_BASED
        slidingWindowSize: 100
        minimumNumberOfCalls: 20
        failureRateThreshold: 50
        slowCallRateThreshold: 60
        slowCallDurationThreshold: 700ms
        waitDurationInOpenState: 10s
        permittedNumberOfCallsInHalfOpenState: 5
        ignoreExceptions:
          - com.bank.BusinessRejectionException
  bulkhead:
    instances:
      ledger:
        maxConcurrentCalls: 40
        maxWaitDuration: 0ms
  retry:
    instances:
      ledgerStatus:
        maxAttempts: 3
        waitDuration: 100ms
        enableExponentialBackoff: true
        exponentialBackoffMultiplier: 2
```

Configure retry predicate for eligible transient status errors; add jitter with a compatible interval function and respect deadline. Explicitly configure aspect order and test that breaker-open/bulkhead-rejected calls are not retried or counted as downstream health failures incorrectly. Production thresholds derive from load and latency distributions.

### 10.4 Payment execution worker

```java
public void processPayment(UUID paymentId) {
    Payment payment = repository.claim(paymentId);
    if (payment == null) return;

    try {
        LedgerResponse response = ledgerClient.transfer(payment);
        if (response.isCommitted()) {
            completionService.completeWithOutbox(paymentId);
        } else if (response.isDefinitivelyRejected()) {
            repository.markFailed(paymentId);
        } else {
            repository.markUnknown(paymentId);
        }
    } catch (CallNotPermittedException ex) {
        // Breaker rejected this attempt before dispatch.
        repository.scheduleRetry(paymentId);
    } catch (Exception ex) {
        // Conservative classification for ambiguous outcomes.
        repository.markUnknown(paymentId);
    }
}
```

Worker claim should use atomic lease acquisition and fenced updates; expire leases safely. Do not hold a database transaction open across remote calls. Separate definitive business rejection mapping, bulkhead rejection and pre-dispatch errors where reliably distinguishable. Circuit-open means this attempt not dispatched; earlier attempts may still be unresolved. Only schedule execution when it is safe, otherwise reconcile first. Terminal completion service atomically updates payment and completion event.

### 10.5 Reconciliation Worker

```java
@Component
@RequiredArgsConstructor
public class ReconciliationWorker {
    private final PaymentRepository repository;
    private final LedgerStatusClient ledger;
    private final CompletionService completion;

    @Scheduled(fixedDelay = 30000)
    public void reconcile() {
        for (Payment payment : repository.claimUnresolvedBatch(100)) {
            try {
                LedgerStatus status = ledger.getStatus(payment.getId());

                switch (status) {
                    case COMMITTED ->
                        completion.completeWithOutbox(payment.getId());
                    case REJECTED ->
                        repository.markFailed(payment.getId());
                    default ->
                        repository.scheduleNextCheck(payment.getId());
                }
            } catch (Exception ex) {
                repository.scheduleNextCheck(payment.getId());
            }
        }
    }
}
```

Production additions: worker leases, versioning/fencing, classification, retry budgets, pagination, exponential backoff, SLA age limits, manual review, audit, alerts and authorized repair. Query authoritative source with sufficient consistency; do not treat NOT_FOUND as automatic failure. Stable IDs and immutable transaction references protect replay.

## 11. Kafka, Outbox and Inbox together

```mermaid
flowchart LR
    A[Payment Service] --> B[Local DB transaction]
    B --> C[Payment table]
    B --> D[Outbox table]
    D --> E[Debezium CDC or relay]
    E --> F[Kafka]
    F --> G[Consumer]
    G --> H[Local DB transaction]
    H --> I[Inbox table]
    H --> J[Business update]
    G --> K[Retry topic]
    K --> G
    G --> L[DLQ]
    L --> M[Operations and reconciliation]
```

**Outbox:** business state and outgoing event same transaction, then publish asynchronously. Solves dual-write problem; duplicate delivery still possible.

**Inbox:** consumer records event ID atomically with local business update. Commit Kafka offset only after durable success. If external network side effect is needed, use a durable work record/outbox and the receiver's idempotency instead of assuming inbox makes remote work atomic.

```mermaid
sequenceDiagram
    participant K as Kafka
    participant C as Consumer
    participant DB as Consumer DB
    K->>C: Event E1
    C->>DB: Begin transaction, reserve E1
    DB-->>C: New event
    C->>DB: Business update + inbox record
    C->>DB: Commit
    Note over C: Crash before offset commit
    K->>C: Redeliver E1
    C->>DB: Check unique inbox key
    DB-->>C: Already processed
    C->>K: Commit offset safely
```

| Failure | Recovery mechanism |
|---|---|
| DB committed, Kafka publish failed | Outbox relay retries |
| Kafka publishes duplicate | Consumer inbox |
| Consumer crashes before DB commit | Kafka redelivery |
| Consumer crashes after DB commit | Inbox prevents duplicate local effect |
| Consumer repeatedly fails | Retry topic and DLQ |
| Processing delayed | Consumer lag monitoring |
| Business records inconsistent | Reconciliation |

Example critical-topic policy: replication factor 3, min.insync.replicas 2, unclean leader election disabled; producer acks=all and enable.idempotence=true. If ISR below min, writes may be rejected to preserve durability. Ensure proper broker placement and capacity, retention, event schema evolution and partition-key selection (e.g., payment ID to preserve per-payment ordering). Outbox relay may publish then crash before marking sent; not a reason to assume exactly-once delivery. Kafka's exactly-once features do not guarantee exactly-once financial effects across external databases/payment systems.

## 12. Saga — multiple services transaction management

A simple internal transfer where both account postings reside in one ledger database can use a single ACID transaction. Saga unnecessary in that case. International payment may coordinate independent account reservation, FX booking, settlement and payment status.

```mermaid
flowchart TD
    A[Create payment] --> B[Reserve funds]
    B --> C[Book FX conversion]
    C --> D[Execute settlement]
    D --> E{Outcome}
    E -->|Confirmed success| F[Complete payment]
    E -->|Definitive failure| G[Reverse FX booking]
    G --> H[Release reserved funds]
    H --> I[Mark failed or compensated]
    E -->|Unknown| J[Reconcile settlement]
    J --> E
```

**Orchestration:** central durable saga workflow coordinates steps, each with stable idempotency key and checkpoint. **Choreography:** participants react to durable events; coordination implicitly follows events and contracts.

If settlement fails definitively, prior eligible operations may need compensating transactions (reverse FX booking, release funds). If settlement UNKNOWN hai, immediately reservation release mat karo; verify financial outcome before compensation. Compensation itself may fail or have unknown outcome, so implement idempotency, separate states, retry and reconciliation for compensation. Never delete original ledger entry to hide failure. ||EN|| If settlement fails definitively, prior eligible operations may need compensating transactions (reverse FX booking, release funds). If settlement is unknown, retain the reservation; verify financial outcome before compensation. Compensation itself may fail or have unknown outcome, so implement idempotency, separate states, retry and reconciliation for compensation. Never delete original ledger entry to hide failure.

| Step | Forward action | Compensation (if allowed) |
|---|---|---|
| 1 | Create payment | Update terminal state |
| 2 | Reserve funds | Release reservation |
| 3 | FX booking | Audited FX reversal per contract |
| 4 | Settlement | No blind reversal; follow settlement contract |
| 5 | Finalize | Reconcile confirmed result |

## 13. Infrastructure fault tolerance

```mermaid
flowchart TD
    ALB[Redundant AWS ALB / routing]
    subgraph AZ1["AZ-1"]
        P1[Payment pod]
        A1[Account pod]
        K1[Kafka broker]
        D1[(DB primary)]
    end
    subgraph AZ2["AZ-2"]
        P2[Payment pod]
        A2[Account pod]
        K2[Kafka broker]
        D2[(DB standby)]
    end
    subgraph AZ3["AZ-3"]
        P3[Payment pod]
        A3[Account pod]
        K3[Kafka broker]
        D3[(Other replicas if topology supports)]
    end
    ALB --> P1
    ALB --> P2
    ALB --> P3
    D1 -->|Replication| D2
    D1 -.-> D3
    K1 <--> K2
    K2 <--> K3
    K1 <--> K3
```

Diagram conceptual; chosen RDS deployment option dictates actual topology and failover guarantees. Multi-AZ is not automatically multi-region disaster recovery.

If AZ-1 completely down:

| Component | Recovery |
|---|---|
| ALB | Route to healthy targets |
| Kubernetes | Remaining AZ workload runs, replaces replicas subject to capacity |
| Database | Promote eligible standby, fence old primary |
| Kafka | Elect eligible in-sync partition leaders |
| Payment Worker | Resume durable state after lease |
| Reconciliation | Verify uncertain in-flight operations |
| React | Pending status, authorized status polling or safe retry |

### Kubernetes illustration

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: payment-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: payment-service
  template:
    metadata:
      labels:
        app: payment-service
    spec:
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: topology.kubernetes.io/zone
          whenUnsatisfiable: DoNotSchedule
          labelSelector:
            matchLabels:
              app: payment-service
      containers:
        - name: payment-service
          image: bank/payment-service:1.0
          ports:
            - containerPort: 8080
          readinessProbe:
            httpGet:
              path: /actuator/health/readiness
              port: 8080
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /actuator/health/liveness
              port: 8080
            periodSeconds: 10
          startupProbe:
            httpGet:
              path: /actuator/health/liveness
              port: 8080
            periodSeconds: 5
            failureThreshold: 30
```

Liveness checks process health; don't restart all pods simply because shared database is down. Readiness controls routing, startup protects slow initialization. Add resource requests/limits, PodDisruptionBudget, autoscaling, sufficient eligible nodes and AZ capacity, graceful termination/draining and secure secrets. A pod restart cannot undo an external transaction.

### Availability mathematics and redundancy

Time-based availability = uptime / (uptime + downtime). Request-based availability = good eligible requests / total eligible requests. For independent mandatory serial dependencies, multiply their availabilities: four at 99.9% gives 0.999^4 = 99.6006%. For two independent interchangeable replicas with sufficient capacity and perfect routing, 1 − (1 − 0.999)^2 = 99.9999%. Actual shared dependencies and failover delay reduce this estimate. 99.99% annual SLO corresponds to 52.56 minutes downtime assuming 365 days; monthly 30-day downtime budget 4.32 minutes. Define good requests, including correctness and latency as appropriate.

Use N+1 capacity: if four servers each handle 1000 RPS and peak demand 4000 RPS, five servers tolerate one loss at the simplified rated throughput. Real utilization headroom is essential; for AZ loss size to the largest failure domain, not just one pod. RTO = target time to restore; RPO = target tolerable lost work/data duration. Validate regional disaster recovery, backup restoration, replication and failback; zero RPO needs specifically designed durable acknowledgment and tested failure assumptions.

## 14. Capacity planning — cascading failure prevention

Little's Law: L = λ × W.

- L = average in-flight work.
- λ = average arrival/throughput rate (requests/sec).
- W = average time spent in system (seconds).
- Applicable steady-state approximation when flow is stable.

Ledger Service 1000 RPS aur average response 100 ms: L = 1000 × 0.1 = 100 concurrent requests. Suddenly latency 5 seconds: L = 1000 × 5 = 5000. Demand becomes 50×, even though incoming traffic unchanged. ||EN|| At 1,000 requests per second and 100 ms mean latency, demand is 100 concurrent requests. At five seconds, demand reaches 5,000, a 50× increase at the same arrival rate.

### Resource simulator

Available concurrent capacity 200 slots; modeled traffic 1000 RPS.

| Avg response | Estimated concurrent demand | Demand/capacity | Interpretation |
|---|---:|---:|---|
| 100 ms | 100 | 50% | Within model capacity |
| 500 ms | 500 | 250% | Overload |
| 1 s | 1,000 | 500% | Overload |
| 2 s | 2,000 | 1000% | Severe overload |
| 5 s | 5,000 | 2500% | Severe overload |

For your own numbers:

- Required concurrency = RPS × latency_ms / 1000.
- Demand (%) = 100 × estimated concurrency / configured slots.
- Approx maximum steady-state throughput for C slots at W seconds = C/W (if other bottlenecks absent).

```mermaid
flowchart TD
    A[Downstream latency rises] --> B[In-flight calls accumulate]
    B --> C[Threads and connections saturate]
    C --> D[Queue length and upstream latency rise]
    D --> E[Timeouts and uncontrolled retries]
    E --> F[More dependency load]
    F --> A
    G[Timeouts, bounded retries, jitter] -. break loop .-> E
    H[Bulkheads, rate limit, load shedding] -. limit concurrency .-> B
    I[Circuit Breaker] -. stop calls to unhealthy dependency .-> F
```

This calculator is simplified, not a queueing simulator. Use p95/p99, bursts, queue limits, per-request resources, utilization and backpressure in real sizing. Java virtual threads reduce thread-management overhead but do not increase database connections, sockets, memory or downstream quotas.

Backpressure example: producer 10,000 events/s, consumer 2,000 events/s → backlog growth 8,000/s → 480,000 new events/minute if rates remain constant. Kafka storage is a buffer, not automatic upstream flow control; bound queues, regulate production, pause/resume consumers as appropriate, scale or shed load. Protect critical payments and reject lower-priority work when overloaded.

## 15. Frontend architecture — React failure handling

Backend resilience should be visible as honest customer status, not false payment success.

### Example of degraded customer UI

| Customer feature | Display |
|---|---|
| Available balance | ₹4,50,000 (illustrative, show timestamp when stale) |
| Fund transfer ₹50,000 / PAY-1001 | Verifying — "Your payment is being verified. Please do not initiate another transfer." |
| Transaction history | Available |
| Statements | Temporarily unavailable |
| Notifications | Delayed |
| Account services | Available |

```tsx
function BankingDashboard() {
  return (
    <>
      <ErrorBoundary fallback={<BalanceUnavailable />}>
        <AccountBalance />
      </ErrorBoundary>

      <ErrorBoundary fallback={<PaymentUnavailable />}>
        <FundTransfer />
      </ErrorBoundary>

      <ErrorBoundary fallback={<StatementUnavailable />}>
        <Statements />
      </ErrorBoundary>

      <ErrorBoundary fallback={<NotificationUnavailable />}>
        <NotificationWidget />
      </ErrorBoundary>
    </>
  );
}
```

ErrorBoundary represents your wrapper/library component; rendering error isolation is not automatic API error handling. Handle asynchronous errors separately.

Example safe client acceptance request:

```tsx
async function submitPayment(
  payment: PaymentRequest,
  idempotencyKey: string
): Promise<PaymentResponse> {
  const response = await fetch("/api/v1/payments", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey
    },
    body: JSON.stringify(payment),
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) {
    throw new Error(`Payment API: ${response.status}`);
  }
  return response.json();
}
```

Generate stable key once for logical payment intent; retain it across network retries and refresh as permitted by security design. Do not store sensitive payment payload unnecessarily. Browser abort does not cancel backend committed operation. If response lost, recover with same key and/or authorized status endpoint, not new key. Confirm only authoritative success; polling or SSE can display status updates, but reconnect safely and re-fetch current state after missing events.

```mermaid
flowchart TD
    A[Customer submits payment with stable key] --> B{Acceptance response}
    B -->|202 with reference| C[Show pending; poll or SSE]
    B -->|Network timeout| D[Recover reference using same key]
    D --> C
    B -->|Confirmed pre-acceptance rejection| E[Explain rejection]
    C --> F{Authoritative status}
    F -->|COMPLETED| G[Show success]
    F -->|FAILED| H[Show definitive failure]
    F -->|PENDING or UNKNOWN| C
```

## 16. Observability — detecting system failure

OpenTelemetry traces across Gateway, Payment Service, Kafka, Ledger and workers. Propagate trace context and business payment ID; async operations may use span links, not artificially one giant synchronous trace. Do not use payment ID as high-cardinality Prometheus metric label. Mask data, tokens, account numbers and personally identifiable information in logs/traces; authorize access.

### SRE dashboard (synthetic incident)

| Metric | Sample | Target / interpretation |
|---|---|---|
| Payment availability | 99.97% | Target 99.99%, below target |
| Ledger p95 latency | 2400 ms | Elevated |
| Circuit breaker | OPEN | Dependency protection active |
| Unresolved payments | 127 | Investigate count AND age |
| Kafka consumer lag | 8,420 | Backlog |
| Duplicate debits | 0 | Zero tolerated |

### Ledger latency incident chart data

| Time | p95 latency (ms) | Illustrative target (ms) |
|---|---:|---:|
| 10:00 | 120 | 500 |
| 10:05 | 180 | 500 |
| 10:10 | 800 | 500 |
| 10:15 | 2400 | 500 |
| 10:20 | 1800 | 500 |
| 10:25 | 650 | 500 |
| 10:30 | 200 | 500 |

```mermaid
xychart-beta
    title "Synthetic ledger latency during incident"
    x-axis ["10:00","10:05","10:10","10:15","10:20","10:25","10:30"]
    y-axis "p95 latency (ms)" 0 --> 2500
    line [120,180,800,2400,1800,650,200]
    line [500,500,500,500,500,500,500]
```

First line is sample measured latency; second line is target. Table remains readable where Mermaid XY charts are not supported.

| Monitoring area | Metrics |
|---|---|
| API Gateway | RPS, error rate, HTTP 429/503, p95/p99 |
| Microservices | Errors, latency, JVM heap, GC, threads |
| Circuit Breaker | State, failure rate, slow calls, rejected calls |
| Bulkhead | Concurrent calls, rejected calls |
| Database | Connection pools, locks, replication lag |
| Kafka | Consumer lag, under-replicated partitions |
| Outbox | Oldest unsent event, backlog, retry count |
| Reconciliation | Unresolved count, mismatch age, manual-review queue |
| Business | Correct completion, duplicate debits, ledger invariants |
| Infrastructure | CPU, memory, pod restarts, unavailable replicas |

SLI = measured indicator; SLO = target over specified window; SLA = contract. For 99.99% good-request SLO and 10 million eligible monthly requests: error budget = 10,000,000 × 0.0001 = 1000 bad requests. 650 bad requests consume 65% budget, leaving 350. Burn-rate alerts detect rapid consumption. Track completion/acceptance separately; a platform returning 202 indefinitely is not reliable business execution.

Incident handling: detect via metrics/traces; contain with breaker/bulkhead/safe admission; protect financial state; recover dependency; reconcile unresolved transactions; validate invariants; conduct blameless postmortem and remediate. Never automatically replay DLQ without checking safety.

## 17. Complete failure-handling decision matrix

| Problem | First protection | Recovery mechanism |
|---|---|---|
| Slow API | Timeout | Safe retry or verify status |
| Temporary network issue | Retry | Backoff + Jitter |
| Continuously failing API | Circuit Breaker | Half-open recovery probes |
| Thread exhaustion | Bulkhead | Resource isolation |
| Excessive customer traffic | Rate Limiting | Controlled rejection |
| System overloaded | Load Shedding | Capacity recovery |
| Producer too fast | Backpressure | Flow control |
| Duplicate payment | Idempotency | Return existing result |
| Payment outcome unknown | Durable UNKNOWN state | Reconciliation |
| Distributed step definitively failed | Saga | Safe, audited compensation |
| Database saved, event lost | Outbox | Event publication/replay |
| Duplicate Kafka event | Inbox | Deduplication |
| Poison message | DLQ | Investigation and controlled replay |
| Application crash | Health Check | Failover and resume |
| Database crash | Replication | Standby promotion |
| Network partition | Quorum | Fencing and recovery |
| Region outage | Disaster Recovery | Regional failover |
| Non-critical service down | Graceful Degradation | Deferred recovery |

## 18. Architecture principles — Principal Architect level

| Principle | Design decision |
|---|---|
| Fail fast | Unhealthy dependency par indefinitely wait mat karo. | ||EN|| | Fail fast | Bound waiting for unhealthy dependencies. |
| Fail safely | Financial correctness compromise mat karo. | ||EN|| | Fail safely | Protect financial correctness. |
| Isolate failures | Blast radius limited rakho. | ||EN|| | Isolate failures | Limit the impact of each failure. |
| Assume duplicates | APIs and consumers idempotent banao. | ||EN|| | Assume duplicates | Make APIs and consumers idempotent. |
| Assume partial failure | Each distributed operation can fail independently. | ||EN|| | Assume partial failure | Distributed operations can fail independently. |
| Persist before acknowledgment | Accepted business requests durable honi chahiye. | ||EN|| | Persist before acknowledgment | Persist accepted requests durably. |
| Recover from durable state | Memory-only workflows par depend mat karo. | ||EN|| | Recover from durable state | Keep recovery state outside process memory. |
| Verify uncertain outcomes | Timeout ko definitive failure mat samjho. | ||EN|| | Verify uncertain outcomes | Verify a timeout before declaring failure. |
| Bounded resources | Unlimited queues, concurrency and retry avoid karo. | ||EN|| | Bounded resources | Bound queues, concurrency and retries. |
| Observability | Business correctness and customer impact measure karo. | ||EN|| | Observability | Measure business correctness and customer impact. |

### Design trade-offs

| Decision | Benefit | Cost / limitation |
|---|---|---|
| Async payment acceptance | Short synchronous path | Eventual completion, state and status API |
| Strong ledger consistency | Financial integrity | May reject writes during partition |
| Multi-AZ redundancy | Availability against zone/instance failures | Added capacity, cost, shared-failure analysis |
| Synchronous replication | Better durability for defined faults | Higher latency; may reduce write availability |
| Retry | Recover temporary failure | Amplification, duplicate side effects unless safe |
| Circuit Breaker | Contain dependency failure | Temporary rejections; thresholds matter |
| Bulkhead | Protect independent workloads | Capacity fragmentation |
| Transactional Outbox/Inbox | Reliable event processing | Storage, relay, cleanup, dedup retention |
| Saga | Coordinate independent transactions | Complexity, compensation may fail |
| Reconciliation | Resolve ambiguous financial outcome | Delayed completion; authoritative data required |

Security and resilience work together. Use defense in depth: OAuth/OIDC as appropriate, authorization at resource-level, service identity and encryption in transit, least privilege for DB/Kafka, secure secrets, data encryption, PII masking, audit logs, per-tenant quotas, signed/audited recovery actions, and controlled network/DLQ replay. Fail closed for sensitive financial actions if required authorization or correctness cannot be established.

## 19. How to remember complete architecture — six categories

```mermaid
flowchart TD
    A[Resilient Banking Platform]
    A --> B[Traffic protection]
    B --> B1[Rate Limiting, Throttling, Load Shedding]
    A --> C[Communication protection]
    C --> C1[Timeout, Retry, Backoff, Jitter]
    A --> D[Failure containment]
    D --> D1[Circuit Breaker, Bulkhead, Fallback]
    A --> E[Transaction consistency]
    E --> E1[Idempotency, Saga, Outbox, Inbox]
    A --> F[Business recovery]
    F --> F1[Reconciliation, DLQ, Checkpointing]
    A --> G[Infrastructure availability]
    G --> G1[Redundancy, Replication, Health Check, Failover]
```

| Category | Question |
|---|---|
| Traffic protection | System mein kitna traffic enter karega? | ||EN|| | Traffic protection | How much traffic should enter? |
| Communication protection | Services safely communicate kaise karengi? | ||EN|| | Communication protection | How do services communicate safely? |
| Failure containment | Ek service ke failure se doosri service ko kaise bachayein? | ||EN|| | Failure containment | How can a dependency failure be contained? |
| Transaction consistency | Financial transaction correct kaise rahegi? | ||EN|| | Transaction consistency | How does the transfer stay correct? |
| Business recovery | Interrupted transactions kaise recover hongi? | ||EN|| | Business recovery | How do interrupted payments recover? |
| Infrastructure availability | Component fail hone ke bawajood system kaise chalega? | ||EN|| | Infrastructure availability | How does service continue after a component failure? |

### All resilience patterns — quick reference

| Pattern | Hinglish memory trick | Banking application |
|---|---|---|
| Timeout | Kitni der wait? | Bound downstream call | ||EN|| | Timeout | Bound waiting time | Bound downstream call |
| Retry | Safe dobara try | Retry transient status read | ||EN|| | Retry | Repeat a safe operation | Retry transient status read |
| Exponential Backoff | Wait time progressively badhao | 100, 200, 400 ms | ||EN|| | Exponential Backoff | Increase the wait after each attempt | 100, 200, 400 ms |
| Jitter | Random wait add karo | Spread simultaneous retries | ||EN|| | Jitter | Randomize delays | Spread simultaneous retries |
| Circuit Breaker | Continuously failing service ko call karna band | CLOSED/OPEN/HALF-OPEN | ||EN|| | Circuit Breaker | Pause calls during repeated failures | CLOSED/OPEN/HALF-OPEN |
| Bulkhead | Resources isolate karo | Per-dependency concurrency cap | ||EN|| | Bulkhead | Isolate resources | Per-dependency concurrency cap |
| Fallback | Safe alternative do | Pending/temporarily unavailable | ||EN|| | Fallback | Offer a safe alternative | Pending/temporarily unavailable |
| Rate Limiting | Maximum incoming traffic | Per-customer request quota | ||EN|| | Rate Limiting | Limit incoming requests | Per-customer request quota |
| Throttling | Processing pace control | Bounded paced jobs | ||EN|| | Throttling | Pace processing | Bounded paced jobs |
| Load Shedding | Overload mein less critical work reject | Reports deprioritized | ||EN|| | Load Shedding | Shed lower-priority work under overload | Reports deprioritized |
| Backpressure | Downstream capacity signal upstream | Bounded streams and queues | ||EN|| | Backpressure | Signal capacity upstream | Bounded streams and queues |
| Admission Control | Accept before capacity check nahi | Reject before durable acceptance if unsafe | ||EN|| | Admission Control | Check capacity before accepting work | Reject before durable acceptance if unsafe |
| Adaptive Concurrency | Latency ke according limit adjust | Reduce concurrency on saturation | ||EN|| | Adaptive Concurrency | Adjust limits to latency | Reduce concurrency on saturation |
| Failover | Healthy redundant component par switch | Promote eligible DB replica | ||EN|| | Failover | Switch to a healthy standby | Promote eligible DB replica |
| Health Check | Instance traffic-ready hai? | Readiness/liveness/startup | ||EN|| | Health Check | Check readiness | Readiness/liveness/startup |
| Idempotency | Same logical operation ka duplicate effect nahi | One debit per payment ID | ||EN|| | Idempotency | Prevent duplicate effects | One debit per payment ID |
| Reconciliation | Actual business outcome verify | Payment vs ledger mismatch | ||EN|| | Reconciliation | Verify the business outcome | Payment vs ledger mismatch |
| Saga | Independent business steps coordinate | Reservation + FX + settlement | ||EN|| | Saga | Coordinate independent steps | Reservation + FX + settlement |
| Transactional Outbox | DB update and outgoing event atomic | Durable publication after Kafka outage | ||EN|| | Transactional Outbox | Commit state and event together | Durable publication after Kafka outage |
| Transactional Inbox | Duplicate incoming event safely dedup | Durable event ID | ||EN|| | Transactional Inbox | Deduplicate incoming events | Durable event ID |
| DLQ | Repeatedly failing message isolate | Alert, resolve and replay safely | ||EN|| | DLQ | Isolate persistent failures | Alert, resolve and replay safely |
| Graceful Degradation | Critical features bachao | Payment works, statements delayed | ||EN|| | Graceful Degradation | Preserve critical features | Payment works, statements delayed |
| Deadline Propagation | End-to-end time budget pass karo | Avoid nested excessive timeouts | ||EN|| | Deadline Propagation | Carry the deadline across calls | Avoid nested excessive timeouts |
| Retry Budget | Total retries limit | Prevent retries at every layer | ||EN|| | Retry Budget | Limit retries across layers | Prevent retries at every layer |
| Hedged Requests | Slow safe read ki replica request | Only when reads safe and capacity permits | ||EN|| | Hedged Requests | Race a slow safe read against a replica | Only when reads safe and capacity permits |
| Checkpointing | Progress durably save | Resume saga steps | ||EN|| | Checkpointing | Save progress durably | Resume saga steps |
| Fencing | Old worker/leader ko unsafe writes se roko | Lease token, term/version | ||EN|| | Fencing | Prevent stale writers from committing | Lease token, term/version |
| Self-Healing | Failed component replace karo | Kubernetes restart | ||EN|| | Self-Healing | Replace a failed component | Kubernetes restart |
| Redundancy | Extra capacity rakho | N+1 replicas | ||EN|| | Redundancy | Maintain spare capacity | N+1 replicas |
| Replication | Data ki copies rakho | DB standby, Kafka partitions | ||EN|| | Replication | Keep data copies | DB standby, Kafka partitions |
| Quorum | Majority-based agreement | Avoid conflicting leadership | ||EN|| | Quorum | Require majority agreement | Avoid conflicting leadership |
| Fault Isolation | Failure boundary chhoti rakho | AZ, service, pool, tenant | ||EN|| | Fault Isolation | Keep failure boundaries small | AZ, service, pool, tenant |
| Disaster Recovery | Region-level restore | Tested RTO/RPO and failback |

## 20. Principal Architect interview answer

**Question: How would you design a highly available, fault-tolerant and resilient distributed payment system?**

> I would design the system using multiple layers of protection. At the gateway layer, I would implement authentication, rate limiting and overload protection.
>
> At the service communication layer, I would use bounded timeouts, controlled retries, exponential backoff, circuit breakers and bulkheads to prevent cascading failures.
>
> At the business transaction layer, I would use idempotency, ACID ledger operations and Saga orchestration where distributed coordination is required.
>
> For reliable event-driven communication, I would implement transactional outbox, transactional inbox and Kafka-based asynchronous processing.
>
> For uncertain transaction outcomes, I would implement durable state management and automated reconciliation against the authoritative ledger.
>
> At the infrastructure layer, I would deploy redundant services across multiple availability zones with health checks, replication and automated failover.
>
> Finally, I would use distributed tracing, business-level SLOs, chaos engineering and automated recovery mechanisms to continuously validate system resilience.

**Follow-up: A payment response times out. Do you retry?**

> I distinguish an ambiguous outcome from a confirmed rejection. If the request may have reached the ledger, I persist an unresolved state, query the authoritative transaction status and reconcile. I only retry a financial write if the original logical operation is protected by durable server-side idempotency and the retry policy permits it. A timeout is not proof of transaction failure.

**Golden rule:** Infrastructure failure should not become application failure. Application failure should not become business failure. Business failure must never compromise financial data integrity.

## 21. Practical implementation roadmap

Use this as a standalone learning project, incrementally build and test each phase.

- [ ] **Phase 1 — Payment REST API, PostgreSQL, React UI.** Define acceptance and status APIs, payment schema, validation and authorization; demonstrate PENDING UI.
- [ ] **Phase 2 — Idempotency and atomic ledger transactions.** Test 100 concurrent requests with same key; ensure only one financial posting. Validate payload conflict, amount accuracy and atomic debit/credit.
- [ ] **Phase 3 — Timeout, Retry, Circuit Breaker and Bulkhead.** Inject downstream latency and errors, measure breaker state, cap concurrency, verify retry deadline.
- [ ] **Phase 4 — Kafka, Transactional Outbox and Inbox.** Crash relay after publish and consumer after local commit; prove eventual delivery and no duplicate effect.
- [ ] **Phase 5 — Saga orchestration and compensation.** Implement a test external settlement flow; confirm compensation only after definitive failure. Test compensation failure.
- [ ] **Phase 6 — Reconciliation and transaction recovery.** Commit ledger then drop response; prove UNKNOWN → COMPLETED without second debit. Test lease expiry and manual-review escalation.
- [ ] **Phase 7 — Rate Limiting, Backpressure and Load Shedding.** Generate bursts and slow consumers; bound work and prioritize critical payments.
- [ ] **Phase 8 — Kubernetes, Multi-AZ and Failover.** Deploy replicas with topology spread; terminate pod and simulate dependency failure. Validate capacity and safe recovery.
- [ ] **Phase 9 — OpenTelemetry, Prometheus and Grafana.** Instrument business and infrastructure metrics, correlation, redaction, error budget and alerts.
- [ ] **Phase 10 — Load testing, chaos engineering and failure validation.** Validate latency, availability, duplicate prevention, recovery, disaster restoration and financial invariants.

### Acceptance test checklist

| Test | Expected evidence |
|---|---|
| Happy path | One balanced transfer, completion event and status |
| Duplicate request | Same logical payment and no additional debit |
| Changed payload with same key | Conflict, no additional transfer |
| Lost acceptance response | Same key resolves existing accepted payment |
| Lost ledger response | UNKNOWN then authoritative resolution |
| Kafka down | Durable outbox retained and eventually published |
| Duplicate event | One local business effect |
| Pod crash between steps | Resume from durable state |
| Failed notification | Payment remains completed |
| Load spike | Bounded concurrency and safe response codes |
| Cross-AZ failover | Measured recovery and protected data integrity |
| Network partition | No conflicting financial writes |
| DLQ replay | Authorized, audited, idempotent replay |
| Security | Unauthorized access and inappropriate replay rejected |

Suggested learning references (official documentation links for future reading; not newly researched for this note):

- Spring Boot reference: https://docs.spring.io/spring-boot/reference/
- Resilience4j: https://resilience4j.readme.io/
- Kafka: https://kafka.apache.org/documentation/
- PostgreSQL: https://www.postgresql.org/docs/
- Kubernetes probes: https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/
- AWS Reliability Pillar: https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html
- Debezium: https://debezium.io/documentation/
- Google SRE book: https://sre.google/sre-book/table-of-contents/
- OpenTelemetry: https://opentelemetry.io/docs/
- React error boundaries: https://react.dev/reference/react/Component

**Scope and assumptions:** Architecture is an educational reference, not a validated bank system or approved ADR set. The asynchronous payment acceptance pattern, Spring Boot/React/Kafka/PostgreSQL/AWS stack, thresholds, schemas and capacity numbers are illustrative choices. Real deployment requires payment-network contracts, regulatory and security review, measured SLOs, disaster recovery guarantees, complete code, dependency/version compatibility checks, load/chaos testing and operations sign-off. The sample code is not compiled or production-tested.
