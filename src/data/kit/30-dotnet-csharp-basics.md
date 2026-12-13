---
title: Q&A: .NET and C# basics
group: Core .NET, cloud and architecture (Q&A)
summary: About 116 questions with answers, kept in the order and wording of the original preparation notes.
---

A practical interview-preparation guide covering the most commonly asked C# fundamentals, OOP, collections, LINQ, async, memory management, modern C#, coding questions, and senior-level scenarios. Designed for developers preparing for .NET / C# interviews — from fundamentals to experienced-level discussions.

### C# Fundamentals

**Q. What is C#?**

C# is a strongly typed, object-oriented programming language from Microsoft, commonly used with the .NET platform to build web, desktop, cloud, API, mobile, and distributed applications.

**Q. What are the main features of C#?**

Strong typing, OOP, garbage collection, exception handling, generics, LINQ, delegates, events, async/await, pattern matching, nullable reference types, records, and modern language features.

**Q. What is the difference between C# and .NET?**

C# is the programming language. .NET is the runtime and development platform that provides libraries, runtime services, tooling, and frameworks for executing applications written in C# and other supported languages.

**Q. What is managed code?**

Code executed under the management of the .NET runtime, which provides services such as garbage collection, type safety, exception handling, and runtime execution.

**Q. What is CLR?**

The Common Language Runtime executes managed .NET code and provides garbage collection, JIT compilation, exception handling, threading, and other runtime services.

**Q. What is CTS?**

Common Type System defines how types are declared, used, and represented in .NET so languages targeting .NET can interoperate.

**Q. What is CLS?**

Common Language Specification defines a set of rules that .NET languages can follow to ensure cross-language interoperability.

**Q. What is JIT compilation?**

Just-In-Time compilation converts intermediate language (IL) into native machine code at runtime so it can execute on the target platform.

**Q. What is an assembly?**

An assembly is a compiled .NET unit, typically a DLL or EXE, containing IL, metadata, and resources.

**Q. What is namespace?**

A namespace logically organizes types and prevents naming collisions. It does not represent a physical folder requirement.

### Variables, Types & Memory

**Q. Value type vs reference type?**

Value types contain their value directly and are commonly stored inline or on the stack depending on context. Reference types contain a reference to an object, which is normally allocated on the managed heap.

**Q. Examples of value types?**

int, long, double, decimal, bool, char, struct, enum, and nullable value types.

**Q. Examples of reference types?**

class, object, string, array, delegate, interface, and record class.

**Q. What is boxing?**

Boxing converts a value type into object or an implemented interface reference, creating an object on the managed heap.

**Q. What is unboxing?**

Unboxing explicitly extracts a value type from a boxed object and requires a compatible underlying type.

**Q. What is stack vs heap?**

The stack is used for call frames and local execution state; the managed heap stores objects. Avoid the oversimplification that every value type is always on the stack.

**Q. What is nullable value type?**

T? for a value type such as int? allows it to represent either a value or null.

**Q. What are nullable reference types?**

Nullable reference type annotations, such as string?, let the compiler warn about potential null dereferences; they are primarily a compile-time safety feature.

**Q. string vs StringBuilder?**

string is immutable, so repeated modifications can create new string objects. StringBuilder is mutable and is preferable for many repeated concatenation operations.

**Q. var vs dynamic vs object?**

var is compile-time type inference; object is the base type and generally requires casting to access the specific type; dynamic defers member/type checking to runtime.

### OOP Concepts

**Q. What are the four pillars of OOP?**

Encapsulation, abstraction, inheritance, and polymorphism.

**Q. What is encapsulation?**

Bundling data and behavior together while controlling access to internal state through appropriate members and access modifiers.

**Q. What is abstraction?**

Exposing essential behavior while hiding implementation details, commonly using interfaces and abstract classes.

**Q. What is inheritance?**

A derived class reuses or extends members of a base class. C# supports single class inheritance.

**Q. What is polymorphism?**

The same contract can have different implementations. In C#, common forms are method overriding and interface-based polymorphism.

**Q. Abstract class vs interface?**

An abstract class can hold state, constructors, implemented methods, and abstract members. An interface primarily defines a contract and can also contain default implementations in modern C#. A class can implement multiple interfaces but inherit from only one class.

**Q. Method overloading vs overriding?**

Overloading uses the same method name with different parameter signatures and is resolved at compile time. Overriding replaces a virtual/abstract base implementation and is resolved polymorphically at runtime.

**Q. What are virtual, override, and new?**

virtual allows a derived class to override behavior; override provides the replacement implementation; new hides a base member rather than overriding it.

**Q. What is sealed?**

sealed prevents a class from being inherited or prevents further overriding when applied to an override member.

**Q. Composition vs inheritance?**

Composition builds behavior by combining objects and often provides lower coupling and greater flexibility. Inheritance models an 'is-a' relationship and should be used when that relationship is stable.

### Classes, Structs & Records

**Q. Class vs struct?**

A class is a reference type and supports inheritance. A struct is a value type intended for small, value-like data. Structs should generally be small and preferably immutable.

**Q. What is a record?**

A record is designed for data-centric models and provides value-based equality semantics by default. Record classes are reference types; record structs are value types.

**Q. What is constructor?**

A constructor initializes an object when it is created and has the same name as the type with no return type.

**Q. Can a class have multiple constructors?**

Yes. Constructor overloading is supported.

**Q. What is a static class?**

A static class cannot be instantiated or inherited and can contain only static members.

**Q. What is object initializer?**

It allows properties or fields to be initialized during object creation without requiring a separate constructor overload.

**Q. What is readonly?**

A readonly field can be assigned at declaration or in a constructor and cannot normally be reassigned afterward.

**Q. const vs readonly?**

const is a compile-time constant and is implicitly static. readonly is assigned at runtime, commonly in a constructor, and can differ per instance.

### Access Modifiers & Keywords

**Q. Access modifiers in C#?**

public, private, protected, internal, protected internal, and private protected.

**Q. ref vs out vs in?**

ref requires the variable to be initialized before the call; out does not require prior initialization but the method must assign it; in passes a variable by readonly reference.

**Q. is vs as?**

is checks type compatibility and can perform pattern matching. as attempts a reference/nullable conversion and returns null if it fails.

**Q. this keyword?**

Refers to the current instance and is used to disambiguate members, pass the current object, or invoke another constructor.

**Q. base keyword?**

Refers to the base class and can be used to access base members or invoke a base constructor.

**Q. static keyword?**

Marks members as belonging to the type rather than an instance.

**Q. What is readonly struct?**

A struct declared readonly is immutable by contract at the field level and can avoid defensive copies in appropriate scenarios.

**Q. What is partial class?**

A class can be split across multiple source files; the compiler combines the parts into one type.

### Collections & Generics

**Q. Array vs List?**

Arrays have fixed length. List is a dynamically sized generic collection backed by an array and provides convenient collection operations.

**Q. IEnumerable vs ICollection vs IList?**

IEnumerable primarily supports enumeration; ICollection adds collection operations such as Count/Add/Remove; IList adds indexed access and list-specific operations.

**Q. Dictionary vs Hashtable?**

Dictionary is generic and type-safe and is generally preferred over the older non-generic Hashtable.

**Q. HashSet?**

A collection optimized for unique elements and efficient membership checks.

**Q. What are generics?**

Generics allow reusable, strongly typed algorithms and data structures without sacrificing type safety, and they can reduce boxing for value types.

**Q. Generic constraints?**

Constraints such as where T : class, struct, new(), or a base/interface type restrict which types can be used as generic arguments.

**Q. Stack vs Queue?**

Stack follows LIFO; Queue follows FIFO.

**Q. ConcurrentDictionary?**

A thread-safe dictionary designed for concurrent access and updates without requiring callers to implement all synchronization themselves.

### Exception Handling

**Q. try/catch/finally?**

try contains risky code, catch handles matching exceptions, and finally runs cleanup code whether an exception occurs or not.

**Q. throw vs throw ex?**

Use throw to rethrow the current exception while preserving its original stack trace. throw ex resets the stack trace and should generally be avoided.

**Q. Can finally be skipped?**

Normally finally executes when leaving a try/catch, but abnormal process termination or certain runtime-level failures can prevent it.

**Q. Custom exception?**

Create a class deriving from Exception when the application needs a meaningful domain-specific exception type.

**Q. Should exceptions be used for normal control flow?**

No. Exceptions are intended for exceptional conditions; expected outcomes should normally be represented through normal return values or result types.

### Delegates, Events & Lambda

**Q. What is a delegate?**

A type-safe reference to a method. Delegates enable callbacks and are foundational to events, LINQ, and many functional-style APIs.

**Q. Action vs Func vs Predicate?**

Action represents a method returning void; Func represents a method returning a value; Predicate represents a method returning bool for a T.

**Q. What is a lambda expression?**

A concise syntax for creating an anonymous function, such as x => x * 2.

**Q. What is an event?**

An event provides a controlled publish/subscribe mechanism where subscribers can receive notifications from a publisher.

**Q. Delegate vs event?**

A delegate can generally be invoked by code holding it. An event restricts invocation so it is normally raised only by the declaring type, providing stronger encapsulation.

### LINQ

**Q. What is LINQ?**

Language Integrated Query provides a consistent query syntax for collections, databases, XML, and other data sources.

**Q. IEnumerable vs IQueryable?**

IEnumerable generally executes operations in memory using delegates. IQueryable builds an expression tree that a provider, such as EF Core, can translate to another query language such as SQL.

**Q. Deferred execution?**

Many LINQ operators do not execute immediately; the query runs when enumerated. To materialize results immediately, use methods such as ToList or ToArray.

**Q. Where vs Select?**

Where filters elements; Select projects each element into another shape.

**Q. First vs FirstOrDefault?**

First throws when no element exists; FirstOrDefault returns the default value when no element exists.

**Q. Single vs SingleOrDefault?**

Single requires exactly one matching element; SingleOrDefault allows zero or one but throws if multiple matches exist.

**Q. Any vs Count() > 0?**

Any is generally preferable when only existence matters because it can stop after finding the first match.

**Q. SelectMany?**

Flattens nested sequences into one sequence, useful for one-to-many projections.

### Delegation, Equality & Object Methods

**Q. == vs Equals()?**

Their behavior depends on the type. == can be overloaded, while Equals is a virtual/object-based equality mechanism. Value types and strings have specialized equality behavior.

**Q. ReferenceEquals?**

Checks whether two references point to the exact same object instance.

**Q. GetHashCode purpose?**

Provides a hash code used by hash-based collections. Objects that are equal according to Equals must return the same hash code.

**Q. Why override Equals and GetHashCode together?**

Because hash-based collections depend on consistent equality and hash codes. Changing equality semantics without matching hash behavior can cause incorrect lookups.

**Q. ToString()?**

Returns a string representation of an object and can be overridden to provide meaningful diagnostic or display information.

### Async, Await & Multithreading Basics

**Q. What is async/await?**

A language model for writing asynchronous code without manually managing continuations. It is especially useful for I/O-bound operations.

**Q. Does async create a new thread?**

No. Async/await does not inherently create a new thread. I/O operations can complete asynchronously, allowing the current thread to do other work.

**Q. Task vs Thread?**

Task represents an asynchronous operation and is the preferred abstraction for most modern application code. Thread represents an actual execution thread and is lower-level.

**Q. Task.WhenAll?**

Waits asynchronously for multiple tasks and is useful when independent I/O operations can safely run concurrently.

**Q. Task.WhenAny?**

Completes when any one of the supplied tasks completes, useful for racing operations or responding to the first available result.

**Q. Why avoid async void?**

Outside event handlers, async void makes composition and exception handling difficult. Prefer async Task or async Task.

**Q. CancellationToken?**

Provides cooperative cancellation. The operation must observe the token and stop appropriately.

**Q. Deadlock with async?**

Blocking on async code with .Result or .Wait() can cause deadlocks in certain synchronization-context environments and can also waste threads. Prefer async all the way.

### Memory Management & IDisposable

**Q. What is garbage collection?**

The .NET GC automatically identifies unreachable managed objects and reclaims their memory.

**Q. What are GC generations?**

Gen 0 contains short-lived objects, Gen 1 acts as a transition generation, and Gen 2 contains longer-lived objects. Large objects are handled by the Large Object Heap.

**Q. What is IDisposable?**

An interface used for deterministic cleanup of unmanaged resources or managed wrappers around resources such as streams, database connections, and handles.

**Q. using statement?**

Ensures IDisposable resources are disposed even when an exception occurs.

**Q. Dispose vs finalizer?**

Dispose provides deterministic cleanup. A finalizer is a runtime safety mechanism for unmanaged resources and should be used carefully because it adds GC overhead.

**Q. Managed vs unmanaged resources?**

Managed resources are controlled by the CLR. Unmanaged resources include OS handles, native memory, and other resources outside GC control.

### Modern C# & Practical Basics

**Q. What is pattern matching?**

A feature that lets code test and extract information from values using patterns such as type, property, relational, and switch patterns.

**Q. What is null-coalescing operator ??**

Returns the left operand when it is non-null; otherwise it returns the right operand.

**Q. What is null-conditional operator ?.?**

Safely accesses a member when the receiver is non-null and otherwise returns null.

**Q. What is switch expression?**

An expression-based form of switch that returns a value and often makes branching code concise.

**Q. What are tuples?**

Lightweight value types that group multiple values together without requiring a custom class.

**Q. What is an extension method?**

A static method that can be called using instance-method syntax on an existing type without modifying that type.

**Q. What is dependency inversion?**

High-level code should depend on abstractions rather than concrete implementations, reducing coupling and improving testability.

**Q. What is SOLID?**

Five design principles: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, and Dependency Inversion.

### Common C# Coding Interview Questions

**Q. Reverse a string without built-in Reverse().**

Convert the string to a character array and swap characters from both ends toward the center, or iterate from the last character to the first.

**Q. Find duplicate elements in an array.**

Use a HashSet to track seen values; when Add returns false, the value is a duplicate. For frequency requirements, use Dictionary.

**Q. Find the first non-repeating character.**

Build a frequency dictionary, then scan the original sequence in order and return the first character with frequency one.

**Q. Check whether a string is a palindrome.**

Use two indexes from the beginning and end, compare characters, and move inward until the indexes meet.

**Q. Find the second largest number.**

Maintain largest and second-largest values in one pass while handling duplicates according to the business requirement.

**Q. Count word frequency.**

Split/tokenize the input and use Dictionary to increment each word's count.

**Q. Remove duplicates from a list.**

Use Distinct() for LINQ-based code or a HashSet when explicit membership tracking is more appropriate.

**Q. Group employees by department using LINQ.**

Use GroupBy(e => e.Department) and project each group as required.

**Q. Find the highest salary per department.**

Group by department and select the employee or salary with the maximum value using Max, OrderByDescending/First, or an equivalent projection.

**Q. What makes coding solutions production-ready?**

Correctness, clear naming, edge-case handling, appropriate complexity, cancellation where applicable, thread safety when required, logging/observability, and tests.

### Senior-Level C# Scenarios

**Q. How would you make a C# service thread-safe?**

First identify shared mutable state. Prefer immutable data and stateless designs. For unavoidable shared state, use appropriate concurrent collections, locks, Interlocked, or synchronization primitives while minimizing contention.

**Q. How would you reduce memory pressure in a high-throughput service?**

Measure allocations first, then reduce unnecessary object creation, repeated string concatenation, large temporary collections, excessive materialization, and unbounded caches. Use streaming and appropriate data structures and validate improvements with profiling.

**Q. A LINQ query is slow. What do you check?**

Determine whether it is IEnumerable or IQueryable, inspect generated SQL for database-backed queries, check premature materialization, N+1 queries, missing indexes, unnecessary projections, and execution plans.

**Q. How would you design a reusable C# library?**

Keep APIs small and stable, program to abstractions, avoid leaking implementation details, validate arguments, document behavior, use semantic versioning, provide tests, and consider backward compatibility.

**Q. When would you choose class, struct, or record?**

Use class for identity-rich or mutable/reference-oriented entities, struct for small value-like data where value semantics are appropriate, and record for data-centric models where value-based equality is useful.

**Q. How do you review C# code at senior level?**

Look beyond syntax: correctness, API design, SOLID, coupling, concurrency, async usage, allocations, exception handling, security, observability, testability, maintainability, and operational impact.

### Rapid Revision — Must Know

**Q. Top concepts to revise before a C# interview**

Value vs reference types; boxing/unboxing; class vs struct vs record; interface vs abstract class; overloading vs overriding; virtual/override/new; access modifiers; ref/out/in; generics; collections; delegates/events/lambdas; LINQ; IEnumerable vs IQueryable; async/await; Task; cancellation; GC; IDisposable; exceptions; equality/hash codes; SOLID; dependency inversion; common coding problems.
