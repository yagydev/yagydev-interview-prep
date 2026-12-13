---
title: Q&A: REST API
group: Core .NET, cloud and architecture (Q&A)
summary: About 189 questions with answers, kept in the order and wording of the original preparation notes.
---

12+ Years Experience • Senior / Lead / Principal Engineer • ASP.NET Core • REST • Distributed Systems • Azure **Focus:**  Most-asked REST API questions with practical production and product-company scenarios **Coverage:**  HTTP • API Design • ASP.NET Core • Security • Performance • Resilience • Testing • Architecture **Senior expectation:**  Trade-offs, failure handling, scalability, security, observability and API evolution Interview tip: do not stop at HTTP definitions. For senior interviews, explain why you chose a design, how it fails, how you secure it, how it scales, and how you observe it in production.

### Contents

**Total:**  189 questions & answers

### REST API Fundamentals

**Q. What is REST?**

REST (Representational State Transfer) is an architectural style for networked applications. It emphasizes stateless interactions, resource-oriented design, uniform interfaces, cacheability, layered architecture, and representation of resources.

**Q. What are the key constraints of REST?**

Client-server separation, statelessness, cacheability, uniform interface, layered system, and optionally code-on-demand. In interviews, explain how these constraints influence scalability, maintainability, and independent evolution.

**Q. What is a RESTful API?**

An API designed around REST principles, typically exposing resources through HTTP methods and representations such as JSON. A practical REST API should also have consistent semantics, status codes, validation, error handling, security, and versioning.

**Q. What is a resource in REST?**

A resource is a business or domain object exposed through an API, such as customers, orders, products, or payments. Resources are typically identified by stable URIs.

**Q. What is the difference between a resource and a representation?**

The resource is the conceptual business entity; the representation is how its state is transferred, such as JSON. The same resource can have different representations.

**Q. Why should REST APIs be stateless?**

Each request contains the information needed to process it, allowing requests to be routed to any healthy instance. This simplifies horizontal scaling and reduces server-side session coupling.

**Q. Is REST the same as HTTP?**

No. REST is an architectural style; HTTP is a protocol. REST commonly uses HTTP semantics, but simply exposing JSON over HTTP does not automatically make an API RESTful.

**Q. What is HATEOAS?**

Hypermedia as the Engine of Application State means responses can contain links/actions that guide clients through available transitions. It is part of the formal REST constraints but is not commonly required in every practical API.

**Q. What is idempotency in REST?**

An operation is idempotent when repeating the same request has the same intended effect as making it once. GET, PUT, and DELETE are defined as idempotent HTTP methods, while POST is generally not.

**Q. What is safe vs idempotent?**

A safe method is intended only to retrieve information and not change server state. Idempotency concerns the effect of repeating a request. GET is both safe and idempotent; PUT is idempotent but not safe.

**Q. What is the difference between REST and SOAP?**

REST is an architectural style commonly implemented with HTTP and lightweight representations. SOAP is a protocol with formal messaging standards, XML envelopes, and enterprise features. Choose based on interoperability, governance, legacy requirements, and system constraints.

### HTTP Methods — Most Asked

**Q. Explain GET, POST, PUT, PATCH and DELETE.**

GET retrieves a resource, POST commonly creates a subordinate resource or triggers a non-idempotent operation, PUT replaces or creates a resource at a known URI, PATCH partially modifies a resource, and DELETE removes a resource or requests removal.

**Q. PUT vs PATCH — what is the difference?**

PUT generally represents replacement of the resource representation and is idempotent. PATCH applies partial modifications and may use patch-specific semantics. Do not use PATCH merely because the request body is smaller.

**Q. POST vs PUT for creation?**

POST is commonly used when the server assigns the new resource identifier. PUT can be appropriate when the client knows the target URI and wants idempotent create/replace semantics.

**Q. Can GET have a request body?**

Although some HTTP implementations may technically accept one, it is not a reliable API contract. Prefer query/path parameters for GET filtering and retrieval criteria.

**Q. Can DELETE have a body?**

It is technically possible in some environments, but interoperability and semantics are less predictable. Prefer a URI and well-defined request semantics.

**Q. Why should GET not modify data?**

GET is expected to be safe and cacheable. Side effects violate client/proxy assumptions and can cause unexpected behavior when requests are retried, prefetched, or cached.

**Q. When would you use POST for a search operation?**

For very complex search criteria, large request bodies, or operations where encoding criteria in a query string is impractical. Clearly document that it is a query operation and consider cache implications.

**Q. What happens if PUT is repeated?**

A correctly designed PUT should result in the same target resource state after repeated identical requests, making it useful for retryable updates.

**Q. When is PATCH useful?**

When clients need to modify only selected fields and the resource is large or partial updates are a meaningful business operation.

### HTTP Status Codes

**Q. Explain the most important HTTP status codes for APIs.**

200 OK for successful retrieval/update with a response, 201 Created for successful creation, 202 Accepted for asynchronous processing, 204 No Content for success without a response body, 400 for malformed/invalid requests, 401 for missing/invalid authentication, 403 for authenticated but unauthorized access, 404 for a missing resource, 409 for a resource/state conflict, 412 for failed preconditions, 422 for semantically invalid content when the API chooses that convention, 429 for rate limiting, and 5xx for server/dependency failures.

**Q. 401 vs 403?**

401 means the request lacks valid authentication credentials. 403 means the caller is authenticated but is not permitted to perform the requested action.

**Q. 400 vs 422?**

400 is commonly used for malformed requests or invalid request syntax. 422 can represent a syntactically valid request that cannot be semantically processed. Consistency within the API matters more than blindly following one convention.

**Q. 404 vs 204?**

404 means the requested resource does not exist. 204 means the operation succeeded and intentionally has no response body.

**Q. 200 vs 201?**

201 indicates that a resource was successfully created and commonly includes a Location header identifying it. 200 indicates general successful processing.

**Q. When would you return 202 Accepted?**

When the request has been accepted for asynchronous processing but the final result is not ready. Provide a way to check status when appropriate.

**Q. When would you return 409 Conflict?**

When the request conflicts with the current state, such as a duplicate business identifier, version conflict, or invalid state transition.

**Q. Should every exception become 500?**

No. Known validation, authentication, authorization, not-found, conflict, and dependency conditions should map to meaningful API responses. Unexpected failures should become 500 without exposing internal details.

### API Resource & URL Design

**Q. How should REST URLs be designed?**

Use nouns representing resources rather than verbs, for example /orders/{id} instead of /getOrder. Keep naming consistent, predictable, and aligned with domain concepts.

**Q. Should URLs use singular or plural nouns?**

Either convention can work, but consistency is essential. Plural collection resources such as /orders and /customers are common.

**Q. How would you design nested resources?**

Use nesting when the child has a strong lifecycle relationship with the parent, such as /customers/{customerId}/orders. Avoid excessive nesting that makes URLs difficult to use.

**Q. When should you avoid deep nesting?**

When a resource has an independent identity and lifecycle. Expose it directly and use query/filter parameters or relationships instead.

**Q. Path parameter vs query parameter?**

Use path parameters to identify a specific resource or hierarchy. Use query parameters for filtering, sorting, pagination, searching, and optional representation behavior.

**Q. How would you design filtering?**

Use query parameters such as status, category, date ranges, or other documented filters. Validate allowed fields/operators to prevent accidental expensive or unsafe queries.

**Q. How would you design sorting?**

Allow a controlled list of sortable fields and direction rather than accepting arbitrary expressions. Consider indexes and query performance.

**Q. How would you design pagination?**

Use page/size for simpler APIs or cursor/keyset pagination for large or frequently changing datasets. Return metadata or navigation information as appropriate.

**Q. Offset vs cursor pagination?**

Offset pagination is easy but can become expensive for deep pages and can shift under concurrent writes. Cursor/keyset pagination is usually more stable and efficient for large datasets.

**Q. How should API naming handle acronyms?**

Choose a consistent naming convention and avoid inconsistent casing. API naming is a contract, so changing it later can be expensive.

### ASP.NET Core REST API Architecture

**Q. How would you structure a production ASP.NET Core REST API?**

Separate API/transport concerns from application use cases, domain logic, and infrastructure. Use dependency injection, validation, centralized exception handling, authorization policies, observability, resilience, and clear contracts.

**Q. Controller vs Minimal API?**

Controllers provide a structured MVC-style approach with filters, conventions, and familiar organization. Minimal APIs can be concise and lightweight. Choose based on API size, team conventions, cross-cutting requirements, and maintainability.

**Q. How does dependency injection work in ASP.NET Core APIs?**

The framework builds an application service container and resolves registered dependencies. Lifetime choices include transient, scoped, and singleton; request-specific services are commonly scoped.

**Q. Why should controllers be thin?**

Controllers should translate HTTP requests into application operations and HTTP responses. Keeping business logic out of controllers improves testability, reuse, and separation of concerns.

**Q. Where should validation happen?**

Basic request/model validation can happen at the API boundary. Business invariants should also be enforced in application/domain layers so they cannot be bypassed by another entry point.

**Q. How do you implement global exception handling?**

Use centralized exception-handling middleware or built-in exception handling facilities. Map known exceptions to consistent problem responses, log unexpected failures, and avoid exposing stack traces.

**Q. What is ProblemDetails?**

Problem Details provides a standardized structure for HTTP API errors, commonly including type, title, status, detail, and instance. It helps clients consume errors consistently.

**Q. How do you handle API versioning in ASP.NET Core?**

Choose a strategy such as URL, query parameter, or header/media-type versioning, document it clearly, maintain backward compatibility where possible, and define a deprecation policy.

**Q. How do you return consistent API responses?**

Define stable response DTOs, consistent error contracts, pagination conventions, correlation IDs where useful, and explicit versioning. Avoid wrapping every response in unnecessary generic envelopes.

**Q. Why should DTOs be used instead of exposing EF entities?**

DTOs prevent persistence details from becoming API contracts, reduce accidental data exposure, allow independent evolution, and control serialization shape.

**Q. How do you prevent over-posting?**

Bind only allowed input fields using request DTOs rather than directly binding database entities. Validate authorization and business rules before applying changes.

**Q. How do you handle large responses?**

Use pagination, filtering, projections, compression where appropriate, streaming for suitable scenarios, and avoid loading unnecessary data into memory.

**Q. How do you implement API health checks?**

Expose liveness/readiness-style checks appropriate to the deployment platform. Avoid making liveness depend on every downstream dependency; otherwise a temporary dependency failure can cause unnecessary restarts.

### Authentication & Authorization

**Q. Authentication vs authorization?**

Authentication establishes who the caller is. Authorization determines what that authenticated identity is allowed to do.

**Q. How does JWT authentication work?**

The client presents a signed token containing claims. The API validates issuer, audience, signature, lifetime, and other required claims before constructing the user identity.

**Q. Should an API trust JWT claims blindly?**

No. Validate token integrity and claims, and enforce authorization against current business/resource rules. Do not treat arbitrary client-provided claims as trusted.

**Q. Role-based vs policy-based authorization?**

Role-based authorization checks broad roles. Policy-based authorization can combine roles, claims, scopes, resource attributes, and custom requirements, making it better for complex enterprise rules.

**Q. How do you implement resource-level authorization?**

After authenticating the caller, evaluate whether the caller can access the specific resource, often using ownership, tenant, role, or domain policy.

**Q. OAuth 2.0 vs OpenID Connect?**

OAuth 2.0 is an authorization framework for delegated access. OpenID Connect adds an identity layer on top of OAuth 2.0 for authentication.

**Q. How do you secure service-to-service APIs?**

Use strong service identity, OAuth/client credentials or workload identity as appropriate, least privilege, TLS, authorization policies, network controls, and auditing.

**Q. How should refresh tokens be handled?**

Use secure storage, rotation where appropriate, expiration/revocation strategies, and never expose them unnecessarily to downstream services.

**Q. How do you prevent token leakage?**

Use TLS, secure client storage, short lifetimes where appropriate, audience restrictions, log redaction, and never put access tokens in URLs.

### API Security — Product Company Scenarios

**Q. How do you protect a public API from abuse?**

Use authentication, authorization, rate limits, quotas, payload limits, input validation, WAF/API gateway controls, anomaly monitoring, and abuse detection.

**Q. What is rate limiting?**

Rate limiting restricts request volume for a defined identity, tenant, IP, API key, or resource. Algorithms include token bucket, leaky bucket, fixed window, and sliding window.

**Q. How would you implement distributed rate limiting?**

Store shared counters/state in a distributed system such as a suitable cache or gateway layer, choose a clear key/scope, handle clock and consistency issues, and ensure the limiter itself does not become a bottleneck.

**Q. How do you prevent SQL injection?**

Use parameterized queries/ORM parameters, avoid string concatenation, validate input, and use least-privilege database identities.

**Q. How do you prevent mass assignment vulnerabilities?**

Use explicit input DTOs and allow-list fields rather than binding arbitrary JSON properties to domain or persistence objects.

**Q. How do you prevent sensitive data exposure?**

Return only required fields, classify sensitive information, enforce authorization, encrypt in transit/at rest, redact logs, and avoid putting secrets or sensitive data in URLs.

**Q. How do you protect against replay attacks?**

Use TLS, short-lived credentials, timestamps/nonces where required, idempotency keys for sensitive operations, and server-side duplicate detection.

**Q. How do you secure file-upload APIs?**

Limit size/type, validate content rather than trusting extensions, scan files, isolate storage, avoid executing uploaded content, and process large files asynchronously.

**Q. How do you protect APIs against denial-of-service?**

Use edge/gateway rate limiting, quotas, WAF protections, payload limits, autoscaling, caching, backpressure, and resource isolation.

**Q. What is CORS and what is the common mistake?**

CORS controls browser cross-origin access. A common mistake is allowing broad origins or credentials without understanding the security implications. Configure explicit trusted origins.

**Q. Should internal APIs also be secured?**

Yes. Internal network location is not a sufficient security boundary. Use identity, authorization, encryption, and least privilege.

### API Performance & Scalability

**Q. How do you optimize a slow REST API?**

Measure first using distributed tracing and dependency metrics. Then optimize the actual bottleneck: database queries, remote calls, serialization, allocations, locks, network payloads, or application code.

**Q. What causes high API latency?**

Slow databases, downstream services, network issues, excessive synchronous calls, thread/resource exhaustion, large payloads, cold starts, inefficient serialization, and retry amplification are common causes.

**Q. How do you improve API throughput?**

Use asynchronous I/O, horizontal scaling, caching, efficient queries, connection pooling, batching where appropriate, smaller payloads, queue-based decoupling, and controlled concurrency.

**Q. How do you cache a REST API?**

Define cacheable resources, TTL/freshness, cache keys, invalidation, authorization scope, and behavior when cache is unavailable. Use HTTP caching semantics or server-side/distributed caching where appropriate.

**Q. What is cache invalidation challenge?**

Cached data can become stale after writes. Strategies include TTL, explicit invalidation, versioned keys, event-driven invalidation, or avoiding caching highly volatile data.

**Q. How do you prevent cache stampede?**

Use request coalescing/single-flight, jittered expiration, refresh-ahead, or controlled locking so many requests do not regenerate the same value simultaneously.

**Q. How do you handle traffic spikes?**

Use rate limits, queues, caching, autoscaling, load balancing, admission control, and graceful degradation. Protect critical dependencies rather than simply scaling everything.

**Q. How do you handle a slow downstream dependency?**

Set timeouts, bounded retries with exponential backoff/jitter, circuit breakers, bulkheads, fallbacks where valid, and asynchronous processing where possible.

**Q. What is backpressure?**

Backpressure prevents producers from overwhelming consumers by limiting concurrency, queue size, or ingestion rate. It is critical for protecting system stability.

**Q. How do you scale a stateless REST API?**

Run multiple instances behind a load balancer, externalize session/state, use distributed caches where needed, and ensure dependencies can scale independently.

**Q. How do you optimize JSON serialization?**

Return only necessary fields, use appropriate serializer configuration, avoid huge object graphs, stream suitable large responses, and profile allocations and CPU before optimizing.

### REST API Reliability & Resilience

**Q. What is a timeout and why is it mandatory?**

A timeout bounds how long an API waits for a dependency. Without timeouts, blocked requests can consume threads/connections and cause cascading failures.

**Q. When should you retry an API call?**

Only for transient failures and operations that are safe to retry or protected by idempotency. Use bounded exponential backoff and jitter.

**Q. Why can retries make an outage worse?**

Many clients retry simultaneously, increasing load on an already failing dependency. This retry storm can create cascading failure.

**Q. What is a circuit breaker?**

It temporarily stops calls to a failing dependency after a threshold is reached, allowing recovery and protecting resources.

**Q. What is a bulkhead?**

Bulkheading isolates resources or workloads so failure in one area does not consume all capacity. Examples include separate connection/concurrency limits per dependency.

**Q. How do you design graceful degradation?**

Identify noncritical features and return cached, partial, delayed, or reduced functionality while preserving the core user journey.

**Q. How do you handle partial failures?**

Model intermediate states explicitly, use asynchronous workflows, retries/compensation, and expose accurate status rather than pretending the whole transaction succeeded.

**Q. How do you design an idempotent POST?**

Require or generate an idempotency key, persist the request/result state, enforce uniqueness, and return the same logical result when a duplicate request arrives.

**Q. How do you handle dependency failures without exposing internal details?**

Map dependency failures to stable API errors, log detailed internal diagnostics, return correlation information, and avoid leaking stack traces or provider details.

### API Design — Advanced Questions

**Q. What is optimistic concurrency in REST APIs?**

The client sends a version or ETag representing the state it read. The server rejects updates when the resource has changed since that version, preventing lost updates.

**Q. How do ETags help APIs?**

ETags identify a representation version. Clients can use If-Match or If-None-Match for conditional updates or caching, reducing lost updates and unnecessary transfers.

**Q. What is If-Match?**

It makes a request conditional on the resource matching a specified ETag. If the version changed, the server can reject the update, commonly with 412 Precondition Failed.

**Q. How do you prevent lost updates?**

Use optimistic concurrency such as row versions/ETags, or pessimistic locking where justified. Return conflict/precondition failures clearly to clients.

**Q. How do you design bulk APIs?**

Define clear limits, partial-success semantics, idempotency, validation behavior, asynchronous processing for large jobs, and per-item result reporting.

**Q. When should an API operation become asynchronous?**

When processing is long-running, resource-intensive, externally dependent, or not appropriate for an HTTP request timeout. Return 202 and expose status when needed.

**Q. How do you design asynchronous REST APIs?**

Accept the command, persist job state, enqueue work, return 202 with a status reference, process asynchronously, and expose final state/results. Make retries and duplicate submissions safe.

**Q. What is content negotiation?**

It allows clients and servers to agree on representation formats using HTTP headers such as Accept and Content-Type.

**Q. What is the difference between Accept and Content-Type?**

Accept describes response formats the client can handle. Content-Type describes the format of the request or response body being sent.

**Q. How do you make APIs backward compatible?**

Prefer additive changes, preserve existing semantics, avoid removing/renaming fields abruptly, tolerate unknown response fields in clients, version breaking changes, and communicate deprecation.

**Q. Should an API return database IDs directly?**

It depends on the contract. Expose stable resource identifiers appropriate to clients; avoid leaking internal implementation details when those IDs have security or evolution concerns.

### API Versioning & Contract Management

**Q. Why is API versioning needed?**

APIs are long-lived contracts. Versioning provides a controlled way to introduce breaking changes while existing clients continue to work.

**Q. URL vs header versioning?**

URL versioning is highly visible and easy to route/document. Header/media-type versioning keeps URLs stable but can be less obvious. Choose one consistent strategy based on client ecosystem.

**Q. How do you deprecate an API version?**

Announce the timeline, document replacements, monitor usage, provide migration guidance, and remove the old version only after agreed compatibility and support periods.

**Q. What is contract testing?**

Testing verifies that provider and consumer assumptions about an API remain compatible. It is particularly valuable when multiple teams deploy independently.

**Q. How do you handle unknown fields?**

Clients should generally tolerate additional response fields. Servers should reject unknown request fields only when there is a strong reason; otherwise compatibility can suffer.

**Q. What is backward-compatible schema evolution?**

Adding optional response fields is usually safer than removing or changing existing fields. Request changes should preserve old valid requests whenever possible.

**Q. How do you document REST APIs?**

Use an API specification such as OpenAPI, include examples, authentication, errors, pagination, limits, versioning, and behavioral semantics. Keep documentation close to the actual implementation and test where possible.

### Observability & Troubleshooting

**Q. What should you log for a REST API request?**

Correlation/request ID, endpoint, status, duration, relevant business identifiers, dependency outcomes, and safe diagnostic context. Never log secrets or sensitive payloads unnecessarily.

**Q. What is distributed tracing?**

It follows a request across services and dependencies using trace/span context, helping identify where latency or failure occurs.

**Q. What are the most important API metrics?**

Request rate, error rate, latency percentiles such as p50/p95/p99, saturation, dependency latency, throughput, retry rate, timeout rate, and business success metrics.

**Q. Why are p95 and p99 more useful than average latency?**

Average latency can hide tail behavior. Percentiles reveal the experience of slower requests that may affect customers and capacity.

**Q. How do you troubleshoot intermittent 500 errors?**

Correlate traces/logs, identify affected instances and dependencies, compare deployment/configuration changes, inspect exception types and resource saturation, and reproduce with representative traffic.

**Q. How do you troubleshoot intermittent 429 responses?**

Check which rate limit is being hit, the scope/key, traffic distribution, burst behavior, gateway policies, and whether legitimate clients need different quotas.

**Q. How do you diagnose a memory leak in an API?**

Compare memory/GC trends, capture dumps, inspect retained object graphs, caches, static collections, event subscriptions, and large allocations under sustained load.

**Q. How do you identify an N+1 query problem?**

Trace database calls per request and inspect generated SQL. If one API request triggers hundreds of similar queries, use projection, eager loading where appropriate, batching, or a better read model.

**Q. How do you detect retry amplification?**

Monitor retry count, dependency request volume, timeout rate, and circuit-breaker state. A spike in downstream traffic during failures is a strong warning sign.

### REST API Testing

**Q. What should you unit test in a REST API?**

Business/application logic, validation, mapping, authorization decisions, error mapping, and orchestration behavior. Avoid testing framework behavior that integration tests cover better.

**Q. What should you integration test?**

Routing, serialization, authentication/authorization integration, database behavior, middleware, filters, and actual dependency interactions where valuable.

**Q. What is contract testing?**

Verifying that an API provider and its consumers agree on request/response contracts, reducing integration surprises between independently deployed systems.

**Q. How do you test API idempotency?**

Send the same request multiple times with the same idempotency key and verify one logical side effect and consistent results.

**Q. How do you test concurrency?**

Send competing updates against the same resource and verify optimistic/pessimistic concurrency rules, conflicts, and final state.

**Q. How do you test rate limiting?**

Generate requests above the configured threshold and verify 429 behavior, headers, recovery, scope, and that independent clients/tenants are handled correctly.

**Q. How do you test resilience?**

Simulate timeouts, 5xx responses, slow dependencies, connection failures, and partial failures. Verify bounded retries, circuit breakers, fallback behavior, and correct client responses.

**Q. How do you performance-test an API?**

Use realistic payloads and traffic patterns, measure throughput and p95/p99 latency, include dependency behavior, test warm/cold conditions where relevant, and monitor resource saturation.

**Q. What negative test cases are important?**

Malformed JSON, missing fields, invalid types, unauthorized access, forbidden resources, missing IDs, duplicates, concurrency conflicts, oversized payloads, rate limits, and dependency failures.

### REST API + Database / EF Core Scenarios

**Q. Should an API expose database CRUD directly?**

Not necessarily. A simple CRUD API may be appropriate for simple domains, but business-heavy systems should expose meaningful use cases and domain rules rather than mirroring tables.

**Q. How do you avoid N+1 queries in EF Core APIs?**

Project required fields, use suitable Include/explicit loading carefully, batch queries where possible, and inspect generated SQL and query count.

**Q. How do you handle transactions in an API?**

Keep transactions within a single data boundary when possible. Keep them short and avoid holding database transactions while waiting on remote services.

**Q. Should you call an external service inside a database transaction?**

Usually avoid it because the external call can be slow or fail while holding database locks. Persist state and use asynchronous processing/Saga patterns when the workflow spans systems.

**Q. How do you handle optimistic concurrency with EF Core?**

Use a concurrency token such as a row version or configured concurrency property. Detect conflicts and return an appropriate response such as 409 or 412 depending on API semantics.

**Q. How do you paginate EF Core results efficiently?**

Apply filtering and ordering before pagination, project only required columns, use indexes aligned with the query, and prefer keyset pagination for large/deep datasets.

**Q. How do you prevent connection pool exhaustion?**

Use async database APIs, dispose contexts/connections correctly, avoid long-running queries/transactions, control concurrency, and monitor pool utilization.

### Principal-Level REST API Architecture Scenarios

**Q. Design a REST API platform for 10 million users.**

Use an API gateway/edge layer, stateless ASP.NET Core services, horizontal scaling, caching, optimized data stores, asynchronous processing, rate limits, authorization, distributed tracing, and clear API contracts. Identify hot paths and design for failure rather than simply adding instances.

**Q. Design a highly available order API.**

Use redundant API instances, durable order state, idempotency, database concurrency controls, Outbox events, asynchronous downstream processing, resilient payment/inventory integrations, and observability. Define RPO/RTO and business SLOs.

**Q. An API has p99 latency of 4 seconds while p50 is 150 ms. What does that tell you?**

The tail is unhealthy even though the median is good. Investigate slow dependencies, lock contention, database outliers, GC/resource pressure, retries, noisy neighbors, and specific request shapes.

**Q. Your API is healthy but customers see intermittent failures. How do you approach it?**

Correlate customer requests using trace IDs, compare affected instances/regions/tenants, inspect dependency and network failures, look at p99/error distributions, and identify whether a small subset of requests or infrastructure paths is failing.

**Q. A downstream payment provider is slow. How do you protect your API?**

Use strict timeouts, circuit breakers, bounded retries only when safe, bulkheads, asynchronous payment state where appropriate, idempotency, and clear pending status instead of keeping requests open indefinitely.

**Q. A client accidentally sends the same POST 10 times. How do you prevent 10 orders?**

Require an idempotency key or derive a safe request identity where appropriate, enforce uniqueness in persistence, store the resulting order/response, and make downstream operations idempotent.

**Q. How would you design API rate limits for a multi-tenant SaaS product?**

Combine global protection with tenant/user/application quotas. Use a distributed limiter or gateway, define burst and sustained limits, return 429 with useful retry information, and monitor noisy tenants.

**Q. How do you migrate a monolithic API to microservices?**

Identify bounded contexts, introduce a facade/API gateway, extract one capability at a time, use events for decoupling, migrate data ownership carefully, maintain compatibility, and retire old endpoints incrementally.

**Q. How would you design a zero-downtime API deployment?**

Use rolling/blue-green/canary deployment, health checks, backward-compatible contracts, expand/contract database migrations, connection draining, automated rollback, and telemetry-based release gates.

**Q. How do you design an API that can evolve for 5+ years?**

Keep contracts explicit and backward-compatible, use semantic domain boundaries, version breaking changes, document deprecations, avoid leaking infrastructure models, maintain contract tests, and treat observability/security as first-class concerns.

**Q. What would you do if an API becomes a bottleneck for the whole platform?**

Profile it end-to-end, identify the actual bottleneck, cache/read-optimize hot paths, decouple long-running work, split independently scalable capabilities, and protect dependencies. Do not blindly add microservices.

**Q. How would you design an API for a flash sale?**

Protect the edge with rate limiting and caching, precompute/read-optimize product data, queue noncritical work, reserve inventory atomically, enforce admission control, and degrade nonessential features while protecting checkout.

**Q. How would you secure a REST API handling sensitive enterprise data?**

Strong identity, resource-level authorization, tenant isolation, least privilege, encryption, input validation, secure headers/gateway controls, audit logs, data minimization, and strict logging/redaction.

**Q. How would you design a REST API for asynchronous report generation?**

POST a report request, persist job state, return 202 with a status resource, process through a queue/worker, store the generated artifact, expose status/result endpoints, and make request submission idempotent.

**Q. What makes a REST API production-grade?**

Correct HTTP semantics, clear resource design, validation, security, consistent errors, idempotency, versioning, resilience, scalability, observability, automated testing, documentation, and a clear evolution/deprecation strategy.

### Rapid Revision — Top 40

**Q. REST?**

Architectural style for resource-oriented network applications.

**Q. Stateless?**

Every request contains the information needed to process it.

**Q. Resource?**

A domain object exposed through an API.

**Q. GET?**

Retrieve a representation.

**Q. POST?**

Create or trigger a non-idempotent operation in common designs.

**Q. PUT?**

Replace/create at a known resource URI; idempotent.

**Q. PATCH?**

Partially modify a resource.

**Q. DELETE?**

Remove a resource; idempotent semantics.

**Q. 201?**

Resource successfully created.

**Q. 202?**

Accepted for asynchronous processing.

**Q. 204?**

Success with no response body.

**Q. 400?**

Malformed/invalid request.

**Q. 401?**

Missing or invalid authentication.

**Q. 403?**

Authenticated but not authorized.

**Q. 404?**

Resource not found.

**Q. 409?**

State/resource conflict.

**Q. 412?**

Precondition failed.

**Q. 422?**

Semantically invalid request when using that convention.

**Q. 429?**

Rate limit exceeded.

**Q. 500?**

Unexpected server-side failure.

**Q. Idempotency?**

Repeating an operation has the same intended effect.

**Q. Safe method?**

Expected not to change server state.

**Q. JWT?**

Signed token carrying claims used for authentication/authorization.

**Q. OAuth?**

Authorization framework for delegated access.

**Q. CORS?**

Browser cross-origin access control.

**Q. Rate limiting?**

Restricting request volume.

**Q. Pagination?**

Returning large collections in manageable portions.

**Q. Cursor pagination?**

Stable pagination based on a continuation key/token.

**Q. ETag?**

Identifier for a resource representation version.

**Q. Optimistic concurrency?**

Detect changes using a version/token instead of locking.

**Q. ProblemDetails?**

Standardized structure for HTTP API errors.

**Q. DTO?**

API contract model independent of persistence/domain entities.

**Q. API Gateway?**

Central entry point for routing, security, limits, telemetry and policy.

**Q. Circuit breaker?**

Stops calls to a failing dependency temporarily.

**Q. Bulkhead?**

Isolates resources to limit failure blast radius.

**Q. Timeout?**

Bounds dependency/request waiting time.

**Q. Retry with jitter?**

Bounded retry using randomized delay to avoid synchronized retries.

**Q. Contract testing?**

Verifies producer/consumer API compatibility.

**Q. p95/p99?**

Tail-latency percentiles.

**Q. Production-grade API?**

Secure, reliable, observable, scalable, testable, documented and evolvable.
