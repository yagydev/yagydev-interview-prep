---
title: Q&A: Design patterns for AI and Solution Architects
group: Core .NET, cloud and architecture (Q&A)
summary: Architect-level pattern answers: when to use them, trade-offs, failure modes, .NET examples, and applications in distributed and GenAI systems.
---

A practical guide to explaining patterns as an AI Architect or Solution Architect. Start with the business or quality-attribute pressure, name the pattern only when it fits, then explain its operating cost and failure modes. The examples use familiar .NET and distributed-system designs; the same reasoning applies across platforms.

### How an Architect Should Answer a Pattern Question

**Q. What is a strong structure for answering a design-pattern question?**

I use five steps: state the problem and the change or failure pressure; explain the pattern in one sentence; place it at the right boundary; describe one concrete flow; then name the trade-off and the condition that would make me choose a simpler design. For example: “Our payment providers vary by market, so I would put a Strategy behind a payment port and select it from trusted transaction context. That isolates provider rules and makes them testable. I would not create a plugin framework unless providers really need independent deployment.”

**Q. What does an architect add beyond a textbook definition?**

An architect connects the pattern to requirements and operations: who owns the boundary, what data crosses it, what happens on timeout or duplicate delivery, how it is secured and observed, and how the choice affects deployment and cost. A pattern is a design tool, not evidence that the system is well designed.

**Q. How do you choose between a pattern and a simpler implementation?**

I look for a real source of variation, repeated complexity, or a quality attribute that needs protection. I compare the cost of indirection and operations with the cost of the problem today, then keep the abstraction at the narrowest stable boundary. If the behavior has one implementation and no credible change pressure, a direct function or class is often clearer.

### Patterns at Service and System Boundaries

**Q. How do Ports and Adapters (Hexagonal Architecture) and Adapter differ?**

The GoF Adapter translates one interface to another. Ports and Adapters is a broader architecture: the application defines ports for capabilities it needs, and adapters connect those ports to HTTP, a database, a queue, or a vendor SDK. I use it to keep domain decisions independent of infrastructure. It adds value when we need replaceable integrations or isolated tests; it can become ceremony if every trivial class gets an interface.

**Q. When would you use CQRS, and what does it cost?**

CQRS separates a model used to change state from one used to answer queries. I consider it when write rules and read needs differ materially, such as a transactional loan application with multiple purpose-built views. Separate models do not require separate databases. If the read model is updated asynchronously, the product must tolerate or explain staleness, and the team must own projection rebuilds and monitoring. For ordinary CRUD, one model is usually cheaper.

**Q. What problem does the Outbox pattern solve?**

It closes the dual-write gap between committing business data and publishing an event. In one local database transaction, the service stores both the state change and an outbox record; a publisher later delivers the event. Delivery is generally at least once, so consumers must be idempotent, and the outbox needs retry, alerting, retention, and cleanup. It avoids pretending a database commit and broker publish are one atomic action.

**Q. When is Saga a good fit, and when is it not?**

A Saga coordinates a business process spanning services through local transactions and compensating actions. I would use one for a long-running order flow involving reservation, payment, and fulfillment, where a single distributed transaction is impractical. Compensation is a new business action, not a time machine: a refund cannot erase that a customer saw a charge. Define timeouts, duplicate handling, terminal states, manual recovery, and an audit trail. A single database transaction is simpler when one service owns the whole operation.

**Q. How do you explain event-driven architecture without treating every message as an event?**

A command asks an owner to do something; an event states an immutable fact that has already happened. Events let consumers react without a direct synchronous dependency, but they introduce eventual consistency, schema evolution, duplicate delivery, ordering questions, and harder tracing. I publish domain-relevant facts with clear ownership and versioning, and use a command/API when the caller needs an immediate decision or rejection.

**Q. Where do Retry, Circuit Breaker, and Bulkhead fit?**

They address different failure modes. Retry handles transient failures, with bounded attempts, backoff, jitter, and only for operations safe to repeat. A Circuit Breaker stops calls to a dependency that is persistently failing, allowing recovery and protecting capacity. A Bulkhead limits how much one dependency or workload can consume. These controls need timeouts and telemetry; retries can amplify an outage, and a circuit breaker is not a substitute for a fallback or a recovery plan.

**Q. How do you apply Idempotency to an API or message consumer?**

Give each logical operation a stable idempotency key and persist its outcome with the operation under a uniqueness constraint or equivalent atomic mechanism. A repeat returns the original result or safely resumes processing rather than creating a second payment or shipment. Define the key scope and retention period, and distinguish a retry of the same intent from a genuinely new request. “Exactly once” across independent systems is not something I assume; I design for at-least-once delivery and idempotent effects.

**Q. What is the Strangler pattern, and how would you use it in modernization?**

The Strangler pattern moves capability from a legacy system to a new one in slices. A routing boundary sends selected requests to the new implementation while the old system remains available for other flows. I start with a low-risk, well-understood capability, define data ownership and reconciliation, and use traffic and correctness measures before shifting more load. The routing layer, dual behavior, and data migration add temporary complexity, so every slice needs a retirement condition for the old path.

### Patterns for AI and GenAI Systems

**Q. Which design patterns are useful in a Retrieval-Augmented Generation (RAG) system?**

I treat RAG as a pipeline with explicit stages: ingest and version source documents, retrieve candidate evidence, optionally rerank, assemble a bounded prompt, generate, and validate the answer. Pipeline and Strategy ideas help isolate replaceable retrieval or ranking policies; Adapter isolates model and vector-store vendors. The core architecture concerns are freshness, access control at retrieval time, traceable citations, evaluation, latency, and cost. A pattern cannot compensate for poor source quality or an evaluation set that misses real user questions.

**Q. When would you use a Router pattern for model or tool selection?**

A router selects a model, retrieval path, or tool based on a defined request class, policy, or confidence signal. I would route simple extraction to a cheaper path and high-risk or ambiguous work to a stronger model or human review, provided evaluation shows the routing decision is reliable. Keep routing rules observable and versioned, set a safe fallback, and measure end-to-end quality and cost. An LLM deciding its own route is still a probabilistic component; authorization must remain in deterministic policy enforcement.

**Q. How do you design tool use in an AI agent safely?**

Expose narrow, typed tools with explicit authorization, input validation, timeouts, and bounded side effects. Separate proposing an action from committing it: read-only retrieval may be automatic, while payments, account changes, or external communication require policy checks and often user confirmation. Record the principal, tool, arguments, result, and correlation ID with sensitive values protected. The model is an untrusted planner, not an authorization boundary.

**Q. Where do Guardrails belong in an AI architecture?**

Guardrails are layered controls, not a single prompt instruction. Enforce identity and data access before retrieval, validate tool arguments and business invariants before execution, constrain and inspect model output where appropriate, and keep high-impact decisions behind deterministic rules or human approval. Monitor false blocks and missed violations as well as model quality. Input/output filters alone cannot reliably prevent prompt injection or make an unauthorized action safe.

**Q. How would you apply Strategy and Adapter to a multi-model AI platform?**

An Adapter maps each provider's API, errors, token usage, and streaming behavior into an internal model contract. A Strategy can choose among approved models based on task, latency, quality, residency, and cost constraints. I keep provider-specific features available where needed rather than flattening the contract until it fits nobody. Model selection should be grounded in evaluations and policy, with explicit fallbacks and per-model telemetry; changing providers does not guarantee equivalent behavior.

**Q. What does a useful evaluation pattern look like for an AI feature?**

I use a repeatable evaluation pipeline over representative, versioned examples, with measures matched to the task: factual support and citation correctness for RAG, task success and tool correctness for agents, plus latency and cost. Combine automated checks with expert review for consequential use cases, and compare releases against a baseline before rollout. Offline scores are a release signal, not proof of production safety, so monitor live quality indicators and provide rollback or a kill switch.

**Q. How do you control an agent workflow that can take multiple steps?**

Model the workflow as an explicit state machine or durable orchestration when steps need retries, timeouts, approvals, or recovery. Persist state and correlate tool calls so a process can resume without repeating side effects. Set limits on steps, elapsed time, tokens, and spend; make terminal and human-intervention states visible. A free-form agent loop may suit bounded exploration, but it is a poor substitute for deterministic workflow control in a regulated or high-impact process.

### Architect Scenario Answers

**Q. A team proposes microservices because each module should use a different pattern. What do you ask?**

I ask which independently changing business capabilities, scaling needs, data ownership boundaries, or team release constraints justify separate services. Pattern choice inside a module is not enough: a modular monolith can use Strategy, Adapter, and clear ports while keeping local calls and transactions. I would first establish boundaries and ownership, then split where independent deployment has measurable value and the organization can support observability, on-call, and distributed data flows.

**Q. How do you design a payment integration that must support several providers?**

I define a payment capability around business operations, adapt each provider behind that boundary, and select a provider through explicit routing policy. The workflow uses idempotency keys, bounded timeouts, reconciliation for uncertain outcomes, and an auditable state machine. Retries depend on provider semantics; after a timeout, I must determine whether the provider acted before issuing another charge. I would not let provider DTOs or SDK exceptions leak into the domain.

**Q. How do you modernize a legacy application while protecting business continuity?**

I first map critical journeys, data ownership, dependencies, and current behavior. I add characterization tests and operational measurements, then extract one bounded capability behind a stable interface or routing seam. Migrate incrementally using the Strangler approach, compare results where safe, and make rollback and reconciliation explicit. I avoid a large rewrite until the business can tolerate the delivery risk and the target design has been validated in production-sized slices.

**Q. How do you present trade-offs when the interviewer asks “Which pattern would you use?”**

I make the assumptions explicit, select the smallest fitting design, and explain the cost it introduces. For example: “If this is a single deployment with one stable pricing rule, I would keep it simple. If pricing varies by market and changes independently, I would use Strategy behind a domain boundary. I would test each policy and measure selection outcomes; I would avoid a runtime plugin system unless independent installation is a requirement.” That answer shows the decision process, not just pattern recall.

### Design Patterns Fundamentals

**Q. What is a design pattern?**

A design pattern is a reusable, proven approach to a recurring software design problem. It is not a copy-paste implementation; it describes a design structure and the trade-offs involved.

**Q. Why are design patterns important?**

They provide a common vocabulary, encourage proven designs, improve maintainability, and help developers reason about coupling, extensibility, object creation, and collaboration.

**Q. What are the main categories of GoF patterns?**

Creational patterns deal with object creation, structural patterns deal with composition and relationships, and behavioral patterns deal with communication and responsibilities.

**Q. What are the 23 Gang of Four patterns?**

Creational: Abstract Factory, Builder, Factory Method, Prototype, Singleton. Structural: Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy. Behavioral: Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method, Visitor.

**Q. Are design patterns mandatory?**

No. A pattern should be used when it solves a real design problem. Applying patterns mechanically can produce over-engineered code.

**Q. Pattern vs architecture?**

A design pattern solves a focused design problem at the class/object level or a bounded collaboration. Architecture defines broader system structure, boundaries, deployment, data flow, and operational concerns.

**Q. What is the difference between a pattern and an anti-pattern?**

A pattern is a generally effective reusable solution. An anti-pattern is a commonly recurring approach that tends to create problems in a given context.

### Creational Patterns

**Q. What is the Factory Method pattern?**

It defines a method for creating objects while allowing subclasses or implementations to determine which concrete type is created. It separates object creation from the code that uses the product.

**Q. Factory Method vs Simple Factory?**

A Simple Factory is usually a convenience class or method that selects a concrete type. Factory Method is a GoF pattern where creation is delegated through an overridable or polymorphic creation method.

**Q. What is Abstract Factory?**

It provides an interface for creating families of related objects without specifying their concrete classes.

**Q. Abstract Factory example in .NET?**

A UI abstraction could create related Button, TextBox, and Dialog objects for different platforms or themes while ensuring compatible families are used together.

**Q. Factory Method vs Abstract Factory?**

Factory Method typically creates one product through a polymorphic creation method. Abstract Factory creates multiple related products that belong to a compatible family.

**Q. What is Builder pattern?**

Builder separates the construction of a complex object from its representation, allowing the same construction process to create different representations.

**Q. When would you use Builder?**

When an object has many optional parameters, complex construction steps, or multiple valid representations. It can improve readability compared with large constructors.

**Q. What is Prototype pattern?**

Prototype creates new objects by copying an existing object rather than constructing a new one from scratch.

**Q. Shallow copy vs deep copy?**

A shallow copy copies the object's immediate fields, so referenced objects may remain shared. A deep copy also creates independent copies of nested mutable objects.

**Q. What is Singleton?**

Singleton restricts a type to one instance and provides a shared access point. It should be used carefully because global mutable state and hidden dependencies can hurt testability and maintainability.

**Q. Is Singleton thread-safe in C#?**

A carefully implemented static initialization approach is thread-safe because the CLR guarantees type initialization semantics. Modern C# often uses static readonly initialization or a Lazy where appropriate.

### Structural Patterns

**Q. What is Adapter pattern?**

Adapter converts one interface into another interface expected by the client, allowing incompatible components to work together.

**Q. Real-world .NET Adapter example?**

Wrap a third-party payment SDK behind an application-specific IPaymentGateway so the rest of the application is independent of the vendor's API.

**Q. What is Decorator pattern?**

Decorator dynamically adds responsibilities or behavior to an object while preserving its interface.

**Q. Decorator vs inheritance?**

Decorator uses composition and can combine behaviors dynamically. Inheritance creates a fixed type hierarchy and is often less flexible for independently combinable features.

**Q. Where is Decorator used in .NET?**

ASP.NET Core middleware and many stream abstractions demonstrate wrapping/composition concepts. Logging, caching, authorization, and retry behaviors can also be implemented using decorator-style designs.

**Q. What is Facade pattern?**

Facade provides a simplified interface over a complex subsystem, reducing the amount of subsystem knowledge required by clients.

**Q. Facade vs Adapter?**

Adapter changes an existing interface to match what a client expects. Facade simplifies access to a subsystem without necessarily changing the subsystem's interfaces.

**Q. What is Proxy pattern?**

Proxy provides a substitute or intermediary for another object, often to control access, add behavior, defer creation, or communicate remotely.

**Q. Common Proxy examples?**

Lazy loading, remote proxies, access-control proxies, caching proxies, and interception mechanisms are common examples.

**Q. What is Composite pattern?**

Composite lets clients treat individual objects and groups of objects uniformly by representing part-whole hierarchies.

**Q. What is Bridge pattern?**

Bridge separates an abstraction from its implementation so both can vary independently.

**Q. What is Flyweight?**

Flyweight shares intrinsic, reusable state among many objects to reduce memory usage. Context-specific extrinsic state remains outside the shared object.

### Behavioral Patterns

**Q. What is Strategy pattern?**

Strategy encapsulates interchangeable algorithms behind a common abstraction so the algorithm can be selected or changed without modifying the client.

**Q. Give a Strategy example.**

A pricing service can use different IPricingStrategy implementations for regular, premium, and promotional customers.

**Q. Strategy vs State?**

Strategy selects an algorithm that can vary independently. State changes an object's behavior as its internal state changes, often making transitions part of the model.

**Q. What is Observer pattern?**

Observer establishes a one-to-many relationship where changes in one object notify subscribed observers.

**Q. Where is Observer used?**

Events, UI notifications, domain events, and publish/subscribe mechanisms commonly use Observer concepts.

**Q. What is Command pattern?**

Command encapsulates a request as an object, allowing requests to be queued, logged, retried, scheduled, or undone.

**Q. Command vs Strategy?**

Strategy encapsulates how something is done—an algorithm. Command encapsulates a request or action—what should be done.

**Q. What is Chain of Responsibility?**

It passes a request through a chain of handlers until one or more handlers process it. Each handler can decide whether to handle or forward the request.

**Q. ASP.NET Core middleware and Chain of Responsibility?**

Middleware forms a processing pipeline where each component can process a request, call the next component, and process the response on the way back.

**Q. What is Template Method?**

A base class defines the skeleton of an algorithm while allowing subclasses to override specific steps.

**Q. Template Method vs Strategy?**

Template Method uses inheritance to vary selected steps. Strategy uses composition to replace the algorithm or policy.

**Q. What is Mediator?**

Mediator centralizes communication between collaborating objects to reduce direct dependencies among them.

**Q. What is State pattern?**

State encapsulates state-specific behavior so an object's behavior can change when its internal state changes.

**Q. What is Iterator?**

Iterator provides sequential access to elements of a collection without exposing its underlying representation. IEnumerable and IEnumerator embody this concept in .NET.

**Q. What is Visitor?**

Visitor separates operations from object structures, allowing new operations to be added without modifying every element type. It is useful in some stable object structures but can add complexity.

### Most Asked Pattern Comparisons

**Q. Factory vs Builder?**

Factory focuses on selecting or creating the appropriate object. Builder focuses on constructing a complex object step by step.

**Q. Factory vs Dependency Injection?**

A factory explicitly controls object creation or selection. DI delegates dependency composition to a container or composition root. A factory may still be useful when creation requires runtime business decisions.

**Q. Strategy vs Factory?**

Strategy chooses or encapsulates behavior. Factory creates objects. They are often used together: a factory can select the appropriate strategy.

**Q. Decorator vs Proxy?**

Decorator generally adds responsibilities while preserving the same abstraction. Proxy controls or mediates access and may add concerns such as lazy loading, authorization, remote access, or caching.

**Q. Adapter vs Facade?**

Adapter makes one interface compatible with another. Facade provides a simpler interface over a complex subsystem.

**Q. Observer vs Mediator?**

Observer distributes notifications from a publisher to subscribers. Mediator centralizes communication among multiple collaborating components.

**Q. Abstract Factory vs Factory Method?**

Abstract Factory creates families of related products. Factory Method delegates creation of a product through a polymorphic method.

**Q. Inheritance vs Composition?**

Inheritance reuses behavior through an 'is-a' relationship. Composition builds behavior by combining objects and usually provides more flexibility and lower coupling.

### Design Patterns in C# / .NET

**Q. How does Dependency Injection relate to design patterns?**

DI is a technique and architectural practice for supplying dependencies. It commonly works with Strategy, Factory, Decorator, and other patterns by wiring implementations at the composition root.

**Q. How would you implement Strategy with ASP.NET Core DI?**

Define an interface such as IPaymentStrategy, create multiple implementations, register them with DI, and select the required implementation using a keyed service, factory, or strategy resolver when runtime selection is needed.

**Q. How can Decorator be used for logging?**

Wrap a service implementation with a decorator that logs before/after execution and delegates the actual operation to the wrapped service.

**Q. How would you implement a Factory in C#?**

Define a product abstraction and concrete implementations, then create a factory method/class that selects and returns the appropriate implementation based on input or configuration.

**Q. Can a factory become an anti-pattern?**

Yes. A factory containing a huge switch with dozens of concrete types can become a maintenance bottleneck. Move behavior into strategies or use DI-based registration when appropriate.

**Q. Where do you see Singleton in .NET?**

Framework-managed services can have singleton lifetimes, but lifetime management by a DI container is not identical to manually implementing the Singleton pattern.

**Q. Where is Observer represented in C#?**

The event/delegate model is a direct language-supported mechanism for publisher/subscriber notifications.

**Q. Where is Iterator represented in C#?**

IEnumerable and IEnumerator provide standard iteration abstractions used by foreach and LINQ.

### Scenario-Based Interview Questions

**Q. Design a payment system using design patterns.**

Use Strategy for payment algorithms/providers, Factory for runtime provider selection when needed, Adapter around third-party SDKs, Decorator for logging/retry/metrics where appropriate, and Facade to expose a simpler payment application service.

**Q. Design a notification system.**

Use Strategy for channel-specific sending, Factory or DI for selecting a channel, Adapter for external notification providers, and Observer/events for notification triggers where appropriate.

**Q. Design an e-commerce checkout workflow.**

Use Facade for a simple checkout API, Strategy for pricing/discount/shipping policies, Adapter for external payment/shipping APIs, Decorator for cross-cutting concerns, and Command or messaging when actions need queuing/retry.

**Q. An application has a giant switch based on customer type. What would you do?**

Identify whether the switch represents varying behavior. If so, move each behavior into a Strategy implementation and select it through DI/factory. Keep selection logic separate from business behavior.

**Q. A third-party API is used throughout the application. How would you refactor it?**

Introduce an application-facing interface, wrap the vendor SDK in an Adapter, keep vendor-specific models at the boundary, and inject the abstraction into consumers.

**Q. A service has repeated logging, caching, and authorization code. What pattern could help?**

Decorator or middleware/interceptor-style mechanisms can centralize cross-cutting behavior, depending on the application's architecture and interception capabilities.

**Q. You need to support multiple algorithms that change frequently. Which pattern?**

Strategy is a strong candidate because it isolates algorithms behind a stable abstraction and allows new implementations without changing the consumer.

**Q. You need to build a complex immutable request object with many optional settings. Which pattern?**

Builder can improve readability and construction safety, particularly when there are many optional parameters or validation steps.

### Senior / Principal-Level Questions

**Q. How do you decide whether to use a design pattern?**

Start with the problem and expected variation, not the pattern name. Evaluate complexity, change frequency, coupling, testability, team familiarity, and lifecycle. Introduce the smallest abstraction that solves the actual problem.

**Q. What makes a design pattern an anti-pattern in a given context?**

When its complexity, indirection, or coupling outweighs its benefit—for example, using Abstract Factory for two trivial object constructions that are unlikely to change.

**Q. How would you refactor legacy code without over-engineering it?**

Characterize existing behavior with tests, identify high-change/high-risk areas, extract focused responsibilities, introduce patterns only around real variation points, migrate incrementally, and keep the system working throughout.

**Q. How do SOLID and design patterns complement each other?**

SOLID provides design principles for responsibility, extensibility, substitutability, interfaces, and dependency direction. Patterns provide concrete structures that can help realize those principles.

**Q. Can one solution use multiple patterns?**

Yes. Real systems often combine patterns. For example, an e-commerce payment module can use Facade + Strategy + Factory + Adapter + Decorator.

**Q. How do you avoid pattern overuse?**

Prefer simple code first, identify actual complexity or variation, introduce abstractions at stable boundaries, and remove patterns that do not provide measurable design value.

**Q. What pattern would you choose for runtime plugin support?**

A Strategy or plugin contract can define the extension point, while DI/Factory mechanisms can discover and select implementations. The exact design depends on deployment and discovery requirements.

**Q. How would you explain a pattern in an interview?**

State the problem, explain the intent, show a small example, mention when to use it, compare it with a similar pattern, and discuss trade-offs. Senior interviews usually value reasoning more than memorizing definitions.

### Quick Revision — Top Patterns to Know

**Q. Highest-priority patterns for a .NET interview**

Factory Method, Abstract Factory, Builder, Singleton; Adapter, Decorator, Facade, Proxy, Composite; Strategy, Observer, Command, Chain of Responsibility, Template Method, Mediator, State, Iterator.

**Q. Highest-priority comparisons**

Factory vs DI; Factory vs Strategy; Strategy vs State; Adapter vs Facade; Decorator vs Proxy; Observer vs Mediator; Strategy vs Template Method; Composition vs Inheritance.

**Q. Patterns especially useful for .NET developers**

Dependency Injection, Factory, Strategy, Decorator, Adapter, Facade, Observer/events, Chain of Responsibility/middleware, Iterator/IEnumerable, Command, and Proxy/interception concepts.
