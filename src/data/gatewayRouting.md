# V5.04 — Enterprise API Gateway, BFF and Intelligent Request Routing Architecture

**Enterprise AI Platform V5 | Principal AI Solution Architect Masterclass**
**Saved:** 20 December 2026
**Status:** Proposed design baseline; no implementation, deployment, approval or production certification.

Companion notes: [V5.01 Master HLD](./V5.01-Complete-Enterprise-Master-HLD.md), [V5.02 Control Plane](./V5.02-Centralized-Control-Plane-Architecture.md), [V5.03 Execution Cells](./V5.03-Enterprise-Cell-Based-Execution-Architecture.md). The four logical gateway types, three proposed cells, five domains and existing ADR catalog remain unchanged. Illustrative values are planning assumptions, not measured bank traffic or confirmed provider prices. Interactive examples are preserved as Markdown tables, Mermaid and formulas.

# Part A — Architecture and identity

## 1. Banking story — why an enterprise AI gateway?

Imagine karo aap bank mein Principal Architect ho. Five teams same React Banking Copilot use karti hain, lekin unka data access, priority, execution cost aur risk different hai.

| Department | Example request | Appropriate execution |
|---|---|---|
| Compliance | Summarize regulatory policy | Authorized RAG with citations |
| Risk | Show authorized customer exposure | Bounded analysis with authorized tools |
| Protection | Investigate suspicious account | Isolated, tightly governed tool workflow |
| Customer Support | Check complaint status | Deterministic API, often no LLM |
| Customer Feedback | Analyze 10,000 feedback records | Asynchronous batch, low-priority capacity |

Traditional API gateway ko pata hai HTTP request kis service ko bhejni hai. AI platform ko additional decisions lene hain: Is user authorized? Is request sensitive? LLM required bhi hai? Kya available token budget hai? Kaunsa cell eligible hai? Kya action approval chahiye? Kya output verified hai?

V5 solution: common API gateway, frontend-specific BFF, safe admission control and intelligent request router; actual AI execution independently isolated cells mein. A single UI is not a single trust boundary. Feedback processing must not make urgent Protection requests unavailable.

## 2. Master HLD — entire request flow

```mermaid
flowchart TB
    D["Compliance / Risk / Protection / Support / Feedback"] --> UI["React Banking Copilot"]
    UI --> EDGE["DNS / CDN / WAF / DDoS protection / LB"]
    EDGE --> G1["G01 Enterprise API Gateway"]
    G1 --> BFF["Spring Boot BFF"]
    BFF --> AZ["Resource authorization"]
    AZ --> IN["Input validation, DLP, injection controls"]
    IN --> Q["User/domain limits, concurrency, admission"]
    Q --> ROUTER["Intelligent request router"]
    ROUTER --> A["Cell A: Compliance + Risk"]
    ROUTER --> B["Cell B: Protection"]
    ROUTER --> C["Cell C: Support + Feedback"]
    A --> OUT["Cell verification + output policy"]
    B --> OUT
    C --> OUT
    OUT --> STREAM["BFF controlled SSE / status"]
    STREAM --> UI
    CP["Central control plane: registries, policy, routing manifest, quota leases"] -. "signed versioned snapshots" .-> ROUTER
    CP -.-> A
    CP -.-> B
    CP -.-> C
    CP -.-> Q
```

CDN serves public static frontend assets only; don't cache authenticated conversations at a shared edge. API gateway receives external traffic and validates credentials appropriate to the route. BFF manages user session and frontend contract; authoritative policy enforcement exists in destination cells too. Central control plane distributes configuration asynchronously; requests should not synchronously depend on its database. LKG (last known good) allowed only within approved freshness and revocation rules.

## 3. API Gateway vs BFF vs Intelligent Request Router

| Component | Responsibility | Not responsibility |
|---|---|---|
| G01 API gateway | WAF integration, API routing, credentials validation, size limits, coarse quotas | Running agents |
| BFF (Backend for Frontend) | Browser session, UI-specific API, execution entry, event streaming, cancellation, approvals | Choosing arbitrary model or unrestricted data |
| Intelligent routing | Authorized domain, task strategy, risk classification, cell placement | LLM provider selection or granting entitlements |
| G02 RAG gateway | Authorized retrieval and citation provenance | Executing business writes |
| G03 MCP gateway | Tool allowlist, scoped execution, approval checks | Trusting LLM tool arguments automatically |
| G04 LLM gateway | Approved model selection, model quotas, fallback, provider integration | Domain authorization decisions |

**Example:** Risk user ki request G01 par authenticate hoti hai. BFF conversation ownership validate karta hai. Router chooses Cell A and bounded agent strategy. Cell A G02/G03/G04 govern retrieval, tools and model choices. Initial proposed LLD: modular BFF plus routing module, avoid premature microservices. Extract router only when scaling, ownership or release independence justifies it.

## 4. How many gateways?

| Type | Logical count | Proposed deployment groups (excluding replicas) |
|---|---:|---:|
| G01 Enterprise API Gateway | 1 | 1 shared regional entry |
| G02 RAG | 1 | 3 cell-local groups |
| G03 MCP | 1 | 3 cell-local groups |
| G04 LLM | 1 | 3 cell-local groups |
| Total | 4 | 10 |

BFF, router, WAF and ingress are not additional V5 logical AI gateway types. Ten deployment groups is not ten single process instances; each critical group needs suitable HA replicas, failure isolation and DR strategy. Avoid separate gateway stack for all five departments unless justified by isolation or regulation.

## 5. End-to-end request lifecycle

```mermaid
sequenceDiagram
    participant U as React
    participant G as G01
    participant B as BFF
    participant A as Admission
    participant R as Router
    participant C as Owning cell
    U->>G: POST execution with idempotency key
    G->>B: Authenticated traffic
    B->>B: Validate session, resource and input
    B->>A: Check limits and reserve capacity
    A->>R: Resolve eligible strategy and cell
    R-->>B: Placement and manifest version
    B->>C: Start execution with scoped identity
    C->>C: Persist idempotent execution
    C-->>B: Accepted execution ID
    B-->>U: 202 + events URL
    U->>B: GET authorized SSE via G01
    C-->>B: Safe progress, verified chunks or result
    B-->>U: SSE events with sequence IDs
    C-->>B: Terminal event
    B-->>U: Completed/failed/cancelled
```

Admission and placement cooperate: provisional user concurrency reservation first, then atomic eligible-cell capacity reservation or rollback. A failed start can have uncertain outcome; reconcile using idempotency instead of blindly starting a second workflow. Execution acceptance is not completion.

## 6. OAuth2, OIDC, JWT, RBAC, ABAC and mTLS

| Concept | Meaning | Banking use |
|---|---|---|
| OAuth 2.0 | Delegated access authorization framework | API access tokens with audience and scopes |
| OpenID Connect | Identity layer over OAuth2 | Employee sign-in and identity claims |
| JWT | Token representation, commonly signed | Validatable access claims; not inherently encrypted |
| RBAC | Role-based access | Risk analyst vs support agent |
| ABAC | Attribute-based access | Region, sensitivity, purpose, legal entity, resource owner |
| mTLS | Mutual TLS | Workload authentication between gateway and services |

Authentication tells who. Authorization tells which operation and resource is permitted now. Token signature proves integrity/authenticity under trusted issuer keys; not bank-wide permission. Validate resource authorization at every boundary; never place PII or secrets in readable JWT payloads.

## 7. Secure browser login and BFF session

```mermaid
sequenceDiagram
    participant UI as Browser
    participant B as BFF
    participant I as Corporate IdP
    UI->>B: Begin login
    B-->>UI: Redirect with state, nonce, PKCE challenge
    UI->>I: Authenticate and MFA
    I-->>UI: Authorization code redirect
    UI->>B: Callback code/state
    B->>I: Exchange code + verifier
    I-->>B: ID/access tokens
    B->>B: Validate, store session server-side
    B-->>UI: Secure HttpOnly session cookie
    UI->>B: Same-origin API + CSRF protection
```

BFF is a confidential OAuth client using authorization code flow with PKCE. Validate state, nonce, redirect URI, issuer and token claims. Browser keeps opaque session cookie; access/refresh tokens stay server-side encrypted and lifecycle-managed. Secure, HttpOnly, appropriate SameSite, narrow cookie scope, session fixation prevention, expiry, revocation and CSRF defenses. Restrict CORS/origins and CSP. Never put bearer token in localStorage or SSE URL. Service clients can use separate OAuth resource-server endpoints. Distinguish session-based browser auth from bearer API auth and preserve trust at G01/BFF.

## 8. JWT validation with Spring Boot

Illustrative decoded access-token claims (not a usable token):

```json
{
  "iss": "https://bank-identity.example",
  "sub": "employee-123",
  "aud": ["enterprise-ai-api"],
  "scope": "ai:execute ai:read",
  "roles": ["RISK_ANALYST"],
  "exp": 1797681600
}
```

Validate approved algorithms and signature with trusted issuer keys; issuer, intended audience, expiry/not-before, required scope, current role/ABAC, and resource ownership. Rotation and unknown key handling must not bypass verification. Do not accept ID tokens as API access tokens.

Representative resource-server config (check compatible Spring Boot/Security versions before implementation):

```yaml
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: https://bank-identity.example
          audiences:
            - enterprise-ai-api
```

```java
@Bean
SecurityFilterChain apiSecurity(HttpSecurity http) throws Exception {
    return http.securityMatcher("/service-api/**")
        .authorizeHttpRequests(auth -> auth
            .requestMatchers(HttpMethod.POST, "/service-api/executions")
            .hasAuthority("SCOPE_ai:execute")
            .anyRequest().authenticated())
        .oauth2ResourceServer(oauth -> oauth.jwt(Customizer.withDefaults()))
        .build();
}
```

Separate browser security chain with OAuth login and CSRF appropriate to session authentication. This is illustrative, not executable production configuration; method/resource authorization, network isolation, exception mapping, dependencies and test coverage still required.

## 9. Propagate identity safely across cells

```mermaid
flowchart LR
    B["BFF user session"] --> X["Approved token exchange / issuer"]
    X --> T["Short-lived scoped delegated token"]
    T --> C["Owning cell: validate audience and user/actor"]
    C --> P["Local resource policy"]
    P --> S["Authorized RAG/MCP/model access"]
```

Use approved on-behalf-of mechanism (e.g., OAuth token exchange RFC 8693) with intended audience, subject, actor where supported, scopes and bounded validity. Each hop enforces purpose, actual resource permissions and policy revision. Workload identity authenticates services; user context does not become a privileged service account. No caller-selected trust headers; G01 removes spoofable headers and trusted internal transport protects metadata. Cross-cell calls use fresh authorization rather than forwarding a broad enterprise token.

# Part B — Rate, capacity and routing

## 10. Rate limiting vs throttling vs concurrency vs admission

| Control | Unit | Protects against |
|---|---|---|
| Rate limit | Request arrivals per interval | Flood/burst |
| Throttling | Consumption speed | Excess downstream demand |
| Concurrency limit | Active executions/streams | Long-running resource exhaustion |
| Admission control | Estimated/available execution capacity, budget | Work the system cannot safely finish |
| Backpressure | Pace of producer vs consumer | Queue/buffer overload |
| Load shedding | Reject or defer low-priority work | Cascading failure |

100 HTTP requests are not equal: one complex Risk request might invoke 4 LLM calls, 5 MCP calls, 3 retrievals. A browser retry also doesn't necessarily mean new execution. Use independent connection, HTTP, execution, tool, token and cost limits. Measure actual vs estimated expense, reconcile reservations; bound queue wait and execution deadlines.

## 11. Token bucket algorithm — portable calculator

Token bucket allows bursts up to bucket capacity while controlling long-term arrival rate. Here tokens are HTTP request credits, not LLM tokens.

Available credits = min(B, T0 + r × Δt)
Admitted = min(incoming, floor(available credits))
Denied = incoming − admitted
Remaining = available credits − admitted

| Parameter | Default | Example sweep |
|---|---:|---|
| B, bucket capacity | 20 | 5–100 |
| r, credits/sec | 5 | 1–50 |
| T0, initial credits | 0 | 0–B |
| Δt, elapsed seconds | 2 | 0–20 |
| Incoming burst | 15 | 1–100 |

| B | r | T0 | Δt | Burst | Available | Accepted | Denied | Remaining |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 20 | 5 | 0 | 2 | 15 | 10 | 10 | 5 | 0 |
| 20 | 5 | 0 | 4 | 15 | 20 | 15 | 0 | 5 |
| 20 | 5 | 18 | 1 | 30 | 20 | 20 | 10 | 0 |
| 10 | 2 | 0 | 3 | 8 | 6 | 6 | 2 | 0 |

```mermaid
flowchart LR
    R["Requests"] --> T{"Credits available?"}
    REF["Refill at r credits/sec, capped at B"] --> T
    T -->|Yes| A["Atomic consume and admit"]
    T -->|No| N["429 or bounded deferral"]
```

Spring Cloud Gateway WebFlux RequestRateLimiter with Redis is a potential coarse edge limiter. Configure authenticated key resolution, deny missing identity for protected routes, atomic accounting, TTLs, load tests, and explicit unavailable-store behavior. Local fallback limits cannot preserve a global hard quota without bounded leases.

## 12. Hierarchical rate and quota policy

```mermaid
flowchart TB
    E["Enterprise budget and shared provider quota"] --> A["Cell A"]
    E --> B["Cell B"]
    E --> C["Cell C"]
    A --> CO["Compliance quota"]
    A --> RI["Risk quota"]
    B --> PR["Protection reserved quota"]
    C --> SU["Support interactive quota"]
    C --> FE["Feedback batch quota"]
    RI --> U["User quota"]
    U --> EP["Endpoint / strategy / agent quota"]
```

Illustrative limits, not final decisions:

| Scope | Limit example |
|---|---|
| User | 20 requests/min |
| Active executions per user | 3 |
| Active SSE connections per user | 3 |
| Standard workflow | Up to 2 model calls |
| Complex workflow | Up to 4 model calls |
| Feedback | Separate batch queue and quota |

All applicable limits must pass. For scarce resources use reserved Protection/Risk capacity and bounded borrowing, weighted fair admission and queue separation. Prevent user/domain spoofing and ensure service accounts are bounded too. Per-model and actual token accounting still happens at G04. Avoid a single globally synchronous quota store by using control-plane leases and local enforcement.

## 13. Admission control engine

```mermaid
flowchart TB
    REQ["Request"] --> AU{"Authorized and schema valid?"}
    AU -->|No| DEN["403/400"]
    AU -->|Yes| RATE{"Rate/concurrency available?"}
    RATE -->|No| LIMIT["429"]
    RATE -->|Yes| IN{"Input policy passed?"}
    IN -->|No| BLOCK["Reject safely"]
    IN -->|Yes| R["Eligible strategy and cell"]
    R --> Q{"Capacity, deadline and budget feasible?"}
    Q -->|No| WAIT["Bounded queue, degrade or reject"]
    Q -->|Yes| RES["Reserve with leased quota; dispatch"]
    RES --> SET["Reconcile usage/release on terminal state"]
```

Admission estimate includes input size, max output, expected tool/retrieval fan-out, model class, SLA and concurrency. Reservation is scoped, expires or is reconciled, and must have atomic cell-local state transitions. Budget reservation is not billed usage. For ambiguous dispatch outcomes keep reservation or reconcile before retry/release. Expired or revoked policy leases cannot authorize new high-risk work. Avoid unbounded waiting.

## 14. Five approved-strategy candidates (proposed)

| ID | Strategy | Domain story | Reason |
|---|---|---|---|
| S01 | Deterministic API | Support complaint status | Cheapest, authoritative result without LLM |
| S02 | Standard RAG | Compliance policy answer | Evidence and citations |
| S03 | Bounded agent | Risk analysis | Multi-step read-only authorized workflow |
| S04 | Human-approved action | Protection investigation action | No consequential side effect without approval |
| S05 | Async batch | Feedback sentiment trends | Separate throughput and queue budget |

Use simplest eligible strategy. S03 can be Java Spring AI or Python LangGraph inside cells; BFF should not own reasoning. S04 approval must bind exact user, action, target, parameters/hash, expiry and policy and be checked immediately before side effect. Tool results are untrusted inputs. S05 may return job ID and progress rather than live generated text.

## 15. Intelligent routing — portable decision simulator

Default scenario: authorized Compliance user, policy question, healthy cell and capacity -> Cell A, S02.

| Domain | Intent | Authorized? | Eligible healthy capacity? | Result |
|---|---|---|---|---|
| Compliance | Policy question | Yes | Yes | A / S02 |
| Risk | Exposure analysis | Yes | Yes | A / S03 |
| Protection | Consequential action | Yes | Yes | B / S04; approval gate |
| Support | Complaint status | Yes | Yes | C / S01 |
| Feedback | Batch analysis | Yes | Yes | C / S05 |
| Protection | Action | No | Yes | Deny |
| Support | Protection action | Yes for Support | Yes | Deny incompatible capability |
| Risk | Risk analysis | Yes | No | Defer or approved safe degradation |
| Feedback | Batch analysis | Yes | Cell overloaded | Queue within deadline or reject |

```mermaid
flowchart TD
    X["Domain, resource, intent, current policy and health"] --> A{"Authorized?"}
    A -->|No| D["Deny"]
    A -->|Yes| S{"Approved strategy for domain and risk?"}
    S -->|No| D
    S -->|Yes| C{"Healthy eligible cell, capacity and fresh policy?"}
    C -->|Yes| R["Return immutable routing decision"]
    C -->|No| F["Approved degradation / bounded deferral / reject"]
```

Intent classification untrusted, cannot grant authority. Demo mapping is intentionally simple; actual mapping checks approved capabilities, current attributes, classification, regional restrictions, sensitivity, and resource entitlements. Missing/ambiguous intent uses conservative strategy or asks clarification, not broad access.

## 16. Java Spring Boot intelligent routing LLD

```java
public record RoutingDecision(
    String domainId, String cellId, String strategy,
    String riskTier, long configVersion) {}

@Service
public class IntelligentRequestRouter {
    private final EntitlementService entitlementService;
    private final IntentClassifier classifier;
    private final StrategyPolicy strategyPolicy;
    private final PlacementService placement;

    public IntelligentRequestRouter(EntitlementService entitlementService,
                                    IntentClassifier classifier,
                                    StrategyPolicy strategyPolicy,
                                    PlacementService placement) {
        this.entitlementService = entitlementService;
        this.classifier = classifier;
        this.strategyPolicy = strategyPolicy;
        this.placement = placement;
    }

    public RoutingDecision route(TrustedRequestContext context,
                                 ExecutionRequest request) {
        entitlementService.requireDomainAccess(context, request.domainId());
        var intent = classifier.classify(request.message());
        var strategy = strategyPolicy.resolveApprovedStrategy(
                context, request, intent);
        var cell = placement.resolveEligibleCell(context, strategy);
        return new RoutingDecision(
                request.domainId(), cell.id(), strategy.id(),
                strategy.riskTier(), cell.configVersion());
    }
}
```

Representative pseudocode with conceptual interfaces; not tested. In actual design bind the requested domain to verified identity context, validate resource access and request, use a single immutable policy snapshot throughout decision, avoid TOCTOU on eligibility by reserving against placement epoch, enforce again in cell. A rule-based fast path first; learned classifier only when necessary, bounded by deadline. Treat classifier output as candidate intent, not authorization. Route metrics should include safe strategy labels and rejection reason codes, not raw prompts.

## 17. Cell selection algorithm

1. Resolve domain ownership and tenant/resource policy.
2. Filter by data classification, geographic/residency rule, approved capability and caller permissions.
3. Reject stale, revoked or incompatible manifest versions.
4. Filter by health, deployment status, quota and concurrency.
5. Choose among eligible targets using priority, current load, locality and deadline.
6. Persist ownership and placement epoch; atomically reserve assigned capacity.
7. If none eligible, approved degrade, queue or reject. Never bypass security for availability.

```mermaid
flowchart LR
    C["Candidate cells"] --> D["Domain + data rules"]
    D --> CAP["Capability + policy freshness"]
    CAP --> H["Health + capacity"]
    H --> E["Eligible candidates"]
    E --> PICK["Score eligible candidates only"]
    PICK --> STORE["Reserve and persist ownership"]
```

Sticky execution ownership is not sticky HTTP pod session. An SSE reconnection may land on another BFF pod but resolves same cell. A cell B failure cannot automatically move Protection workloads into C. Recovery targets must be explicitly approved for the domain/data and enforce fencing, idempotency, replicated state and residency.

## 18. BFF high and low-level architecture

```mermaid
flowchart TB
    REST["REST controllers"] --> AUTH["Session / trusted identity"]
    SSE["SSE controller"] --> AUTH
    AUTH --> EXEC["Execution service"]
    EXEC --> IDEM["Idempotency service"]
    EXEC --> AD["Admission service"]
    EXEC --> ROUT["Routing module"]
    EXEC --> DIR["Placement repository"]
    EXEC --> CLI["Cell client"]
    AUTH --> STREAM["Authorized event subscription"]
    STREAM --> DIR
    STREAM --> CLI
    CANCEL["Cancellation / approval service"] --> AUTH
    CLI --> CELL["Cell execution API"]
```

Illustrative package structure:

```text
com.bank.ai.bff
  api/
  authentication/
  authorization/
  conversation/
  requestvalidation/
  admission/
  routing/
  placement/
  cellclient/
  streaming/
  cancellation/
  approval/
  idempotency/
  observability/
```

React frontend ko stable contract chahiye, not every provider's events. BFF coordinates session, execution metadata and UI streaming. Cell orchestrator owns workflow state, reasoning, tool selection and verification. Use dependency inversion for router/cell adapters and versioned contracts; avoid loading model SDKs in external gateway. BFF horizontal scaling with shared or safely replicated session and placement metadata and durable replay source. No per-pod exclusive execution state.

## 19. Public API contracts

| Method | Path | Purpose |
|---|---|---|
| POST | /v1/ai/executions | Start execution |
| GET | /v1/ai/executions/{id} | Authorized status |
| GET | /v1/ai/executions/{id}/events | Authorized SSE |
| POST | /v1/ai/executions/{id}/cancel | Cancel cooperatively |
| POST | /v1/ai/executions/{id}/approval | Bind approval/rejection |
| POST | /v1/ai/executions/{id}/feedback | Submit feedback |

Example:

```http
POST /v1/ai/executions
Content-Type: application/json
Idempotency-Key: 8c3d-request-unique
```

```json
{
  "domainId": "RISK",
  "conversationId": "conversation-123",
  "message": "Show authorized customer exposure"
}
```

```http
HTTP/1.1 202 Accepted
Content-Type: application/json
```

```json
{
  "executionId": "execution-001",
  "status": "ACCEPTED",
  "eventsUrl": "/v1/ai/executions/execution-001/events"
}
```

Readable IDs are symbolic; production contract uses opaque UUIDs compatible with database and Java API. Idempotency key is scoped by authenticated subject/domain (and tenant where applicable); same key + payload returns same logical execution, same key + different payload returns conflict. Enforce conversation ownership and entitlement on all paths, even status and feedback. Cancellation returns accepted while stopping workflow; do not claim already completed external action reversed. Approval binds exact action revision, approver and nonce, not a generic Boolean. Feedback is not automatically trusted training data.

## 20. Database schema and reliable idempotency

Minimal BFF execution directory:

```sql
CREATE TABLE execution_directory (
    execution_id UUID PRIMARY KEY,
    subject_id TEXT NOT NULL,
    domain_id TEXT NOT NULL,
    owning_cell_id TEXT NOT NULL,
    placement_epoch BIGINT NOT NULL,
    request_key TEXT NOT NULL,
    request_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (subject_id, domain_id, request_key)
);
```

Illustrative schema assumes one bank-wide subject namespace; include tenant/legal entity if partitioned. Add retention, restricted access, encryption, operational indexes and reconciliation/outbox metadata in detailed implementation. BFF stores minimal routing/ownership, not raw prompt, evidence or workflow state. Hash canonical requests without exposing sensitive content in logs. Cell authoritative store maintains its own execution deduplication and event sequence.

```mermaid
sequenceDiagram
    participant U as React
    participant B as BFF
    participant D as Directory
    participant C as Cell
    U->>B: Start with key K
    B->>D: Reserve stable execution ID + key/hash
    B->>C: Start same ID / K
    C->>C: Persist once
    C--xB: Response lost
    U->>B: Retry K, same payload
    B->>D: Read original placement
    B->>C: Query or idempotently resume same ID
    C-->>B: Existing execution
    B-->>U: Original ID and events URL
```

No distributed atomic commit assumed. Use clear provisional/confirmed/orphaned lifecycle, outbox/reconciliation and idempotent remote start; reclaim abandoned reservations safely. Unique constraint prevents races, but alone doesn't guarantee exactly-once external side effects. Protection writes require separate action-level idempotency and verified outcome.

# Part C — Streaming, security and reliability

## 21. SSE vs WebSocket vs normal HTTP

| Technology | Direction | Use |
|---|---|---|
| HTTP request/response | Client asks, server replies | Create execution, status, approval, cancel |
| SSE | Server to client over HTTP | AI progress, verified answer chunks, terminal status |
| WebSocket | Bidirectional persistent channel | Interactive realtime collaboration or duplex needs |

SSE simplest for text copilot because user sends request once, server streams updates. Native EventSource reconnect and event IDs support resumption, but reconnect cannot guarantee replay unless server keeps authorized events. Voice duplex may justify other transports later. SSE does not imply that every raw LLM token is safe to release.

## 22. SSE event contract and safety

```text
id: 41
event: execution.status
data: {"status":"RETRIEVING_EVIDENCE"}

id: 42
event: response.delta
data: {"text":"The authorized policy requires..."}

id: 43
event: execution.completed
data: {"status":"SUCCEEDED"}

```

| Event | Meaning |
|---|---|
| execution.accepted | Durable acceptance |
| execution.status | Safe progress |
| response.delta | Approved response chunk |
| citation.available | Authorized source reference |
| approval.required | Pending human decision |
| execution.completed | Successful terminal state |
| execution.failed | Safe categorized error |
| execution.cancelled | Confirmed terminal cancellation |

For low-risk answers incremental checks may allow bounded chunks, with final evidence validation as defined by risk policy. For standard RAG use evidence-aware buffers, verify claims/citations and DLP before release. High-risk answers and consequential recommendations may require full verification/approval before any sensitive text release. Show safe progress during verification. Never stream raw internal chain-of-thought, tool secrets, hidden prompts, unauthorized citations or unverified high-risk claims. A terminal event cannot retract already released sensitive bytes.

Use event IDs monotonically within execution, replay cursor, content-type text/event-stream, keepalive comments, no-store, appropriate proxy buffering settings, heartbeat/idle policy, bounded retention and explicit cursor-expired behavior. Server sends safe status snapshot or instructs authorized fetch if replay no longer available.

## 23. Spring WebFlux streaming controller

```java
@GetMapping(
    value = "/v1/ai/executions/{id}/events",
    produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public Flux<ServerSentEvent<ExecutionEvent>> events(
        @PathVariable UUID id,
        @RequestHeader(name = "Last-Event-ID", required = false)
        String cursor,
        Authentication authentication) {
    return authorizedEventService
        .subscribe(authentication, id, cursor)
        .map(event -> ServerSentEvent.builder(event)
            .id(event.sequence().toString())
            .event(event.type())
            .build());
}
```

Representative controller, conceptual service: validate user/session and ownership before subscription, and periodically or on revocation signal reevaluate access. Bounded buffers, demand-aware upstream, replay retention, slow-subscriber disconnect and no blocking network/DB calls on event loop. Use compatible reactive security configuration for WebFlux BFF (servlet example in section 8 is separate). Prevent timeout/retry policy mismatch in ingress, BFF and cell. Track active streams, slow consumers and disconnects.

## 24. React streaming integration

```tsx
useEffect(() => {
  if (!executionId) return;
  const source = new EventSource(
    `/v1/ai/executions/${encodeURIComponent(executionId)}/events`
  );

  source.addEventListener("response.delta", (event) => {
    const data = JSON.parse((event as MessageEvent).data);
    setAnswer(previous => previous + data.text);
  });

  source.addEventListener("execution.completed", () => {
    setStatus("SUCCEEDED");
    source.close();
  });

  return () => source.close();
}, [executionId]);
```

This abbreviated hook assumes same-origin secure BFF cookie and trusted, schema-validated events; production must deduplicate by sequence ID, reset state on new execution, handle failed/cancelled terminal events, distinguish reconnectable disconnects from permanent authentication errors, recover replay and expired session, support cancellation and approval, batch frequent React state updates, sanitize Markdown and validate citation URLs. Cleanup prevents duplicate streams on unmount. Native EventSource doesn't support arbitrary Authorization headers; use secure BFF cookies or fetch-based streaming when appropriate, never bearer query strings.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Starting
    Starting --> Streaming
    Streaming --> Reconnecting: network loss
    Reconnecting --> Streaming: authorized replay
    Streaming --> AwaitingApproval
    AwaitingApproval --> Streaming: authorized approval
    Streaming --> Completed
    Streaming --> Failed
    Streaming --> Cancelled
    Reconnecting --> Failed: replay/auth unavailable
```

## 25. Input and output guardrails

```mermaid
flowchart TB
    I["Untrusted user request"] --> A["Authentication + authorization"]
    A --> V["Size/schema/rate controls"]
    V --> D["PII/DLP + prompt injection checks"]
    D --> S["Approved strategy and cell"]
    S --> E["Cell-local G02/G03/G04 enforcement"]
    E --> Q["Evidence and policy verification"]
    Q --> O["Output DLP, safe citations, structured validation"]
    O --> CH{"Allowed to release?"}
    CH -->|Yes| R["Controlled SSE/result"]
    CH -->|No| B["Block, abstain or human review"]
```

Input guardrails cannot fully detect prompt injection. Separation of trusted policy, untrusted retrieved data, instruction hierarchy, tool capability allowlists, schema validation, least privilege, egress controls, scoped credentials, per-resource checks and human approval are primary controls. Recheck outputs for unauthorized data, sensitive fields, citation leakage, unsupported claims and regulated actions. Encrypt in transit/at rest, managed keys, network policies, secret rotation, tenant isolation, secure SDLC and tamper-evident audits. No sensitive prompt or response content in default telemetry, exception text or analytics. Approval in UI is not sufficient without backend authorization.

## 26. Timeout and deadline architecture

Illustrative 6-second standard RAG target, not measured p95:

| Stage | Budget |
|---|---:|
| G01 and BFF | 200 ms |
| Input guardrails/router | 400 ms |
| Retrieval | 1,200 ms |
| Inference | 3,200 ms |
| Verification | 700 ms |
| Contingency | 300 ms |
| Total | 6,000 ms |

Propagate absolute deadline and calculate remaining time before each hop, queue and retry. Local caps bounded by remaining deadline; no multiplying retries across layers. Use safe fallback only if enough time and policy permits. Distinguish time to first safe event, first verified output, completed response and long-running job deadline. Do not force 6 s on complex agents or async batch; separate SLAs. Time spent in authentication and connection setup should be measured.

## 27. Failure scenarios and resilience

| Failure | Expected response |
|---|---|
| IdP unavailable | Existing valid sessions only within approved lifetime and revocation policy; no insecure new login |
| G01 pod fails | Load balancer reroutes to healthy replicas; retry safe requests |
| BFF pod crashes after dispatch | Same idempotency key, directory lookup, cell status reconcile |
| Stale manifest | LKG only under freshness rules; fail closed for protected paths |
| Redis limiter unavailable | Conservative leased local quota or reject; never unlimited protected access |
| Cell capacity exhausted | Bounded queue, approved lower-cost path, 429/503 |
| Owning cell down | Authorized DR target only; fence previous owner |
| LLM provider throttles | G04 bounded retry/fallback within quota and approved model set |
| SSE interrupted | Authorized reconnection with cursor, same execution |
| MCP write times out | Outcome uncertain; reconcile before any retry |
| Cancellation while tool active | Stop future steps; reconcile completed or uncertain side effect |
| Central control plane down | Local valid signed snapshots/quota leases; restricted new work on lease expiry |

Shared G01/BFF, DNS, IdP, config and network are possible correlated failure sources even with cell isolation. Multi-AZ pods, resilient load balancers, dependency bulkheads, connection pools, bounded retries with jitter, circuit breakers, graceful drain, chaos drills and measured recovery. Regional DR requires separate approved ingress and data state with RTO/RPO per domain.

## 28. Error-handling contract

| HTTP code | Meaning before streaming |
|---|---|
| 400 | Malformed request |
| 401 | Missing/invalid identity |
| 403 | Operation/resource prohibited |
| 409 | Key/payload conflict or action state conflict |
| 413 | Payload too large |
| 422 | Valid syntax, unsupported semantic request |
| 429 | Quota/concurrency/rate exceeded |
| 503 | Safe capacity or dependency unavailable |
| 504 | Deadline exceeded at gateway |

Example safe response:

```json
{
  "code": "ADMISSION_LIMIT_EXCEEDED",
  "message": "Request capacity is temporarily limited.",
  "requestId": "req-789",
  "retryable": true
}
```

Use Retry-After when meaningful with jittered client retry; idempotency key retained. Authorization errors should not reveal resource existence to unauthorized callers. After SSE headers are sent, HTTP status cannot be changed; send an authorized terminal failure event if possible and terminate. For socket failures recover via status API and cursor. Distinguish failed from unknown outcome; no fabricated success.

# Part D — Scale, cost, observability and acceptance

## 29. Capacity planning aligned to V5.01

Use same illustrative enterprise sizing rather than invent a new baseline.

| Assumption | Value |
|---|---:|
| Registered users | 100,000 |
| Daily active users | 30,000 |
| Requests per active user/day | 10 |
| Daily requests | 300,000 |
| Active traffic period | 10 h/day |
| Peak multiplier | 5× |
| Average execution duration at peak | 8 s |
| Model calls/request (raw planning case) | 2 |
| Average raw tokens/call | 4,600 |
| Business days/month | 22 |
| Mean SSE duration at peak (separate illustrative assumption) | 10 s |

- Average RPS during the active window = 300,000 / (10 × 3,600) ≈ 8.33.
- Peak RPS P = 300,000 × 5 / 36,000 ≈ 41.67. Keep full precision until the final result.
- Mean in-flight executions at steady peak by Little's Law L = λW = P × 8 ≈ 333.33. Round up to 334 before adding headroom.
- Peak model calls/sec = P × 2 ≈ 83.33.
- Raw TPM = P × 2 × 4,600 × 60 = 23,000,000.
- Monthly requests = 300,000 × 22 = 6,600,000.
- Mean concurrent SSE connections = 41.67 × 10 ≈ 417 (assuming one stream per arriving request; other mixes modify factor).

| Registered | Daily requests | Peak RPS | Mean executions (8 s) | Mean SSE (10 s) |
|---:|---:|---:|---:|---:|
| 10,000 | 30,000 | 4.17 | 33.3 | 41.7 |
| 50,000 | 150,000 | 20.83 | 166.7 | 208.3 |
| 100,000 | 300,000 | 41.67 | 333.3 | 416.7 |

Traffic assumptions are not benchmark results. Model requests may have longer tail durations, retries, provider token reservation and burst behavior. Include one-off reconnect storms, user tabs, heartbeat traffic, HTTP status calls, authorization calls, load skew across cells, batch work, failover and correlated dependency failure. Daily count alone cannot predict concurrency. Use trace-based distributions, workload mix and stress tests.

## 30. BFF pod sizing — portable capacity calculator

Definitions: R = peak stream arrivals/sec, W = mean stream lifetime (sec), C = tested sustainable concurrent streams/pod, u = target utilization fraction.

- Concurrent streams L = R × W.
- Base pod count N = ceil(L/(C × u)).
- For evenly spread three AZs and one AZ loss, equal pods per AZ k = ceil(N/2), total = 3 × k.
- Real sizing must also satisfy CPU/memory/file descriptor/connection pool/throughput limits; use maximum of constraints and additional burst margin.

| Parameter | Default | Sweep |
|---|---:|---:|
| R | 42 | 5–500 |
| W | 10 s | 1–60 s |
| C | 200 | 50–1,000 |
| u | 70% | 40–90% |

Default L = 420. Safe target per pod = 140. Base = ceil(420/140) = 3. Three AZ one-AZ loss = 3 × ceil(3/2) = 6 pods (2 per AZ; four surviving support 560 at target). This is a planning example, not a recommendation for fixed production resources.

| R | W | C | u | Streams | Base pods | 3-AZ N−1 pods |
|---:|---:|---:|---:|---:|---:|---:|
| 42 | 10 | 200 | 70% | 420 | 3 | 6 |
| 100 | 15 | 200 | 70% | 1,500 | 11 | 18 |
| 200 | 20 | 500 | 70% | 4,000 | 12 | 18 |
| 500 | 30 | 500 | 70% | 15,000 | 43 | 66 |

Assume all pods equally capable, evenly placed and healthy after AZ loss; account for burst, rollout and disruption budgets separately. Test maximum open connections, slow clients and TLS/CPU/memory behavior. K8s HPA on active SSE, execution admission demand, CPU/memory and saturation, with stabilized scale-down and controlled connection drain. Autoscaling is not immediate capacity; retain headroom.

## 31. Deterministic routing and model cost optimization — portable calculator

Support complaint status often does not require a generative model. Send directly to authorized system of record, format deterministic result. This saves model expense and improves latency/accuracy for factual status.

Monthly requests M = 6.6M.
Deterministic eligible fraction f = 20%.
Hypothetical avoided inference expense p = $0.02/request.
Avoided model calls at request level D = M × f = 1.32M request-equivalents.
Gross inference savings = M × f × p = $26,400/month.

| Deterministic share | Monthly eligible requests | Gross savings at $0.02/request |
|---:|---:|---:|
| 0% | 0 | $0 |
| 10% | 660,000 | $13,200 |
| 20% | 1,320,000 | $26,400 |
| 30% | 1,980,000 | $39,600 |
| 40% | 2,640,000 | $52,800 |
| 60% | 3,960,000 | $79,200 |

No provider quote implied; actual net savings subtract deterministic processing and any additional classification/control-plane expense, and account for other costs and workload mix. Don't subtract gross savings again from an already optimized inference estimate in V5.01. S01 only when approved deterministic system provides correct, authorized answer; not arbitrary semantic caching of sensitive results.

Other controls: bounded input/output context, minimal eligible model via G04, quotas, workload priority, caching with correct tenant/permissions and invalidation, batch scheduling, budget alerts, and cost attribution per successful verified answer (not just per call). Infrastructure estimate should include G01/BFF, session stores, Redis, data transfers, audit, logging, DR and standby capacity. Prefer cost/quality trade-off evaluation rather than globally selecting cheapest model.

## 32. Observability and proposed SLOs

```mermaid
flowchart LR
    REQ["Request/execution ID"] --> E["G01 spans"]
    E --> B["BFF/auth/admission/router"]
    B --> C["Cell workflow and local gateway spans"]
    C --> O["OpenTelemetry collectors"]
    O --> M["Metrics / traces / restricted logs"]
    M --> ALERT["SLO burn-rate, cost and quality alerts"]
```

| Layer | Metrics |
|---|---|
| API gateway | Request rate, auth failures, latency, errors, rejection |
| BFF | Active sessions/streams, reconnect rate, buffer pressure, event lag, deadline errors |
| Admission | Reserved vs actual, queue age, rejects, quota/lease expiry |
| Router | Decision latency, strategy mix, misrouting, policy version, eligible capacity |
| Cells | Saturation, health, error rate, workflow duration, fallback |
| Quality/security | Groundedness, citation validity, blocked output, unauthorized placement attempts and successful unauthorized placements (target zero) |
| Cost | Inference/tool/retrieval cost per domain and cost/success |

Proposed targets: API availability 99.99% under defined SLI scope; deterministic routing p95 < 50 ms excluding remote classification; simple response < 3 s and standard RAG < 6 s as candidate latency objectives; zero unauthorized placements. Define percentiles, measurement window, inclusion/exclusion, workload mix and dependency blast radius before approval. Measure time to first safe event separately from completion.

Trace context across G01/BFF/cell/model/tool; no prompts, tokens or secrets as trace attributes by default. Restrict access and retention, avoid high-cardinality per-user labels, use redacted IDs for investigations. Track false positive/negative blocking and grounded answer quality by stratified test sets; online guardrails plus offline evaluation, canary by policy/model version, adversarial regression and security incident response.

## 33. Architecture trade-offs

| Decision | Benefit | Trade-off / mitigation |
|---|---|---|
| One common G01 | Consistent policy and entry | Shared blast radius; multi-AZ HA and region DR, protect dependencies |
| BFF | Stable UI contract and token isolation | Extra hop/session ops; reactive IO and HA |
| Modular router initially | Low operational complexity | Extract if independent scaling/ownership needed |
| BFF sessions | No browser-held API bearer | CSRF/session storage; strong session controls |
| Leased admission | CP-independent execution | Reconciliation and quota utilization trade-off |
| SSE | Simple HTTP-based server stream | Proxies, reconnect/replay, buffer control |
| Deterministic strategy policy | Auditable and cost-efficient | Capability catalog must be maintained |
| Sticky placement | Consistent state/isolation | Migration and failover require fencing |
| Risk-tiered streaming | Prevent early sensitive disclosure | Higher time to first answer for protected workflows |

Avoid over-engineering by counting logical boundaries separately from deployment units. Availability does not justify unauthorized cross-cell access or unverified high-risk output. Start with common codebase and cell-specific deployments at the approved isolation level; automate deploys and maintain consistent contracts without merging cell trust boundaries.

## 34. ADR status — V5 baseline unchanged

These are existing V5 catalog references, not new or approved ADRs. Preserve original catalog of 65 proposed decisions. This lesson expands rationale; formal approval from enterprise architecture/security/risk governance still required.

| ADR | V5.04 relevance | Status |
|---|---|---|
| ADR-004 | Four logical gateways | Proposed |
| ADR-010 | Zero trust | Proposed |
| ADR-011 | Input/output guardrails | Proposed |
| ADR-021 | Control plane outside critical request path | Proposed |
| ADR-023 | Delegated identity | Proposed |
| ADR-029 | Secure event streaming | Proposed |
| ADR-034 | Hierarchical quotas | Proposed |
| ADR-036 | Token-aware admission | Proposed |
| ADR-047 | Business priority | Proposed |
| ADR-048 | Backpressure / bounded queues | Proposed |
| ADR-051 | Risk-tier execution | Proposed |
| ADR-052 | Quota leasing | Proposed |
| ADR-053 | Deadline propagation | Proposed |
| ADR-054 | Safe degradation | Proposed |
| ADR-057 | Immutable versioned manifests | Proposed |
| ADR-065 | Simplification / unit economics | Proposed |

## 35. Production acceptance criteria

All unchecked: design targets, not tests already run.

- [ ] Invalid issuer, audience, signature and expired JWT rejected; key rotation tested.
- [ ] Unauthorized domain, conversation, execution, resource and approval access rejected.
- [ ] Placement derives from trusted identity/current policy, not caller or classifier authority; cross-cell attempts denied.
- [ ] Input/output controls, injection resistance, tool safety and DLP validated with adversarial tests.
- [ ] Same idempotency key and payload resolve one logical execution; differing payload rejected; crash reconciliation tested.
- [ ] Rate, concurrency, quota and admission enforced under concurrent load and lease expiry.
- [ ] Feedback batch cannot exhaust reserved interactive Protection/Risk capacity.
- [ ] BFF crash and reconnect do not create duplicate executions.
- [ ] SSE replay reauthorizes, deduplicates and respects retention, revocation, cursor expiry and backpressure.
- [ ] Restricted output is not released before required verification/approval.
- [ ] G01/BFF single-AZ failure and graceful rollout demonstrate target capacity and recovery.
- [ ] Control plane outage and stale policy/lease behavior fail safely.
- [ ] Load, latency, reliability, quality and cost objectives verified with representative workload and SLO scope.
- [ ] Security, architecture, data governance, model risk, service owner and operational approvals obtained before production.

# Part E — Interview readiness and conclusion

## 36. 20 Principal Architect interview questions and answers (English)

### Q1. What is an enterprise API gateway?

It is a controlled ingress boundary for API traffic, handling routing, credential validation as appropriate, coarse limits, request constraints and telemetry. It protects entry points but does not replace destination resource authorization. In AI platforms it should not execute model reasoning or agent workflows.

### Q2. What is a BFF and why use it?

A backend-for-frontend exposes a client-specific contract. It can manage browser sessions, aggregate execution metadata, start/cancel jobs, handle approvals and normalize SSE events. It isolates the frontend from backend topology and provider details while keeping tokens server-side.

### Q3. Why separate an API gateway from a BFF?

Their responsibilities, trust boundaries and scaling profiles differ. The gateway is generic ingress infrastructure; the BFF owns product-specific frontend semantics. A gateway can remain lean and consistent while BFF components evolve with UI needs and scale for long-lived streams.

### Q4. What is intelligent request routing in an AI system?

It is selecting an authorized execution strategy and eligible cell based on domain, intent, resource permission, sensitivity, risk, available capacity, budget and deadlines. It is distinct from selecting a model provider, which belongs to the LLM gateway.

### Q5. Can an LLM make authorization decisions?

No. It may produce an intent classification or action proposal, but deterministic policy and authoritative entitlements must decide access. An untrusted classifier must never expand the user's privileges.

### Q6. What is token-aware admission control?

Estimate model input/output tokens and calls alongside tool, retrieval, concurrency and deadline requirements; reserve bounded quota before expensive execution. Reconcile actual usage and release reservations safely. It complements HTTP rate limiting; quotas and billed usage are distinct.

### Q7. How does rate limiting differ from concurrency control?

Rate limiting constrains arrivals over time. Concurrency control constrains simultaneous work or connections. Slow long-running requests may exhaust resources even if arrival rates are low, so an AI platform needs both and cost-aware admission.

### Q8. Explain the token bucket algorithm.

A bucket holds at most B credits and refills at r credits per second. A request consumes a credit when available, otherwise is rejected or deferred. It allows bounded bursts while controlling long-term rate. Distributed enforcement requires atomic accounting or carefully bounded local leases.

### Q9. What is the difference between OAuth2 and OpenID Connect?

OAuth2 defines delegated authorization for protected resources. OpenID Connect adds authentication and identity information. An API should validate an access token intended for that resource, not accept an ID token as a substitute.

### Q10. How do you validate a JWT in an enterprise system?

Use trusted issuer keys and allowed algorithms to verify signature, issuer, audience, expiry and not-before. Validate scopes and relevant claims, evaluate current resource access through RBAC/ABAC, and account for revocation and key rotation. Do not trust decoded claims without verification.

### Q11. How do you propagate identity securely to execution cells?

Use service identity plus approved short-lived delegated tokens with scoped audience and purpose, e.g. token exchange. Preserve authenticated subject and actor as appropriate, avoid broad privilege forwarding, and enforce resource policy locally at each hop.

### Q12. Why choose SSE for a banking AI copilot?

Most interactions are a client request followed by server-to-client progress and response events. SSE fits HTTP infrastructure and supports reconnection with event IDs. Separate HTTP endpoints handle cancellation and approval. Duplex interactions may justify other transports.

### Q13. How do you recover an interrupted SSE stream?

Keep execution independent of the socket. Reconnect using durable execution ID and last event cursor, reauthorize access, replay retained events, deduplicate at the client and fall back to an authorized status snapshot when replay has expired.

### Q14. How do you achieve idempotent execution starts?

Scope a client key to authenticated subject and domain, bind it to a canonical request hash, persist stable execution identity and placement, and have the cell independently deduplicate. On ambiguous outcomes reconcile before retrying. Do not equate this with exactly-once external side effects.

### Q15. Why propagate an absolute deadline?

Without a shared deadline, every service may retry until its local timeout and exceed the caller's latency budget. An absolute deadline allows each step to budget remaining time, bound retries, shed load and cancel unnecessary downstream work.

### Q16. What happens when an execution cell fails?

Isolate the affected workload, preserve healthy cells and recover only on preapproved targets with valid policy, residency, capacity and replicated state. Fence old ownership and reconcile ambiguous writes. If no safe target is available, degrade or reject rather than violate boundaries.

### Q17. How do you protect against overload?

Combine hierarchical rate and concurrency limits, leased quota, admission estimates, bounded queues, priority reservations, backpressure, circuit breakers and load shedding. Protect critical interactive workloads from noisy background jobs and do not fall back to unlimited admission on limiter outage.

### Q18. How do you scale a BFF for AI streaming?

Measure request throughput, mean and tail stream duration, per-pod sustainable connections, CPU/memory and downstream saturation. Apply Little's Law and target utilization as starting estimates, spread replicas across failure zones, test AZ loss and reconnect storms, and drain streams gracefully.

### Q19. How can intelligent routing reduce inference costs?

Choose deterministic APIs when authoritative data answers the request, standard RAG for evidence-based questions, and bounded agents only for tasks requiring orchestration. Use evaluated eligible models and token budgets at G04. Measure net cost per verified successful answer rather than savings based only on model calls.

### Q20. Should the API gateway execute agents?

No. The gateway owns controlled ingress, BFF owns client semantics, and routing resolves authorized strategy and placement. Execution cells own Spring AI or LangGraph workflows and their RAG, MCP, LLM, security and state boundaries. This separation improves fault containment, independent scaling and governance.

## 37. Final architecture recommendation

```mermaid
flowchart TB
    UI["React Banking Copilot"] --> G["G01 API Gateway (HA)"]
    G --> B["Spring Boot BFF (HA)"]
    B --> S["Identity, resource security, input guardrails"]
    S --> AD["Admission + quotas + deadlines"]
    AD --> R["Intelligent Router"]
    R --> A["Cell A: Compliance / Risk"]
    R --> P["Cell B: Protection"]
    R --> C["Cell C: Support / Feedback"]
    subgraph LocalA["Cell A local gateway stack"]
        A2["G02 RAG"] --- A3["G03 MCP"] --- A4["G04 LLM"]
    end
    subgraph LocalB["Cell B local gateway stack"]
        B2["G02 RAG"] --- B3["G03 MCP"] --- B4["G04 LLM"]
    end
    subgraph LocalC["Cell C local gateway stack"]
        C2["G02 RAG"] --- C3["G03 MCP"] --- C4["G04 LLM"]
    end
    A --> LocalA
    P --> LocalB
    C --> LocalC
    LocalA --> O["Authorization + verified output"]
    LocalB --> O
    LocalC --> O
    O --> SSE["BFF safe SSE / REST status"]
    SSE --> UI
    CP["Centralized control plane"] -.-> AD
    CP -.-> R
    CP -.-> LocalA
    CP -.-> LocalB
    CP -.-> LocalC
```

**Remember the core mental model:** G01 protects ingress. BFF speaks frontend language. Admission asks whether the platform can accept the work safely. Router chooses the simplest authorized strategy and cell. Cell executes using local G02/G03/G04, local state, Java Spring AI or Python LangGraph where appropriate, and output verification. SSE publishes only authorized safe events. CP governs via versioned policies and bounded leases, without becoming a mandatory request-path dependency.

**Proposed final recommendation:** one common HA G01, BFF and routing layer, three approved-by-design candidate cells (A/B/C), three cell-local AI gateway types per cell = 4 logical types / 10 deployment groups before replicas. Domain mapping preserved. No implementation, deployment or production approval. Code snippets are illustrative and have not been compiled or load/security-tested. All capacity and cost calculations need measured provider and traffic inputs, and SLO validation.

**Next module:** V5.05 — Enterprise Federated RAG Architecture.

### Official technical references

- Spring Cloud Gateway WebFlux RequestRateLimiter: https://docs.spring.io/spring-cloud-gateway/reference/spring-cloud-gateway-server-webflux/gatewayfilter-factories/requestratelimiter-factory.html
- Spring Security OAuth2: https://docs.spring.io/spring-security/reference/servlet/oauth2/
- Spring Security JWT resource server: https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/resource-server/jwt.html
- OAuth 2.0 Token Exchange (RFC 8693): https://www.rfc-editor.org/rfc/rfc8693
- Spring WebFlux controller return types: https://docs.spring.io/spring-framework/reference/web/webflux/controller/ann-methods/return-types.html

These references are retained for study; pin compatible versions and confirm behavior when implementing.
