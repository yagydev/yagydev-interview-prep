---
title: Q&A: System design for product-based companies
group: Core .NET, cloud and architecture (Q&A)
summary: Senior and principal system design Q&A with a reference architecture chart, interview framework, trade-offs, and production concerns.
---

Top Interview Questions & Answers • Product-Based Companies • Senior / Principal Level

### System Design at a Glance

![Typical system architecture: user traffic, edge and API layers, services, data, asynchronous workers, and observability](/img/overview.webp)

Read the diagram in three paths:

- **Synchronous request:** users → load balancer / WAF → API gateway → service → cache or database. Use this path when the caller needs an immediate result; protect each network hop with timeouts and clear error behavior.
- **Asynchronous work:** a service publishes an event → queue or event stream → worker → database. Use it for bursty or long-running work when the product can accept completion later. Design for duplicate delivery, retries, ordering needs, and eventual consistency.
- **Operations across both paths:** logs, metrics, and traces should follow a request or message across components so teams can find latency, failures, and backlogs.

This is a teaching diagram, not a required blueprint. In an interview, start with user journeys and quality targets, then include only the components that solve the stated problem. For example, a cache adds invalidation and staleness concerns, while a queue adds operational and consistency costs.

### 12+ Years Experience — Product Company Interview Preparation

### Product-Based System Design — Fundamentals

**Q. What is system design?**

System design turns business capabilities and constraints into a system people can build, operate and evolve. I define boundaries, contracts, data ownership, deployment shape and quality targets, then validate the choices against workload, failure modes, security, skills and cost. The output is a set of explicit decisions and trade-offs, not just a component diagram.

**Q. What is the difference between HLD and LLD?**

HLD explains the business capabilities, service and trust boundaries, data flows, deployment, resilience model and major technology decisions. LLD turns those decisions into API contracts, schemas, algorithms and component behavior. As an architect, I keep them traceable: detailed design should satisfy the HLD’s quality goals, and implementation constraints can feed back into architecture.

**Q. What do interviewers evaluate in a system design round?**

Interviewers look for how I reason, not how many technologies I name: clarify business scope, quantify important NFRs, identify ownership boundaries, model data and flows, and prioritize the highest-risk decisions. I should explain failure handling, security, operations and cost, state assumptions, and adapt when new constraints appear. A clear recommendation with alternatives and consequences is stronger than a diagram full of components.

**Q. How do you start a system design interview?**

I first confirm the users, primary journeys, business outcome and what is out of scope. Then I agree measurable NFRs—such as peak throughput, p95 latency, availability, RPO/RTO, data residency and budget—and state assumptions where facts are missing. I estimate the workload, draw the simplest viable design, then deepen the riskiest flow and invite the interviewer to challenge an assumption.

**Q. Functional vs non-functional requirements?**

Functional requirements define capabilities and business rules, such as submitting an order or approving a claim. NFRs set measurable constraints on those capabilities: for example p95 latency, monthly availability, recovery objectives, privacy obligations and operating cost. They shape the architecture and often conflict, so I prioritize them with stakeholders rather than treating every “fast, secure, highly available” request as an equal hard requirement.

**Q. What is scalability?**

Scalability is the ability to grow workload while keeping agreed service levels and unit economics acceptable. I model the expected growth and identify which resource or boundary saturates first; scaling stateless compute is different from scaling a write-heavy database or a third-party quota. I choose the simplest capacity strategy that meets forecast demand and define the signals that would trigger the next step.

**Q. Vertical vs horizontal scaling?**

Vertical scaling increases the capacity of one node; it is operationally simple and can be a good early step, but has hardware limits and leaves a larger failure domain. Horizontal scaling adds nodes and supports elasticity and fault isolation, but requires stateless or partitionable workloads, load balancing, coordination and distributed data handling. I select based on workload shape, availability targets, platform limits and total cost, often using both.

**Q. What is elasticity?**

Elasticity is the ability to add and release capacity as demand changes. I check that scaling signals track useful work (not just CPU), that startup and warm-up fit the demand spike, and that downstream databases and provider quotas can absorb the added load. Autoscaling without limits, cooldowns and budget controls can amplify an incident or create unexpected cost.

**Q. Availability vs reliability?**

Availability measures whether users can successfully use the service over a time window; reliability is the broader probability that it behaves correctly, including data integrity and failure recovery. A service can be “up” while returning wrong results, so I define user-centered SLIs for both. I derive redundancy, deployment and recovery choices from the target and error budget rather than assuming every dependency needs the same availability.

**Q. What is an SLA/SLO/SLI?**

An SLI is the measurement (for example, successful eligible requests or p95 latency); an SLO is the internal target over a stated window; an SLA is an external commitment with remedies. I define the numerator, denominator, exclusions and measurement point so teams cannot meet a target while users still fail. SLOs guide release risk and capacity investment; the SLA should not be used as the day-to-day engineering target.

**Q. What is a bottleneck?**

A bottleneck is the constrained resource that limits end-to-end throughput or latency under a particular workload. I use traces and saturation metrics to find it, then validate with a representative load test; the slowest-looking component is not always the limiting one. I fix the constraint with the best capacity or cost impact and repeat the measurement because the bottleneck usually moves.

**Q. What is a single point of failure?**

A single point of failure is a component or operational dependency whose loss violates the service objective. I map the critical user path—including identity, DNS, network, data, deployment and people/process dependencies—then assess failure domains and recovery behavior. Redundancy only helps when failover is independent, tested and within RTO/RPO; otherwise a controlled degraded mode may be safer.

### Requirements, Estimation & Capacity Planning

**Q. What questions should you ask before designing?**

I ask who the users and tenants are, which journeys are in scope, what business outcome and rules matter, and what may fail safely. For each journey I clarify volumes, peakiness, read/write mix, latency and availability targets, freshness/consistency, retention, residency, privacy, recovery, integrations, ownership and budget. I confirm the top priorities with the product or business owner; these answers determine boundaries and trade-offs.

**Q. How do you estimate QPS?**

Start from a stated time window: active users × actions per user ÷ seconds, then split the result by endpoint and read/write path. For example, 1 million daily users × 20 requests ÷ 86,400 seconds is about 231 average RPS; a peak factor of 5 gives roughly 1,155 peak RPS. I validate the peak factor against campaigns and telemetry, and separately account for retries, fan-out and background work.

**Q. How do you estimate storage?**

Estimate writes per second × record size × seconds retained, separating hot operational data from archives and derived data. Then include indexes, metadata, replication, backups, compression, growth and deletion requirements; the actual multiplier depends on the chosen store. I use the result to check cost and partition strategy, and validate it with representative records because payload size and index overhead are often underestimated.

**Q. Why are peak traffic estimates important?**

Queues, databases and external providers can saturate during short bursts even when daily averages look small. I estimate both peak intensity and burst duration, then decide whether to provision for the peak, buffer work, shape demand or shed lower-priority requests. The answer depends on the user’s latency tolerance and the maximum backlog age the business will accept.

**Q. What is back-of-the-envelope estimation?**

Back-of-the-envelope estimation is a transparent order-of-magnitude check: I state assumptions, calculate, and identify the uncertain inputs. I use it to reject implausible choices early—for example, a single database node for a write rate beyond its measured capacity—not to claim precise sizing. I then identify which assumptions need a benchmark, load test or production telemetry before commitment.

**Q. How do you estimate bandwidth?**

Estimate request and response bytes per second separately: peak RPS × average payload size, then include protocol overhead, compression, retries, replication and fan-out. Large responses, media and cross-region replication can dominate even when request counts are modest. I compare the estimate with network and egress limits and consider pagination, CDN/object storage or asynchronous transfer when the payload path is the constraint.

**Q. What is a capacity model?**

A capacity model relates business workload to resource demand and service objectives—for example, peak orders per second to CPU, DB IOPS, connection pools, queue age and provider quotas. I calibrate it with load tests and real telemetry, include headroom and failure scenarios, and model cost at expected and peak utilization. It should drive scaling thresholds and investment decisions, then be updated as workload or architecture changes.

**Q. How do you handle uncertain requirements?**

I separate reversible choices from decisions that would be expensive to change, record assumptions and their confidence, and use a design that can be validated incrementally. I ask stakeholders to prioritize competing NFRs and create discovery work for uncertain items such as traffic, residency or legacy behavior. I avoid adding speculative extension points; where uncertainty is material, I use a thin proof of concept or staged rollout to learn before locking in.

### Core Distributed-System Concepts

**Q. What is stateless architecture?**

A stateless service instance does not depend on local memory or disk to serve the next request; durable business state lives in an owned store or shared service. This makes instances replaceable and scaling simpler, but externalizing session state adds network latency and another dependency. I keep only safe, reconstructable caches locally and design explicit session/token behavior where continuity is required.

**Q. Why is statelessness useful?**

Any healthy instance can take the next request, which simplifies rolling deployments, autoscaling and recovery from node loss. The benefit depends on shared dependencies also being available and adequately provisioned; moving all state into one database can simply move the bottleneck. I verify session handling, idempotency and connection limits before calling a service horizontally scalable.

**Q. What is load balancing?**

A load balancer distributes traffic among eligible endpoints and removes unhealthy instances from rotation. I select layer and policy based on protocol, locality, session needs and deployment strategy, and distinguish shallow liveness checks from readiness checks that reflect serving capacity. Health checks must not cause a dependency outage to eject every instance at once; timeouts, slow start and zone-aware balancing matter in production.

**Q. What is caching?**

A cache stores reusable data nearer to its readers to reduce response time or load on an origin. I first establish that the access pattern is repeatable and that stale data is acceptable, then define key scope, TTL/invalidation, stampede protection, capacity and behavior on cache loss. Cache hit rate alone is not success if invalidation leaks tenant data or stale values violate business rules.

**Q. Cache-aside vs write-through?**

With cache-aside, the application reads the source on a miss and populates the cache; it is simple and useful for read-heavy data, but invalidation and stampedes need handling. Write-through updates the cache as part of the write path, which can improve read freshness but couples write availability and latency to the cache path. I choose based on freshness, write rate, failure semantics and whether the cache is authoritative (usually it should not be).

**Q. What is cache invalidation?**

Invalidation is the policy that bounds how long a cached value can disagree with the source of truth. I define an explicit freshness objective, then choose TTL, versioned keys, event-driven invalidation or a combination; event delivery can be delayed or lost, so it needs reconciliation. For permissions, balances or inventory, I may bypass cache or use a stronger validation path rather than accept unsafe staleness.

**Q. What is eventual consistency?**

Eventual consistency means updates propagate asynchronously and replicas or projections converge if processing continues. It can improve availability and decouple services, but users may read stale data and workflows must handle delayed or reordered observations. I make the freshness bound visible, define read-your-writes or reconciliation behavior where needed, and avoid it for decisions whose business invariant requires an immediate authoritative answer.

**Q. Strong vs eventual consistency?**

Strong consistency gives a read-after-write guarantee within a defined scope, often requiring coordination that increases latency or reduces availability during failures. Eventual consistency allows replicas to lag and is often suitable for feeds, analytics or search indexes. I classify data by business invariant and user expectation, rather than choosing one model for the whole system; many architectures use both in different paths.

**Q. What is CAP theorem?**

CAP says that when a network partition occurs, a distributed data store cannot guarantee both a single consistent view and successful responses from every side of the partition. Since real distributed systems must tolerate partitions, the design must decide which operations reject or delay versus accept potentially conflicting/stale state. I explain this per operation and failure mode; CAP is not a general rule that every system simply chooses two of three at all times.

**Q. What is quorum?**

A quorum is the replica count required for a read or write to be considered complete. With N replicas, read/write quorum choices can affect overlap, durability, latency and availability, but the exact guarantee depends on the database’s consistency model and failure handling. I verify the vendor semantics and failure-domain placement instead of assuming that a numeric majority alone guarantees correctness.

**Q. What is replication?**

Replication maintains copies across nodes or locations to improve availability, recovery or read capacity. I specify synchronous versus asynchronous behavior, lag, conflict resolution, failover authority and backup separately: replicas can copy corruption or deletion and are not backups. The choice follows RPO/RTO and consistency needs, and should be tested during a real failover exercise.

**Q. What is sharding?**

Sharding splits a dataset among nodes so storage and write throughput can grow beyond one node. It also makes cross-shard queries, transactions, rebalancing and operational support harder. I shard only after a measured single-node or partition limit, choose a key aligned with dominant access patterns, and plan migration and hot-key mitigation before launch.

**Q. What makes a good partition/shard key?**

A good shard key spreads both data volume and request rate while keeping common transactions and queries local. I test candidate keys against real and worst-case distributions: high cardinality alone does not prevent a popular tenant or product from becoming hot. I also consider tenant isolation, growth, key changes and rebalancing cost, and establish a plan for exceptionally large tenants or keys.

**Q. What is consistent hashing, and when would you use it?**

Consistent hashing maps keys and shard nodes onto a logical ring, so adding or removing a node remaps only a portion of the keys instead of reshuffling nearly the entire dataset. Virtual nodes help balance uneven node capacity, but they do not remove hot keys or solve cross-shard queries. I would consider it for distributed caches or partitioned stores with changing node membership, then validate balance, rebalance behavior, replication and failure recovery against the actual platform; many managed databases hide this choice behind their own partitioning scheme.

### API & Service Design

**Q. How do you design APIs in a system-design interview?**

I start with the consumer journey and domain ownership, then define resource/operation semantics, schemas, authorization, idempotency, pagination, errors, versioning and SLOs. I specify limits and behavior under timeout, duplicate submission and partial dependency failure, not just the happy-path payload. I validate the contract with consumers and include compatibility and observability requirements in the API lifecycle.

**Q. REST vs gRPC?**

REST is broadly interoperable, easy to inspect and often the natural choice for external or browser-facing APIs. gRPC offers generated contracts, streaming and efficient binary transport for controlled service-to-service environments. I choose based on consumers, network constraints, tooling, evolution and operational support; protocol efficiency rarely compensates for a poor boundary or chatty calls.

**Q. When would you use asynchronous APIs?**

I use an asynchronous API when work may exceed the client’s response budget, demand is bursty, or downstream completion is independent of the request. Return an operation ID and define accepted/rejected states, status lookup or callback, cancellation, expiry and authorization for status access. The architecture must own queue limits, retries, duplicate safety and the user experience when completion is delayed.

**Q. What is idempotency?**

Idempotency means repeating the same logical intent does not repeat its business side effect. It enables safe retries across unreliable networks and at-least-once messaging, especially for money or inventory changes. I define the operation scope and key lifetime, persist the outcome atomically with the effect, and distinguish a retry from a new intent with different parameters.

**Q. How do you design idempotency for POST?**

Accept a high-entropy key scoped to the authenticated client and operation, and atomically record it with a request fingerprint and result. A replay with the same fingerprint returns the original outcome; reuse with different parameters is rejected. Retain records for at least the realistic retry window, protect them as business data, and ensure concurrent duplicates cannot both execute before the key is stored.

**Q. How do you design pagination?**

For large or changing collections I prefer cursor pagination over deep offsets, with a stable unique ordering such as `(created_at, id)`. The cursor should be opaque, validated, bounded and tied to the query/tenant so clients cannot change its meaning. I set page-size limits and document snapshot/freshness behavior; pagination should match the index and not trigger a full table scan.

**Q. What is API versioning?**

Versioning manages change across independently deployed producers and consumers. I prefer additive, tolerant changes and use consumer contract tests and deprecation telemetry before removing fields or endpoints. For incompatible changes I choose an explicit versioning policy, migration window and owner; a version number alone does not solve old-client support or data migration.

**Q. How do you handle partial failures in APIs?**

I define an end-to-end deadline and allocate smaller timeouts to each dependency so downstream calls cannot exceed it. Retry only transient, safe-to-repeat operations with a bounded budget; use circuit breakers, bulkheads and backpressure to contain persistent failure. Return actionable, stable errors and degrade only where the business semantics allow it—never turn a failed authorization or payment into apparent success.

**Q. What is a rate limiter?**

A rate limiter enforces a policy on request rate or in-flight work to protect shared capacity and provide fair allocation. I decide where enforcement lives, what identity/tenant/resource the quota follows, and whether excess requests are queued or rejected with a retry signal. Limits should reflect dependency capacity and business tiers, be observable, and not be bypassable through multiple credentials or regions.

**Q. What is an API gateway?**

An API gateway is a managed edge for routing and common north-south controls such as TLS, authentication integration, quotas and request telemetry. It should not become the owner of domain authorization or workflow logic; those remain with the service that owns the resource. I evaluate latency, availability, policy consistency, cost and blast radius, and keep internal service-to-service policies explicit rather than assuming the gateway protects every path.

### Data & Database Architecture

**Q. SQL vs NoSQL — how do you choose?**

Choose based on access patterns, consistency, transaction requirements, data model, scale, operational needs and query complexity rather than popularity.

**Q. When would you choose relational SQL?**

For strong transactional integrity, relational data, complex queries, mature constraints and business workflows requiring ACID semantics.

**Q. When would you choose NoSQL?**

For high scale, flexible schemas, specialized access patterns or distributed workloads where a relational model is not the best fit.

**Q. Read replicas — why use them?**

They scale read-heavy workloads and isolate some read traffic from the primary writer, at the cost of replication lag and more complex failover.

**Q. What is database connection pooling?**

Reusing established database connections to avoid connection setup cost. Pool limits must be sized carefully to avoid overwhelming the database.

**Q. How do you handle a hot database?**

Profile slow queries, optimize indexes, cache reads, reduce unnecessary writes, batch operations, add replicas, partition/shard when justified and move suitable workloads asynchronously.

**Q. How do you prevent a hot partition?**

Choose a distributed key, introduce controlled key entropy, avoid concentrating traffic on one logical partition and monitor partition-level utilization.

**Q. What is CQRS?**

Command Query Responsibility Segregation separates write and read models when their scaling, consistency or domain needs differ. It is useful but adds complexity and eventual consistency.

**Q. What is event sourcing?**

Persisting state changes as an append-only sequence of events and deriving current state from them. It can improve auditability but increases modeling and operational complexity.

**Q. What is an outbox pattern?**

Write the business change and an event/outbox record in the same local transaction, then publish the outbox asynchronously. It reduces dual-write inconsistency.

### Messaging & Event-Driven Architecture

**Q. Queue vs topic?**

A queue generally distributes work among competing consumers. A topic/pub-sub model lets multiple subscribers independently receive events.

**Q. When should you use messaging?**

For decoupling, asynchronous processing, burst absorption, fan-out, workflow orchestration and resilience between independently scaling components.

**Q. What is a dead-letter queue?**

A destination for messages that cannot be successfully processed after configured attempts or due to unrecoverable conditions.

**Q. What is consumer lag?**

The difference between produced message position and the consumer's processed position. Persistent lag indicates insufficient consumer capacity or downstream bottlenecks.

**Q. How do you guarantee exactly-once processing?**

True end-to-end exactly-once semantics are difficult in distributed systems. Prefer idempotent consumers, transactional boundaries and deduplication so repeated delivery is harmless.

**Q. At-least-once vs at-most-once?**

At-least-once can redeliver but aims not to lose messages. At-most-once avoids duplicates at the cost of possible loss. Business-critical systems often favor at-least-once plus idempotency.

**Q. How do you preserve event ordering?**

Partition messages by an ordering key and process a partition sequentially where ordering is required. Global ordering is expensive and usually unnecessary.

**Q. Choreography vs orchestration?**

Choreography lets services react to events independently. Orchestration uses a coordinator to drive the workflow. Orchestration can make complex workflows easier to reason about; choreography can reduce central coupling.

**Q. How do you handle poison messages?**

Detect repeated failures, move messages to a DLQ, capture diagnostics, fix the root cause and replay safely after validation.

**Q. How do you evolve event schemas?**

Prefer backward-compatible additions, version contracts when necessary, use schema validation/registry practices and avoid breaking old consumers.

### Reliability, Resilience & Fault Tolerance

**Q. What is a timeout?**

A bound on how long an operation is allowed to wait. Every network dependency should have an intentional timeout rather than waiting indefinitely.

**Q. Why are retries dangerous?**

Retries can amplify load, create duplicate side effects and make an outage worse. Retry only transient failures with bounded exponential backoff and jitter.

**Q. What is a circuit breaker?**

It stops calls to an unhealthy dependency after repeated failures, allowing recovery and preventing cascading resource exhaustion.

**Q. What is a bulkhead?**

Isolating resources such as connection pools, threads or concurrency limits so failure in one workload does not consume capacity needed by others.

**Q. What is graceful degradation?**

Returning a reduced but useful experience when a non-critical dependency fails, such as cached or partial data.

**Q. Active-active vs active-passive?**

Active-active serves traffic from multiple sites simultaneously. Active-passive keeps a standby that takes traffic after failover. Active-active can improve utilization and recovery but is operationally more complex.

**Q. What are RPO and RTO?**

RPO is the maximum acceptable data loss measured in time. RTO is the target maximum time to restore service.

**Q. How do you design for regional failure?**

Replicate application and data across regions, define traffic failover, manage data consistency, automate recovery and regularly test the complete failover path.

**Q. What is graceful shutdown?**

Stop accepting new work, allow in-flight work to finish within a deadline, release resources and avoid losing messages or corrupting state.

**Q. How do you prevent cascading failures?**

Use timeouts, bounded retries, circuit breakers, bulkheads, load shedding, backpressure, queue isolation and dependency-aware capacity limits.

### Scalability & Performance

**Q. How do you find performance bottlenecks?**

Measure latency, throughput, CPU, memory, I/O, database time, queue lag and downstream dependency timing. Use tracing and profiling to identify where time is actually spent.

**Q. Latency vs throughput?**

Latency is time for an individual operation. Throughput is work completed per unit time. Optimizing one can sometimes harm the other.

**Q. What is p95/p99 latency?**

A percentile metric showing the latency experienced by 95% or 99% of requests. Tail latency is important because averages can hide poor user experiences.

**Q. How do you reduce tail latency?**

Remove slow dependencies, bound queues, tune connection pools, use caching, parallelize independent work carefully, isolate noisy neighbors and address GC/runtime/database bottlenecks.

**Q. What is backpressure?**

A mechanism that prevents producers from overwhelming consumers, such as bounded queues, rate limits or controlled concurrency.

**Q. What is load shedding?**

Intentionally rejecting or degrading lower-priority work to preserve the core service during overload.

**Q. When should you use asynchronous processing?**

When work is slow, bursty or not required for the immediate response. It improves responsiveness and absorbs bursts but introduces eventual consistency and operational complexity.

**Q. How do you scale a read-heavy system?**

Use caching, read replicas, CDN/edge caching, denormalized read models and partitioning where needed.

**Q. How do you scale a write-heavy system?**

Batch where possible, partition data, distribute write load, use append-oriented designs, asynchronous processing and carefully selected storage models.

**Q. What is a CDN?**

A geographically distributed cache for static or cacheable content that reduces latency and origin load.

### Security & Multi-Tenancy

**Q. How do you secure a distributed system?**

Use strong identity, service-to-service authentication, least-privilege authorization, TLS, secret management, network segmentation, secure defaults, audit logging and continuous vulnerability management.

**Q. How do you design multi-tenant isolation?**

Choose an isolation model such as shared database with tenant keys, separate schemas or separate databases based on security, scale, compliance and cost. Enforce tenant context at every data-access boundary.

**Q. What is tenant-aware caching?**

Cache keys must include tenant identity and authorization context where relevant so one tenant can never receive another tenant's cached data.

**Q. How do you secure service-to-service calls?**

Use workload identity or short-lived credentials, TLS, audience/scope validation, least privilege, network controls and centralized observability.

**Q. Where should authorization happen?**

At every relevant trust boundary. A gateway can enforce coarse policies, but the owning service must enforce resource/business authorization.

**Q. How do you protect secrets?**

Use a dedicated secret manager, managed identities/workload identities, rotation, least privilege and secret scanning. Never bake secrets into source code or container images.

**Q. How do you protect against replay?**

Use short-lived credentials, idempotency keys, nonce/timestamp mechanisms where appropriate and secure transport; choose controls based on the protocol and threat model.

### Observability & Operations

**Q. What are the three pillars of observability?**

Logs, metrics and traces. Modern systems also benefit from profiling, events and well-defined business telemetry.

**Q. What should you log?**

Structured, actionable events with correlation/trace IDs, operation outcome, latency and safe business context. Never log passwords, tokens or unnecessary sensitive data.

**Q. What is distributed tracing?**

Tracing follows a request across multiple services and dependencies using propagated context, allowing latency and failure attribution.

**Q. What is a correlation ID?**

An identifier propagated across components so logs and events belonging to the same request/workflow can be connected.

**Q. What are useful system SLIs?**

Availability, error rate, latency percentiles, throughput, saturation, queue lag and business-specific success metrics.

**Q. How do you design alerting?**

Alert on user-impacting symptoms and actionable conditions, not every low-level metric. Use thresholds, anomaly detection and severity tied to operational response.

**Q. What is a runbook?**

A documented operational procedure for diagnosing and mitigating known incidents, including commands, dashboards, dependencies and rollback steps.

**Q. How do you perform capacity planning in production?**

Use historical telemetry, growth forecasts, load tests and headroom targets. Validate assumptions continuously as traffic and architecture change.

### Classic Product-Based Company System Design Questions

**Q. Design a URL shortener.**

Clarify scale and expiry, generate collision-resistant short IDs, store short-to-long mappings, cache hot links, distribute storage, use rate limits and analytics asynchronously. Discuss read-heavy scaling and hot-key behavior.

**Q. Design a scalable notification system.**

Accept notification requests through an API, enqueue work, fan out by channel, use provider adapters, retry transient failures, DLQ permanent failures, enforce preferences and rate limits, and track delivery status.

**Q. Design an e-commerce order system.**

Separate cart, order, inventory, payment and fulfillment boundaries. Use idempotency, transactional local state, events/outbox, Saga-style coordination, inventory reservation and compensating actions.

**Q. Design a payment system.**

Prioritize correctness and idempotency. Use immutable payment records, idempotency keys, secure provider integration, state machines, reconciliation, audit trails and careful retry/timeout policies.

**Q. Design a food-delivery system.**

Model customers, restaurants, orders, drivers and delivery state. Use geospatial indexing, event-driven order flow, real-time location updates, dispatching, availability, payments and graceful degradation.

**Q. Design a ride-sharing system.**

Separate trip lifecycle, driver location, matching, pricing and payments. Use geospatial partitioning, high-frequency location ingestion, event-driven workflows and careful consistency around trip assignment.

**Q. Design a social-media news feed.**

Clarify ranking and freshness. Use fan-out-on-write for suitable users, fan-out-on-read for high-follower accounts, caches, asynchronous ranking and partitioned storage.

**Q. Design a chat/messaging system.**

Use persistent connections or suitable real-time transport, message queues, partition by conversation, durable message storage, delivery/read states, ordering keys, retries and offline synchronization.

**Q. Design a video-upload/processing platform.**

Upload directly to object storage using signed URLs, emit processing events, run transcoding asynchronously, store multiple renditions, use CDN delivery and track job status.

**Q. Design a file-storage system.**

Use object storage for blobs, metadata storage for ownership/versioning, signed URLs for upload/download, chunked/multipart upload, virus scanning, lifecycle policies and CDN where appropriate.

**Q. Design a search/autocomplete system.**

Use an indexed search engine with analyzed terms, prefix/autocomplete structures, ranking, caching, asynchronous index updates and graceful fallback to recent/popular results.

**Q. Design an inventory system.**

Define reservation and availability semantics, partition inventory by SKU/location, make reservations idempotent, prevent overselling with suitable concurrency control and publish inventory changes asynchronously.

**Q. Design a flash-sale system.**

Protect the backend with CDN/cache, rate limiting, admission control, queues, inventory reservation, idempotency and load shedding. Never allow the database to absorb unrestricted traffic.

**Q. Design a URL analytics system.**

Capture click events asynchronously, stream them into durable processing/storage, aggregate by time dimensions and serve dashboards from optimized analytical stores rather than the transactional database.

**Q. Design a real-time dashboard.**

Ingest events through a stream, aggregate incrementally, publish updates through WebSockets/SSE where appropriate, cache current state and define consistency/freshness expectations.

### Senior Architecture Trade-Off Questions

**Q. Microservices or monolith — what do you choose?**

Choose based on team boundaries, domain complexity, deployment independence and scaling needs. A modular monolith can be a better starting point than premature microservices.

**Q. When is microservices a bad idea?**

When the domain is poorly understood, team ownership is weak, operational maturity is low or the scale does not justify distributed-system complexity.

**Q. Cache or database optimization first?**

Profile first. Fix pathological queries and data access patterns before adding cache. Cache should solve a demonstrated workload problem and include a clear invalidation strategy.

**Q. Sync vs async communication?**

Use synchronous calls when immediate response and strong coordination are needed. Use asynchronous messaging for decoupling, burst handling and workflows that tolerate eventual consistency.

**Q. SQL or NoSQL?**

Start from access patterns and consistency/transaction requirements, then choose the simplest technology that meets the scale and operational constraints.

**Q. One large service or many services?**

Prefer clear domain boundaries and independent ownership over arbitrary service count. Too many services create network, deployment and observability overhead.

**Q. Build vs buy?**

Compare strategic differentiation, total cost, operational burden, integration risk, security/compliance and time-to-market.

**Q. Consistency vs availability?**

Choose based on business correctness. Payments, inventory and authorization usually need stronger guarantees than analytics, feeds or recommendations.

**Q. How do you avoid overengineering in an interview?**

Start with the simplest architecture satisfying stated requirements, identify its bottlenecks, then evolve it as scale or reliability requirements justify additional components.

**Q. How do you communicate trade-offs?**

State the decision, the reason, alternatives considered, benefits, costs, failure modes and the conditions under which you would change the decision.

### Product-Based Interview Scenarios — Principal Level

**Q. Traffic suddenly increases 20x. What do you check first?**

Check whether the bottleneck is edge/API, application CPU, database, cache, queue, network or a downstream dependency. Apply protection first—rate limiting/load shedding—then scale the actual bottleneck.

**Q. Database CPU is 95% but application CPU is low. What do you do?**

Inspect query plans, slow queries, indexes, connection usage and workload shape. Add caching/read replicas or partitioning only after understanding the database bottleneck.

**Q. One tenant consumes most system resources. What do you do?**

Introduce tenant-aware quotas, rate limits, concurrency controls and resource isolation. Consider dedicated capacity or partitioning for large tenants.

**Q. A downstream payment provider is timing out. Should you retry?**

Only bounded transient retries with exponential backoff/jitter and strict timeout budgets. Use idempotency to prevent duplicate charges and move non-immediate work asynchronously when possible.

**Q. Kafka consumers are continuously behind. How do you investigate?**

Check partition count, consumer parallelism, processing latency, downstream database/API bottlenecks, rebalances, message size and poison messages. Scale the true bottleneck rather than blindly adding consumers.

**Q. Cache failure takes down the database. What does that reveal?**

The cache became a hidden dependency without protection. Add database capacity/headroom, request coalescing, bounded fallback, rate limiting and cache recovery strategy.

**Q. A service is healthy but users see high latency. Why?**

Health checks may measure process liveness rather than user-path performance. Trace requests and inspect dependencies, queues, database calls and tail latency.

**Q. How do you design for a 99.99% availability target?**

Translate the target into a strict error budget, remove single points of failure, use redundancy, automated failover, controlled deployments, dependency isolation and tested disaster recovery.

**Q. How do you make a distributed workflow auditable?**

Use immutable business events/state transitions, correlation IDs, actor identity, timestamps and durable audit records while avoiding sensitive data leakage.

**Q. What is your approach when requirements conflict?**

Identify the business priority, quantify the trade-off and propose alternatives. For example, stronger consistency may increase latency or reduce availability; make the cost explicit.

### System Design Interview Answer Framework

**Q. What is the recommended interview flow?**

1) Clarify requirements. 2) Estimate scale. 3) Define APIs. 4) Model data. 5) Draw high-level architecture. 6) Explain request/data flows. 7) Address scaling. 8) Address reliability. 9) Address security. 10) Add observability. 11) Discuss trade-offs and bottlenecks.

**Q. What should you draw first?**

Start with clients, entry point/load balancer/API gateway, core services, primary data stores, cache and asynchronous messaging. Add infrastructure only when it supports a stated requirement.

**Q. How deep should you go?**

Go deepest on the most important bottleneck or business-critical workflow. Do not spend the interview explaining every component equally.

**Q. What should every design mention?**

Scale assumptions, data ownership, APIs, consistency, failure handling, security, observability, deployment/HA and at least one meaningful trade-off.

**Q. How should you handle interviewer challenges?**

Treat them as design evolution. Revisit assumptions, identify what breaks, modify the architecture and explain the new trade-off instead of defending the original design blindly.

**Q. What separates a principal-level answer?**

Clear requirement framing, quantitative reasoning, explicit ownership boundaries, failure-mode thinking, operational maturity, security awareness, cost trade-offs and the ability to evolve the architecture as constraints change.

### Rapid Revision — Must Know

**Q. Most important system-design rule?**

Design for the stated requirements first; do not start with technologies.

**Q. Most important scalability rule?**

Find and remove the actual bottleneck rather than scaling everything.

**Q. Most important distributed-system rule?**

Assume networks fail, messages can duplicate, dependencies can become slow and machines can disappear.

**Q. Most important database rule?**

Choose storage and schema based on access patterns and correctness requirements.

**Q. Most important API rule?**

Define contracts, timeouts, authorization, idempotency and failure semantics explicitly.

**Q. Most important reliability rule?**

Bound failure with timeouts, retries, circuit breakers, bulkheads, backpressure and graceful degradation.

**Q. Most important security rule?**

Authenticate strongly, authorize at the correct resource boundary and follow least privilege.

**Q. Most important product-company interview habit?**

Continuously connect architecture decisions to scale, user experience, business correctness, operational cost and measurable reliability.

**Q. Best closing statement in a system design interview?**

Summarize the architecture, key assumptions, bottleneck, scaling strategy, reliability model, security controls and the main trade-off you consciously accepted.
