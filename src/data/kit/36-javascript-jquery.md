---
title: Q&A: JavaScript and jQuery
group: Core .NET, cloud and architecture (Q&A)
summary: About 112 questions with answers, kept in the order and wording of the original preparation notes.
---

Top Interview Questions & Answers • Fundamentals • Advanced JavaScript • jQuery • DOM • Async • Browser • Security • Performance

### Senior / Principal Interview Preparation — 12+ Years

### JavaScript Fundamentals

**Q. What is JavaScript?**

JavaScript is a dynamically typed programming language used heavily for browser applications and also for server-side and tooling workloads. Its core language is standardized by ECMAScript.

**Q. var, let and const — what is the difference?**

var is function-scoped and hoisted with an initial undefined binding. let and const are block-scoped and have a temporal dead zone before initialization. const prevents reassignment of the binding, not mutation of an object.

**Q. What is hoisting?**

Declarations are processed before execution within their scope. Function declarations can be called before their source position; let and const are hoisted but remain inaccessible during their temporal dead zone.

**Q. == vs ===?**

== performs type coercion before comparison in many cases; === compares without implicit type conversion. Prefer === for predictable comparisons.

**Q. null vs undefined?**

undefined generally means a value is missing/uninitialized, while null is an explicit empty value. APIs and application conventions should use them consistently.

**Q. Primitive vs reference values?**

JavaScript primitives include string, number, bigint, boolean, undefined, symbol and null. Objects, arrays and functions are reference values; variables hold references to them.

**Q. What is NaN?**

NaN means Not-a-Number and is a special numeric value representing an invalid numeric result. Use Number.isNaN() for reliable checks.

**Q. What is type coercion?**

JavaScript may implicitly convert values between types during operations. Senior developers should understand coercion rules and avoid relying on surprising conversions.

**Q. What are template literals?**

Backtick strings support interpolation with ${...}, multiline text and tagged-template capabilities.

**Q. Spread vs rest syntax?**

Spread expands an iterable/object into elements or properties. Rest collects remaining arguments/elements/properties into a new value.

### Scope, Closures & Functions

**Q. What is lexical scope?**

A function resolves variables based on where it is defined in source code, not where it is called.

**Q. What is a closure?**

A closure is a function together with access to variables from its lexical environment. It is useful for encapsulation, callbacks, factories and maintaining state.

**Q. Give a practical closure example.**

A factory can create a private counter variable and return increment/read functions. The returned functions retain access to that variable after the factory finishes.

**Q. Function declaration vs function expression?**

A declaration defines a function as part of the surrounding scope and is hoisted. An expression creates a function value at runtime and can be assigned to a variable.

**Q. Arrow function vs normal function?**

Arrow functions have lexical this, do not have their own arguments object, and cannot be used as constructors. Normal functions have their own this depending on invocation.

**Q. What is an IIFE?**

An Immediately Invoked Function Expression executes as soon as it is created. Historically it was used for private scope and avoiding global variables.

**Q. What is currying?**

Currying transforms a function taking multiple arguments into a sequence of functions taking one or fewer arguments, enabling reusable partially applied functions.

**Q. What is memoization?**

Memoization caches function results for repeated inputs. It can improve performance for expensive pure computations but requires careful cache-size and invalidation decisions.

**Q. What is a higher-order function?**

A function that receives another function as an argument, returns a function, or both. map, filter and reduce are common examples.

**Q. Why are closures sometimes a memory concern?**

Closures retain references to captured values. Long-lived event handlers, timers or subscriptions can therefore keep large object graphs alive unnecessarily.

### this, Objects & Prototypes

**Q. How does this work in JavaScript?**

this is determined primarily by how a function is invoked, except arrow functions which capture this lexically.

**Q. What do call, apply and bind do?**

call invokes a function with an explicit this and individual arguments; apply does the same with an argument array; bind returns a new function with this and optionally arguments bound.

**Q. What is prototypal inheritance?**

Objects can delegate property/method lookup to another object through their prototype chain.

**Q. __proto__ vs prototype?**

An object's internal prototype determines property lookup. A constructor function's prototype property is the object assigned as the prototype for instances created with new.

**Q. Object.create() use case?**

It creates an object with a specified prototype, useful for explicit prototype-based composition and objects with no Object.prototype inheritance.

**Q. Shallow copy vs deep copy?**

Spread/Object.assign create shallow copies. Nested objects remain shared. Deep copying requires an appropriate strategy such as structuredClone where supported, while considering unsupported values and application semantics.

**Q. What is destructuring?**

It extracts values from arrays or properties from objects into variables, often making code clearer.

**Q. Object.freeze vs seal?**

freeze prevents adding, removing or changing own properties; seal prevents adding/removing but allows changing existing writable properties. Neither recursively freezes nested objects.

**Q. How do you check own properties safely?**

Object.hasOwn(obj, key) is the modern direct approach. It avoids pitfalls of inherited properties and objects with overridden hasOwnProperty.

**Q. Class syntax: does JavaScript use classical inheritance internally?**

class provides a cleaner syntax for JavaScript's prototype-based model. Under the hood, method dispatch still uses prototypes.

### Async JavaScript & Event Loop

**Q. What is the JavaScript event loop?**

JavaScript executes synchronous code on its call stack and uses queues plus the event loop to process asynchronous callbacks when the stack is available.

**Q. Microtask vs macrotask?**

Promise callbacks and queueMicrotask are microtasks. Timers and many I/O callbacks are scheduled as tasks/macrotasks. Microtasks are generally drained before the next task proceeds.

**Q. What is a Promise?**

A Promise represents the eventual result of an asynchronous operation. It can be pending, fulfilled or rejected.

**Q. async/await — what happens internally?**

An async function returns a Promise. await pauses that function's continuation until the awaited value settles, allowing other work on the event loop to proceed.

**Q. Promise.all vs allSettled?**

Promise.all fails fast when one promise rejects. Promise.allSettled waits for all and reports each outcome.

**Q. Promise.race vs any?**

race settles on the first settled promise. any fulfills on the first fulfillment and rejects only if all promises reject.

**Q. Why doesn't await block the browser thread?**

await suspends the async function's continuation rather than blocking the JavaScript thread. The runtime can process other queued work.

**Q. How do you cancel fetch?**

Use AbortController and pass its signal to fetch. Cancellation should be connected to component/request lifecycle where appropriate.

**Q. What is debouncing?**

Debouncing delays execution until activity stops for a specified interval. It is useful for search boxes and resize/input handlers.

**Q. What is throttling?**

Throttling limits execution to at most a defined frequency. It is useful for scroll, mousemove and high-frequency events.

**Q. How do you handle async errors?**

Use try/catch around awaited operations or attach rejection handling. At application boundaries, log safely and translate failures into appropriate user/API behavior.

**Q. What causes race conditions in async UI code?**

Responses may complete out of order. Use request IDs, AbortController, state guards or cancellation so stale responses cannot overwrite newer state.

### DOM & Browser

**Q. What is the DOM?**

The Document Object Model represents the document as an object tree that JavaScript can inspect and modify.

**Q. querySelector vs getElementById?**

querySelector accepts CSS selectors and returns the first match. getElementById directly finds an element by ID and communicates intent clearly.

**Q. What is event bubbling?**

An event originating on a child can propagate upward through its ancestors. Bubbling enables event delegation.

**Q. What is event capturing?**

Capturing is the earlier propagation phase from the document toward the target before the target/bubbling phases.

**Q. What is event delegation?**

Attach one handler to a stable ancestor and inspect the event target rather than registering handlers for every child. It reduces handler count and works well with dynamic content.

**Q. preventDefault vs stopPropagation?**

preventDefault stops the browser's default action. stopPropagation stops propagation to other levels; it does not itself prevent the default action.

**Q. innerHTML vs textContent?**

innerHTML parses HTML and can create XSS risk with untrusted input. textContent treats content as text and is safer for plain text.

**Q. localStorage vs sessionStorage vs cookies?**

localStorage persists by origin, sessionStorage is scoped to a browser tab/session, and cookies can be sent with HTTP requests and support security attributes such as HttpOnly and Secure.

**Q. What is the same-origin policy?**

A browser security boundary restricting how a document from one origin interacts with resources from another unless explicitly permitted by mechanisms such as CORS.

**Q. What is CORS?**

A server-controlled mechanism that tells browsers which cross-origin requests are permitted. It is not an authentication mechanism.

### jQuery Fundamentals

**Q. What is jQuery?**

jQuery is a JavaScript library that simplified DOM manipulation, event handling, AJAX and cross-browser behavior. Modern browser APIs reduce the need for it, but it remains common in legacy enterprise applications.

**Q. Why was jQuery popular?**

It provided concise selectors, DOM APIs, event handling, AJAX and compatibility abstractions when browser APIs were more inconsistent.

**Q. What does $() do?**

It is the conventional jQuery function used to select/create/wrap elements or execute a document-ready callback depending on the argument.

**Q. $(document).ready() vs window.onload?**

Document ready fires when the DOM is ready to manipulate; load waits for the whole page and dependent resources such as images to finish loading.

**Q. jQuery selector examples?**

Selectors use CSS-style syntax, such as $('#id'), $('.class'), $('div') and attribute selectors. Prefer efficient, readable selectors.

**Q. prop() vs attr()?**

prop() accesses DOM properties such as checked/disabled. attr() accesses HTML attributes. For dynamic form state, prop is generally appropriate.

**Q. val(), text(), html()?**

val() reads/writes form values; text() reads/writes text content; html() reads/writes HTML markup and therefore needs care with untrusted content.

**Q. addClass/removeClass/toggleClass?**

They manipulate CSS classes without directly managing the element's full class attribute.

**Q. What is jQuery chaining?**

Many jQuery methods return the jQuery collection, allowing multiple operations to be chained in a readable sequence.

**Q. What is $.each()?**

A utility for iterating collections/objects. Native for...of, forEach and Object APIs are often preferred in modern JavaScript.

**Q. $.ajax vs fetch?**

Both can make HTTP requests. fetch is a modern browser API based on Promises; jQuery AJAX remains useful in applications already standardized on jQuery.

**Q. How do you handle AJAX errors in jQuery?**

Use the error/fail handling mechanisms, inspect status and response safely, and provide centralized handling for authentication, validation and transient failures.

**Q. What is event delegation in jQuery?**

Use $(parent).on('click', 'selector', handler) so a stable parent handles matching descendant events, including dynamically added elements.

### jQuery Advanced & Legacy Application Scenarios

**Q. How do you prevent duplicate jQuery event handlers?**

Namespace events, use off before re-binding when appropriate, initialize components once, and avoid binding inside repeatedly executed functions.

**Q. What are jQuery event namespaces?**

Namespaces let handlers be grouped and removed without affecting unrelated handlers, e.g. click.myComponent.

**Q. How do you avoid memory leaks in jQuery-heavy applications?**

Remove handlers and timers when components are destroyed, avoid retaining detached DOM nodes, clean subscriptions and avoid unnecessary global references.

**Q. How would you migrate jQuery gradually to modern JavaScript?**

Identify bounded components, replace APIs with native equivalents, add tests, preserve contracts, migrate event/data handling incrementally and remove jQuery dependencies only after usage is eliminated.

**Q. How do you optimize a slow jQuery page?**

Profile first. Reduce DOM queries/manipulations, batch changes, use delegation, avoid layout thrashing, debounce high-frequency handlers, minimize network calls and remove unnecessary plugins.

**Q. What is layout thrashing?**

Repeated reads that force layout followed by writes can cause expensive synchronous recalculation. Batch reads and writes to reduce layout work.

**Q. How do you secure legacy jQuery AJAX calls?**

Use HTTPS, avoid injecting untrusted HTML, validate server-side, protect cookie-authenticated requests against CSRF, handle authentication errors safely and never expose secrets in client code.

**Q. How do you handle dynamically loaded elements?**

Use event delegation for events and ensure initialization logic is applied once when content is inserted.

**Q. How do you debug a jQuery AJAX issue?**

Inspect browser Network and Console panels, verify request URL/method/headers/body, status code, response, CORS, authentication state and server logs/correlation IDs.

### Modern JavaScript — ES6+ & Practical Coding

**Q. map vs filter vs reduce?**

map transforms each element; filter selects elements; reduce accumulates values into a single result. Choose the simplest operation that communicates intent.

**Q. forEach vs map?**

forEach is for side effects and returns undefined; map creates a transformed array. Do not use map merely for iteration.

**Q. Set vs Array?**

Set stores unique values and offers efficient membership semantics. Array preserves ordered collections and supports index-based operations.

**Q. Map vs Object?**

Map is designed as a key-value collection with arbitrary key types and explicit collection APIs. Objects are primarily records with string/symbol property keys.

**Q. What is optional chaining?**

?. safely accesses nested properties and returns undefined when an earlier value is nullish.

**Q. What is nullish coalescing?**

?? uses a fallback only when the left side is null or undefined, unlike || which also treats values such as 0, false and empty string as falsy.

**Q. What are modules?**

ES modules use import/export to create explicit dependency boundaries, improving maintainability, tooling and bundling.

**Q. What is tree shaking?**

A build-time optimization that removes unused statically analyzable module exports from the final bundle.

**Q. What is event delegation coding pattern?**

Attach a listener to a stable parent and use closest()/matches() or equivalent checks to determine the intended target.

**Q. How would you implement retry for a fetch call?**

Retry only transient failures, use bounded attempts with exponential backoff and jitter, respect cancellation, and avoid retrying non-transient validation/authentication errors.

### Performance, Security & Production

**Q. How do you improve JavaScript performance?**

Measure first using browser profiling. Reduce unnecessary work, optimize rendering, minimize bundle size, lazy-load code, avoid long main-thread tasks and use efficient data structures.

**Q. What is code splitting?**

Breaking a JavaScript bundle into smaller chunks that can be loaded when needed, reducing initial download and parse/compile work.

**Q. What is lazy loading?**

Defer loading resources or modules until they are actually needed.

**Q. What is XSS and how do you prevent it?**

Cross-Site Scripting occurs when attacker-controlled content is executed as script. Prefer safe DOM APIs, encode output, sanitize trusted HTML when necessary, use CSP and avoid unsafe innerHTML with untrusted data.

**Q. How should tokens be stored in browser applications?**

There is no universal answer. Avoid exposing long-lived sensitive tokens to JavaScript when possible; prefer secure, HttpOnly, appropriately SameSite cookies for session designs and carefully evaluate CSRF implications.

**Q. What is CSP?**

Content Security Policy restricts where scripts and other resources may load from and can substantially reduce XSS impact.

**Q. How do you protect against CSRF in cookie-based applications?**

Use anti-forgery tokens and appropriate SameSite/origin protections, with server-side validation.

**Q. What is clickjacking?**

An attacker frames a page and tricks users into clicking hidden or misleading controls. Use frame-ancestors CSP and/or appropriate framing controls.

**Q. What is a memory leak in a SPA?**

Objects remain reachable after they should be discarded, commonly through event listeners, timers, subscriptions, global references or caches.

**Q. How do you monitor frontend production issues?**

Capture errors, performance metrics, network failures and user/session context without collecting unnecessary sensitive data; correlate frontend events with backend traces where possible.

### Senior / Principal Scenario Questions

**Q. A page has 2000 table rows and scrolling is slow. What do you do?**

Profile first, then consider pagination/virtualization, reducing DOM nodes, event delegation, avoiding repeated layout reads/writes and moving expensive processing off the critical path.

**Q. Search API is called on every keypress and overloads the backend. Design the fix.**

Debounce input, cancel stale requests, impose minimum query length, cache suitable results, rate-limit the API and consider server-side search optimization.

**Q. Two AJAX requests return out of order and stale data appears. How do you fix it?**

Track request sequence or use AbortController/cancellation; only apply the latest response to UI state.

**Q. A legacy jQuery application contains duplicated selectors and handlers everywhere. How would you refactor it?**

Introduce component boundaries, centralize selectors/constants, create reusable modules, namespace events, add tests and migrate incrementally without a big-bang rewrite.

**Q. A user reports random logout after opening multiple tabs. How would you investigate?**

Inspect cookie/session behavior, storage synchronization, token expiry/refresh, concurrent refresh races, clock skew and server session invalidation. Reproduce across tabs and correlate client/server logs.

**Q. Your frontend bundle grew from 2 MB to 8 MB. What is your approach?**

Compare bundle analysis before/after, identify large dependencies and duplicate packages, enable tree shaking/code splitting, lazy-load routes/features, replace heavy libraries where justified and enforce bundle budgets.

**Q. How would you design frontend authentication for a .NET Core + Azure identity backend?**

Use a standards-based OIDC flow appropriate to the client, use PKCE for public clients, keep tokens scoped to intended APIs, enforce server-side authorization and avoid treating frontend route guards as the security boundary.

**Q. How do you decide between jQuery and modern JavaScript for a new project?**

Prefer native browser APIs and modern frameworks/tooling for new development unless a justified ecosystem constraint exists. Continue jQuery where migration cost/risk outweighs benefit, but isolate legacy dependencies.

**Q. A DOM-based XSS vulnerability is found in a jQuery page. What is your response?**

Identify the data flow, remove unsafe HTML insertion, encode or sanitize according to context, add CSP, test malicious payloads, scan similar sinks and address the root pattern rather than only one endpoint.

**Q. What makes a JavaScript engineer senior rather than syntax-focused?**

They reason about browser/runtime behavior, performance, security, asynchronous correctness, accessibility, maintainability, testing, observability and business trade-offs—not just language syntax.

### Rapid Revision — Must Know

**Q. Closure in one line?**

A function retains access to variables from its lexical environment even after the outer function has returned.

**Q. Event loop in one line?**

Synchronous code runs on the call stack while queued asynchronous work is processed when the stack becomes available.

**Q. Microtask examples?**

Promise reactions and queueMicrotask.

**Q. Debounce vs throttle?**

Debounce waits for inactivity; throttle limits execution frequency.

**Q. jQuery's biggest historical value?**

Consistent, concise DOM, event and AJAX APIs across browsers, especially before modern browser APIs matured.

**Q. Most important jQuery security warning?**

Never insert untrusted data as HTML without proper sanitization/encoding.

**Q. Most important frontend authorization rule?**

Client-side route hiding is UX, not security; the backend must enforce authorization.

**Q. Principal-level JavaScript answer pattern?**

Explain runtime behavior, correctness under concurrency, performance impact, security boundary, maintainability, observability and the trade-offs of the chosen approach.
