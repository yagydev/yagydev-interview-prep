---
title: Q&A: Kafka, DDD and event-driven architecture
group: Core .NET, cloud and architecture (Q&A)
summary: About 94 questions with answers, kept in the order and wording of the original preparation notes.
---

A senior-level interview guide covering Apache Kafka, Domain-Driven Design, Event-Driven Architecture, their integration, reliability patterns, and real-world distributed-system scenarios. Focused on practical architecture reasoning for experienced .NET developers, architects, and principal engineers.

### PART I — APACHE KAFKA

**Q. What is Apache Kafka?**

Kafka is a distributed event-streaming platform designed to publish, store, process, and consume streams of records at high throughput and with horizontal scalability.

**Q. Kafka topic vs partition?**

A topic is a logical stream/category of records. A topic is divided into partitions, which provide ordering within each partition and enable parallelism and scalability.

**Q. What is a Kafka broker?**

A broker is a Kafka server that stores partitions and serves produce/consume requests. A Kafka cluster contains multiple brokers.

**Q. What is a producer?**

A producer publishes records to Kafka topics. It can choose a partition explicitly or use a partitioning strategy based on the record key or other logic.

**Q. What is a consumer?**

A consumer reads records from Kafka topics and tracks its position using offsets.

**Q. What is a consumer group?**

A consumer group is a set of consumers cooperating to consume a topic. Within a group, a partition is assigned to at most one consumer at a time, enabling parallel processing.

**Q. Why are partitions important?**

Partitions provide scalability, parallel consumption, and ordered processing within each partition. More partitions can increase parallelism but also add operational and coordination overhead.

**Q. Does Kafka guarantee global ordering?**

No. Kafka guarantees ordering within a partition. If ordering across related events matters, use a consistent key so related records are routed to the same partition.

**Q. What is an offset?**

An offset identifies a record's position within a partition. Consumers use offsets to track progress and support replay or recovery.

**Q. What is consumer lag?**

Consumer lag represents how far a consumer or consumer group is behind the latest available records. Increasing lag can indicate insufficient processing capacity or downstream bottlenecks.

**Q. What is retention in Kafka?**

Kafka retains records according to configured policies such as time- or size-based retention. Records can remain available for replay even after consumers have processed them.

**Q. Kafka vs traditional message queue?**

Kafka is optimized for durable event streams, partitioned logs, replay, and high throughput. Traditional queues often emphasize work distribution and message removal after successful processing. Modern systems can blur this distinction.

**Q. What is replication?**

Kafka replicates partitions across brokers so data can remain available when a broker fails. A partition has one leader and replicas, with leader/follower roles managed by Kafka.

**Q. What is ISR?**

In-Sync Replicas are replicas considered sufficiently caught up with the partition leader according to Kafka's replication rules. ISR membership affects durability and leader-election behavior.

**Q. What does acks mean for producers?**

acks controls how much broker acknowledgment a producer requires. Common settings include 0, 1, and all. Stronger acknowledgment generally improves durability at the cost of latency or availability trade-offs.

**Q. What is idempotent producer?**

Kafka's idempotent producer capability helps prevent duplicate records caused by producer retries under supported conditions. It is an important building block for reliable publishing.

**Q. At-most-once vs at-least-once vs exactly-once?**

At-most-once may lose records but avoids reprocessing; at-least-once avoids loss under correct handling but can produce duplicates; exactly-once aims to make processing and publication appear once within supported transactional boundaries, but does not make every external side effect magically exactly once.

**Q. What is a Kafka transaction?**

Kafka transactions allow atomic publication of multiple records and can coordinate consuming offsets with producing records in Kafka, supporting transactional stream-processing patterns.

**Q. What is a tombstone record?**

A tombstone is a record with a null value, commonly used with compacted topics to indicate deletion of a key's current value.

**Q. What is log compaction?**

Log compaction retains the latest record for each key over time, making it useful for state or changelog topics where the latest value matters more than complete event history.

**Q. What is a schema registry?**

A schema registry stores and manages event schemas and compatibility rules so producers and consumers can evolve message contracts safely. It is commonly used with Avro, Protobuf, or JSON Schema.

**Q. How do you handle schema evolution?**

Use backward/forward compatibility rules, version contracts carefully, add optional fields safely, avoid breaking changes, and coordinate migrations when compatibility cannot be maintained.

**Q. How do you handle duplicate Kafka messages?**

Assume at-least-once delivery can cause duplicates. Use idempotent consumers, unique event IDs, business keys, deduplication storage, database constraints, or transactional designs where appropriate.

**Q. How do you retry failed Kafka processing?**

Use bounded retries, retry topics or delayed retry mechanisms where appropriate, distinguish transient from permanent failures, and route poison messages to a dead-letter or quarantine mechanism.

**Q. What is a poison message?**

A record that repeatedly fails processing because of malformed data, incompatible schema, or a persistent business/technical problem. It should not block healthy traffic indefinitely.

**Q. How do you scale Kafka consumers?**

Increase consumer instances within a group up to the useful partition parallelism, increase partitions when necessary, optimize processing, and address downstream bottlenecks.

**Q. What happens when a consumer crashes?**

Kafka detects the group membership change and rebalances partitions among surviving consumers. Correct offset management determines whether records are reprocessed.

**Q. What is rebalancing?**

Rebalancing redistributes partitions among members of a consumer group when membership or partition assignments change.

**Q. How would you choose a Kafka partition key?**

Choose a key that preserves required ordering for related events while distributing load sufficiently. CustomerId, OrderId, or AccountId are common examples depending on the business ordering requirement.

**Q. Kafka in an e-commerce system?**

Publish events such as OrderPlaced, PaymentCompleted, InventoryReserved, and ShipmentCreated to appropriate topics. Consumers independently process events, enabling loose coupling and scalable workflows.

### PART II — DOMAIN-DRIVEN DESIGN (DDD)

**Q. What is Domain-Driven Design?**

DDD is an approach to designing software around the business domain, its concepts, rules, language, and boundaries. It emphasizes collaboration with domain experts and models business behavior explicitly.

**Q. What is the ubiquitous language?**

A shared vocabulary used by domain experts and developers. The same terms should have consistent meaning within a bounded context.

**Q. What is a bounded context?**

A clearly defined boundary within which a domain model and its terminology have a particular meaning. Different bounded contexts may intentionally model the same business concept differently.

**Q. Bounded context vs microservice?**

They are related but not identical. A bounded context is a domain-model boundary; a microservice is an architectural/deployment boundary. A bounded context can map to one or more services depending on the architecture.

**Q. What is a domain model?**

A representation of domain concepts, relationships, rules, and behavior used to solve business problems. A rich domain model puts meaningful business behavior near the concepts that own it.

**Q. Entity vs Value Object?**

An Entity is defined by identity that persists through changes. A Value Object is defined by its values and is typically immutable and interchangeable when all values are equal.

**Q. What is an Aggregate?**

An Aggregate is a consistency boundary containing an Aggregate Root and related objects. External code should generally interact through the root to protect invariants.

**Q. What is Aggregate Root?**

The root entity through which an aggregate is accessed and whose responsibility includes enforcing aggregate-level invariants and controlling access to internal members.

**Q. How large should an aggregate be?**

Keep it as small as practical while ensuring the invariants that must be consistent together are inside the same boundary. Large aggregates increase contention and reduce scalability.

**Q. What is a domain service?**

A domain service represents domain behavior that does not naturally belong to a single entity or value object, especially when the operation involves multiple domain concepts.

**Q. Application Service vs Domain Service?**

An application service orchestrates a use case, transactions, authorization, and interaction with infrastructure. A domain service contains domain logic that belongs to the domain but not naturally to one entity/value object.

**Q. What is a repository in DDD?**

A repository provides collection-like access to aggregates while hiding persistence details. It is typically defined around aggregate roots rather than every database table.

**Q. What is a domain event?**

A domain event represents something meaningful that happened in the domain, such as OrderPlaced or PaymentApproved. It communicates a business fact rather than a command.

**Q. Domain event vs integration event?**

A domain event models an internal business occurrence. An integration event is a message intentionally published across a system boundary and should be designed as an external contract.

**Q. What is a bounded-context map?**

It documents relationships between bounded contexts, such as Customer-Supplier, Conformist, Anti-Corruption Layer, or Shared Kernel relationships.

**Q. What is an Anti-Corruption Layer?**

A translation boundary that protects one domain model from another system's concepts or data model. It prevents external terminology from contaminating the internal domain model.

**Q. What is Shared Kernel?**

A deliberately shared subset of the domain model or code between bounded contexts. It requires strong coordination because changes can affect multiple contexts.

**Q. What is CQRS?**

Command Query Responsibility Segregation separates models or paths for changing state from models or paths for reading state. CQRS can be useful when read/write needs differ, but it is not mandatory for DDD.

**Q. DDD vs CRUD?**

CRUD focuses primarily on data persistence operations. DDD focuses on business concepts, behavior, invariants, and domain boundaries. Simple domains may not need a rich DDD model.

**Q. How does DDD support microservices?**

Bounded contexts can help identify service boundaries around cohesive business capabilities and reduce coupling between services.

### PART III — EVENT-DRIVEN ARCHITECTURE (EDA)

**Q. What is Event-Driven Architecture?**

EDA is an architecture where components communicate through events representing facts that occurred. Producers publish events and consumers react independently.

**Q. What is an event?**

An event is an immutable statement that something happened, usually expressed in past tense, such as OrderPlaced or PaymentCaptured.

**Q. Event vs command?**

A command asks a component to perform an action and is typically directed to a specific handler. An event announces that something has already happened and can have multiple subscribers.

**Q. Event vs message?**

Message is a broad term for data exchanged between components. An event is a particular kind of message representing a fact or occurrence.

**Q. Event notification vs event-carried state transfer?**

An event notification tells consumers that something changed and they may need to retrieve more data. Event-carried state transfer includes enough data in the event for consumers to update their own state without immediately calling the producer.

**Q. Choreography vs orchestration?**

Choreography lets services react independently to events without a central coordinator. Orchestration uses a coordinator/process manager to direct steps and handle workflow state.

**Q. Advantages of EDA?**

Loose coupling, independent scaling, asynchronous processing, resilience, extensibility, and the ability to build multiple consumers around the same business event.

**Q. Challenges of EDA?**

Eventual consistency, duplicate delivery, ordering, schema evolution, debugging, observability, retries, poison messages, distributed workflows, and more complex operational behavior.

**Q. What is eventual consistency?**

Different components may temporarily have different views of state but converge after events are processed. Business processes must be designed to tolerate intermediate states.

**Q. How do you guarantee event delivery?**

Use durable messaging, appropriate acknowledgments, retries, persistence, transactional publishing patterns such as Outbox, monitoring, and clear failure handling. Absolute guarantees depend on system boundaries.

**Q. What is the Outbox Pattern?**

The application writes its business state change and an outbound event record to the same database transaction. A separate publisher then delivers the event to the broker, reducing the dual-write problem.

**Q. What is the Inbox Pattern?**

A consumer records processed message/event IDs so duplicate deliveries can be detected and ignored, helping implement idempotent consumption.

**Q. What is the dual-write problem?**

It occurs when an application updates a database and publishes a message as separate operations. One can succeed while the other fails, leaving inconsistent state.

**Q. How do you make event consumers idempotent?**

Use a unique event ID or business key, persist processed IDs, enforce database uniqueness, make updates naturally idempotent, and ensure retries cannot corrupt state.

**Q. How do you handle ordering?**

Define the exact ordering requirement. Partition by the key whose events must remain ordered, avoid unnecessary global ordering, and design consumers to tolerate late or out-of-order events when possible.

**Q. How do you handle failed event processing?**

Classify errors, retry transient failures with backoff, prevent infinite retries, isolate poison messages, and monitor failures. Preserve enough context for replay or investigation.

**Q. How do you version events?**

Prefer backward-compatible schema evolution, additive changes, explicit versions only when needed, compatibility testing, and a migration strategy for long-lived consumers.

**Q. How do you monitor EDA?**

Track producer failures, consumer lag, processing latency, throughput, retry/DLQ rates, event age, correlation IDs, trace context, and business workflow completion metrics.

### PART IV — KAFKA + DDD + EDA TOGETHER

**Q. How would you combine Kafka and DDD?**

Model business behavior using DDD inside bounded contexts. Use domain events to represent meaningful business facts, translate them into stable integration events, and publish them through Kafka for cross-context communication.

**Q. Should domain events be published directly to Kafka?**

Not necessarily. A common approach is to collect domain events inside the application transaction, persist integration/outbox records atomically, and publish them asynchronously. This keeps the domain model independent of Kafka.

**Q. How do you prevent Kafka from leaking into the domain layer?**

Keep Kafka producers, serializers, topic names, broker configuration, and transport concerns in infrastructure. The domain should express business events and behavior without depending on Kafka APIs.

**Q. OrderPlaced workflow with DDD + Kafka?**

The Order aggregate enforces order invariants and raises OrderPlaced. The application persists the aggregate and an outbox event in one transaction. A publisher sends an integration event to Kafka. Inventory, payment, and notification bounded contexts consume it independently.

**Q. How would you implement a Saga with Kafka?**

Use event choreography for simple workflows where services react to events, or an orchestrator/process manager for complex workflows requiring explicit state and compensation. Each local transaction remains owned by its service.

**Q. How do you handle payment failure after inventory reservation?**

Publish a payment failure event. Inventory consumes it and performs a compensating action such as releasing the reservation. The workflow becomes eventually consistent and should be observable and idempotent.

**Q. How do you avoid distributed transactions across services?**

Use local transactions within each service, reliable event publication such as Outbox, idempotent consumers, and Saga-style compensation for multi-step business workflows.

**Q. Should every database table become an event or aggregate?**

No. Model business boundaries and invariants first. Persistence structure should not automatically determine domain boundaries.

**Q. How do you choose a Kafka topic boundary?**

Align topics with meaningful event streams and consumption needs. Avoid both one giant topic containing unrelated business facts and excessive topic fragmentation.

**Q. What belongs in an integration event?**

Stable business facts and the data consumers legitimately need. Avoid leaking internal persistence schemas, sensitive data, unstable implementation details, or fields that consumers should never depend on.

### PART V — SENIOR / PRINCIPAL SCENARIOS

**Q. Design a highly scalable order platform using Kafka, DDD, and EDA.**

Define bounded contexts such as Ordering, Inventory, Payment, and Shipping. Each context owns its data and aggregates. Use synchronous calls only where immediate responses are required; use Kafka integration events for asynchronous workflows. Use Outbox, idempotent consumers, partitioning by OrderId where ordering matters, retries/DLQs, tracing, and clear ownership of business invariants.

**Q. Kafka consumer lag is continuously increasing. How do you troubleshoot?**

Check consumer throughput, partition count, consumer instance count, processing latency, downstream database/API latency, rebalances, errors/retries, broker health, and hot partitions. Scale consumers only when partitions and downstream capacity allow it.

**Q. One Kafka partition is extremely hot. What do you do?**

Inspect the partition key distribution. If one business key causes unavoidable concentration, reconsider whether that ordering requirement is truly necessary. If ordering can be relaxed, choose a better-distributed key; if it cannot, isolate or redesign the workload.

**Q. A consumer processes an event and crashes before committing its offset. What happens?**

The record can be delivered again, resulting in duplicate processing. Design the consumer to be idempotent and commit offsets only after successful processing according to the chosen delivery semantics.

**Q. Two events arrive out of order. How should the service respond?**

First determine whether ordering is actually required. If required, use a suitable partitioning strategy and sequence/version information. If not, design updates to tolerate reordering using version checks or state reconciliation.

**Q. A business transaction spans five microservices. Should you use a distributed transaction?**

Usually avoid tightly coupled distributed transactions across services. Model the workflow as a Saga with local transactions and compensating actions, and use orchestration when the process needs explicit centralized coordination.

**Q. How would you recover from a corrupted event?**

Quarantine it, capture diagnostics and correlation information, prevent repeated blocking, investigate schema/business compatibility, correct the producer or consumer, and replay the event after validation when safe.

**Q. How do you guarantee exactly-once business behavior?**

Do not equate Kafka's exactly-once mechanisms with universal exactly-once business effects. Use idempotent consumers, transactional boundaries where supported, unique business constraints, Outbox/Inbox patterns, and carefully controlled external side effects.

**Q. When would you NOT use Kafka?**

If the workload is small, synchronous request/response is sufficient, operational complexity is unjustified, or a simpler queue or direct call meets the requirements. Technology choice should follow requirements rather than fashion.

**Q. When would you NOT use DDD?**

For simple CRUD applications with limited business rules, a rich domain model may add unnecessary complexity. Use DDD where domain complexity and change justify it.

**Q. When would you NOT use EDA?**

Avoid it when immediate consistency, simple transactional workflows, or straightforward synchronous interactions are more appropriate and the benefits of asynchronous decoupling do not justify the complexity.

**Q. How would you explain the trade-off of EDA to leadership?**

EDA can improve scalability, resilience, and team independence, but it introduces eventual consistency, operational complexity, and harder debugging. The decision should be tied to measurable business and technical requirements.

### PART VI — RAPID REVISION CHECKLIST

**Q. Kafka must-know topics**

Topic, partition, broker, producer, consumer, consumer group, offset, lag, ordering, key, replication, ISR, acks, idempotent producer, transactions, retention, compaction, schema evolution, retries, DLQ/quarantine, rebalancing, scaling.

**Q. DDD must-know topics**

Ubiquitous Language, Bounded Context, Entity, Value Object, Aggregate, Aggregate Root, Domain Service, Application Service, Repository, Domain Event, Integration Event, Context Map, Anti-Corruption Layer, Shared Kernel, CQRS, eventual consistency.

**Q. EDA must-know topics**

Event, command, event notification, event-carried state transfer, choreography, orchestration, eventual consistency, Outbox, Inbox, dual-write problem, idempotency, retries, ordering, schema evolution, observability, replay.

**Q. Top architecture comparisons**

Kafka vs queue; event vs command; domain event vs integration event; choreography vs orchestration; bounded context vs microservice; aggregate vs entity; domain service vs application service; at-least-once vs exactly-once; Outbox vs distributed transaction.
