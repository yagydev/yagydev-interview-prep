---
title: Q&A: Microservices
group: Core .NET, cloud and architecture (Q&A)
summary: About 60 questions with answers, kept in the order and wording of the original preparation notes.
---

Top interview preparation guide for Senior / Lead / Principal .NET, Azure & Solution Architecture roles **Interview strategy:**  Do not memorize definitions alone. For senior interviews, explain the trade-offs, failure modes, scalability implications, and a real-world example.

### Microservices Fundamentals

**What are Microservices?**

Microservices architecture structures an application as a collection of independently deployable services. Each service focuses on a business capability, owns a well-defined responsibility, and communicates through explicit contracts.

**Microservices vs Monolith?**

A monolith is usually deployed as one unit and is simpler initially. Microservices allow independent deployment and scaling, but introduce distributed-system complexity such as network failures, observability, consistency, and deployment management.

**What are the advantages of Microservices?**

Independent deployment, independent scaling, smaller codebases, team autonomy, fault isolation, technology flexibility, and faster release cycles.

**What are the disadvantages of Microservices?**

Distributed transactions, network latency, service discovery, debugging complexity, eventual consistency, observability requirements, operational overhead, and higher infrastructure cost.

**When should you NOT use Microservices?**

Do not choose microservices simply because they are popular. A monolith is often better for a small system, a small team, unclear domain boundaries, or when operational simplicity is the priority.

**How do you identify Microservice boundaries?**

Start with business capabilities and Domain-Driven Design bounded contexts rather than technical layers. A service should have clear ownership, cohesive responsibilities, and minimal coupling.

**What is a Bounded Context?**

A bounded context is a boundary within which a domain model and terminology have a specific meaning. Different contexts can model the same concept differently based on their business responsibility.

### Communication & API Design

**How do Microservices communicate?**

They communicate synchronously using REST/HTTP or gRPC, or asynchronously through message brokers such as Azure Service Bus, Kafka, or RabbitMQ. The choice depends on latency, coupling, reliability, and workflow requirements.

**REST vs gRPC?**

REST is broadly interoperable and simple for public APIs. gRPC uses Protocol Buffers, strong contracts, and efficient binary communication and is often attractive for internal high-performance service-to-service communication.

**What is an API Gateway?**

An API Gateway provides a single entry point for clients and can handle routing, authentication, authorization, rate limiting, request aggregation, TLS termination, caching, and observability.

**What is Service Discovery?**

Service discovery allows services to locate available instances dynamically instead of hard-coding host addresses. Kubernetes service discovery and DNS are common approaches.

**Synchronous vs Asynchronous communication?**

Synchronous calls are appropriate when an immediate response is required. Asynchronous messaging is useful for decoupling, background processing, resilience, and workflows that can tolerate eventual consistency.

**How do you version Microservice APIs?**

Use explicit versioning and backward-compatible contracts where possible. Common approaches include URL, header, or media-type versioning. Consumers should be given time to migrate before breaking changes are removed.

### Data, Consistency & Transactions

**Should every Microservice have its own database?**

Ideally, each service owns its data and other services access it through APIs or events. This preserves autonomy and prevents tight coupling to another service's schema.

**How do you maintain data consistency across Microservices?**

Use domain events, Saga, Outbox, idempotent consumers, compensating transactions, and eventual consistency where appropriate instead of relying on distributed database transactions.

**What is a distributed transaction?**

A transaction that spans multiple independently managed services or databases. It is difficult to coordinate reliably, so microservice architectures often prefer local transactions plus messaging and compensation.

**What is the Saga Pattern?**

Saga breaks a business transaction into a sequence of local transactions. If a later step fails, compensating actions undo or offset earlier steps. Saga can be implemented through choreography or orchestration.

**Choreography vs Orchestration?**

Choreography has services react to events without a central coordinator. Orchestration uses a coordinator to direct the workflow. Choreography reduces central control but can become hard to understand; orchestration makes workflow explicit but introduces a coordinator.

**What is Eventual Consistency?**

Different services may temporarily have different views of data after an update, but they converge as events are processed. It is common in asynchronous distributed systems.

### Messaging & Event-Driven Architecture

**What is an Event?**

An event is an immutable fact that something happened, such as OrderCreated, PaymentCompleted, or InventoryReserved.

**Event vs Command?**

A command requests an action, such as CreateOrder or ProcessPayment. An event describes a completed fact, such as OrderCreated or PaymentProcessed.

**How do you handle duplicate messages?**

Design consumers to be idempotent. Use message IDs, idempotency keys, unique business constraints, processed-message records, and atomic state changes where appropriate.

**What is the Outbox Pattern?**

The service writes its business change and an outgoing event to an Outbox table in the same local database transaction. A background publisher later sends the event to the broker, preventing the common database-success/message-publish-failure inconsistency.

**What is the Inbox Pattern?**

The consumer records processed message IDs so that a redelivered message can be detected and safely ignored. It is useful for at-least-once delivery.

**What is a Dead-Letter Queue?**

A dead-letter queue stores messages that cannot be successfully processed after defined retries or validation checks. It allows investigation and controlled reprocessing without blocking the main queue.

**At-most-once vs at-least-once delivery?**

At-most-once attempts delivery without retrying, so messages can be lost. At-least-once retries delivery, so duplicates are possible. Many reliable systems choose at-least-once and make consumers idempotent.

### Resilience & Failure Handling

**What is a Circuit Breaker?**

A circuit breaker stops calls to an unhealthy dependency after a failure threshold. It typically moves from Closed to Open and later Half-Open to test recovery, preventing cascading failures.

**What is Retry?**

Retry repeats a failed operation when the failure is likely transient. Use bounded attempts, exponential backoff, and jitter. Do not blindly retry permanent failures or unsafe non-idempotent writes.

**Retry vs Circuit Breaker?**

Retry says 'try again because this may be temporary.' Circuit breaker says 'stop calling because this dependency appears unhealthy.' They are often combined.

**What is a Timeout?**

A timeout places an upper bound on how long a dependency call may consume resources. Every network call should have an intentional timeout appropriate to the business operation.

**What is Bulkhead Pattern?**

Bulkhead isolates resources so one failing or slow dependency cannot consume all threads, connections, or concurrency and starve unrelated operations.

**How do you handle failures between Microservices?**

Use timeouts, bounded retries with backoff/jitter, circuit breakers, bulkheads where useful, idempotency, dead-letter handling, health checks, telemetry, and graceful degradation or fallback when business-safe.

### Security

**How do you secure Microservices?**

Use strong authentication, authorization, HTTPS/TLS, least-privilege identities, secure secret storage, input validation, API gateway controls, rate limiting where appropriate, dependency patching, audit logging, and zero-trust principles.

**Authentication vs Authorization?**

Authentication establishes identity. Authorization determines whether that identity is allowed to perform an operation.

**How does JWT work in Microservices?**

A client obtains a signed access token and sends it to APIs. Each service or an authorization layer validates signature, issuer, audience, expiry, and required claims before allowing access.

**Should every service validate JWT?**

In many architectures, each protected service validates the token or uses a trusted gateway plus defense-in-depth validation. Do not blindly trust headers from an untrusted network boundary.

**How should secrets be managed?**

Never hard-code secrets. Use managed secret stores such as Azure Key Vault, workload/managed identities, environment-specific configuration, and least-privilege access.

### Observability & Operations

**How do you monitor Microservices?**

Use logs, metrics, and distributed traces together. Track latency, throughput, errors, dependency duration, CPU/memory, queue depth, and business metrics.

**What is Distributed Tracing?**

Distributed tracing follows one logical request across multiple services and dependencies using trace/context identifiers. It helps locate latency and failures in a distributed call chain.

**What is a Correlation ID?**

A correlation ID identifies a logical request or business operation across logs and services. It makes cross-service troubleshooting much easier.

**What is Health Check?**

Health checks expose the service's operational state. Liveness indicates whether the process should be restarted; readiness indicates whether it can safely receive traffic.

**How would you troubleshoot a slow Microservice?**

Start with latency and error telemetry, identify whether CPU, memory, database, network, or a downstream dependency is responsible, inspect traces and recent deployments, reproduce where possible, mitigate safely, then perform root-cause analysis.

### Scalability & Performance

**How do you scale Microservices?**

Keep services stateless where practical, load-balance instances, use horizontal autoscaling, cache hot data, optimize databases, process long-running work asynchronously, and scale consumers based on queue backlog.

**Why are stateless services preferred?**

Any instance can handle any request, making load balancing, horizontal scaling, rolling deployment, and failover easier. State should be stored in appropriate shared/durable systems when it must survive instance replacement.

**How do you prevent cascading failures?**

Use timeouts, circuit breakers, bounded retries, bulkheads, rate limiting, queue-based decoupling, backpressure, caching, and graceful degradation.

**How do you handle high traffic for one service?**

Measure the bottleneck first, then horizontally scale the service, optimize its database and downstream calls, introduce caching, use queues for asynchronous work, and configure autoscaling and rate controls.

### .NET + Azure Microservices

**How would you build Microservices using ASP.NET Core?**

Create independently deployable ASP.NET Core services with clear contracts, dependency injection, configuration, health checks, structured logging, authentication/authorization, resilient HTTP clients, and automated CI/CD.

**What is IHttpClientFactory?**

IHttpClientFactory manages HttpClient creation and handler lifetimes, helping avoid socket exhaustion and enabling named/typed clients, configuration, logging, and resilience policies.

**How would you use Azure Service Bus?**

Use queues for point-to-point work and topics/subscriptions for publish-subscribe scenarios. Design consumers for retries, idempotency, dead-letter handling, and controlled concurrency.

**What is Azure API Management?**

Azure API Management provides an API gateway and management layer with policies for authentication, throttling, transformation, caching, monitoring, and publishing APIs.

**What is Managed Identity?**

Managed Identity gives an Azure resource an identity that can authenticate to supported Azure services without storing client secrets in the application.

**How would you deploy .NET Microservices to Azure?**

Containerize services where appropriate, deploy through a managed container/Kubernetes platform or App Service depending on requirements, use CI/CD, centralized configuration and secret management, health checks, autoscaling, and observability.

### Top Senior / Principal Scenario Questions

**Design an e-commerce Microservices architecture.**

A possible design includes API Gateway, Catalog, Customer, Order, Payment, Inventory, and Shipping services. Each service owns its data. REST/gRPC can handle immediate interactions, while a message broker handles asynchronous workflows. Use Saga/Outbox for critical distributed workflows, Redis for suitable caching, and centralized observability.

**Payment service is down. What should happen to Order?**

Do not necessarily fail the entire platform. The Order can enter a PaymentPending state, publish an event, and allow asynchronous payment processing. Use timeouts/retries/circuit breaker and eventually compensate or cancel if payment cannot complete.

**Five downstream APIs are called sequentially. How can you reduce latency?**

If calls are independent, execute them concurrently with Task.WhenAll while respecting timeouts, cancellation, and controlled concurrency. Avoid unbounded parallelism and preserve required ordering where dependencies exist.

**How would you process one million messages?**

Use partitioned or parallel consumers with controlled concurrency, batching where supported, idempotent processing, retries, dead-letter handling, checkpoints, monitoring of queue lag, and autoscaling based on backlog.

**Two users update the same record. How do you handle it?**

Use optimistic concurrency with a version/concurrency token. Detect conflicts and either reject with a clear response, merge safe changes, or ask the client to refresh according to business requirements.

**One service is failing and causing the whole system to fail. How do you fix the architecture?**

Identify the dependency chain, add timeouts and circuit breakers, isolate resource pools, move non-critical work to asynchronous messaging, add fallbacks where valid, and ensure callers degrade gracefully instead of synchronously depending on every service.

**When would you split a Microservice?**

Split when there is a strong business boundary, independent scaling/deployment needs, different ownership, or a meaningful domain boundary. Avoid splitting merely to create more services; excessive fragmentation increases operational and communication complexity.

**How do you migrate a Monolith to Microservices?**

Use an incremental approach such as the Strangler pattern. Identify bounded contexts, extract one capability at a time, establish APIs/events, route traffic gradually, migrate data carefully, add observability, and retire the old path only after validation.

### Rapid Revision — Must Know

**Architecture:**  Service boundaries, bounded contexts, API Gateway, service ownership, database-per-service. **Distributed systems:**  Saga, Outbox, Inbox, eventual consistency, idempotency, CAP, duplicate messages. **Resilience:**  Timeout, Retry, Circuit Breaker, Bulkhead, rate limiting, graceful degradation. **Operations:**  Structured logging, correlation IDs, metrics, distributed tracing, health checks, alerting. **Azure/.NET:**  ASP.NET Core, IHttpClientFactory, Azure Service Bus, API Management, Key Vault, Managed Identity, containers and CI/CD.
