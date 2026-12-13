---
title: Q&A: xUnit and Moq (unit testing)
group: Core .NET, cloud and architecture (Q&A)
summary: About 87 questions with answers, kept in the order and wording of the original preparation notes.
---

A practical .NET testing interview guide covering xUnit, Moq, unit-test design, fixtures, mocking, ASP.NET Core testing, async scenarios, troubleshooting, and senior/principal-level testing strategy. Focused on practical questions commonly asked of experienced .NET developers, technical leads, architects, and principal engineers.

### PART I — xUNIT FUNDAMENTALS

**Q. What is xUnit?**

xUnit.net is a .NET testing framework used to write and execute automated tests. It supports test discovery, assertions, fixtures, parameterized tests, and integration with modern .NET tooling.

**Q. Why use unit testing?**

Unit tests provide fast feedback, protect behavior during refactoring, document expectations, and help isolate defects early.

**Q. What makes a good unit test?**

It should be focused, deterministic, fast, readable, isolated, and test observable behavior rather than implementation details.

**Q. What is the AAA pattern?**

Arrange prepares inputs and dependencies, Act executes the behavior under test, and Assert verifies the expected outcome.

**Q. What is [Fact] in xUnit?**

[Fact] marks a test method that represents one fixed scenario and does not receive data parameters.

**Q. What is [Theory]?**

[Theory] marks a parameterized test that can execute the same test logic with multiple input data sets.

**Q. Fact vs Theory?**

Use Fact for a specific fixed scenario. Use Theory when the same behavior should be verified across multiple input combinations.

**Q. What is InlineData?**

InlineData supplies simple constant values to a Theory test directly through attributes.

**Q. What is MemberData?**

MemberData supplies test data from a static member, useful for richer or reusable data sets.

**Q. What is ClassData?**

ClassData supplies Theory data from a class implementing the appropriate xUnit data-source contract, useful for larger reusable data sets.

**Q. What is an assertion?**

An assertion verifies an expected condition, such as equality, nullability, type, collection contents, or an exception.

**Q. How do you test exceptions in xUnit?**

Use Assert.Throws for synchronous code or the async equivalent such as Assert.ThrowsAsync for asynchronous code.

**Q. What is test isolation?**

Each test should be independent so that execution order, shared mutable state, or another test's side effects do not change its result.

### PART II — xUNIT FIXTURES & LIFECYCLE

**Q. What is constructor setup in xUnit?**

xUnit creates a new test-class instance for each test, so constructor code can be used for per-test setup.

**Q. What is IDisposable used for in xUnit tests?**

A test class can implement IDisposable for per-test cleanup after the test completes.

**Q. What is IAsyncLifetime?**

It provides asynchronous initialization and cleanup capabilities for test fixtures and test classes when setup or teardown requires async operations.

**Q. What is a class fixture?**

IClassFixture allows expensive setup to be shared across tests in a test class while keeping the fixture lifecycle managed by xUnit.

**Q. When should you use a class fixture?**

Use it when setup is expensive and can safely be shared across tests without introducing test coupling.

**Q. What is a collection fixture?**

A collection fixture can share a fixture across multiple test classes that belong to the same xUnit test collection.

**Q. Should tests share state?**

Only when the shared state is intentionally immutable or safely managed. Uncontrolled shared mutable state creates flaky and order-dependent tests.

**Q. Does xUnit run tests in parallel?**

xUnit supports parallel test execution. Tests should therefore be designed to avoid unsafe shared state and external resource collisions.

**Q. How do you disable or control parallelization?**

Use xUnit's collection mechanisms and configuration attributes appropriately when tests require serialization because they share a resource.

### PART III — MOQ FUNDAMENTALS

**Q. What is Moq?**

Moq is a .NET mocking library used to create test doubles, configure behavior, and verify interactions with dependencies.

**Q. Why use Moq?**

It allows a unit test to isolate the system under test from external dependencies such as repositories, HTTP clients, message publishers, or services.

**Q. Mock vs real dependency?**

A mock is controlled by the test and avoids relying on the dependency's implementation or external systems. A real dependency may be used in integration tests when actual collaboration needs verification.

**Q. What is Mock?**

Mock creates a configurable test double for type T and exposes APIs for setting up behavior and verifying calls.

**Q. What is Setup?**

Setup defines how a mock should behave when a matching member is called, such as what value it should return or what exception it should throw.

**Q. What is Returns?**

Returns configures a mock to return a specified value when the configured member is invoked.

**Q. ReturnsAsync?**

ReturnsAsync configures an asynchronous mock method to return a Task containing a specified result.

**Q. Throws?**

Throws configures a mock to throw an exception when a matching member is called.

**Q. What is Verify?**

Verify checks that a configured interaction with the mock occurred according to the specified conditions.

**Q. VerifyAll vs Verify?**

Verify checks selected configured expectations. VerifyAll verifies all setups marked/treated as verifiable. Explicit Verify is generally clearer because it makes the expected interaction visible in the test.

**Q. Times.Once vs Times.Never?**

Times.Once expects exactly one invocation. Times.Never expects the method not to have been called.

**Q. It.Is()?**

It.Is() lets you specify a predicate that determines whether an argument matches a setup or verification.

**Q. It.IsAny()?**

It matches any argument of the specified type and is useful when the exact argument is irrelevant to the behavior being tested.

**Q. SetupSequence?**

SetupSequence configures different results or exceptions for successive calls, useful for retry or changing-state scenarios.

### PART IV — MOQ ADVANCED

**Q. What is strict vs loose mock behavior?**

A loose mock generally returns default values for unconfigured calls. A strict mock fails when an unexpected interaction occurs, making interaction expectations more explicit but potentially more brittle.

**Q. When should you use strict mocks?**

Use them selectively when unexpected calls are important to the contract. Avoid making every test strict by default if it creates excessive coupling to implementation details.

**Q. How do you mock an async dependency?**

Configure the Task-returning member with ReturnsAsync, Returns(Task.FromResult(...)), or an appropriate async setup based on the API and scenario.

**Q. How do you mock a void method?**

Use Setup for the method and configure behavior such as Callback or Throws. Verify can then check whether it was invoked.

**Q. How do you capture an argument passed to a mock?**

Use Callback or a predicate-based verification to inspect the argument and assert its relevant properties.

**Q. How do you verify call order?**

Basic Moq verification focuses on whether calls occurred and with which arguments. For strict ordering requirements, use an explicit state/callback approach or a dedicated interaction-testing technique rather than assuming ordinary Verify checks order.

**Q. Can you mock concrete classes?**

Moq can mock classes when members are virtual/overridable and accessible according to the framework's capabilities. Non-virtual concrete methods generally cannot be intercepted this way.

**Q. Can you mock static methods?**

Traditional Moq is not designed to mock arbitrary static methods directly. Prefer abstractions, wrappers, dependency injection, or appropriate architectural seams.

**Q. Can you mock private methods?**

Moq is intended to mock accessible virtual/interface members rather than private implementation details. If a private method needs direct mocking, reconsider the design instead of testing internals.

**Q. What is partial mocking?**

A partial mock can use real implementations for some members and configured behavior for others. It should be used cautiously because it can couple tests to class internals.

### PART V — UNIT TEST DESIGN

**Q. Unit test vs integration test?**

A unit test isolates a small unit and replaces external dependencies. An integration test verifies collaboration between real components such as a database, HTTP API, message broker, or application pipeline.

**Q. Should repositories be mocked?**

Often yes for application-service unit tests when persistence behavior is outside the unit's responsibility. But repository implementations themselves should be tested through appropriate integration tests.

**Q. Should you mock everything?**

No. Mock only dependencies whose real behavior is outside the test boundary, expensive, nondeterministic, or undesirable in the unit test. Excessive mocking makes tests brittle and less meaningful.

**Q. What should a unit test assert?**

Prefer business outcomes and observable behavior: returned results, state changes, published events, relevant dependency calls, and exceptions where those are part of the contract.

**Q. Should private methods be unit tested?**

Usually no. Test them indirectly through the public behavior they support. Extract a separate cohesive component if the logic deserves an independent contract.

**Q. What is test smell?**

A test smell is a pattern indicating poor test design, such as excessive mocking, duplicated setup, giant tests, unclear assertions, shared mutable state, or tests tightly coupled to implementation details.

**Q. What is a flaky test?**

A test whose result is nondeterministic despite unchanged code, often caused by timing, concurrency, random data, external dependencies, shared state, or environment assumptions.

**Q. How do you make tests deterministic?**

Control time, randomness, external dependencies, asynchronous synchronization, data setup, and environment state. Avoid real network calls and uncontrolled shared resources in unit tests.

### PART VI — xUNIT + MOQ WITH ASP.NET CORE

**Q. How do you unit test an ASP.NET Core service?**

Inject dependencies through interfaces, create mocks with Moq, arrange expected behavior, invoke the service method, and assert the business result and only the interactions that matter.

**Q. How do you test a controller?**

For controller unit tests, mock application dependencies and verify the returned IActionResult/result type and important payload/status behavior. Avoid testing framework internals.

**Q. Should controllers contain business logic?**

Prefer thin controllers that validate/request-bind and delegate business decisions to application/domain services. This makes business behavior easier to unit test.

**Q. How do you test an HttpClient-based service?**

Prefer injecting an HttpClient or a wrapper abstraction and use a custom HttpMessageHandler or test server for controlled HTTP behavior. Avoid trying to mock HttpClient methods that are not designed for overriding.

**Q. How do you test EF Core code?**

For repository/data-access behavior, integration tests against a realistic database are often more valuable than mocking DbContext internals. Unit tests can still test higher-level business logic independently.

**Q. How do you test logging?**

Usually verify important observable behavior rather than every log call. If a specific audit/security log is part of the requirement, verify the relevant interaction through an appropriate abstraction.

**Q. How do you test message publishing?**

Mock the publisher in a unit test and verify the expected event/message and key properties. Use integration/contract tests to validate actual broker integration and serialization.

**Q. How do you test retry behavior?**

Use SetupSequence or callbacks to simulate transient failures followed by success, then verify the final result and relevant retry behavior without relying on real delays.

**Q. How do you test cancellation?**

Pass a CancellationToken, configure the dependency to observe or throw cancellation, and verify that the service propagates or handles cancellation according to its contract.

### PART VII — COMMON CODING / PRACTICAL TEST QUESTIONS

**Q. Write a unit test for a successful service call.**

Arrange a mock dependency to return expected data, call the service, then assert the returned result and any business state that should change.

**Q. Write a test for a repository returning no data.**

Configure the mock to return null or an empty collection according to the contract, invoke the service, and assert the expected not-found/empty/result behavior.

**Q. Write a test for an exception from a dependency.**

Configure the mock with Throws or ThrowsAsync, invoke the system under test, and assert the expected exception or translated domain/application result.

**Q. Verify a dependency was not called.**

Use mock.Verify(x => x.Method(...), Times.Never) when the absence of that interaction is part of the behavior.

**Q. Verify an exact argument.**

Use Verify with the expected value directly when equality is meaningful, or It.Is(predicate) when only selected properties/conditions matter.

**Q. Test multiple inputs.**

Use [Theory] with InlineData, MemberData, or ClassData to run the same behavior against multiple input combinations.

**Q. Test a retry sequence.**

Configure SetupSequence to throw transient exceptions for the first attempts and return success afterward. Verify the expected number of calls and final result.

**Q. Test validation logic.**

Use Theory data for valid/invalid boundaries and assert the business validation result or expected exception without mocking pure logic.

### PART VIII — SENIOR / PRINCIPAL-LEVEL QUESTIONS

**Q. How do you decide what to mock?**

Define the unit boundary first. Mock external collaborators whose behavior is not the subject of the test, especially I/O and unstable dependencies. Keep domain/pure logic real when possible.

**Q. Why can excessive mocking be harmful?**

Tests may become tightly coupled to implementation details. A harmless refactor can break many tests even though externally observable behavior remains correct.

**Q. What is interaction testing?**

Testing that a component collaborated with dependencies in expected ways, such as publishing an event or calling a repository. Use it when the interaction itself is part of the contract.

**Q. State testing vs interaction testing?**

State testing checks the resulting observable state or output. Interaction testing checks collaboration with dependencies. Prefer state/outcome assertions when possible and interaction assertions when collaboration matters.

**Q. How would you test a service with 10 dependencies?**

First question the design. Ten dependencies can indicate excessive responsibility. Refactor toward cohesive components where appropriate, then test each component with only its meaningful collaborators.

**Q. How do you test a legacy class that is hard to mock?**

Characterize current behavior, introduce seams around external dependencies, extract cohesive responsibilities incrementally, and avoid invasive test-only changes that make the production design worse.

**Q. How do you avoid brittle tests?**

Assert behavior rather than implementation details, use focused fixtures, avoid unnecessary Verify calls, use stable test data, isolate external resources, and keep setup minimal.

**Q. How do you test distributed workflows?**

Combine unit tests for local business decisions with integration/contract tests for component boundaries and end-to-end tests for a small number of critical workflows. Do not attempt to simulate an entire distributed system with mocks.

**Q. How would you test Kafka event consumers?**

Unit test handler/business logic with mocked dependencies, verify idempotency and failure behavior, then use integration/contract tests to validate Kafka serialization, consumer configuration, offsets, retries, and actual message flow.

**Q. How do you measure test quality?**

Look beyond code coverage. Evaluate defect detection, meaningful scenario coverage, mutation testing where useful, flakiness, execution time, maintainability, and whether important business risks are protected.

**Q. What is the test pyramid?**

A common strategy emphasizing many fast unit tests, fewer integration tests, and a smaller number of end-to-end tests. The exact mix should reflect system risks rather than a rigid percentage.

**Q. How should tests be organized in a large .NET solution?**

Use clear test projects and naming conventions aligned with production boundaries, separate unit/integration/contract tests where useful, share only reusable test infrastructure, and keep test ownership clear.

### PART IX — RAPID REVISION CHECKLIST

**Q. xUnit must-know**

Fact, Theory, InlineData, MemberData, ClassData, assertions, exceptions, constructor lifecycle, IDisposable, IAsyncLifetime, class/collection fixtures, parallelization, test isolation, flaky tests.

**Q. Moq must-know**

Mock, Setup, Returns, ReturnsAsync, Throws, ThrowsAsync, Verify, VerifyAll, Times, It.Is, It.IsAny, SetupSequence, callbacks, strict vs loose, concrete/virtual limitations, async mocking.

**Q. Testing must-know**

AAA, unit vs integration, state vs interaction testing, mocking strategy, deterministic tests, test smells, test pyramid, controller/service testing, EF Core testing, HttpClient testing, retries, cancellation, event consumers.

**Q. Senior interview focus**

What to mock, what not to mock, avoiding brittle tests, testing distributed systems, refactoring legacy code, meaningful coverage, test architecture, CI execution speed, flaky-test diagnosis, and balancing unit/integration/end-to-end tests.
