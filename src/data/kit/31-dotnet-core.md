---
title: Q&A: .NET Core
group: Core .NET, cloud and architecture (Q&A)
summary: About 97 questions with answers, kept in the order and wording of the original preparation notes.
---

High-frequency interview preparation guide • Fundamentals → Web API → EF Core → C# → Async → Security → Performance → Architecture → Azure → Senior Scenarios **How to use this guide:**  First answer each question aloud in 60–90 seconds. Then compare your answer with the model answer.

### .NET & ASP.NET Core Fundamentals

**What is modern .NET?**

Modern .NET is Microsoft's cross-platform, open-source development platform for building web APIs, services, cloud applications, desktop apps, and more. It evolved from .NET Core and now uses the unified .NET naming from .NET 5 onward.

**What is the difference between .NET Framework and modern .NET?**

The .NET Framework is the older Windows-focused platform. Modern .NET is cross-platform, faster to evolve, cloud/container friendly, and supports Linux and macOS. New application development generally targets modern .NET.

**What is CLR?**

CLR (Common Language Runtime) executes managed .NET code. It provides services such as JIT compilation, garbage collection, exception handling, type safety, and threading.

**What is JIT compilation?**

JIT (Just-In-Time) compilation converts intermediate language (IL) into native machine code at runtime. This lets .NET execute code optimized for the target environment.

**What is Kestrel?**

Kestrel is the cross-platform HTTP server used by ASP.NET Core. It handles HTTP requests and commonly runs behind a reverse proxy such as IIS, Nginx, or a cloud gateway.

**What is Program.cs used for?**

Program.cs is the startup/composition root in modern ASP.NET Core applications. It typically registers services, configuration, middleware, routing, authentication, authorization, and endpoints.

**What is appsettings.json?**

It is a common configuration source for ASP.NET Core applications. Configuration can also come from environment variables, command-line arguments, user secrets, Azure configuration, and custom providers.

**What is the ASP.NET Core request pipeline?**

It is an ordered chain of middleware through which an HTTP request passes. Middleware can inspect, modify, short-circuit, or pass the request to the next component.

### Dependency Injection

**What is Dependency Injection?**

Dependency Injection (DI) supplies a class with the dependencies it needs instead of the class constructing them itself. It reduces coupling and improves testability and maintainability.

**Explain Transient, Scoped and Singleton.**

Transient creates a new instance each time it is requested. Scoped creates one instance per DI scope, normally one per HTTP request. Singleton creates one instance for the application's lifetime.

**What is a captive dependency?**

A captive dependency occurs when a longer-lived service, such as a Singleton, captures a shorter-lived service, such as Scoped. This can cause stale state, incorrect behavior, or thread-safety problems.

**Can a Singleton directly depend on a Scoped service?**

Normally no. It creates a lifetime mismatch. If truly required, create an explicit scope using IServiceScopeFactory and resolve the scoped service inside that scope.

**When should DbContext be registered?**

DbContext is normally registered as Scoped because one context per HTTP request is a common unit-of-work pattern. Avoid sharing a DbContext across threads.

### Middleware & Web API

**What is middleware?**

Middleware is software in the request pipeline that can process HTTP requests and responses. Examples include exception handling, authentication, logging, routing, CORS, and static files.

**Difference between Use, Run and Map?**

Use adds middleware that can call the next component. Run adds terminal middleware and normally ends the pipeline. Map branches the pipeline based on a path or condition.

**What happens if middleware does not call next()?**

The pipeline is short-circuited. Downstream middleware and the endpoint will not execute unless the middleware itself generates the response.

**What is model binding?**

Model binding maps incoming HTTP data such as route values, query parameters, headers, and request bodies to action parameters or models.

**What is model validation?**

Validation checks whether incoming models satisfy defined rules, such as required fields or ranges. With [ApiController], invalid model state can automatically produce a 400 response.

**Difference between 401 and 403?**

401 means the request is not authenticated or lacks valid authentication credentials. 403 means the caller is authenticated but is not authorized to perform the requested operation.

**PUT vs PATCH?**

PUT generally replaces the complete resource representation, while PATCH applies a partial update. PATCH is useful when changing only selected fields.

**What is ProblemDetails?**

ProblemDetails is a standardized structure for communicating HTTP API errors, typically containing fields such as status, title, detail, and instance.

### Exception Handling, Logging & Observability

**How should exceptions be handled globally?**

Use centralized exception-handling middleware or the built-in exception handler. Log the exception with correlation information and return a consistent ProblemDetails response without leaking sensitive implementation details.

**Why should you avoid catch-all exception handling in every controller?**

It duplicates code and makes behavior inconsistent. Centralized handling provides one policy for logging, error mapping, correlation IDs, and client responses.

**What is a correlation ID?**

A correlation ID is a request identifier propagated through services and logs. It helps trace one business operation across APIs, queues, and downstream dependencies.

**What is structured logging?**

Structured logging stores fields such as requestId, userId, operation, and duration as searchable properties rather than embedding everything in a free-form message.

### Entity Framework Core

**What is DbContext?**

DbContext represents a session with the database. It manages entity tracking, querying, change detection, persistence, and transactions.

**What is DbSet?**

DbSet represents a collection/query root for an entity type and allows querying and CRUD operations through the DbContext.

**What is Code First?**

Code First models the domain using C# classes and configuration, then uses migrations to evolve the database schema.

**What is change tracking?**

EF Core tracks entity state such as Added, Modified, Deleted, or Unchanged so SaveChanges can generate the appropriate database commands.

**What is AsNoTracking()?**

AsNoTracking disables change tracking for a query. It is useful for read-only scenarios and can reduce memory and tracking overhead.

**First vs FirstOrDefault vs Single vs SingleOrDefault?**

First returns the first match and throws if none exists. FirstOrDefault returns the first match or default. Single expects exactly one match and throws if zero or multiple exist. SingleOrDefault allows zero but throws if multiple exist.

**IEnumerable vs IQueryable?**

IEnumerable generally performs LINQ operations over in-memory data after data has been materialized. IQueryable builds an expression tree that a provider such as EF Core can translate to SQL, allowing filtering to occur at the database.

**What is eager loading?**

Eager loading retrieves related data as part of the query, commonly using Include and ThenInclude.

**What is the N+1 query problem?**

It occurs when one query loads a set of records and then an additional query is executed for each record's related data. It can cause many database round trips and poor performance.

**How do you optimize EF Core queries?**

Project only required columns, use AsNoTracking for read-only queries, avoid N+1 patterns, add appropriate indexes, paginate large results, inspect generated SQL, and measure database execution time.

**How do you handle optimistic concurrency?**

Use a concurrency token such as rowversion/timestamp or another version value. EF Core detects conflicting updates and can throw DbUpdateConcurrencyException, which the application can handle according to business rules.

### C# Core Concepts

**Class vs struct?**

A class is a reference type and normally allocated on the managed heap. A struct is a value type and is copied by value. Structs are best kept small and logically value-like.

**Value type vs reference type?**

Value types contain their value directly; reference variables point to objects. Examples include int and custom structs for value types, and class instances and arrays for reference types.

**ref vs out vs in?**

ref requires the variable to be initialized before the call and allows reading/writing. out does not require prior initialization and must be assigned by the callee. in passes a value by readonly reference.

**What is boxing?**

Boxing converts a value type to object or an implemented interface, creating a boxed object. Unboxing extracts the value type back from that object. Excessive boxing can add allocation and performance overhead.

**Abstract class vs interface?**

An abstract class can share implementation and state and supports inheritance from one base class. An interface defines a contract and supports multiple interface implementations.

**What are SOLID principles?**

SOLID stands for Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion. They guide maintainable, loosely coupled object-oriented design.

**What is a record?**

A record is a type designed for data-centric models and value-based equality. Records are useful for immutable messages, DTO-like models, and domain values when value semantics are desired.

**var vs dynamic?**

var is statically typed at compile time; the compiler infers the type. dynamic defers member binding to runtime and can introduce runtime errors and performance overhead.

**const vs readonly vs static readonly?**

const is a compile-time constant and implicitly static. readonly can be assigned during declaration or construction. static readonly is initialized once for the type and can be assigned in a static constructor.

### Async/Await & Concurrency

**What is async/await?**

async/await provides a readable model for asynchronous operations. Awaiting an incomplete Task lets the current thread return to the pool instead of blocking while the I/O operation completes.

**Task vs Thread?**

A Thread is an OS execution thread. Task represents an asynchronous operation and may use thread-pool threads when CPU work is involved. I/O-bound Tasks generally do not require a dedicated thread while waiting.

**When should Task.Run be used in ASP.NET Core?**

Avoid Task.Run merely to wrap asynchronous I/O. It is mainly useful for CPU-bound work that you intentionally want to move to a thread-pool thread, although heavy CPU work is often better moved to a background worker.

**Task.WhenAll vs WhenAny?**

WhenAll completes after all supplied tasks complete and is useful for parallel independent operations. WhenAny completes when the first task completes and is useful for racing or early-result patterns.

**Why avoid .Result and .Wait()?**

They block threads and can reduce scalability. In some environments they can also contribute to deadlocks. Prefer async all the way through the call chain.

**What is CancellationToken?**

CancellationToken lets callers signal that an operation should stop. APIs and downstream operations should observe the token and terminate promptly when cancellation is requested.

**What is thread starvation?**

Thread starvation happens when available thread-pool threads are blocked or consumed for too long, delaying other work. Blocking I/O, synchronous waits, and excessive CPU work can contribute to it.

### Authentication & Authorization

**Authentication vs authorization?**

Authentication answers 'Who are you?' Authorization answers 'What are you allowed to do?' Authentication establishes identity; authorization evaluates permissions.

**How does JWT authentication work?**

A client receives a signed access token containing claims. It sends the token with requests, commonly in the Authorization header. The API validates signature, issuer, audience, lifetime, and other configured rules before creating the user identity.

**What are JWT Header, Payload and Signature?**

The header identifies token metadata such as the signing algorithm. The payload contains claims. The signature protects token integrity; it does not make the payload secret.

**Access token vs refresh token?**

Access tokens are short-lived credentials used to access APIs. Refresh tokens are longer-lived credentials used to obtain new access tokens and should be protected carefully.

**Role-based vs policy-based authorization?**

Role-based authorization checks roles such as Admin. Policy-based authorization can combine roles, claims, custom requirements, and handlers, making it more expressive for complex rules.

**OAuth 2.0 vs OpenID Connect?**

OAuth 2.0 is primarily an authorization framework for delegated access. OpenID Connect builds an authentication/identity layer on top of OAuth 2.0.

### Caching, Performance & Scalability

**How do you improve API performance?**

Measure first. Then optimize database queries, reduce payloads, use asynchronous I/O, cache suitable data, minimize unnecessary downstream calls, paginate large results, reuse connections, and address serialization or CPU hotspots.

**In-memory cache vs distributed cache?**

In-memory cache is local to one application instance and is very fast but not shared. Distributed cache, such as Redis, can be shared across instances and is better for horizontally scaled applications.

**What is Redis used for?**

Redis is an in-memory data store commonly used for distributed caching, session/state scenarios, rate limiting, locks, and other low-latency data patterns.

**Horizontal vs vertical scaling?**

Vertical scaling increases resources on one machine. Horizontal scaling adds more application instances. Stateless web APIs are especially well suited to horizontal scaling.

**How would you handle millions of API requests?**

Keep services stateless, load-balance across instances, cache hot data, optimize database access and indexes, use asynchronous processing for long tasks, apply rate limits, use queues where appropriate, and monitor bottlenecks.

**How do you troubleshoot high CPU?**

Check metrics and traces, identify endpoints and time windows, profile CPU-heavy code, inspect serialization, loops, regex, LINQ/materialization, GC activity, and downstream behavior. Reproduce under load before changing architecture.

**How do you troubleshoot high memory?**

Look for allocation spikes, large object allocations, unbounded caches, retained references, large responses, and object lifetime issues. Use memory dumps/profilers and GC metrics to identify what is retained.

### Architecture & Design

**What is Clean Architecture?**

Clean Architecture separates business rules from infrastructure and delivery concerns. Dependencies point inward toward the domain/application core, making business logic easier to test and infrastructure easier to replace.

**What is CQRS?**

Command Query Responsibility Segregation separates operations that change state from operations that read state. It is useful when read and write models have significantly different requirements, but it adds complexity.

**What is Repository Pattern?**

A repository abstracts data access behind an interface. It can help isolate domain/application code from persistence details, but adding generic repositories over EF Core can be unnecessary if it merely duplicates DbSet/DbContext behavior.

**What is Unit of Work?**

A Unit of Work groups changes into one logical transaction and coordinates persistence. EF Core's DbContext already provides much of this behavior through change tracking and SaveChanges.

**Monolith vs microservices?**

A monolith deploys the application as one unit, which can be simpler operationally. Microservices split capabilities into independently deployable services, enabling autonomy and scaling but adding distributed-system complexity.

**When should you choose microservices?**

Choose them when independent deployment, scaling, team ownership, or domain boundaries justify the operational cost. Do not choose microservices solely because they are fashionable.

**What is event-driven architecture?**

Components communicate through events representing facts that occurred. It can reduce coupling and enable asynchronous processing, but introduces concerns such as eventual consistency, retries, ordering, and duplicate delivery.

### Resilience & Distributed Systems

**What are Retry and Circuit Breaker?**

Retry repeats transiently failed operations with bounded attempts and preferably exponential backoff/jitter. A circuit breaker stops calling an unhealthy dependency for a period to prevent cascading failures.

**When should you NOT retry?**

Do not blindly retry permanent failures, invalid requests, authorization failures, or non-idempotent operations without an idempotency strategy. Excessive retries can amplify outages.

**What is idempotency?**

An operation is idempotent when repeating the same request produces the same intended final effect. Idempotency keys are commonly used for payment or order creation APIs to prevent duplicate processing.

**What is eventual consistency?**

It means different parts of a distributed system may temporarily have different states but converge later. It is common with asynchronous messaging and replicated data.

**How do you handle duplicate messages?**

Assume at-least-once delivery can produce duplicates. Use an idempotent consumer, unique business keys/idempotency records, transactional state changes where possible, and safe retry behavior.

### Azure, Docker & Production

**What is Azure App Service?**

Azure App Service is a managed platform for hosting web applications and APIs. It provides deployment, scaling, TLS, diagnostics, configuration, and integration with other Azure services.

**What is Azure Key Vault?**

Key Vault securely stores secrets, keys, and certificates. Applications should access it using controlled identity and permissions rather than hard-coding secrets.

**What is Managed Identity?**

Managed Identity gives an Azure resource an identity that can authenticate to supported Azure services without storing application credentials in code or configuration.

**What is Azure Service Bus?**

Service Bus is a managed enterprise messaging service supporting queues and topics. It helps decouple producers and consumers and enables asynchronous processing and reliable delivery patterns.

**What is Application Insights?**

Application Insights provides application telemetry such as requests, dependencies, exceptions, traces, performance metrics, and distributed tracing.

**What is Docker?**

Docker packages an application and its dependencies into a container image so it can run consistently across environments.

**What is a multi-stage Docker build?**

It uses separate build and runtime stages. The final image contains only the runtime and published application, reducing image size and attack surface.

**How do you deploy a .NET API safely?**

Use CI/CD with automated tests, security checks, versioned artifacts, environment configuration, health checks, observability, staged rollout/rollback, and infrastructure-as-code where appropriate.

### Testing

**Unit vs integration testing?**

Unit tests isolate a small unit such as a class and are fast. Integration tests validate interactions with real or realistic infrastructure such as HTTP endpoints, databases, or messaging components.

**What is mocking?**

Mocking replaces a dependency with a controlled test double so behavior can be isolated and verified. Avoid mocking everything; mock external boundaries and unstable dependencies where it adds value.

**What is WebApplicationFactory?**

In ASP.NET Core testing, WebApplicationFactory can host the application in a test environment so HTTP endpoints, middleware, dependency injection, and related components can be tested together.

**What makes a good unit test?**

It should be deterministic, focused, readable, fast, and verify observable behavior rather than implementation details. A useful test clearly communicates the business rule it protects.

### Senior/Principal Scenario Questions

**Your API is suddenly slow in production. What do you do?**

Start with telemetry: latency, error rate, throughput, CPU, memory, GC, database duration, and downstream dependency timings. Compare with a healthy baseline, identify the slowest layer, inspect recent changes, reproduce if possible, mitigate safely, then perform root-cause analysis.

**Five downstream APIs are called sequentially. How can you reduce latency?**

If the calls are independent, execute them concurrently with Task.WhenAll while honoring cancellation and timeouts. Add resilience policies and avoid unbounded concurrency. If dependencies have ordering requirements, keep only the necessary sequence.

**A database is the bottleneck. What would you do?**

Inspect query plans and indexes, measure slow queries, reduce selected columns, eliminate N+1 calls, paginate, cache appropriate reads, batch operations, optimize connection usage, and consider read replicas or partitioning when justified.

**A downstream service intermittently fails. How would you design resilience?**

Use strict timeouts, bounded retries for transient failures, exponential backoff with jitter, circuit breakers, bulkheads where useful, fallback behavior where business-safe, and strong telemetry. Make operations idempotent before retrying writes.

**How would you design a scalable e-commerce backend?**

Separate major domains such as catalog, orders, payments, and inventory according to business boundaries. Use stateless APIs, durable persistence, caching, asynchronous messaging for suitable workflows, idempotency for critical commands, centralized observability, secure identity, and independent scaling where justified.

**How would you process one million messages?**

Use partitioned/parallel consumers with controlled concurrency, durable queues, batching where supported, idempotent processing, dead-letter handling, retry policies, checkpointing, and metrics for throughput and lag. Scale consumers based on backlog.

**Two users update the same record. What do you do?**

Use optimistic concurrency with a version/concurrency token. Detect conflicts and either reject with a clear response, merge non-conflicting changes, or ask the user to refresh, depending on business rules.

**How would you secure an ASP.NET Core API?**

Use strong authentication, authorization policies, HTTPS, input validation, secure secret storage, least-privilege identities, rate limiting where appropriate, safe error responses, dependency patching, logging/monitoring, and protection against common web vulnerabilities.

### Rapid-Fire Revision Checklist

**Must know:**  DI lifetimes • Middleware order • Request pipeline • REST/status codes • JWT • EF Core tracking • IQueryable vs IEnumerable • N+1 • Async/await • Task.WhenAll • CancellationToken • SOLID • Clean Architecture • CQRS • Caching/Redis • Resilience • Docker • Azure Key Vault/Managed Identity/Service Bus • Observability • Production troubleshooting. **Senior interview rule:**  Do not answer only with definitions. Explain why you choose a design, its trade-offs, how it behaves under failure/load, and how you would measure whether it works.
