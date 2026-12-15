---
title: System Design — Distributed Transactions
group: System Design
summary: Follow a ₹10,000 payment across microservices. Study Saga orchestration, idempotency, the transactional outbox, Kafka, circuit breakers and reconciliation with Java and Spring Boot examples.
---

**Category:** System Design → Microservices → Distributed Transactions  
**Entry:** 01  
**Level:** Architect / Principal Engineer Interview Preparation  
**Example domain:** Enterprise Banking / E-commerce Payment Processing  
**Implementation stack:** Java, Spring Boot, PostgreSQL, Kafka, Redis

---

### 1. Business Problem

Consider an enterprise application where a customer places an order and pays ₹10,000.

The workflow involves four independent services:

1. **Order Service** — creates and manages orders.
2. **Payment Service** — processes payments through a bank or payment gateway.
3. **Calculation Service** — calculates price, tax, discounts and fees.
4. **Transaction Event Service** — publishes transaction events to Kafka and downstream systems.

The challenge is that each service owns its own database and can fail independently.

For example:

- Payment succeeds, but Order Service is unavailable.
- Order is created, but payment times out.
- Payment succeeds, but Kafka is unavailable.
- The client retries because it did not receive a response.
- A downstream consumer receives the same event twice.

A traditional database transaction cannot atomically roll back changes across independent services.

**Architectural objective:** Maintain business consistency, prevent duplicate financial transactions, isolate failures and recover automatically.

### 2. Architecture Overview

#### 2.1 High-level architecture

```text
                  Customer / Web App
                          |
                          v
                    API Gateway
                          |
                          v
                 Order Orchestrator
                          |
             +------------+------------+
             |            |            |
             v            v            v
       Calculation     Order       Payment
        Service       Service      Service
             |            |            |
             v            v            v
          Pricing      Order DB    Payment DB
                       + Outbox    + Outbox
                                      |
                                      v
                                Payment Gateway
                                      |
                                      v
                                  Bank API

       Order Outbox / Payment Outbox
                    |
                    v
               Outbox Publisher
                    |
                    v
                   Kafka
                    |
          +---------+----------+
          |         |          |
          v         v          v
       Event     Notification  Analytics
      Consumer    Consumer    Consumer

                    |
                    v
              Reconciliation
                 Worker
                    |
                    v
          Payment Gateway / Bank
```

#### 2.2 Responsibilities

| Component | Responsibility |
|---|---|
| API Gateway | Authentication, routing, rate limiting |
| Orchestrator | Controls business workflow |
| Calculation Service | Calculates validated amount |
| Order Service | Owns order lifecycle |
| Payment Service | Owns payment lifecycle |
| Kafka | Asynchronous event distribution |
| Outbox Publisher | Reliable event publication |
| Reconciliation Worker | Detects and repairs inconsistencies |
| Client | Displays business workflow status |

**Important:** Each service owns its own data. Avoid allowing one service to directly modify another service's database.

### 3. Saga Pattern

#### 3.1 What is Saga?

Saga is a distributed transaction pattern that coordinates a business workflow across multiple independent services.

Instead of one global database transaction, Saga executes a sequence of local transactions.

If a later step fails, the workflow may execute compensating transactions to reverse earlier business effects.

##### Simple Hinglish explanation

Socho tumne online laptop order kiya:

1. Price calculate hua.
2. Order create hua.
3. Payment deduct hua.
4. Confirmation generate hua.

Ab payment successful hai, lekin order confirmation fail ho gaya.

Normal database rollback yahan possible nahi hai, kyunki payment aur order alag services aur databases mein hain.

Saga ek coordinator ki tarah decide karta hai ki next step kya hona chahiye aur failure par kya recovery karni hai.

For example, if the order cannot be completed, the system may initiate a refund.

**Saga rollback does not mean database rollback. It means a new business transaction that compensates for an earlier transaction.**

#### 3.2 Saga orchestration vs choreography

##### Orchestration

A central Saga Orchestrator controls the sequence.

```text
                Saga Orchestrator
                       |
             +---------+---------+
             |         |         |
             v         v         v
         Calculate   Create    Process
           Price     Order     Payment
                       |          |
                       +----------+
                            |
                       Confirm Order
                            |
                         Complete
```

Advantages:
- Centralized workflow visibility.
- Easier error handling and recovery.
- Explicit workflow state.
- Better suited to complex enterprise processes.

Disadvantages:
- Orchestrator requires high availability.
- More coordination logic.
- Can become overly coupled if it contains domain business logic.

##### Choreography

Services react to events and publish subsequent events.

```text
OrderCreated
     |
     v
Payment Service
     |
PaymentSucceeded
     |
     v
Order Service
     |
OrderConfirmed
     |
     v
Notification Service
```

Advantages:
- Loose coupling.
- No central coordinator.
- Good for simpler event-driven workflows.

Disadvantages:
- Harder to understand the complete workflow.
- Distributed failure handling.
- Event dependencies can become difficult to manage.

##### Architect decision

Use orchestration when the workflow contains multiple dependent financial or business steps, complex compensation and a need for centralized operational visibility.

Use choreography when event reactions are relatively independent and the workflow is straightforward.

#### 3.3 Saga transaction example

| Step | Local transaction | Compensation |
|---|---|---|
| 1 | Calculate price | Recalculate or expire quote |
| 2 | Reserve inventory | Release inventory |
| 3 | Create order | Cancel order |
| 4 | Capture payment | Refund payment |
| 5 | Confirm order | Cancellation workflow |

Compensation is not always a perfect reversal. A refund is a new financial transaction, not an erasure of the original payment.

#### 3.4 Saga state machine

```text
STARTED
   |
   v
PRICE_CALCULATED
   |
   v
ORDER_CREATED
   |
   v
PAYMENT_PENDING
   |
   +------ Payment successful ------+
   |                                |
   v                                v
PAYMENT_FAILED                 PAYMENT_SUCCESS
   |                                |
   v                                v
ORDER_CANCELLED                 ORDER_CONFIRMED
   |                                |
   v                                v
COMPENSATED                    COMPLETED
```

In production, add intermediate states such as `REFUND_PENDING`, `COMPENSATION_FAILED` and `MANUAL_REVIEW`.

#### 3.5 Failure scenarios

**Scenario A: Payment fails**

- Mark payment as failed only when the payment provider confirms failure.
- Cancel or release the order reservation.
- Return an appropriate business status.

**Scenario B: Payment succeeds but order confirmation fails**

- Do not immediately assume payment failed.
- Keep the workflow recoverable.
- Retry order confirmation idempotently.
- If the order cannot be completed, initiate compensation/refund according to business policy.

**Scenario C: Orchestrator crashes**

- Persist Saga state before or as part of each workflow transition.
- Recover incomplete workflows after restart.
- Use durable workflow state and idempotent commands.

### 4. Idempotency

#### 4.1 What is idempotency?

An operation is idempotent if repeating the same logical request produces the same intended business result as executing it once.

For payment APIs, it prevents accidental duplicate charges when a client retries.

##### Simple Hinglish explanation

Tumne ₹10,000 ka payment kiya.

Screen par loading aa raha hai. Tumne Pay button dobara click kar diya.

Agar idempotency nahi hai, toh customer ke account se ₹20,000 deduct ho sakte hain.

Idempotency key system ko batati hai:

"Ye same payment request pehle bhi aa chuki hai. Naya payment create mat karo."

#### 4.2 Request example

```http
POST /api/payments
Idempotency-Key: ORDER-1001-PAYMENT-1
Content-Type: application/json

{
  "orderId": "ORDER-1001",
  "amount": 10000,
  "currency": "INR"
}
```

The client should reuse the same key when retrying the same logical operation.

A genuinely new payment attempt must use a new attempt identifier.

#### 4.3 Database design

```sql
CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    order_id VARCHAR(100) NOT NULL,
    idempotency_key VARCHAR(150) NOT NULL UNIQUE,
    request_hash VARCHAR(128) NOT NULL,
    amount DECIMAL(19,2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    provider_reference VARCHAR(150),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Important design rules:

- Enforce uniqueness in the database.
- Store a request fingerprint/hash.
- Reject reuse of the same key with a different payload.
- Handle concurrent requests safely.
- Persist the result and return the original logical result on retry.

#### 4.4 Spring Boot example

```java
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository repository;

    @Transactional
    public Payment createPayment(
            String idempotencyKey,
            String requestHash,
            BigDecimal amount,
            String orderId) {

        return repository.findByIdempotencyKey(idempotencyKey)
            .map(existing -> {
                if (!existing.getRequestHash().equals(requestHash)) {
                    throw new IllegalArgumentException(
                        "Idempotency key reused with different payload"
                    );
                }
                return existing;
            })
            .orElseGet(() -> {
                Payment payment = new Payment();
                payment.setOrderId(orderId);
                payment.setIdempotencyKey(idempotencyKey);
                payment.setRequestHash(requestHash);
                payment.setAmount(amount);
                payment.setStatus("PENDING");
                return repository.save(payment);
            });
    }
}
```

**Production warning:** This simplified example does not completely solve concurrent first requests. Two requests may both observe that no record exists.

The unique database constraint is essential. Handle duplicate-key conflicts by fetching the existing record and returning its result. Also ensure the transaction has actually committed before treating it as a durable response.

For external payment processing, persist a payment attempt first, then invoke the provider using a stable provider-side idempotency key where supported.

Never hold a database transaction open around a slow external network call unnecessarily.

#### 4.5 Important distinction

| Concept | Purpose |
|---|---|
| Idempotency key | Prevent duplicate logical operations |
| Correlation ID | Connect logs and requests |
| Trace ID | Follow execution across services |
| Payment ID | Identify a payment record |
| Attempt ID | Identify an individual payment attempt |

### 5. Transactional Outbox Pattern

#### 5.1 Problem statement

Imagine the Payment Service successfully saves payment status in PostgreSQL, then tries to publish `PaymentSucceeded` to Kafka.

What happens if Kafka is unavailable?

```text
Payment DB: SUCCESS
Kafka:      Event not published
```

Now the payment is successful, but downstream systems do not know about it.

This is the dual-write problem: updating a database and publishing an event are two separate operations.

#### 5.2 Simple Hinglish explanation

Socho tumne bank transaction complete kar diya, lekin transaction ki receipt notification system ko bhejna fail ho gaya.

Payment complete hai, par doosre systems ko pata hi nahi chala.

Outbox pattern ek local register maintain karta hai.

Ek hi database transaction mein:
- Payment SUCCESS save hota hai.
- Event outbox table mein save hota hai.

Baad mein background publisher Kafka ko event bhejta hai.

Kafka down ho toh publisher retry karta hai. Payment ko dobara execute nahi karta.

#### 5.3 Architecture

```text
             Payment Service
                    |
                    v
             Single DB Transaction
                    |
             +------+------+
             |             |
             v             v
         Payment DB    Outbox Table
             |             |
             +------+------+
                    |
                  COMMIT
                    |
                    v
             Outbox Publisher
                    |
                    v
                  Kafka
                    |
                    v
             Event Consumers
```

#### 5.4 Database schema

```sql
CREATE TABLE outbox_events (
    id UUID PRIMARY KEY,
    aggregate_id VARCHAR(100) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW'
);
```

#### 5.5 Spring Boot example

```java
@Service
@RequiredArgsConstructor
public class PaymentCompletionService {

    private final PaymentRepository paymentRepository;
    private final OutboxRepository outboxRepository;

    @Transactional
    public void completePayment(Long paymentId) {

        Payment payment = paymentRepository.findById(paymentId)
            .orElseThrow();

        payment.setStatus("SUCCESS");

        OutboxEvent event = OutboxEvent.create(
            payment.getId().toString(),
            "PaymentSucceeded",
            "{\"paymentId\":\"" + payment.getId() + "\"}"
        );

        outboxRepository.save(event);
    }
}
```

Both database writes participate in the same local database transaction.

If either write fails, both should roll back.

#### 5.6 Publisher responsibilities

A background publisher:

1. Finds unpublished outbox events.
2. Claims events safely, potentially using `FOR UPDATE SKIP LOCKED`.
3. Publishes them to Kafka.
4. Marks them published after successful broker acknowledgement.
5. Retries transient failures with backoff.
6. Alerts on events that remain stuck.

For high throughput, consider CDC (Change Data Capture), such as Debezium, to stream outbox records.

#### 5.7 Important architect-level point

Transactional Outbox does not automatically guarantee exactly-once processing across the entire system.

A publisher may successfully publish an event and crash before marking the outbox row as published. The event may be published again after restart.

Therefore:

- Use a stable event ID.
- Make consumers idempotent.
- Track processed event IDs.
- Define ordering requirements and partitioning strategy.
- Monitor outbox lag and retry volume.

Example consumer deduplication table:

```sql
CREATE TABLE processed_events (
    event_id UUID PRIMARY KEY,
    processed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

The consumer should save its business change and processed-event marker in the same local transaction.

### 6. Circuit Breaker Pattern

#### 6.1 What is a Circuit Breaker?

Circuit Breaker protects an application from repeatedly calling an unhealthy downstream service.

It detects repeated failures and temporarily blocks calls, allowing the dependency to recover.

##### Simple Hinglish explanation

Ghar mein electricity ka circuit breaker hota hai.

Agar overload ho jaaye toh breaker supply disconnect kar deta hai, taaki poora system damage na ho.

Software mein bhi agar Payment Gateway continuously fail ho raha hai, toh har request bhejne ke bajay circuit breaker calls ko temporarily stop kar deta hai.

#### 6.2 Three states

| State | Behavior |
|---|---|
| CLOSED | Calls are allowed; failures are monitored |
| OPEN | Calls are blocked temporarily |
| HALF_OPEN | Limited trial calls test recovery |

```text
             CLOSED
                |
        Failure threshold reached
                |
                v
              OPEN
                |
          Wait duration
                |
                v
           HALF_OPEN
             /     \
       Success     Failure
          |           |
          v           v
        CLOSED       OPEN
```

#### 6.3 Spring Boot Resilience4j example

```java
@CircuitBreaker(
    name = "paymentGateway",
    fallbackMethod = "paymentFallback"
)
public PaymentResponse processPayment(
        PaymentRequest request) {

    return paymentGatewayClient.charge(request);
}

public PaymentResponse paymentFallback(
        PaymentRequest request,
        Throwable exception) {

    return PaymentResponse.pending(
        "Payment outcome requires verification"
    );
}
```

Example configuration:

```yaml
resilience4j:
  circuitbreaker:
    instances:
      paymentGateway:
        slidingWindowSize: 20
        minimumNumberOfCalls: 10
        failureRateThreshold: 50
        waitDurationInOpenState: 20s
        permittedNumberOfCallsInHalfOpenState: 3
```

Configuration is illustrative; tune it using observed latency, traffic and failure characteristics.

#### 6.4 Architect-level considerations

- Configure connection and response timeouts.
- Use retries only for transient, retry-safe operations.
- Add exponential backoff and jitter.
- Use bulkheads to isolate resource pools.
- Monitor open-state duration and failure rates.
- Avoid retry storms.
- Keep fallback behavior business-safe.

**Critical payment rule:** If a payment request times out after reaching the provider, its outcome may be unknown. Circuit breaker fallback must not report `PAYMENT_FAILED` unless failure is confirmed.

### 7. Reconciliation Pattern

#### 7.1 What is reconciliation?

Reconciliation is a process that compares records across systems to identify inconsistent, missing, duplicated or incomplete transactions.

It is particularly important in banking, payment processing and financial platforms.

##### Simple Hinglish explanation

Bank statement aur tumhare personal expense tracker ko compare karte ho.

Bank mein ₹10,000 debit dikh raha hai, lekin app mein payment pending hai.

Reconciliation dono records compare karke mismatch identify karta hai.

Phir system decide karta hai:
- Payment status update karna hai.
- Order confirmation retry karna hai.
- Refund initiate karna hai.
- Manual investigation chahiye.

#### 7.2 Architecture

```text
         Payment Database
                |
                v
          Reconciliation
              Worker
                |
                +------> Payment Provider API
                |
                +------> Bank Settlement File
                |
                v
          Compare Records
                |
       +--------+--------+
       |        |        |
       v        v        v
    Matched  Mismatch  Unknown
       |        |        |
       v        v        v
    Close    Repair   Investigate
```

#### 7.3 Common mismatch scenarios

| Payment record | Order record | Action |
|---|---|---|
| SUCCESS | PROCESSING | Retry order confirmation |
| FAILED | PROCESSING | Release/cancel order |
| PENDING | PROCESSING | Query payment provider |
| SUCCESS | CANCELLED | Investigate and compensate if needed |
| REFUNDED | COMPLETED | Investigate refund/order policy |
| No local record | Provider SUCCESS | Investigate unmatched provider transaction |

Never blindly overwrite a local state using a single external status. Verify transaction identifiers, amounts, currency, provider references and lifecycle rules.

#### 7.4 Spring Boot scheduled job

```java
@Component
@RequiredArgsConstructor
public class PaymentReconciliationJob {

    private final PaymentRepository paymentRepository;
    private final PaymentProviderClient providerClient;

    @Scheduled(fixedDelayString = "PT5M")
    public void reconcilePendingPayments() {

        var payments =
            paymentRepository.findPaymentsNeedingReconciliation();

        for (Payment payment : payments) {
            try {
                var providerStatus =
                    providerClient.getStatus(payment.getProviderReference());

                // Apply a validated, idempotent state transition.
                // Do not blindly overwrite terminal states.
                reconcile(payment, providerStatus);

            } catch (Exception exception) {
                // Record attempt, error and next retry time.
                // Continue processing other payments.
            }
        }
    }
}
```

Production implementation should include:

- Bounded batch sizes.
- Distributed job coordination or safe row claiming.
- Retry limits and backoff.
- Audit history.
- Dead-letter/manual-review workflow.
- Provider rate-limit handling.
- Settlement-file reconciliation.
- Alerts for ageing mismatches.

### 8. Payment and Order Service Failure Handling

This is an important system design interview scenario.

#### 8.1 Define the payment lifecycle

```text
CREATED
   |
   v
PENDING
   |
   +----------+-----------+
   |          |           |
   v          v           v
SUCCESS    FAILED     UNKNOWN
   |                      |
   v                      v
COMPLETED             RECONCILING
```

An unknown outcome is different from a confirmed failure.

#### 8.2 What should the client receive?

| Scenario | Business state | Suggested HTTP response |
|---|---|---|
| Workflow accepted and running | PROCESSING | 202 Accepted |
| Payment confirmed successful | SUCCESS | 200 or 201, depending on API contract |
| Payment confirmed failed | FAILED | 200 with business state, or documented domain error |
| Payment provider timeout; outcome unknown | PENDING | 202 Accepted |
| System cannot durably accept request | Not accepted | 503 Service Unavailable |
| Gateway timeout before a response | Unknown to client | 504 Gateway Timeout |

HTTP status codes must reflect the API contract. A 504 does not prove that the underlying payment failed.

#### 8.3 Recommended client response

```json
{
  "transactionId": "TXN-10001",
  "orderId": "ORDER-10001",
  "paymentStatus": "PENDING",
  "orderStatus": "PROCESSING",
  "message": "Your payment is being verified.",
  "statusUrl": "/api/transactions/TXN-10001"
}
```

The UI should show a pending state and poll the status endpoint or receive an update through an appropriate push channel.

Do not encourage the customer to create a new payment attempt just because the browser timed out.

#### 8.4 Failure scenario: Payment succeeds, Order Service fails

Correct approach:

1. Payment Service records the successful payment.
2. Payment Service writes `PaymentSucceeded` to its outbox.
3. Kafka eventually receives the event.
4. Order Service consumes the event.
5. Order Service confirms the order idempotently.
6. If confirmation repeatedly fails, alert and reconcile.
7. If business policy requires cancellation, initiate a refund Saga.

**Never tell the customer that payment failed merely because Order Service is unavailable.**

### 9. Complete End-to-End Workflow

#### 9.1 Sequence

```text
Customer
   |
   | POST /orders
   v
API Gateway
   |
   v
Order Orchestrator
   |
   | 1. Calculate amount
   v
Calculation Service
   |
   | Price response
   v
Orchestrator
   |
   | 2. Create order
   v
Order Service
   |
   | 3. Initiate payment (idempotency key)
   v
Payment Service
   |
   | 4. Call payment provider
   v
Bank / Gateway
   |
   | 5. Payment result
   v
Payment Service
   |
   | DB transaction:
   | Payment SUCCESS + Outbox event
   v
Outbox Publisher
   |
   v
Kafka
   |
   v
Order Service Consumer
   |
   | Idempotently confirm order
   v
Order Confirmed
   |
   v
Client receives final status

If any step remains uncertain:
Reconciliation Worker → Provider status → Safe recovery
```

#### 9.2 State ownership

| Service | Owns |
|---|---|
| Order Service | Order lifecycle |
| Payment Service | Payment lifecycle |
| Calculation Service | Pricing calculation result |
| Event platform | Event transport |
| Saga Orchestrator | Workflow lifecycle |
| Reconciliation Worker | Recovery decisions and audit |

The orchestrator coordinates. It should not become a replacement for every service's domain logic.

### 10. Additional Production Design Considerations

#### 10.1 Retries

Use bounded retries for transient failures.

```text
Attempt 1 → Failure
     |
Wait 1 second
     |
Attempt 2 → Failure
     |
Wait 2 seconds + jitter
     |
Attempt 3
     |
Stop / recover / alert
```

Do not retry indefinitely. Do not retry non-idempotent financial operations without a safe idempotency mechanism.

#### 10.2 Bulkhead

Separate thread pools or concurrency limits for critical dependencies so that one unhealthy downstream service cannot exhaust all application resources.

#### 10.3 Observability

Use a consistent correlation ID and distributed tracing across services.

Important metrics:

- Payment success/failure/unknown rate.
- Order confirmation latency.
- Saga completion and compensation rate.
- Outbox publication lag.
- Kafka consumer lag.
- Circuit breaker state.
- Reconciliation mismatch count.
- Age of pending transactions.
- Refund processing time.

Never log full payment credentials, access tokens or sensitive financial data.

#### 10.4 Security

- Authenticate and authorize all APIs.
- Use TLS for service-to-service communication.
- Protect payment credentials and secrets.
- Apply least privilege.
- Validate amounts and currencies server-side.
- Use audit trails for financial state transitions.
- Protect webhook endpoints with signature verification and replay protection.

### 11. Architect-Level Interview Questions

**Q1. Why can't we use a normal database transaction across microservices?**

Each service owns a separate database and transaction boundary. A local ACID transaction cannot atomically commit across independent databases. Distributed transaction protocols such as two-phase commit are possible in certain environments, but they introduce coordination, availability and operational trade-offs. Saga is often preferred for long-running business workflows.

**Q2. Does Saga guarantee rollback?**

No. Saga uses compensating business transactions. A refund is a new transaction that compensates for a charge; it does not erase the original charge.

**Q3. Does Transactional Outbox guarantee exactly-once event delivery?**

No. It guarantees that the business update and event record are committed atomically in the local database. Publication can be repeated. Consumers must be idempotent.

**Q4. What happens if Kafka is down?**

The business transaction can still commit if the outbox is persisted successfully. The publisher retries later. Monitor outbox growth and publication lag.

**Q5. What happens if the payment API times out?**

The outcome may be unknown. Query the provider using the original transaction reference or idempotency key. Do not issue a new charge or report confirmed failure without evidence.

**Q6. How do you prevent duplicate payment?**

Use a stable idempotency key, database uniqueness, request fingerprint validation, concurrency-safe persistence and provider-side idempotency where supported.

**Q7. What is the difference between Circuit Breaker and Retry?**

Retry attempts another call after a potentially transient failure. Circuit Breaker temporarily stops calls to an unhealthy dependency. They complement each other but require careful configuration to avoid retry storms.

**Q8. Why is reconciliation needed if we already have Kafka?**

Kafka helps distribute events; it does not independently guarantee that every business workflow reaches a consistent terminal state. Reconciliation compares authoritative records and repairs unresolved business mismatches.

**Q9. What if the Orchestrator crashes?**

Persist workflow state and step outcomes durably. On restart, resume incomplete workflows from their last committed state. Ensure commands and compensations are idempotent.

**Q10. What consistency model would you choose?**

Use strong local consistency within each service's database and eventual consistency across independently owned services. Define explicit business invariants and recovery rules for each workflow.

### 12. Strong Interview Answer — 90 Seconds

"When designing a payment and order processing platform, I would avoid relying on a distributed database transaction across all services.

I would use the Saga orchestration pattern to coordinate the workflow. Each service owns its local transaction and exposes idempotent operations.

For payment processing, I would introduce idempotency keys to prevent duplicate charges during client retries or network timeouts.

For reliable event publishing, I would use the Transactional Outbox pattern. The business state and event record are saved in the same database transaction, and a background publisher sends events to Kafka. Consumers must be idempotent because duplicate delivery is possible.

For resilience, I would implement timeouts, bounded retries, exponential backoff, circuit breakers and bulkheads.

A particularly important scenario is when the payment provider processes the charge successfully but our service times out. I would represent this as an unknown or pending outcome, not a confirmed failure. I would query the provider using the original transaction reference and use reconciliation to recover inconsistencies.

Finally, I would expose meaningful workflow states such as PROCESSING, PENDING, SUCCESS, FAILED and COMPENSATION_PENDING to the client.

My main architectural objective is not to eliminate every failure, but to ensure that failures are isolated, transactions are not duplicated, business state is recoverable and customers receive accurate status."

### 13. Quick Revision Sheet

| Pattern | Problem solved | Key principle |
|---|---|---|
| Saga | Multi-service transaction | Local transactions + compensation |
| Idempotency | Duplicate operations | Same logical request, same result |
| Outbox | Database/event dual-write | Atomic business write + event record |
| Circuit Breaker | Cascading failures | Stop calling unhealthy dependencies |
| Reconciliation | Inconsistent business records | Compare, verify and repair |
| Bulkhead | Resource exhaustion | Isolate dependency capacity |
| Retry with backoff | Transient failures | Retry safely and within limits |

##### Remember these six rules

1. Never assume a timeout means payment failure.
2. Never retry a financial operation with a new key when the original outcome is unknown.
3. Never depend on Kafka publication as part of an unprotected database dual-write.
4. Never assume event delivery happens exactly once.
5. Never treat Saga compensation as a database rollback.
6. Never rely only on synchronous APIs to recover every distributed failure.

### 14. Practical Learning Exercises

1. Design a Spring Boot Payment Service with an idempotency-key API.
2. Create an Order and Payment Saga state machine.
3. Implement an Outbox table and background publisher.
4. Publish payment events to Kafka and deduplicate them in the consumer.
5. Add Resilience4j Circuit Breaker and retry policies.
6. Build a scheduled reconciliation job.
7. Simulate Kafka outage, payment timeout and Order Service failure.
8. Add distributed tracing and dashboard metrics.

##### Suggested implementation order

**Phase 1:** Local service and database transactions  
**Phase 2:** Idempotency and payment lifecycle  
**Phase 3:** Saga orchestration  
**Phase 4:** Transactional Outbox and Kafka  
**Phase 5:** Circuit Breaker and failure injection  
**Phase 6:** Reconciliation and operational monitoring

---

#### Final Architect Principle

Distributed systems should be designed for failure as a normal operating condition.

A robust payment architecture must be able to answer four questions at every stage:

1. What is the current business state?
2. Is the outcome confirmed or unknown?
3. Can the operation be safely retried?
4. How will the system recover if the next service remains unavailable?