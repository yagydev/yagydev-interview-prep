---
title: Q&A: SOLID principles
group: Core .NET, cloud and architecture (Q&A)
summary: About 63 questions with answers, kept in the order and wording of the original preparation notes.
---

A practical interview-preparation guide covering all five SOLID principles, common interview traps, C#/.NET examples, refactoring approaches, and senior/principal-level design scenarios. Focused on the questions and reasoning commonly expected from experienced .NET developers and technical leads.

### SOLID Fundamentals

**Q. What are SOLID principles?**

SOLID is a group of five object-oriented design principles: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion. Together they aim to make software easier to maintain, extend, test, and evolve.

**Q. Why are SOLID principles important?**

They help reduce coupling, control complexity, improve testability, make changes safer, and create designs that can evolve without repeatedly modifying unrelated code.

**Q. Are SOLID principles rules?**

No. They are design guidelines. Applying them mechanically can create unnecessary abstractions. A good design balances SOLID with simplicity, performance, and business needs.

**Q. SOLID vs design patterns?**

SOLID principles are general design guidelines. Design patterns are reusable solutions to recurring design problems. Patterns can help implement SOLID ideas, but they are not interchangeable.

**Q. Does SOLID apply only to C#?**

No. SOLID is language-independent, although languages such as C# provide features—interfaces, inheritance, generics, delegates, dependency injection support—that make many of these designs natural.

### S — Single Responsibility Principle (SRP)

**Q. What is Single Responsibility Principle?**

A class should have one responsibility and therefore one primary reason to change. The key idea is cohesive responsibility, not simply having one method.

**Q. Give a simple SRP violation.**

A CustomerService that validates customers, saves them to a database, sends emails, generates PDFs, and writes audit files has multiple reasons to change. These concerns can be separated into focused components.

**Q. Does SRP mean a class should contain only one method?**

No. A class can contain multiple methods as long as they belong to the same cohesive responsibility.

**Q. What is 'one reason to change'?**

It means changes driven by different actors or business concerns should not be unnecessarily coupled inside one class. For example, reporting requirements and persistence requirements can be separate reasons to change.

**Q. How does SRP improve testing?**

Focused classes have fewer dependencies and behaviors, making unit tests smaller, clearer, and easier to maintain.

**Q. Can SRP be over-applied?**

Yes. Splitting every method into a separate class creates excessive indirection and complexity. The goal is cohesive responsibilities, not maximum class count.

**Q. How would you refactor a large service violating SRP?**

Identify distinct responsibilities, extract cohesive components behind clear interfaces, inject those dependencies, move tests with the extracted behavior, and preserve the original public behavior during migration.

### O — Open/Closed Principle (OCP)

**Q. What is Open/Closed Principle?**

Software entities should be open for extension but closed for modification. New behavior should preferably be added through new implementations rather than repeatedly changing stable existing code.

**Q. Give a practical OCP example.**

Instead of a payment service containing a growing if/else or switch for every payment type, define an IPaymentProcessor interface and add CreditCardProcessor, UpiProcessor, and WalletProcessor implementations.

**Q. Does OCP mean never modify existing code?**

No. It is not an absolute prohibition. Requirements and bugs can require changes. OCP encourages designs where predictable variations can be added with minimal modification to stable code.

**Q. How do interfaces support OCP?**

An interface defines a stable contract. New implementations can provide new behavior without changing consumers that depend only on that contract.

**Q. Strategy Pattern and OCP?**

Strategy is a common way to implement OCP by encapsulating interchangeable algorithms behind an abstraction.

**Q. How can dependency injection help OCP?**

DI allows new implementations to be supplied without changing the consumer. In .NET, registrations can map an abstraction to different implementations.

**Q. When should you not introduce an abstraction for OCP?**

When variation is unlikely, the code is simple, or abstraction would add more complexity than value. Design for known or likely change, not hypothetical change.

### L — Liskov Substitution Principle (LSP)

**Q. What is Liskov Substitution Principle?**

Objects of a derived type should be usable wherever the base type is expected without breaking the correctness or meaningful expectations of the program.

**Q. Classic Rectangle/Square example?**

If Square inherits Rectangle but changing width independently of height violates assumptions made by Rectangle consumers, the inheritance relationship is problematic. The issue is behavioral substitutability, not merely syntax.

**Q. Is every inheritance relationship an LSP relationship?**

No. Inheritance should represent a valid behavioral 'is-a' relationship. A subclass that rejects expected base behavior or changes important guarantees may violate LSP.

**Q. How can exceptions indicate an LSP violation?**

If a subtype unexpectedly throws NotSupportedException for operations that its base contract implies are supported, consumers may no longer be able to substitute the subtype safely.

**Q. How do you fix an LSP violation?**

Redesign the abstraction around actual shared behavior, split interfaces, prefer composition, or use more precise base types so consumers depend only on valid guarantees.

**Q. LSP and polymorphism?**

LSP is what makes polymorphism safe. A consumer should be able to work with any valid implementation of the abstraction without needing subtype-specific checks.

### I — Interface Segregation Principle (ISP)

**Q. What is Interface Segregation Principle?**

Clients should not be forced to depend on methods they do not use. Prefer small, cohesive interfaces tailored to client needs.

**Q. Give an ISP violation.**

An IEmployee interface containing Work, ManageTeam, ApproveLeave, GeneratePayroll, and DriveVehicle can force unrelated implementations to provide meaningless methods.

**Q. How do you fix a large interface?**

Split it into focused interfaces such as IWorker, IManager, ILeaveApprover, and IPayrollProcessor based on actual client needs.

**Q. Does ISP mean interfaces must always be tiny?**

No. An interface should be cohesive. Splitting a naturally cohesive contract into many microscopic interfaces can make the design harder to understand.

**Q. ISP vs SRP?**

SRP focuses on a class/module having cohesive responsibility. ISP focuses on keeping contracts from forcing clients or implementations to depend on unnecessary members.

**Q. How does ISP help mocking?**

Smaller interfaces usually require fewer mock setups and make test doubles simpler and more focused.

### D — Dependency Inversion Principle (DIP)

**Q. What is Dependency Inversion Principle?**

High-level policy should not depend directly on low-level implementation details. Both should depend on abstractions, and abstractions should not depend on details.

**Q. Give a simple DIP violation.**

OrderService directly creates SqlOrderRepository with new SqlOrderRepository(). The service is tightly coupled to SQL persistence.

**Q. How would you apply DIP?**

Define an abstraction such as IOrderRepository, make SqlOrderRepository implement it, and inject IOrderRepository into OrderService.

**Q. Dependency Inversion vs Dependency Injection?**

Dependency Inversion is a design principle. Dependency Injection is a technique for supplying dependencies from outside an object. DI is one common way to implement DIP.

**Q. Why does DIP improve testing?**

Consumers can receive test doubles such as mocks or fakes instead of concrete infrastructure components.

**Q. Should every dependency have an interface?**

No. Abstractions are most useful at meaningful boundaries or where variation/testability matters. Adding interfaces to every class can create needless complexity.

**Q. What is dependency direction?**

Business/application policy should point toward stable abstractions, while infrastructure details implement those abstractions rather than controlling the business logic.

### SOLID Together — Practical Design

**Q. How do all five SOLID principles work together?**

SRP keeps responsibilities cohesive; OCP makes variation extensible; LSP ensures implementations honor abstractions; ISP keeps contracts focused; DIP keeps high-level code independent of infrastructure details.

**Q. Design a notification system using SOLID.**

Define a focused INotificationSender contract. Implement EmailNotificationSender, SmsNotificationSender, and PushNotificationSender. Inject the abstraction into the notification service. Each sender owns its own delivery responsibility.

**Q. Design a payment system using SOLID.**

Use a focused IPaymentProcessor abstraction, separate payment validation from persistence, implement each payment provider independently, inject the processor, and ensure each implementation honors the same behavioral contract.

**Q. How would you design export functionality?**

Use an IReportExporter contract with CSV, PDF, and Excel implementations. Keep report generation separate from export. Add new exporters without modifying the reporting workflow.

**Q. How do you avoid a huge switch statement?**

Identify the variation point and move each behavior into an implementation of an abstraction, then select the implementation using DI, a factory, a strategy, or another appropriate mechanism.

**Q. How does SOLID relate to Clean Architecture?**

SOLID supports the dependency and responsibility boundaries commonly used by Clean Architecture. Clean Architecture is a broader architectural approach; SOLID is a set of design principles.

### Common SOLID Interview Traps

**Q. Is using interfaces automatically SOLID?**

No. An interface can still be poorly designed, overly broad, or expose implementation details. SOLID concerns behavior, coupling, cohesion, and dependency direction—not merely syntax.

**Q. Is dependency injection the same as SOLID?**

No. DI is a mechanism. DIP is a principle. DI can help achieve DIP, but using DI everywhere does not guarantee a good design.

**Q. Is inheritance required for SOLID?**

No. Several SOLID designs favor composition and interfaces rather than deep inheritance hierarchies.

**Q. Can a class violate multiple SOLID principles?**

Yes. A large class may violate SRP, depend directly on infrastructure (DIP), contain hard-coded variations (OCP), and expose a broad interface (ISP).

**Q. Does SOLID always improve performance?**

Not necessarily. Abstractions and indirection can introduce small costs, though the larger goal is maintainability. Performance-sensitive code should be measured rather than optimized based on principle alone.

**Q. Can SOLID make code over-engineered?**

Yes. Excessive abstractions, interfaces, factories, and wrappers can make simple code harder to understand. Apply the principles proportionally to actual complexity and change.

### C# / .NET SOLID Examples

**Q. How does ASP.NET Core DI support DIP?**

ASP.NET Core's built-in dependency injection container lets application services depend on abstractions while registrations configure concrete implementations.

**Q. How would you apply SOLID with EF Core?**

Keep EF Core DbContext/infrastructure concerns behind appropriate application boundaries when useful, avoid putting unrelated business rules into persistence classes, and depend on abstractions only where they provide a meaningful boundary.

**Q. Repository pattern and SOLID?**

A repository can provide an abstraction around persistence, but it should not be introduced automatically. Its value depends on the application's domain, query complexity, and architectural goals.

**Q. How do extension methods relate to OCP?**

Extension methods can add functionality without modifying the original type, but they do not automatically solve polymorphic behavior or every OCP problem.

**Q. How do records help design?**

Records provide value-based equality and concise data modeling, which can simplify immutable data-centric designs, but they do not inherently make a system SOLID.

### Senior / Principal-Level SOLID Scenarios

**Q. You inherit a 2,000-line service class. What do you do?**

Do not blindly split it. First identify responsibilities, callers, change drivers, dependencies, and tests. Establish characterization tests, extract cohesive responsibilities incrementally, introduce abstractions at real boundaries, and measure whether the resulting design improves changeability.

**Q. A team has created 40 interfaces for 40 classes. Is this SOLID?**

Not necessarily. This may be interface proliferation. Evaluate whether each abstraction represents a meaningful boundary, multiple implementations, testability need, or dependency direction requirement.

**Q. A business rule requires frequent changes. Which principles help?**

SRP isolates the changing rule, OCP allows new variants without destabilizing consumers, and DIP can keep the rule independent of infrastructure. Strategy or policy-based design may be appropriate.

**Q. A third-party payment SDK is used everywhere. How would you improve the design?**

Introduce an application-facing abstraction around the SDK, keep vendor-specific code in infrastructure, inject the abstraction, and translate vendor-specific models/errors at the boundary.

**Q. A subtype needs to throw NotSupportedException for half the base methods. What do you conclude?**

The abstraction is probably too broad or the inheritance relationship is invalid. Revisit LSP and ISP, split the contract, or replace inheritance with composition.

**Q. A service has 15 constructor dependencies. Is that a SOLID violation?**

It is a strong design smell, often indicating SRP or overly broad orchestration responsibilities. But dependency count alone is not a formal violation. Examine cohesion and responsibilities.

**Q. How would you explain SOLID to a non-technical stakeholder?**

SOLID helps structure software so one business change does not unnecessarily break unrelated functionality. It makes future changes safer, easier to test, and easier for teams to maintain.

### Rapid Revision — Top SOLID Questions

**Q. Must-know questions before a SOLID interview**

What is SOLID? What does each letter mean? SRP and 'one reason to change'; OCP and extension points; LSP and behavioral substitutability; ISP and focused interfaces; DIP vs DI; composition vs inheritance; Strategy Pattern; interface proliferation; SOLID with ASP.NET Core DI; real-world payment/notification examples; refactoring a god class; identifying SOLID violations in legacy code.
