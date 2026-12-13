---
title: Q&A: Asynchronous programming
group: Core .NET, cloud and architecture (Q&A)
summary: About 193 questions with answers, kept in the order and wording of the original preparation notes.
---

12+ Years Experience • Senior / Lead / Principal .NET Engineer • C# • ASP.NET Core • Distributed Systems **Focus:**  Most-asked async/await questions plus production scenarios and coding discussions **Coverage:**  Tasks • ThreadPool • Cancellation • Concurrency • Resilience • HTTP • EF Core • Async Streams • Channels **Senior expectation:**  Scalability, thread-pool behavior, failure handling, bounded concurrency, diagnostics and architecture Interview tip: for 12+ years, do not stop at 'async avoids blocking'. Explain thread-pool starvation, bounded concurrency, cancellation, retries, idempotency, observability and production trade-offs.

### Contents

**Total:**  192 questions & answers

### Async Programming Fundamentals

**Q. What is asynchronous programming?**

Asynchronous programming allows a program to start an operation and continue doing other useful work instead of blocking until that operation completes. In .NET, it is commonly used for I/O such as HTTP, database, file, and messaging operations.

**Q. Why is asynchronous programming important in server-side .NET applications?**

It allows request threads to be released while I/O is in progress, improving scalability and throughput under concurrent workloads. Async does not make the external operation itself faster; it reduces unnecessary thread blocking.

**Q. Asynchronous vs synchronous programming?**

Synchronous code waits for an operation before continuing. Asynchronous code can suspend the current operation while waiting for an asynchronous result and resume later, allowing resources such as threads to serve other work.

**Q. Asynchronous vs parallel programming?**

Asynchronous programming is primarily about not blocking while work is waiting, especially I/O. Parallelism is about executing CPU work simultaneously, often across multiple cores. They solve different problems and can be combined.

**Q. Concurrency vs parallelism?**

Concurrency means multiple operations can make progress during overlapping periods. Parallelism means work is actually executing simultaneously. A web API can have high asynchronous concurrency without running every request on a separate CPU core.

**Q. What is I/O-bound work?**

Work dominated by waiting for external resources such as databases, HTTP services, files, or queues. Async/await is particularly valuable for I/O-bound workloads.

**Q. What is CPU-bound work?**

Work that primarily consumes CPU, such as image processing, encryption, compression, or complex calculations. Async I/O alone does not make CPU-bound work faster; controlled parallelism or dedicated workers may be more appropriate.

**Q. Does async/await create a new thread?**

No. async/await is a language and runtime pattern for composing asynchronous operations. For I/O-bound operations, the thread can return to the pool while the operation is pending.

**Q. Does async make code faster?**

Not necessarily. It often improves scalability and responsiveness by avoiding blocked threads. The underlying I/O operation still takes roughly the same time.

**Q. What is non-blocking I/O?**

An operation where the application does not keep a thread blocked while waiting for an external resource. Completion is signaled asynchronously and the continuation can resume later.

**Q. What is a Task in .NET?**

Task represents an asynchronous operation that may complete successfully, fault, or be canceled. Task<T> additionally represents a result.

**Q. Task vs Thread?**

A Thread is an execution resource managed by the runtime/OS. A Task is an abstraction representing asynchronous work and can use thread-pool threads for CPU work or represent completion of I/O without holding a thread while waiting.

**Q. What is Task<T>?**

Task<T> represents an asynchronous operation that eventually produces a value of type T.

**Q. What is ValueTask<T>?**

ValueTask<T> can reduce allocations in some high-performance scenarios when an operation frequently completes synchronously. It should not be used automatically; Task is simpler and usually preferable unless profiling supports ValueTask.

**Q. What is a completed Task?**

A Task can already be completed successfully, faulted, or canceled. Awaiting a completed Task can continue without an asynchronous suspension.

### async and await — Most Asked

**Q. How does async/await work internally at a high level?**

The compiler transforms an async method into a state machine. At an incomplete await, the method can return control to its caller; when the awaited operation completes, the continuation resumes from the appropriate state.

**Q. What does the async keyword do?**

It allows a method to use await and changes how its result is represented. It does not itself make every operation inside the method asynchronous.

**Q. What does await do?**

await asynchronously waits for an awaitable operation. If the operation is incomplete, the method can yield control and resume later; if already complete, continuation may proceed immediately.

**Q. Can an async method run synchronously?**

Yes. If an awaited Task is already complete, the method may continue synchronously until it reaches an incomplete await.

**Q. Why should async methods usually return Task or Task<T>?**

They allow callers to compose, await, cancel, and observe completion/failure. async void should generally be reserved for event handlers.

**Q. Why is async void dangerous?**

Callers cannot await it or reliably observe exceptions. It also complicates testing and composition. Prefer Task-returning methods except for framework event-handler signatures that require void.

**Q. Can constructors be async?**

C# constructors cannot be async. Use an async factory method, initialization method, or redesign so asynchronous work occurs outside object construction.

**Q. Can a property getter be async?**

Not directly using an async property syntax. If retrieving the value requires asynchronous work, use an appropriately named Task-returning method such as GetDataAsync.

**Q. What is ConfigureAwait(false)?**

It tells an await not to capture the current synchronization context for the continuation. It can reduce context-related overhead and avoid certain library-level coupling. ASP.NET Core generally has no classic request SynchronizationContext, but the choice still matters for reusable libraries and specific environments.

**Q. What happens when an awaited Task faults?**

The exception is propagated at the await point. If it is not handled, it faults the returned Task and eventually propagates to the caller.

**Q. What happens when an awaited Task is canceled?**

Awaiting it typically throws an OperationCanceledException (often TaskCanceledException in some APIs), and the returned Task becomes canceled when cancellation is represented appropriately.

**Q. Can you use await inside a catch/finally?**

Yes, modern C# supports await in catch and finally blocks. Be careful to preserve the original exception and cancellation semantics.

**Q. Why should you avoid async over sync wrappers?**

Wrapping synchronous blocking work inside Task.Run or a fake async method does not make the underlying operation truly asynchronous and can consume extra thread-pool threads.

### SynchronizationContext, ExecutionContext & ConfigureAwait

**Q. What is SynchronizationContext?**

It is an abstraction that controls where asynchronous continuations may execute. UI frameworks historically use it to return to the UI thread. Modern ASP.NET Core does not install the classic ASP.NET request SynchronizationContext.

**Q. What is the classic async deadlock scenario?**

A caller blocks on an async operation using .Result or .Wait(), while the async continuation tries to resume on a captured context that is blocked by the caller. This is especially associated with UI and classic ASP.NET environments.

**Q. Why is .Result or .Wait() dangerous?**

They synchronously block threads and can cause thread-pool starvation, reduced scalability, and in context-bound environments, deadlocks.

**Q. Does ASP.NET Core have the classic SynchronizationContext deadlock problem?**

ASP.NET Core does not use the classic ASP.NET request SynchronizationContext, so that specific deadlock pattern is less common. However, blocking async code is still harmful because it consumes thread-pool threads and can cause starvation.

**Q. What is ExecutionContext?**

It carries ambient execution information such as AsyncLocal values and security-related context across asynchronous continuations. It is different from SynchronizationContext.

**Q. When would you use ConfigureAwait(false)?**

Commonly in reusable libraries where continuation affinity is not required. Application code can often use normal await, especially in ASP.NET Core, unless there is a specific reason to avoid context capture.

**Q. Can ConfigureAwait(false) fix every async deadlock?**

No. It can avoid certain synchronization-context capture problems, but blocking, locks, dependency cycles, and other design issues can still cause deadlocks or starvation.

### Task Scheduling & ThreadPool

**Q. What is the .NET ThreadPool?**

It is a managed pool of worker threads used for many asynchronous continuations and CPU-bound work. Efficient use of the pool is important for server scalability.

**Q. What is thread-pool starvation?**

It occurs when available thread-pool threads are blocked or consumed faster than the runtime can provide usable capacity. Symptoms can include rising latency, request queues, and apparently stuck asynchronous operations.

**Q. How can synchronous blocking cause thread-pool starvation?**

If many requests block on I/O or on other Tasks, they occupy worker threads while waiting. Under load, new work may have to wait for threads, creating a feedback loop and high latency.

**Q. What is Task.Run?**

Task.Run schedules CPU-bound work on the thread pool. It is not generally required for naturally asynchronous I/O and can be harmful in server request paths if used to hide blocking work.

**Q. Should you use Task.Run for database calls?**

Usually no. Modern database APIs expose asynchronous I/O methods; await those directly rather than wrapping them in Task.Run.

**Q. When is Task.Run appropriate in a web API?**

Potentially for genuinely CPU-bound work that should be isolated from the request's current execution flow, but it must be bounded and evaluated carefully. For long-running work, a background worker/queue is often a better architecture.

**Q. TaskScheduler vs ThreadPool?**

TaskScheduler determines how Tasks are scheduled. The default TaskScheduler generally uses the thread pool for Task execution, while custom schedulers can implement different scheduling policies.

### Common Async Anti-Patterns

**Q. Why is async-over-sync a problem?**

Calling synchronous APIs inside async methods still blocks threads. Naming a method Async does not make its internal operations asynchronous.

**Q. What is sync-over-async?**

It is synchronously waiting on asynchronous work using .Wait(), .Result, or similar. It can cause starvation and deadlocks and reduces scalability.

**Q. What is fake async?**

A method returns Task but performs blocking synchronous work, perhaps via Task.FromResult or an unnecessary Task.Run. It gives callers an async-looking API without true non-blocking behavior.

**Q. Why is Task.Run(async () => ...) often a code smell?**

It can add an unnecessary thread-pool hop for I/O and complicate cancellation/error handling. It is only justified when deliberately offloading suitable CPU-bound work.

**Q. Why should you avoid fire-and-forget Tasks?**

Exceptions can be lost or unobserved, application shutdown can interrupt work, and there is no lifecycle ownership. Use a durable queue/background service for important work.

**Q. What is async void fire-and-forget?**

An async void method cannot be awaited by the caller and exceptions are difficult to manage. It is generally inappropriate for business operations.

**Q. Why is .GetAwaiter().GetResult() not a safe universal solution?**

It still blocks synchronously. It may avoid one exception-wrapping behavior but does not solve thread starvation or context-related deadlocks.

**Q. Why is Thread.Sleep bad in async server code?**

It blocks a thread. Use await Task.Delay for asynchronous waiting when a delay is genuinely required.

**Q. Why can lock around await be problematic?**

C# does not allow await inside a lock statement. Holding synchronization primitives across asynchronous boundaries requires different designs such as SemaphoreSlim, but the critical section should remain short.

**Q. Why is async code with unbounded concurrency dangerous?**

Starting thousands of operations simultaneously can exhaust sockets, database connections, memory, downstream quotas, and thread-pool resources. Use bounded concurrency.

### Parallelism & Concurrent Async Work

**Q. How do you run independent async operations concurrently?**

Start the Tasks without awaiting each one immediately, then await Task.WhenAll. This allows independent I/O operations to overlap.

**Q. Sequential await vs Task.WhenAll?**

Sequential awaits wait for each operation before starting the next. Task.WhenAll starts independent operations so their waiting periods overlap, usually reducing total latency.

**Q. When should you not use Task.WhenAll?**

When operations depend on one another, when unbounded concurrency would overload dependencies, or when failure/cancellation semantics require controlled execution.

**Q. What happens if one Task in Task.WhenAll fails?**

The combined Task faults when the operation set completes. You should inspect/log relevant individual task failures where necessary and handle cancellation and partial-success semantics explicitly.

**Q. How do you limit concurrency?**

Use a bounded mechanism such as SemaphoreSlim, Channel, Parallel.ForEachAsync with appropriate settings, or a queue/worker architecture. Choose the limit based on downstream capacity.

**Q. SemaphoreSlim vs lock for async code?**

SemaphoreSlim supports asynchronous waiting through WaitAsync and is suitable for limiting concurrent asynchronous operations. lock is for synchronous critical sections and cannot contain await.

**Q. How do you process 100,000 URLs concurrently?**

Do not start 100,000 unrestricted Tasks. Use bounded concurrency, HttpClient reuse, cancellation, timeouts, retries for transient errors, and backpressure.

**Q. Parallel.ForEachAsync vs Task.WhenAll?**

Task.WhenAll is straightforward when you already have a bounded set of operations. Parallel.ForEachAsync is useful for processing an enumerable with controlled concurrency.

**Q. When should CPU work use parallelism?**

When the workload is sufficiently CPU-intensive and parallel execution outweighs overhead. Measure CPU utilization and ensure you do not starve request-processing resources.

### Cancellation — Senior-Level Questions

**Q. What is CancellationToken?**

It is a cooperative cancellation mechanism. A caller signals cancellation and the operation checks/propagates the token to stop safely.

**Q. Does CancellationToken forcibly terminate a Task?**

No. Cancellation is cooperative. The operation must observe the token or pass it to APIs that support cancellation.

**Q. How do you propagate cancellation through a .NET API?**

Accept CancellationToken at the endpoint/service boundary and pass it through HTTP, database, queue, and long-running operation calls where supported.

**Q. What is CancellationTokenSource?**

It controls cancellation and exposes a Token. The source can be canceled manually or configured with time-based cancellation.

**Q. CancellationTokenSource timeout vs HttpClient timeout?**

Both can bound operations, but a CancellationToken can be propagated consistently across a whole workflow. A service often benefits from an explicit operation budget plus dependency-specific timeouts.

**Q. What is linked cancellation?**

CancellationTokenSource.CreateLinkedTokenSource combines multiple cancellation sources so an operation can stop when any relevant parent token is canceled.

**Q. Should cancellation be logged as an error?**

Usually not as an unexpected error. Request-aborted cancellation and normal shutdown should be handled as expected control flow, while distinguishing genuine failures.

**Q. What should happen to a partially completed batch after cancellation?**

Persist progress/checkpoints where necessary, make completed operations idempotent, stop safely, and resume from a known state if the business workflow requires durability.

### Exception Handling in Async Code

**Q. How are exceptions propagated through async methods?**

Exceptions are captured by the returned Task and rethrown at the await point. This makes asynchronous exception handling composable.

**Q. try/catch around await vs around Task creation?**

To catch the asynchronous operation's exception, await the Task inside the try block. Merely creating the Task does not wait for its completion.

**Q. How do you handle exceptions from Task.WhenAll?**

Await the combined Task and handle the failure at the workflow boundary. For detailed diagnostics, inspect the individual Tasks or retain their operation identifiers rather than losing context.

**Q. What is the difference between cancellation and failure?**

Cancellation is a cooperative request to stop; failure represents an unexpected unsuccessful outcome. Treat them differently in logging, retry, metrics, and API responses.

**Q. Should all exceptions be retried?**

No. Retry only transient failures and only when the operation is safe or idempotent. Validation, authorization, programming errors, and many business conflicts should not be blindly retried.

**Q. How do retries interact with async code?**

Use asynchronous delays such as Task.Delay with cancellation, bounded exponential backoff, jitter, and a maximum attempt count. Avoid blocking sleeps.

**Q. How do you avoid duplicate side effects after async retries?**

Use idempotency keys, durable operation state, unique constraints, and idempotent downstream APIs.

### Async HTTP & REST APIs

**Q. How should HttpClient be used asynchronously?**

Use HttpClient's async methods such as SendAsync/GetAsync, reuse clients through IHttpClientFactory or appropriate long-lived instances, pass cancellation, set timeouts, and observe responses correctly.

**Q. Why should you not create HttpClient per request?**

Repeated creation can cause connection-management problems and unnecessary overhead. Reuse handlers/connections through IHttpClientFactory or suitable long-lived clients.

**Q. How do you handle slow downstream APIs asynchronously?**

Use strict timeouts, cancellation, bounded retries for transient failures, circuit breakers, bulkheads, and asynchronous workflows for long-running operations.

**Q. How do you run multiple HTTP calls concurrently?**

Start independent calls and await Task.WhenAll, but limit concurrency when calling many endpoints.

**Q. How do you stream a large HTTP response?**

Use response streaming rather than buffering the entire content, and process it incrementally with cancellation support.

**Q. What is response buffering risk?**

Buffering large responses can create high memory usage and GC pressure. Streaming can reduce memory requirements for suitable workloads.

**Q. How do you handle HTTP 429 asynchronously?**

Respect server-provided retry guidance where appropriate, use bounded backoff/jitter, and enforce client-side concurrency/rate limits.

**Q. How do you avoid retrying non-idempotent HTTP requests incorrectly?**

Use idempotency support where available, persist operation identity, and retry only when the operation semantics guarantee safe repetition.

### Async Database & EF Core

**Q. How do you query EF Core asynchronously?**

Use methods such as ToListAsync, SingleAsync, FirstOrDefaultAsync, SaveChangesAsync, and other provider-supported async APIs, passing CancellationToken where available.

**Q. Does EF Core async make the database query itself faster?**

No. It primarily prevents the application thread from blocking while the database operation is in progress, improving server scalability.

**Q. What is the danger of calling ToListAsync too early?**

It materializes data before later filtering/projection can be translated to SQL, potentially transferring and storing far more data than necessary.

**Q. Can you run multiple operations concurrently on the same DbContext?**

Generally no. DbContext is not thread-safe and does not support multiple concurrent operations on the same instance. Await one operation before starting another, or use separate contexts when parallelism is genuinely required.

**Q. How do you process many database records asynchronously?**

Use streaming/batching, efficient projections, appropriate indexes, controlled concurrency, cancellation, and checkpointing. Avoid loading the entire dataset into memory.

**Q. Should database transactions remain open while awaiting external APIs?**

Usually no. Holding a transaction while waiting on a remote service increases lock duration and failure exposure. Persist state and use an asynchronous workflow/compensation when the process spans systems.

**Q. How do you prevent connection pool exhaustion?**

Use async database calls, avoid excessive concurrency, keep transactions short, dispose resources correctly, optimize slow queries, and monitor connection usage.

**Q. How does cancellation help database workloads?**

Passing CancellationToken allows the provider to cancel work when a request is aborted or an operation budget expires, reducing wasted database work when supported.

### Async Streams & IAsyncEnumerable

**Q. What is IAsyncEnumerable<T>?**

It represents an asynchronously enumerable sequence where elements can arrive over time without requiring the entire collection to be loaded first.

**Q. What is await foreach?**

It asynchronously iterates over an IAsyncEnumerable<T>, allowing each element to be processed as it becomes available.

**Q. Why use async streams?**

They are useful for large datasets, streaming APIs, paginated remote data, message consumption, and workflows where processing can begin before the full result is available.

**Q. IEnumerable vs IAsyncEnumerable?**

IEnumerable enumerates synchronously. IAsyncEnumerable supports asynchronous production/consumption of elements and is useful when obtaining each item involves asynchronous work.

**Q. How do you cancel an async stream?**

Use cancellation support such as WithCancellation(token) where supported and ensure the underlying iterator honors cancellation.

**Q. What is the memory advantage of async streams?**

They can avoid materializing the entire dataset at once, reducing memory usage and allowing incremental processing.

**Q. When should you avoid async streams?**

When the dataset is small and simple materialization is clearer, or when downstream consumers require the entire collection before processing.

### Channels & Producer-Consumer

**Q. What is System.Threading.Channels?**

Channels provide an asynchronous producer-consumer abstraction for passing data safely between tasks, with support for bounded capacity and backpressure.

**Q. Why use a bounded Channel?**

It limits queued items and prevents producers from overwhelming consumers or consuming unbounded memory.

**Q. How does backpressure work with Channel?**

When the bounded channel is full, producers can asynchronously wait for capacity instead of continuously allocating or dropping work.

**Q. When would you use Channel instead of Task.WhenAll?**

When work is continuously produced, needs controlled consumption, or benefits from a queue-like pipeline rather than a fixed set of Tasks.

**Q. How do you gracefully shut down a Channel-based worker?**

Complete the writer, let consumers drain remaining items if appropriate, propagate cancellation, await worker Tasks, and persist important work before process termination.

**Q. How do you handle failed messages in a Channel worker?**

Catch failures per item, apply bounded retry or route the item to durable error handling. Do not let one bad item terminate the entire worker loop.

### Async Background Processing

**Q. When should long-running work leave the HTTP request?**

When it can exceed request timeouts, needs durable retries, involves heavy processing, or should survive client disconnects. Use a queue and background worker architecture.

**Q. Why is Task.Run not a durable background-job solution?**

The Task is tied to the application process. A restart, deployment, crash, or scale-in event can lose the work.

**Q. How do you design reliable background processing?**

Persist job state, enqueue work durably, process with idempotent handlers, use retries/dead-letter handling, track status, and support graceful shutdown.

**Q. How do you avoid duplicate background jobs?**

Use idempotency keys, unique job identifiers, durable state, and transactional enqueue/outbox patterns when the job originates from a database transaction.

**Q. How do you handle graceful shutdown of workers?**

Stop accepting new work, cancel processing with a bounded shutdown window, finish safe in-flight operations, persist progress, and await worker completion.

**Q. How do you scale background consumers?**

Increase worker instances or controlled concurrency while respecting downstream capacity. Monitor queue depth, processing latency, failure rate, and resource utilization.

**Q. How do you guarantee a job is never lost?**

Use durable messaging and persistent job state. Exactly-once end-to-end is difficult, so design for at-least-once delivery plus idempotent processing.

### Async Deadlocks, Races & Thread Safety

**Q. What causes an async deadlock?**

Common causes include synchronous blocking on Tasks while a continuation requires a blocked context, lock/resource cycles, and waiting dependencies that cannot make progress.

**Q. What is a race condition in async code?**

It occurs when concurrent operations access shared state without correct synchronization, producing results that depend on timing.

**Q. Can async code have race conditions?**

Yes. Async does not make shared state safe. Multiple continuations can interleave and update shared mutable state concurrently.

**Q. How do you protect shared async state?**

Prefer immutable/stateless designs. When coordination is required, use appropriate synchronization such as SemaphoreSlim, concurrent collections, atomic operations, or other carefully chosen primitives.

**Q. SemaphoreSlim.WaitAsync vs lock?**

WaitAsync can asynchronously wait without blocking a thread. lock is a synchronous mutual-exclusion primitive and cannot contain await.

**Q. Can ConcurrentDictionary make all operations safe?**

No. Individual operations are thread-safe, but compound read-modify-write sequences may still need atomic APIs or additional coordination.

**Q. How do you diagnose an async race condition?**

Reproduce under concurrency, add correlation/operation identifiers, inspect shared-state transitions, use stress/load tests, and simplify ownership of mutable state.

### Async Performance & Diagnostics

**Q. How do you diagnose slow asynchronous code?**

Measure end-to-end latency and dependency latency, inspect traces, Task concurrency, thread-pool behavior, database/HTTP timings, allocations, retries, and queue depth.

**Q. Why can an async API still have poor scalability?**

It may contain hidden synchronous blocking, excessive concurrency, slow dependencies, unbounded Tasks, lock contention, large allocations, or CPU-bound work on request threads.

**Q. What metrics indicate thread-pool starvation?**

Rising request latency and queueing, increasing thread counts without proportional throughput, slow Task continuations, and runtime/thread-pool counters can indicate starvation.

**Q. How can excessive concurrency hurt performance?**

It can exhaust connections, sockets, CPU, memory, downstream quotas, and service capacity. More concurrent Tasks do not always mean more throughput.

**Q. How do you benchmark async code?**

Use realistic workloads, warm-up, controlled concurrency, representative I/O, and measure throughput, p50/p95/p99 latency, allocations, CPU, and dependency behavior. Avoid benchmarks that only measure Task creation.

**Q. What is allocation overhead in async code?**

Async state machines, Tasks, closures, captured variables, and buffers can create allocations. Optimize only after profiling; clarity and correct asynchronous behavior come first.

**Q. When can ValueTask improve performance?**

When a high-frequency operation often completes synchronously and allocation reduction matters. Validate with benchmarks before introducing it because its usage semantics are more restrictive than Task.

### Senior / Principal Product-Based Scenarios

**Q. A .NET API's p99 latency jumps from 300 ms to 5 seconds under load. How do you investigate async**

**behavior?**

Check for sync-over-async, thread-pool starvation, downstream latency, connection-pool exhaustion, unbounded concurrency, retry amplification, GC pressure, and CPU saturation. Use distributed traces and runtime metrics to identify the bottleneck before changing code.

**Q. Your team uses Task.Run around every service call. What would you say in a design review?**

Explain that I/O APIs should be awaited directly. Task.Run does not make an I/O operation inherently asynchronous and can consume thread-pool resources. Remove unnecessary wrappers and use Task.Run only for deliberate CPU-bound isolation.

**Q. A developer uses .Result inside ASP.NET Core. Is it always a deadlock?**

Not necessarily the classic SynchronizationContext deadlock, because ASP.NET Core lacks the classic request context. But it is still a scalability risk because it blocks a thread and can contribute to thread-pool starvation.

**Q. You need to call five independent downstream services. Sequential or parallel?**

Start them concurrently and use Task.WhenAll if they are independent, but apply timeouts, cancellation, resilience, and concurrency limits. If downstream capacity is constrained, controlled concurrency may be better.

**Q. You need to process one million records. How would you design it?**

Do not create one million Tasks. Use bounded batching or an async stream, controlled concurrency, backpressure, cancellation, checkpoints, idempotent processing, and durable background execution.

**Q. A service calls an external API and then updates the database. How do you handle retries safely?**

Do not assume the external operation failed just because the response timed out. Use idempotency keys, durable operation state, reconciliation where needed, and carefully ordered state transitions.

**Q. A request is canceled by the client halfway through a database operation. What should happen?**

Propagate RequestAborted/CancellationToken to the database and downstream operations where supported. Stop unnecessary work, release resources, and distinguish expected cancellation from actual service failure.

**Q. An async worker occasionally processes the same message twice. What is your design response?**

Assume at-least-once delivery. Use stable message IDs/idempotency keys, durable deduplication or unique constraints, and make side effects idempotent.

**Q. Your API starts 10,000 Tasks at once and database connections are exhausted. What is wrong?**

The concurrency is unbounded relative to database capacity. Introduce bounded concurrency/backpressure and align worker/request concurrency with connection pool and database capacity.

**Q. How would you design an async order-processing workflow?**

Accept the command, persist order state transactionally, publish an event through an Outbox, process inventory/payment asynchronously, use idempotent consumers and state transitions, and expose a clear pending/completed/failed status.

**Q. When would you choose a queue over direct async calls?**

When work is long-running, bursty, retryable, independently scalable, or should survive client disconnects and application restarts.

**Q. How would you explain async programming to a Principal Engineer interviewer in one sentence?**

Async is primarily a scalability mechanism for non-blocking waits: it lets the application release execution resources while I/O is pending, while controlled concurrency, cancellation, resilience, and correct ownership make the overall system reliable.

### Coding & Practical Interview Questions

**Q. Write a method that calls two independent APIs concurrently.**

Start both Task-returning calls without awaiting either immediately, then await Task.WhenAll or await the individual tasks afterward. Pass cancellation tokens and apply appropriate timeouts.

**Q. Write a bounded async processor.**

Use a bounded Channel or SemaphoreSlim/worker pool to cap concurrent operations. Each worker should observe cancellation, handle failures per item, and expose completion state.

**Q. Write an async retry helper.**

Accept a Func<Task>, retry only known transient exceptions, use bounded exponential backoff with jitter, await Task.Delay with cancellation, and stop after a maximum attempt count.

**Q. How would you implement timeout around an async operation?**

Use a CancellationTokenSource with a timeout and pass its token into the operation where supported. Ensure the underlying operation actually honors cancellation.

**Q. How would you process an IAsyncEnumerable concurrently?**

Use controlled parallelism rather than starting an unbounded Task for every item. Read items asynchronously and dispatch them through a bounded worker/Channel or controlled concurrency mechanism.

**Q. How would you write an async method that supports cancellation?**

Accept CancellationToken, pass it to every cancellable downstream operation, check it at meaningful boundaries, and allow OperationCanceledException to propagate appropriately.

**Q. How would you unit-test an async method?**

Make the test itself async, await the method, assert results/exceptions, avoid .Result/.Wait(), and use deterministic fakes/mocks for asynchronous dependencies.

**Q. How would you test concurrency limits?**

Create a test dependency that tracks concurrent executions, run enough operations to stress the implementation, and assert the observed maximum never exceeds the configured limit.

**Q. How would you test cancellation?**

Use a controllable dependency or TaskCompletionSource, cancel the token, await the operation, and verify it stops and releases resources without being treated as an unexpected failure.

**Q. How would you identify hidden synchronous blocking in code review?**

Look for .Result, .Wait(), GetAwaiter().GetResult(), Thread.Sleep, synchronous HTTP/database/file calls inside async paths, and locks around operations that should be asynchronous.

### Rapid Revision — Top 45

**Q. Async programming?**

Perform work without blocking while waiting, especially for I/O.

**Q. async keyword?**

Enables await and async method semantics; it does not automatically make work asynchronous.

**Q. await?**

Asynchronously waits for an awaitable and resumes when it completes.

**Q. Task?**

Represents asynchronous operation state/completion.

**Q. Task<T>?**

Task that produces a result.

**Q. ValueTask?**

Lower-allocation option for specific high-frequency completion patterns.

**Q. async void?**

Avoid except for event handlers.

**Q. Task vs Thread?**

Task is an operation abstraction; Thread is an execution resource.

**Q. I/O-bound?**

Work dominated by waiting on external resources.

**Q. CPU-bound?**

Work dominated by computation.

**Q. Concurrency?**

Multiple operations can make progress over overlapping periods.

**Q. Parallelism?**

Work executes simultaneously.

**Q. Task.Run?**

Schedules work on the thread pool; primarily for suitable CPU-bound work.

**Q. Task.WhenAll?**

Waits for multiple Tasks and enables concurrent independent operations.

**Q. SemaphoreSlim?**

Async-compatible coordination/concurrency limiting primitive.

**Q. CancellationToken?**

Cooperative cancellation signal.

**Q. CancellationTokenSource?**

Controls and creates cancellation tokens.

**Q. ConfigureAwait(false)?**

Avoids capturing a synchronization context for that await.

**Q. SynchronizationContext?**

Controls continuation context in environments that provide one.

**Q. ExecutionContext?**

Carries ambient execution information across async flow.

**Q. Thread-pool starvation?**

Threads are blocked/consumed faster than useful capacity can be provided.

**Q. Sync-over-async?**

Blocking on asynchronous work with Wait/Result.

**Q. Async-over-sync?**

Wrapping blocking operations in an async-looking API.

**Q. Fire-and-forget?**

Unowned background work that can lose failures/lifecycle guarantees.

**Q. Backpressure?**

Limiting producers so consumers/dependencies are not overwhelmed.

**Q. Bounded concurrency?**

Restricting simultaneous operations to a safe capacity.

**Q. Async stream?**

IAsyncEnumerable producing items asynchronously.

**Q. await foreach?**

Asynchronously iterates an IAsyncEnumerable.

**Q. Channel?**

Async producer-consumer queue with optional bounded capacity.

**Q. Why async DB?**

Avoid blocking application threads while database I/O is pending.

**Q. Why async HTTP?**

Avoid blocking while waiting for remote network operations.

**Q. DbContext concurrency?**

A DbContext instance should not be used for concurrent operations.

**Q. Retry?**

Repeat transient failures with bounded backoff and safe semantics.

**Q. Timeout?**

Upper bound on waiting/operation duration.

**Q. Circuit breaker?**

Stops repeated calls to a failing dependency.

**Q. Idempotency?**

Repeated operation has the same intended effect.

**Q. Race condition?**

Timing-dependent incorrect behavior from concurrent shared-state access.

**Q. Deadlock?**

Operations wait indefinitely for each other/resources.

**Q. Thread.Sleep?**

Blocks a thread; use Task.Delay for async waiting.

**Q. Task.WhenAll risk?**

Unbounded creation can overload dependencies.

**Q. Production async rule?**

Async all the way from endpoint to I/O boundary.

**Q. Do not block?**

Avoid Result, Wait and synchronous waits in async paths.

**Q. Measure?**

Use traces, runtime metrics, dependency latency and load tests.

**Q. Principal-level focus?**

Scalability, bounded concurrency, failure semantics, cancellation, resilience and operational behavior.
