export const FLOWS = {
prob: `flowchart TD
    C["Customer places an order and pays INR 10,000"] --> OR["Order Orchestrator"]
    OR --> CALC["Calculation Service"]
    OR --> ORD["Order Service"]
    ORD --> ODB[("Order DB")]
    OR --> PAY["Payment Service"]
    PAY --> PDB[("Payment DB")]
    PAY --> GW["Payment Gateway and Bank"]
    PAY -.-> EVT["Transaction Event Service"]
    EVT --> K["Kafka"]
    X["No single ACID transaction spans these databases"] -.-> ODB
    X -.-> PDB`,
hld: `flowchart TD
    C["Customer or Web App"] --> GW["API Gateway: auth, routing, rate limit"]
    GW --> ORCH["Order Orchestrator"]
    ORCH --> CALC["Calculation Service"]
    ORCH --> ORD["Order Service"]
    ORCH --> PAY["Payment Service"]
    CALC --> PR["Pricing"]
    ORD --> ODB[("Order DB + Outbox")]
    PAY --> PDB[("Payment DB + Outbox")]
    PAY --> PG["Payment Gateway"]
    PG --> BANK["Bank API"]
    ODB --> PUB["Outbox Publisher"]
    PDB --> PUB
    PUB --> K["Kafka"]
    K --> E1["Event Consumer"]
    K --> E2["Notification Consumer"]
    K --> E3["Analytics Consumer"]
    REC["Reconciliation Worker"] --> PG
    REC --> PDB`,
orch: `flowchart TD
    S["Saga Orchestrator"] --> A["1. Calculate price"]
    S --> B["2. Create order"]
    S --> P["3. Process payment"]
    A --> B
    B --> P
    P --> CF["4. Confirm order"]
    CF --> DONE["Complete"]
    P -.->|"payment failed"| X["Compensate: cancel order"]`,
chor: `flowchart TD
    A["OrderCreated"] --> B["Payment Service"]
    B --> C["PaymentSucceeded"]
    C --> D["Order Service"]
    D --> E["OrderConfirmed"]
    E --> F["Notification Service"]`,
state: `stateDiagram-v2
    [*] --> STARTED
    STARTED --> PRICE_CALCULATED
    PRICE_CALCULATED --> ORDER_CREATED
    ORDER_CREATED --> PAYMENT_PENDING
    PAYMENT_PENDING --> PAYMENT_SUCCESS: Payment successful
    PAYMENT_PENDING --> PAYMENT_FAILED: Provider confirms failure
    PAYMENT_SUCCESS --> ORDER_CONFIRMED
    ORDER_CONFIRMED --> COMPLETED
    PAYMENT_FAILED --> ORDER_CANCELLED
    ORDER_CANCELLED --> COMPENSATED
    PAYMENT_SUCCESS --> REFUND_PENDING: Order cannot be completed
    REFUND_PENDING --> COMPENSATED
    REFUND_PENDING --> COMPENSATION_FAILED
    COMPENSATION_FAILED --> MANUAL_REVIEW`,
saga: `sequenceDiagram
    participant O as Orchestrator
    participant Q as Calculation
    participant I as Inventory
    participant R as Order Service
    participant P as Payment Service
    O->>Q: 1 Calculate price
    Q-->>O: Quote ready
    O->>I: 2 Reserve inventory
    I-->>O: Reserved
    O->>R: 3 Create order
    R-->>O: Order created
    O->>P: 4 Capture payment
    P-->>O: Payment captured
    O->>R: 5 Confirm order
    R--xO: Confirmation fails after retries
    Note over O,P: Compensate in reverse order, each one a new business transaction
    O->>P: Refund payment
    O->>R: Cancel order
    O->>I: Release inventory
    O->>Q: Expire quote`,
idem: `sequenceDiagram
    participant C as Client
    participant S as Payment Service
    participant D as Payment DB
    participant G as Gateway
    C->>S: POST payments with Idempotency-Key K1
    S->>D: Insert row with unique key K1
    D-->>S: Inserted as PENDING
    S->>G: Charge using provider-side key K1
    G-->>S: Timeout, outcome unknown
    S-->>C: 202 Accepted, status PENDING
    C->>S: Retry POST with the same key K1
    S->>D: Lookup key K1
    D-->>S: Existing row, same request hash
    S-->>C: Return original logical result, no second charge`,
outbox: `flowchart TD
    P["Payment Service"] --> TX["Single local DB transaction"]
    TX --> PD[("Payment row: SUCCESS")]
    TX --> OB[("Outbox row: PaymentSucceeded")]
    PD --> CM["COMMIT"]
    OB --> CM
    CM --> PUB["Outbox Publisher: claim, publish, mark"]
    PUB --> K["Kafka"]
    K --> CON["Idempotent consumers"]`,
outseq: `sequenceDiagram
    participant S as Payment Service
    participant D as DB with Outbox
    participant U as Outbox Publisher
    participant K as Kafka
    participant C as Order Consumer
    S->>D: One transaction: payment SUCCESS plus outbox row
    U->>D: Claim NEW rows using SKIP LOCKED
    U->>K: Publish event E1
    K-->>U: Acknowledged
    Note over U,D: Publisher crashes before marking the row published
    U->>D: After restart, row still NEW
    U->>K: Publish E1 again
    K->>C: Deliver E1
    K->>C: Deliver E1 again
    C->>C: processed_events already has E1, skip the duplicate`,
cb: `stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> OPEN: Failure threshold reached
    OPEN --> HALF_OPEN: Wait duration over
    HALF_OPEN --> CLOSED: Trial calls succeed
    HALF_OPEN --> OPEN: Trial call fails`,
recon: `flowchart TD
    DB[("Payment database")] --> W["Reconciliation Worker"]
    W --> P["Payment Provider API"]
    W --> S["Bank settlement file"]
    W --> CMP["Compare records"]
    CMP --> M["Matched"]
    CMP --> X["Mismatch"]
    CMP --> U["Unknown"]
    M --> CL["Close"]
    X --> RP["Repair"]
    U --> INV["Investigate"]`,
life: `stateDiagram-v2
    [*] --> CREATED
    CREATED --> PENDING
    PENDING --> SUCCESS: Confirmed success
    PENDING --> FAILED: Confirmed failure
    PENDING --> UNKNOWN: Timeout, outcome not known
    SUCCESS --> COMPLETED
    UNKNOWN --> RECONCILING
    RECONCILING --> SUCCESS
    RECONCILING --> FAILED`,
fail: `flowchart TD
    A["Payment Service records SUCCESS"] --> B["Writes PaymentSucceeded to its outbox in the same transaction"]
    B --> C["Kafka eventually receives the event"]
    C --> D["Order Service consumes the event"]
    D --> E["Order Service confirms the order idempotently"]
    E --> F{"Confirmation keeps failing?"}
    F -->|No| G["Order CONFIRMED"]
    F -->|Yes| H["Alert and reconcile"]
    H --> I{"Policy requires cancellation?"}
    I -->|Yes| J["Start refund Saga"]
    I -->|No| E
    N["Never tell the customer that payment failed just because Order Service is down"] -.-> D`,
e2e: `sequenceDiagram
    participant U as Customer
    participant G as API Gateway
    participant O as Orchestrator
    participant Q as Calculation
    participant R as Order Service
    participant P as Payment Service
    participant B as Bank or Gateway
    participant K as Kafka
    U->>G: POST orders
    G->>O: Authenticated request
    O->>Q: 1 Calculate amount
    Q-->>O: Price response
    O->>R: 2 Create order
    O->>P: 3 Initiate payment with idempotency key
    P->>B: 4 Call payment provider
    B-->>P: 5 Payment result
    P->>P: DB transaction: payment SUCCESS plus outbox event
    P->>K: Outbox publisher sends PaymentSucceeded
    K->>R: Order Service consumer
    R->>R: Idempotently confirm order
    R-->>U: Client sees final status
    Note over P,B: If anything stays uncertain, the Reconciliation Worker asks the provider and repairs safely`,
timeout: `sequenceDiagram
    participant C as Client
    participant P as Payment Service
    participant G as Gateway
    participant W as Reconciliation Worker
    C->>P: Pay 10000 with key K1
    P->>G: Charge
    G--xP: Timeout after the request reached the provider
    P-->>C: 202 Accepted, PENDING, statusUrl
    Note over P: Never report FAILED without confirmation
    W->>G: Query status by the original reference
    G-->>W: Charge succeeded
    W->>P: Apply validated idempotent transition to SUCCESS
    C->>P: Poll statusUrl
    P-->>C: SUCCESS`,
retry: `flowchart TD
    A1["Attempt 1: failure"] --> W1["Wait 1 second"]
    W1 --> A2["Attempt 2: failure"]
    A2 --> W2["Wait 2 seconds plus jitter"]
    W2 --> A3["Attempt 3"]
    A3 --> S["Stop, recover, alert"]`,
};

export const WRONG = [
['Payment succeeds, Order Service is down', 'Customer charged, no order exists. Support gets a call.', 'Payment outbox event waits in Kafka. Order Service confirms idempotently when it is back. If it never recovers, a refund Saga runs.', 'Saga + Outbox + Reconciliation', 'Aapka payment mil gaya hai, order confirm ho raha hai.', 'Your payment is received and your order is being confirmed.'],
['Order is created, payment times out', 'Order is marked failed, the customer pays again, and the first charge may also have gone through.', 'Payment is PENDING (unknown), not FAILED. The reconciliation worker asks the provider using the original reference.', 'Payment lifecycle + Reconciliation', 'Aapka payment verify ho raha hai. Dobara pay mat kijiye.', 'Your payment is being verified. Please do not pay again.'],
['Payment succeeds, Kafka is unavailable', 'Payment table says SUCCESS but no downstream system ever hears about it.', 'Payment row and outbox row commit together. The publisher retries until Kafka is back, and lag is monitored.', 'Transactional Outbox', 'Payment successful, updates thodi der mein dikhenge.', 'Payment successful, updates will show shortly.'],
['The client retries because it saw no response', 'A second charge of INR 10,000 for the same purchase.', 'Same Idempotency-Key and request hash returns the original result. No second charge.', 'Idempotency', 'Wahi payment dikh raha hai, dobara charge nahi hua.', 'You are seeing the same payment. You were not charged again.'],
['A consumer receives the same event twice', 'Two confirmation emails or a double ledger entry.', 'The consumer records the event ID in the same local transaction as its change and skips the repeat.', 'Idempotent consumer', 'Ek hi confirmation milta hai.', 'You receive one confirmation.'],
['The gateway keeps failing and every request waits 30 seconds', 'Threads pile up, the whole checkout slows down, retries make it worse.', 'The circuit opens, calls fail fast with a business-safe pending answer, and a half-open probe tests recovery.', 'Circuit Breaker + Bulkhead', 'Payment abhi busy hai, aapki request safe hai.', 'Payments are busy right now, your request is safe.'],
];

export const STEPS = [
['Calculate price', 'Recalculate or expire quote'],
['Reserve inventory', 'Release inventory'],
['Create order', 'Cancel order'],
['Capture payment', 'Refund payment (a new financial transaction)'],
['Confirm order', 'Cancellation workflow'],
];
export const COMPARE = [
['Scope', 'One database', 'Several services, several databases'],
['Atomicity', 'Real rollback', 'Compensation, a new business transaction'],
['Consistency', 'Immediate', 'Eventual, with explicit recovery rules'],
['Coupling', 'Shared schema', 'Each service owns its data'],
['Failure mode', 'Whole thing aborts', 'Partial progress, then recover or compensate'],
];
export const ORCH_CHOR = [
['Control', 'Central orchestrator owns the sequence', 'Services react to each other\'s events'],
['Visibility', 'One place to see the workflow state', 'You have to reconstruct it from events'],
['Coupling', 'Can become coupled if it holds domain logic', 'Loose, but event dependencies grow'],
['Failure handling', 'Explicit, central', 'Distributed across services'],
['Best for', 'Dependent financial steps, complex compensation, ops visibility', 'Independent reactions, simple flows'],
['Risk', 'Orchestrator must be highly available', 'Hard to understand the whole workflow'],
];
export const IDS = [
['Idempotency key', 'Prevent duplicate logical operations'], ['Correlation ID', 'Connect logs and requests'], ['Trace ID', 'Follow execution across services'], ['Payment ID', 'Identify a payment record'], ['Attempt ID', 'Identify one payment attempt'],
];
export const MISMATCH = [
['SUCCESS', 'PROCESSING', 'Retry order confirmation', 'Payment is confirmed, so the order step is the one that lagged. Retry it idempotently.'],
['FAILED', 'PROCESSING', 'Release or cancel the order', 'The provider confirmed failure, so nothing is owed. Free the reservation.'],
['PENDING', 'PROCESSING', 'Query the payment provider', 'The outcome is unknown. Ask the provider using the original reference. Do not guess.'],
['SUCCESS', 'CANCELLED', 'Investigate and compensate if needed', 'Money moved but the order was cancelled. Check policy, then refund if required.'],
['REFUNDED', 'COMPLETED', 'Investigate refund and order policy', 'An order that completed but was refunded needs a human to confirm which is right.'],
['No local record', 'Provider SUCCESS', 'Investigate the unmatched provider transaction', 'The provider has a charge we cannot explain. Never auto-create state for it.'],
];
export const HTTP = [
['Workflow accepted and running', 'PROCESSING', '202 Accepted'],
['Payment confirmed successful', 'SUCCESS', '200 or 201, per the API contract'],
['Payment confirmed failed', 'FAILED', '200 with business state, or a documented domain error'],
['Provider timeout, outcome unknown', 'PENDING', '202 Accepted'],
['System cannot durably accept the request', 'Not accepted', '503 Service Unavailable'],
['Gateway timeout before any response', 'Unknown to the client', '504 Gateway Timeout'],
];
export const OWN = [
['Order Service', 'Order lifecycle'], ['Payment Service', 'Payment lifecycle'], ['Calculation Service', 'Pricing calculation result'], ['Event platform', 'Event transport'], ['Saga Orchestrator', 'Workflow lifecycle'], ['Reconciliation Worker', 'Recovery decisions and audit'],
];
export const RESP = [
['API Gateway', 'Authentication, routing, rate limiting'], ['Orchestrator', 'Controls the business workflow'], ['Calculation Service', 'Calculates the validated amount'], ['Order Service', 'Owns the order lifecycle'], ['Payment Service', 'Owns the payment lifecycle'], ['Kafka', 'Asynchronous event distribution'], ['Outbox Publisher', 'Reliable event publication'], ['Reconciliation Worker', 'Detects and repairs inconsistencies'], ['Client', 'Shows the business workflow status'],
];
export const METRICS = [
'Payment success, failure and unknown rate', 'Order confirmation latency', 'Saga completion and compensation rate', 'Outbox publication lag', 'Kafka consumer lag', 'Circuit breaker state', 'Reconciliation mismatch count', 'Age of pending transactions', 'Refund processing time',
];
export const SECURITY = [
'Authenticate and authorise every API', 'TLS between services', 'Protect payment credentials and secrets', 'Least privilege', 'Validate amounts and currency on the server', 'Audit trail for every financial state change', 'Webhook signature verification and replay protection', 'Never log full card data, tokens or sensitive financial data',
];
export const RULES = [
['Never assume a timeout means the payment failed.', 'Timeout ka matlab payment fail nahi hota.'],
['Never retry a financial operation with a new key when the original outcome is unknown.', 'Original outcome unknown ho to naye key ke saath financial operation retry mat karo.'],
['Never depend on Kafka publication as an unprotected dual-write.', 'Unprotected dual-write mein Kafka publication par depend mat karo.'],
['Never assume events are delivered exactly once.', 'Maan ke mat chalo ki event bilkul ek hi baar deliver hoga.'],
['Never treat Saga compensation as a database rollback.', 'Saga compensation ko database rollback mat samjho.'],
['Never rely only on synchronous APIs to recover every distributed failure.', 'Har distributed failure ko recover karne ke liye sirf synchronous APIs par nirbhar mat raho.'],
];
export const REVISION = [
['Saga', 'Multi-service transaction', 'Local transactions + compensation'], ['Idempotency', 'Duplicate operations', 'Same logical request, same result'], ['Outbox', 'Database and event dual-write', 'Atomic business write + event record'], ['Circuit Breaker', 'Cascading failures', 'Stop calling unhealthy dependencies'], ['Reconciliation', 'Inconsistent business records', 'Compare, verify and repair'], ['Bulkhead', 'Resource exhaustion', 'Isolate dependency capacity'], ['Retry with backoff', 'Transient failures', 'Retry safely and within limits'],
];
export const EXERCISES = [
'Design a Spring Boot Payment Service with an idempotency-key API.', 'Create an Order and Payment Saga state machine.', 'Implement an Outbox table and a background publisher.', 'Publish payment events to Kafka and deduplicate them in the consumer.', 'Add Resilience4j circuit breaker and retry policies.', 'Build a scheduled reconciliation job.', 'Simulate a Kafka outage, a payment timeout and an Order Service failure.', 'Add distributed tracing and dashboard metrics.',
];
export const PHASES = [
['Local transactions', 'Local service and database transactions'], ['Idempotency and lifecycle', 'Idempotency and the payment lifecycle'], ['Saga', 'Saga orchestration'], ['Outbox and Kafka', 'Transactional Outbox and Kafka'], ['Resilience', 'Circuit breaker and failure injection'], ['Reconciliation and ops', 'Reconciliation and operational monitoring'],
];
export const REFS = [
['Microservices.io: Saga pattern', 'https://microservices.io/patterns/data/saga.html'],
['Microservices.io: Transactional outbox', 'https://microservices.io/patterns/data/transactional-outbox.html'],
['Resilience4j documentation', 'https://resilience4j.readme.io/docs/circuitbreaker'],
['Debezium outbox event router', 'https://debezium.io/documentation/reference/transformations/outbox-event-router.html'],
['Apache Kafka documentation', 'https://kafka.apache.org/documentation/'],
['Stripe: idempotent requests', 'https://docs.stripe.com/api/idempotent_requests'],
['AWS Builders Library: timeouts, retries and backoff with jitter', 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/'],
];

export const CODE = {
http: `POST /api/payments
Idempotency-Key: ORDER-1001-PAYMENT-1
Content-Type: application/json

{ "orderId": "ORDER-1001", "amount": 10000, "currency": "INR" }`,
sql: `CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    order_id VARCHAR(100) NOT NULL,
    idempotency_key VARCHAR(150) NOT NULL UNIQUE,   -- the database enforces it
    request_hash VARCHAR(128) NOT NULL,
    amount DECIMAL(19,2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    provider_reference VARCHAR(150),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);`,
idem: `@Transactional
public Payment createPayment(String key, String requestHash, BigDecimal amount, String orderId) {
    return repository.findByIdempotencyKey(key)
        .map(existing -> {
            if (!existing.getRequestHash().equals(requestHash))
                throw new IllegalArgumentException("Idempotency key reused with different payload");
            return existing;                       // same request: return the original result
        })
        .orElseGet(() -> repository.save(Payment.pending(orderId, key, requestHash, amount)));
}
// Two first requests can both see "no row". The UNIQUE constraint decides the winner:
// catch the duplicate-key error, fetch the existing row and return it.
// Persist the attempt first, then call the provider with a stable provider-side key.
// Never hold a DB transaction open around a slow external call.`,
outsql: `CREATE TABLE outbox_events (
    id UUID PRIMARY KEY,
    aggregate_id VARCHAR(100) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW'
);
CREATE TABLE processed_events (
    event_id UUID PRIMARY KEY,
    processed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);`,
outjava: `@Transactional
public void completePayment(Long paymentId) {
    Payment payment = paymentRepository.findById(paymentId).orElseThrow();
    payment.setStatus("SUCCESS");
    outboxRepository.save(OutboxEvent.create(
        payment.getId().toString(), "PaymentSucceeded",
        "{\\"paymentId\\":\\"" + payment.getId() + "\\"}"));
}   // both writes commit together, or neither does`,
pub: `// Outbox publisher, every few hundred milliseconds
rows = SELECT * FROM outbox_events WHERE status = 'NEW'
       ORDER BY created_at LIMIT 100 FOR UPDATE SKIP LOCKED;   -- claim safely
for (row : rows) {
    kafka.send(row.id, row.payload).get();       // wait for the broker acknowledgement
    UPDATE outbox_events SET status='PUBLISHED', published_at=now() WHERE id = row.id;
}
// Crash between send and update means the event is published again. That is why
// consumers must be idempotent. For high throughput consider CDC, for example Debezium.`,
cb: `@CircuitBreaker(name = "paymentGateway", fallbackMethod = "paymentFallback")
public PaymentResponse processPayment(PaymentRequest request) {
    return paymentGatewayClient.charge(request);
}
public PaymentResponse paymentFallback(PaymentRequest request, Throwable ex) {
    return PaymentResponse.pending("Payment outcome requires verification");  // never FAILED
}

resilience4j:
  circuitbreaker:
    instances:
      paymentGateway:
        slidingWindowSize: 20
        minimumNumberOfCalls: 10
        failureRateThreshold: 50
        waitDurationInOpenState: 20s
        permittedNumberOfCallsInHalfOpenState: 3`,
recon: `@Scheduled(fixedDelayString = "PT5M")
public void reconcilePendingPayments() {
    for (Payment p : paymentRepository.findPaymentsNeedingReconciliation()) {
        try {
            var providerStatus = providerClient.getStatus(p.getProviderReference());
            reconcile(p, providerStatus);   // validated, idempotent transition, never overwrite a terminal state
        } catch (Exception e) {
            // record the attempt, the error and the next retry time, then continue
        }
    }
}
// Production: bounded batches, safe row claiming, retry limits, audit history,
// dead-letter or manual review, provider rate limits, settlement-file checks, ageing alerts.`,
resp: `{
  "transactionId": "TXN-10001",
  "orderId": "ORDER-10001",
  "paymentStatus": "PENDING",
  "orderStatus": "PROCESSING",
  "message": "Your payment is being verified.",
  "statusUrl": "/api/transactions/TXN-10001"
}`,
};

// [qEn, aEn, qHi, aHi]
export const QA = [
['Why can we not use a normal database transaction across microservices?', 'Each service owns its own database, so there is no single transaction boundary that can commit or roll back all of them atomically. Two-phase commit can span resources in some environments, but it adds coordination cost, blocking and availability risk that long-running business workflows rarely accept. So I keep strong ACID inside each service and use a Saga across them, with explicit recovery rules.', 'Microservices ke beech normal database transaction kyun nahi chalta?', 'Har service ka apna database hai, isliye koi ek transaction boundary nahi jo sabko atomically commit ya rollback kare. Two-phase commit kuch environments mein chal sakta hai, par coordination cost, blocking aur availability risk aata hai jo long-running business workflows aksar nahi jhelte. Isliye main har service ke andar strong ACID rakhta hoon aur beech mein Saga use karta hoon, explicit recovery rules ke saath.'],
['Does a Saga guarantee rollback?', 'No. A Saga gives you compensation, not rollback. A refund is a new financial transaction that offsets the charge, it does not erase it, and compensations can fail too, so the state machine needs REFUND_PENDING, COMPENSATION_FAILED and MANUAL_REVIEW states and idempotent compensating commands.', 'Kya Saga rollback guarantee karta hai?', 'Nahi. Saga compensation deta hai, rollback nahi. Refund ek nayi financial transaction hai jo charge ko offset karti hai, mitati nahi, aur compensation bhi fail ho sakti hai, isliye state machine mein REFUND_PENDING, COMPENSATION_FAILED aur MANUAL_REVIEW states aur idempotent compensating commands chahiye.'],
['Orchestration or choreography?', 'I choose by the shape of the workflow. Dependent financial steps, complex compensation and a need for one operational view point to orchestration, and I keep domain rules inside the services so the orchestrator only coordinates. Independent reactions and simple flows suit choreography. Whichever I pick, workflow state is persisted so a crash resumes rather than restarts.', 'Orchestration ya choreography?', 'Main workflow ki shape dekh kar chunta hoon. Dependent financial steps, complex compensation aur ek operational view ki zaroorat ho to orchestration, aur domain rules services ke andar rakhta hoon taaki orchestrator sirf coordinate kare. Independent reactions aur simple flows ke liye choreography. Jo bhi chunu, workflow state persist hoti hai taaki crash par resume ho, restart nahi.'],
['How do you prevent duplicate payments?', 'A stable idempotency key per logical operation, a database UNIQUE constraint as the real arbiter, a request fingerprint so the same key with a different payload is rejected, concurrency-safe handling of the duplicate-key conflict, and a provider-side idempotency key where the provider supports one. A genuinely new attempt gets a new attempt ID, a retry reuses the key.', 'Duplicate payment kaise rokte ho?', 'Har logical operation ke liye stable idempotency key, database UNIQUE constraint asli faisla karne wala, request fingerprint taaki same key par alag payload reject ho, duplicate-key conflict ka concurrency-safe handling, aur provider-side idempotency key jahan provider support kare. Sach mein naya attempt naya attempt ID leta hai, retry wahi key reuse karta hai.'],
['What if the payment API times out?', 'The outcome is unknown, not failed. I record the payment as PENDING or UNKNOWN, return 202 with a status URL, and let reconciliation query the provider using the original reference or key. I never issue a new charge and never report confirmed failure without evidence from the provider.', 'Payment API timeout ho jaye to?', 'Outcome unknown hai, failed nahi. Main payment ko PENDING ya UNKNOWN record karta hoon, status URL ke saath 202 deta hoon aur reconciliation ko original reference ya key se provider se poochne deta hoon. Nayi charge kabhi nahi lagata aur provider ke evidence ke bina confirmed failure report nahi karta.'],
['What does the transactional outbox guarantee, and what not?', 'It guarantees the business change and the event record commit atomically in the local database, which removes the dual-write gap. It does not give exactly-once delivery: a publisher can publish and crash before marking the row, so the event repeats. So events carry a stable ID, consumers record processed IDs in the same transaction as their change, and I monitor outbox lag.', 'Transactional outbox kya guarantee karta hai aur kya nahi?', 'Yeh guarantee karta hai ki business change aur event record local database mein atomically commit hon, jisse dual-write gap khatam hota hai. Exactly-once delivery nahi deta: publisher publish karke row mark karne se pehle crash ho sakta hai, to event repeat hota hai. Isliye events ka stable ID, consumers ka processed IDs ko apne change ke saath same transaction mein record karna, aur outbox lag monitor karna.'],
['What happens when Kafka is down?', 'The business transaction still commits because the outbox row is in the same database. The publisher keeps retrying with backoff and the event goes out when Kafka returns. Nothing is lost, but downstream systems are delayed, so I alert on outbox age and lag and make sure the UI shows an honest pending state.', 'Kafka down ho to kya hota hai?', 'Business transaction phir bhi commit hota hai kyunki outbox row usi database mein hai. Publisher backoff ke saath retry karta rehta hai aur Kafka wapas aate hi event nikal jaata hai. Kuch lost nahi hota, par downstream systems late hote hain, isliye outbox age aur lag par alert lagata hoon aur UI mein honest pending state dikhata hoon.'],
['Circuit breaker versus retry?', 'Retry tries again after a possibly transient failure. A circuit breaker stops calling a dependency that is clearly unhealthy so it can recover and so threads are not wasted. They work together only if retries are bounded, use exponential backoff with jitter and are safe for the operation, otherwise retries amplify an outage. For payments the fallback must say pending, never failed.', 'Circuit breaker aur retry mein kya fark?', 'Retry possibly transient failure ke baad dobara try karta hai. Circuit breaker clearly unhealthy dependency ko call karna rok deta hai taaki woh recover kare aur threads waste na hon. Dono tabhi saath chalte hain jab retries bounded hon, jitter ke saath exponential backoff use karein aur operation ke liye safe hon, warna retries outage ko badha dete hain. Payments mein fallback pending kehta hai, failed kabhi nahi.'],
['Why reconciliation if we already have Kafka?', 'Kafka moves events, it does not prove every workflow reached a consistent terminal state. Events can be delayed, dropped by bugs or processed wrongly. Reconciliation compares authoritative records, such as our payment table, the provider API and settlement files, and repairs or escalates mismatches with an audit trail. It is the safety net that makes the other patterns trustworthy.', 'Kafka hone ke baad bhi reconciliation kyun?', 'Kafka events move karta hai, yeh prove nahi karta ki har workflow consistent terminal state tak pahuncha. Events late ho sakte hain, bugs se drop ho sakte hain ya galat process ho sakte hain. Reconciliation authoritative records, jaise hamari payment table, provider API aur settlement files, ko compare karti hai aur audit trail ke saath mismatch repair ya escalate karti hai. Yeh safety net baaki patterns ko bharose layak banata hai.'],
['What if the orchestrator crashes mid-workflow?', 'The workflow state and each step outcome are persisted durably, ideally in the same transaction as the transition. On restart I resume incomplete workflows from the last committed state. Commands and compensations are idempotent, so replaying a step that already happened is harmless, and a stuck workflow ages into an alert.', 'Orchestrator beech mein crash ho jaye to?', 'Workflow state aur har step ka outcome durably persist hota hai, behtar hai transition ke saath usi transaction mein. Restart par incomplete workflows last committed state se resume hote hain. Commands aur compensations idempotent hain, isliye jo step ho chuka use replay karna harmless hai, aur atka hua workflow ageing ke saath alert ban jaata hai.'],
['Which consistency model do you pick?', 'Strong local consistency inside each service\'s database and eventual consistency across services. I write down the business invariants, for example "never charge twice" and "a confirmed payment is never silently lost", and design each workflow so the recovery rules restore them, then test those invariants with failure injection.', 'Kaun sa consistency model chunoge?', 'Har service ke database ke andar strong local consistency aur services ke beech eventual consistency. Main business invariants likhta hoon, jaise "kabhi do baar charge nahi" aur "confirmed payment chupke se lost nahi hota", aur har workflow aise design karta hoon ki recovery rules unhe restore karein, phir failure injection se unhe test karta hoon.'],
];
// [q, opts, correct, whyEn, whyHi]
export const QUIZ = [
['The gateway call to the bank timed out. What status do you record?', ['FAILED', 'PENDING or UNKNOWN', 'SUCCESS', 'Retry with a new key'], 1, 'A timeout does not tell you whether the charge happened. Record an unknown outcome and reconcile.', 'Timeout se pata nahi chalta ki charge hua ya nahi. Unknown outcome record karo aur reconcile karo.'],
['What does a Saga do when step 5 fails after payment was captured?', ['Rolls back the database', 'Runs compensating transactions, such as a refund', 'Deletes the payment row', 'Ignores it'], 1, 'Compensation is a new business transaction, not an erasure of the old one.', 'Compensation nayi business transaction hai, purani ko mitana nahi.'],
['Where is a duplicate payment finally stopped?', ['In the UI', 'By a database UNIQUE constraint on the idempotency key', 'By Kafka', 'By the circuit breaker'], 1, 'Two concurrent first requests can both see no row. The unique constraint decides the winner.', 'Do concurrent pehli requests dono ko row nahi dikhti. Unique constraint winner tay karta hai.'],
['Why must consumers be idempotent even with an outbox?', ['Kafka is unreliable', 'The publisher can publish and crash before marking the row, so events repeat', 'Outbox rows are encrypted', 'To save disk'], 1, 'The outbox gives atomic write plus event record, not exactly-once delivery.', 'Outbox atomic write aur event record deta hai, exactly-once delivery nahi.'],
['The circuit is OPEN. What should the payment fallback return?', ['PAYMENT_FAILED', 'PENDING with a verification message', 'SUCCESS', 'An empty 200'], 1, 'Fail fast, but stay business-safe: the earlier charge may have succeeded.', 'Fail fast karo, par business-safe raho: pehle wali charge succeed hui ho sakti hai.'],
['Order Service is down but payment succeeded. What do you tell the customer?', ['Payment failed', 'Please pay again', 'Payment received, the order is being confirmed', 'Nothing'], 2, 'Never report payment failure because a different service is unavailable.', 'Dusri service down hone par payment failure kabhi report mat karo.'],
];
export const TWO_MIN = [
'I would not use one distributed database transaction. Each service keeps strong local consistency, and a Saga orchestrator coordinates the steps with persisted state and idempotent commands and compensations. Payments carry an idempotency key enforced by a database unique constraint, so client retries never double charge. Events leave through a transactional outbox: the payment and the event record commit together, a publisher sends them to Kafka, and consumers are idempotent because delivery can repeat. Calls to the gateway use timeouts, bounded retries with backoff and jitter, bulkheads and a circuit breaker whose fallback says pending, never failed. The key scenario is a timeout after the provider charged us. I treat that as unknown, return 202 with a status URL, and let reconciliation query the provider and repair the state. The client sees honest states: PROCESSING, PENDING, SUCCESS, FAILED, COMPENSATION_PENDING. The goal is not to remove failure but to isolate it, never duplicate money and always be able to recover.',
'Main ek distributed database transaction use nahi karunga. Har service apni local strong consistency rakhti hai, aur Saga orchestrator persisted state aur idempotent commands aur compensations ke saath steps coordinate karta hai. Payments par idempotency key hoti hai jise database unique constraint enforce karta hai, isliye client retries double charge nahi karte. Events transactional outbox se nikalte hain: payment aur event record saath commit hote hain, publisher unhe Kafka bhejta hai, aur consumers idempotent hote hain kyunki delivery repeat ho sakti hai. Gateway calls mein timeouts, backoff aur jitter ke saath bounded retries, bulkheads aur circuit breaker hota hai jiska fallback pending kehta hai, failed kabhi nahi. Sabse important scenario hai provider ne charge kar diya aur hamara call timeout ho gaya. Ise main unknown maanta hoon, status URL ke saath 202 deta hoon, aur reconciliation provider se poochkar state repair karti hai. Client ko honest states dikhte hain: PROCESSING, PENDING, SUCCESS, FAILED, COMPENSATION_PENDING. Goal failure hatana nahi, use isolate karna hai, paisa kabhi duplicate nahi karna aur hamesha recover kar paana.',
];
// Story chapters: [id, titleEn, titleHi, en, hi]
export const STORY = {
open: ['Meera ka laptop order', 'Meera\'s laptop order', 'Meera ek student hai. Diwali sale mein usne ₹10,000 ka laptop order kiya aur Pay dabaya. Peeche chaar alag services lagi: Order, Payment, Calculation aur Event. Har service ka apna database hai, aur har service alag se fail ho sakti hai. Ek raat Meera ke saath wahi hua: paisa kat gaya, order nahi bana. Is lab mein hum Meera ke order ko har failure se bachana seekhenge.', 'Meera is a student. During a festival sale she orders a ₹10,000 laptop and taps Pay. Four services work behind that tap: Order, Payment, Calculation and Event. Each has its own database and each can fail on its own. One night it went wrong for Meera: money left her account and no order existed. In this lab we protect Meera\'s order from every failure.'],
saga: ['Chapter 1: Wedding planner (Saga)', 'Chapter 1: The wedding planner (Saga)', 'Shaadi ka planner socho: hall book kiya, caterer book kiya, band book kiya. Agar band cancel ho jaye to planner pura wedding delete nahi karta, woh ek ek karke hall aur caterer ki deposit wapas maangta hai. Wapas milne wali deposit naya payment hai, purana payment mita nahi. Saga bilkul yahi hai: local transactions ka silsila, aur fail hone par compensating transactions.', 'Think of a wedding planner who books the hall, the caterer and the band. If the band cancels, the planner does not delete the wedding. They ask for each deposit back, one by one. The refund is a new payment, the old one is not erased. That is a Saga: a chain of local transactions, and compensating transactions when something fails.'],
idem: ['Chapter 2: Receipt number (Idempotency)', 'Chapter 2: The receipt number (Idempotency)', 'Meera ne Pay dabaya, screen par loading chalta raha, usne dobara dabaya. Counter wala dukaandaar har bill par ek receipt number likhta hai. Same receipt number dobara aaye to woh kehta hai "yeh to ho chuka", naya bill nahi banata. Idempotency key wahi receipt number hai, aur database ka UNIQUE constraint dukaan ka register hai jisme ek number do baar likha hi nahi ja sakta.', 'Meera tapped Pay, the screen kept loading, so she tapped again. A shopkeeper writes a receipt number on every bill. If the same number comes back, they say "that is already done" and do not make a new bill. The idempotency key is that receipt number, and the database UNIQUE constraint is the register in which a number can never be written twice.'],
outbox: ['Chapter 3: The diary (Outbox)', 'Chapter 3: The diary (Outbox)', 'Meera ka payment ho gaya, par warehouse ko batane wala messenger bimaar tha. Ab paisa kat gaya aur warehouse ko khabar hi nahi. Isko dual-write problem kehte hain. Dukaandaar ka tareeka: bill aur "warehouse ko batana hai" ki parchi ek hi diary mein ek saath likho. Messenger baad mein diary padhkar bata deta hai, aur bimaar ho to dobara koshish karta hai. Kabhi kabhi do baar bata deta hai, isliye warehouse ko bhi pehchanna aana chahiye ki yeh khabar pehle aa chuki hai.', 'Meera\'s payment went through, but the messenger who tells the warehouse was sick. Money left, and the warehouse never heard. That is the dual-write problem. The shopkeeper\'s fix is to write the bill and a "tell the warehouse" slip in the same diary at the same time. The messenger reads the diary later and retries when ill. Sometimes it tells twice, so the warehouse must also recognise news it has already received.'],
cb: ['Chapter 4: The MCB at home (Circuit Breaker)', 'Chapter 4: The MCB at home (Circuit Breaker)', 'Ghar mein overload ho to MCB supply kaat deta hai taaki wiring na jale. Payment gateway lagataar fail ho raha ho to har request 30 second wait kare, yeh bijli ke overload jaisa hai. Circuit breaker kuch der ke liye calls rok deta hai, phir thoda sa test karta hai, aur theek ho to wapas chalu. Ek zaroori baat: gateway ne shayad paisa kaat liya ho, isliye "fail ho gaya" nahi, "verify ho raha hai" kaho.', 'At home the MCB cuts the supply on overload so the wiring does not burn. A payment gateway that keeps failing, with every request waiting 30 seconds, is the same overload. The circuit breaker stops calls for a while, probes gently, and restores service when healthy. One crucial point: the gateway may already have taken the money, so say "being verified", not "failed".'],
recon: ['Chapter 5: Passbook vs tracker (Reconciliation)', 'Chapter 5: Passbook versus tracker (Reconciliation)', 'Meera apni bank passbook aur apne expense tracker ko mahine ke end mein match karti hai. Passbook mein ₹10,000 kata hai, tracker mein "pending". Reconciliation worker yahi karta hai: records compare karta hai, aur har mismatch ke liye tay karta hai ki retry, release, refund ya insaan ko dikhana hai. Yeh safety net hai jo baaki sab patterns ko bharose layak banata hai.', 'At month end Meera compares her bank passbook with her expense tracker. The passbook shows ₹10,000 debited and the tracker says pending. The reconciliation worker does the same: it compares records and, for each mismatch, decides to retry, release, refund or hand over to a human. It is the safety net that makes every other pattern trustworthy.'],
end: ['Epilogue: the same night, a better ending', 'Epilogue: the same night, a better ending', 'Ab wahi raat dobara chalate hain. Order Service down hai, Kafka slow hai, Meera ne do baar Pay dabaya. Payment ek baar hi hota hai, event diary mein safe hai, order thodi der mein confirm hota hai, aur Meera ki screen par likha hai "Payment mil gaya, order confirm ho raha hai." Failure aaya, par use isolate kiya gaya, paisa duplicate nahi hua aur sab recover ho gaya.', 'Replay the same night. Order Service is down, Kafka is slow, and Meera tapped Pay twice. The payment happens once, the event is safe in the diary, the order confirms a little later, and Meera\'s screen says "Payment received, your order is being confirmed." Failure arrived, but it was isolated, no money was duplicated and everything recovered.'],
};
