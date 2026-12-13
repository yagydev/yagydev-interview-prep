---
title: Q&A: Object-oriented programming
group: Core .NET, cloud and architecture (Q&A)
summary: About 94 questions with answers, kept in the order and wording of the original preparation notes.
---

A practical interview-preparation guide covering OOP fundamentals, the four pillars, C# implementation concepts, relationships, equality, SOLID connections, coding questions, and senior-level scenarios. Designed for .NET/C# interviews from fundamentals through experienced and principal-level discussions.

### OOP Fundamentals

**Q. What is OOP?**

Object-Oriented Programming is a programming paradigm that models software using objects containing state and behavior. It helps organize complex systems around responsibilities and interactions.

**Q. What are the four pillars of OOP?**

Encapsulation, Abstraction, Inheritance, and Polymorphism.

**Q. Why is OOP useful?**

It can improve modularity, reuse, maintainability, extensibility, and testability by organizing code around cohesive responsibilities and well-defined contracts.

**Q. What is a class?**

A class is a blueprint or type definition that describes data and behavior. Objects are instances created from a class.

**Q. What is an object?**

An object is an instance of a type with its own state and behavior.

**Q. Class vs object?**

A class defines the structure and behavior; an object is a runtime instance of that class.

**Q. What is state and behavior?**

State is the data an object holds. Behavior is the operations the object can perform or expose.

**Q. What is message passing in OOP?**

Objects collaborate by invoking methods or communicating through defined contracts, rather than directly manipulating each other's internal state.

### Encapsulation

**Q. What is encapsulation?**

Encapsulation bundles state and behavior and controls how internal state can be accessed or changed. It protects invariants and reduces unnecessary coupling.

**Q. How is encapsulation implemented in C#?**

Use access modifiers, private fields, properties, methods, constructors, and carefully designed public interfaces.

**Q. Why are private fields useful?**

They prevent external code from directly changing internal state, allowing the class to validate changes and preserve its invariants.

**Q. Field vs property?**

A field directly stores data. A property provides controlled access to a value and can include logic in its getter/setter.

**Q. Should every property have a public setter?**

No. Public setters can expose mutable state unnecessarily. Prefer private setters, init-only setters, methods, or immutable designs when appropriate.

**Q. Give a real-world encapsulation example.**

A BankAccount can keep balance private and expose Deposit and Withdraw methods that validate amounts instead of allowing callers to assign Balance directly.

**Q. Encapsulation vs data hiding?**

Data hiding focuses on restricting direct access to implementation details. Encapsulation is broader: it packages state and behavior behind a controlled abstraction.

### Abstraction

**Q. What is abstraction?**

Abstraction exposes essential behavior while hiding implementation details and complexity.

**Q. How is abstraction achieved in C#?**

Common mechanisms include interfaces, abstract classes, public contracts, and well-designed APIs.

**Q. Interface vs abstract class?**

An interface defines a contract and supports multiple interface implementations. An abstract class can provide shared state, constructors, implemented behavior, and abstract members while participating in single class inheritance.

**Q. When would you use an interface?**

Use one when you need a capability/contract, multiple implementations, loose coupling, or a boundary between consumers and implementations.

**Q. When would you use an abstract class?**

When related types genuinely share implementation or state and there is a meaningful base-type relationship.

**Q. Abstraction vs encapsulation?**

Abstraction focuses on what an object exposes and hides unnecessary complexity. Encapsulation focuses on protecting internal state and implementation through controlled access.

**Q. Can abstraction improve testability?**

Yes. Consumers can depend on contracts and tests can substitute implementations with fakes or mocks where appropriate.

### Inheritance

**Q. What is inheritance?**

Inheritance allows a derived class to reuse or extend members of a base class and supports polymorphic substitution when the relationship is behaviorally valid.

**Q. Does C# support multiple class inheritance?**

No. A class can inherit from only one class but can implement multiple interfaces.

**Q. What is a base class?**

A class from which another class derives and whose accessible members can be inherited or overridden according to the language rules.

**Q. What is a derived class?**

A class that inherits from a base class and can add or specialize behavior.

**Q. What is method overriding?**

A derived class provides a new implementation of a virtual or abstract base member using override.

**Q. What is method hiding?**

Using new to define a member with the same name/signature as a base member hides it rather than overriding its virtual behavior.

**Q. What is sealed class?**

A sealed class cannot be used as a base class.

**Q. What is sealed override?**

A sealed override prevents further derived classes from overriding that particular member.

**Q. What are the risks of deep inheritance?**

Deep hierarchies can increase coupling, make behavior harder to understand, and make changes risky. Composition and focused interfaces are often better alternatives.

**Q. When should inheritance be used?**

When there is a stable, meaningful behavioral 'is-a' relationship and the derived type can honor the base type's contract.

### Polymorphism

**Q. What is polymorphism?**

Polymorphism allows code to work with a common abstraction while different concrete types provide different behavior.

**Q. Types of polymorphism in C#?**

Common forms include compile-time polymorphism through method overloading and runtime polymorphism through overriding and interface dispatch.

**Q. Overloading vs overriding?**

Overloading uses different parameter signatures and is resolved at compile time. Overriding replaces inherited virtual/abstract behavior and participates in runtime dispatch.

**Q. Interface polymorphism?**

A variable can reference an interface while the runtime object can be any compatible implementation.

**Q. Virtual method?**

A virtual method provides a default implementation that derived classes may override.

**Q. Abstract method?**

An abstract method has no implementation in the abstract base class and must be implemented by a non-abstract derived class.

**Q. Why is runtime polymorphism useful?**

It lets consumers depend on stable contracts while behavior varies by implementation, reducing conditional logic and coupling.

**Q. Give a practical example.**

An INotificationSender reference can point to EmailNotificationSender, SmsNotificationSender, or PushNotificationSender without changing the calling code.

### Constructors & Object Lifecycle

**Q. What is a constructor?**

A constructor initializes a new object and establishes its initial valid state.

**Q. Can constructors be overloaded?**

Yes. A type can have multiple constructors with different parameter signatures.

**Q. What is a parameterless constructor?**

A constructor with no parameters. It may be explicitly declared or implicitly provided in certain class definitions.

**Q. What is a static constructor?**

A type-level constructor used to initialize static state. It runs automatically before the type is first used and is executed at most once per application domain/type initialization context.

**Q. Can a constructor be private?**

Yes. A private constructor can prevent external instantiation and is sometimes used for factories, controlled creation, or static-only patterns.

**Q. Constructor chaining?**

A constructor can invoke another constructor in the same type using this(...) or a base constructor using base(...).

**Q. Why prefer constructor injection?**

Required dependencies are explicit and the object can be constructed in a valid, usable state.

### Access Modifiers

**Q. What are C# access modifiers?**

public, private, protected, internal, protected internal, and private protected.

**Q. public vs private?**

public members are accessible from permitted external code; private members are accessible only within the declaring type.

**Q. protected?**

Accessible within the declaring type and its derived types.

**Q. internal?**

Accessible within the same assembly.

**Q. protected internal?**

Accessible from the same assembly or from derived types in another assembly.

**Q. private protected?**

Accessible from the declaring type and derived types that are in the same assembly.

**Q. Why use the least accessible modifier?**

It reduces the public surface area, protects invariants, and lowers coupling by exposing only what consumers actually need.

### Composition vs Inheritance

**Q. What is composition?**

Composition builds an object from other objects and delegates responsibilities to them rather than inheriting their implementation.

**Q. Composition vs inheritance?**

Inheritance expresses an 'is-a' relationship and shares a type hierarchy. Composition expresses a 'has-a' relationship and usually provides more flexibility.

**Q. Why is composition often preferred?**

It reduces hierarchy coupling, allows behavior to be replaced at runtime, and supports combining independent behaviors.

**Q. Give a composition example.**

An OrderService can contain an IPricingStrategy, IInventoryService, and IPaymentGateway rather than inheriting from several base classes.

**Q. When is inheritance preferable?**

When the subtype relationship is genuine, stable, and behaviorally substitutable, and shared base behavior is valuable.

**Q. What does 'favor composition over inheritance' mean?**

Prefer assembling collaborating objects when inheritance would create unnecessary coupling or rigid hierarchies; it is guidance, not an absolute rule.

### Relationships in OOP

**Q. Association?**

A general relationship where one object knows about or interacts with another.

**Q. Aggregation?**

A whole-part relationship where the contained objects can exist independently of the container.

**Q. Composition?**

A stronger whole-part relationship where the contained object's lifecycle is conceptually owned by the containing object.

**Q. Dependency?**

A relationship where one component temporarily uses another, such as a method parameter or injected service.

**Q. Aggregation vs composition?**

Aggregation represents weaker ownership and independent lifetimes. Composition represents stronger ownership where the part is conceptually tied to the whole.

**Q. Is aggregation/composition enforced by C#?**

No. These are conceptual design relationships; C# provides references and types but does not enforce UML-style ownership semantics.

### Equality & Object Identity

**Q. Reference equality vs value equality?**

Reference equality asks whether two references identify the same object instance. Value equality asks whether two objects represent the same logical value.

**Q. ReferenceEquals vs Equals?**

ReferenceEquals checks object identity. Equals is the extensible equality contract and can be overridden for value semantics.

**Q. Why override GetHashCode when overriding Equals?**

Equal objects must produce equal hash codes so hash-based collections such as Dictionary and HashSet work correctly.

**Q. What is object identity?**

Identity distinguishes an individual object instance even when its data matches another object's data.

**Q. Class vs record equality?**

Typical classes use reference-based equality unless equality is overridden. Records provide value-based equality semantics by default.

### SOLID & OOP

**Q. How does SRP relate to OOP?**

It encourages classes and modules to have cohesive responsibilities and limits unrelated reasons for change.

**Q. How does OCP relate to polymorphism?**

Polymorphism and abstractions can provide extension points where new implementations add behavior without repeatedly changing stable consumers.

**Q. How does LSP relate to inheritance?**

LSP requires derived types to remain behaviorally substitutable for their base abstractions.

**Q. How does ISP relate to abstraction?**

It encourages focused contracts so clients depend only on capabilities they actually use.

**Q. How does DIP relate to OOP?**

It encourages high-level policy to depend on abstractions rather than concrete implementation details, reducing coupling.

### Common OOP Interview Scenarios

**Q. Design a payment system using OOP.**

Define a stable payment abstraction, isolate payment-specific behavior into implementations, encapsulate payment state, and inject dependencies. Use polymorphism instead of large conditional blocks.

**Q. Design an employee hierarchy.**

Start with actual behavioral differences rather than forcing every employee into inheritance. Use a common abstraction only for truly shared behavior and consider composition for capabilities such as Approver or TimeTrackable.

**Q. How would you refactor a God class?**

Identify responsibilities, extract cohesive components, reduce direct dependencies, introduce interfaces only at meaningful boundaries, and use tests to preserve behavior during incremental refactoring.

**Q. A derived class cannot support a base method. What does it indicate?**

It may indicate an invalid inheritance relationship and a possible Liskov Substitution Principle violation. Revisit the abstraction, split contracts, or prefer composition.

**Q. A class has many public properties and almost no behavior. Is it good OOP?**

Not automatically. Data-transfer models can legitimately be data-centric, but domain objects that expose unrestricted state may indicate weak encapsulation.

**Q. A method has many if/else branches based on object type. What would you consider?**

Look for polymorphism, Strategy, or another appropriate abstraction if the branches represent behavior that varies by type. Do not introduce patterns merely to eliminate every conditional.

### C# OOP Coding Questions

**Q. Create an immutable C# class.**

Use private or readonly state, initialize required values through the constructor, expose getters without public mutation, and avoid exposing mutable internal collections directly.

**Q. Implement polymorphism.**

Define an interface or virtual base method, create multiple implementations/derived types, and invoke behavior through the abstraction.

**Q. Implement encapsulation for BankAccount.**

Keep balance private, expose controlled Deposit/Withdraw operations, validate inputs, and prevent callers from directly assigning an invalid balance.

**Q. Create an interface-based design.**

Define a focused interface containing only required behavior, implement it in concrete classes, and make consumers depend on the interface.

**Q. Demonstrate composition.**

Create a service that receives smaller collaborating interfaces such as IEmailSender and ILogger rather than inheriting from utility/base classes.

### Senior / Principal-Level OOP Questions

**Q. What makes good OOP design?**

High cohesion, low coupling, clear abstractions, protected invariants, appropriate encapsulation, substitutable implementations, composition where useful, and minimal unnecessary complexity.

**Q. Is OOP always the best paradigm?**

No. OOP is valuable for many domains, but functional, procedural, data-oriented, or hybrid approaches can be better for specific problems.

**Q. How do you avoid anemic domain models?**

Place meaningful business behavior and invariant enforcement with the data it governs when appropriate, while keeping DTOs and persistence models separate where architecture requires it.

**Q. How do you identify bad inheritance?**

Look for fragile base classes, overridden methods that do not make sense, NotSupportedException in inherited operations, excessive hierarchy depth, and subclasses requiring knowledge of base internals.

**Q. How do you balance abstraction and simplicity?**

Introduce abstractions at real variation or dependency boundaries. Avoid interfaces and patterns whose only purpose is satisfying a theoretical rule.

**Q. How would you review an OOP design in a principal interview?**

Assess domain boundaries, responsibilities, dependency direction, extensibility, substitutability, state management, concurrency implications, testability, operational behavior, and the cost of future change.

### Rapid Revision — Must Know OOP Questions

**Q. Top questions to revise before an OOP interview**

What is OOP? Four pillars; class vs object; encapsulation; abstraction; interface vs abstract class; inheritance; multiple inheritance; virtual/abstract/override/new; polymorphism; overloading vs overriding; composition vs inheritance; association/aggregation/composition; constructors; access modifiers; equality; SOLID relationship; real-world design scenarios; God class refactoring.
