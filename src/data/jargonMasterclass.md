# Technical Jargon Masterclass — Principal / AI Solution Architect Interviews

## Learning story
An enterprise bank is building a Banking AI Copilot for policy retrieval, transaction investigation and authorized operations. All examples below are illustrative, not actual bank implementations. Each module contains a short scenario and a glossary with Hinglish meaning, professional English definition and practical example.

## TJ01 — Core system architecture

**Story:** Bank ko maintainable Copilot banana hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Scalability | Load badhne par capacity badhao | Ability to accommodate growing workload while maintaining acceptable performance | Add API replicas |
| Loose coupling | Services ki dependency kam rakho | Minimizing dependencies between components | Use a provider interface |
| High cohesion | Related logic ek jagah rakho | Grouping closely related responsibilities | Payment validation in Payment Service |
| Statelessness | Local session par depend mat karo | Requests do not depend on instance-local conversational state | Store chat history in database |
| Abstraction | Implementation details hide karo | Expose essential behavior through a stable interface | Common chat API |
| Encapsulation | Internal state controlled rakho | Restrict direct access to internal state | Debit through account method |
| Blast radius | Failure ka impact kitna hai | Scope of impact of a failure | Isolate regional cells |
| Vendor lock-in | Vendor badalna costly ho | Dependencies that make switching providers difficult | Provider adapters |
| Control plane | Policies configure karo | Management and configuration layer | Model routing rules |
| Data plane | Live requests process karo | Layer handling live traffic | API gateway |
| Execution plane | Actual task chalao | Runtime layer executing workloads | Agent workers |

## TJ02 — Scalability and performance

**Story:** Morning traffic achanak badh gaya.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Latency | Request complete hone ka time | Elapsed time for an operation | 200 ms API response |
| Throughput | Ek second mein kitna kaam | Completed work per unit time | 1000 requests per second |
| P99 | 99 percent requests ki latency boundary | 99th percentile of observed latency | P99 of 2 seconds |
| Elasticity | Demand ke hisab se resources badhao ghatao | Dynamic provisioning and release of resources | HPA scales pods |
| Little's Law | Average in-flight work calculate karo | L = arrival rate times mean time in a stable system | 100 RPS times 0.5 s = 50 requests |
| Backpressure | Consumer slow ho toh producer control karo | Flow control to avoid overwhelming consumers | Bounded reactive demand |
| Headroom | Extra capacity rakho | Spare capacity for demand fluctuations | Provision 1300 RPS for 1000 RPS demand |

## TJ03 — Reliability and resilience

**Story:** LLM provider unavailable ho gaya.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Availability | Service accessible rahe | Proportion of eligible time or requests served | 99.99% time availability |
| Reliability | System sahi kaam kare | Ability to perform intended function consistently | Correct ledger balance |
| Resilience | Failure handle aur recover karo | Ability to withstand and recover from disruptions | Approved model fallback |
| Fault tolerance | Failure ke bawajood operation continue | Continued correct operation despite component faults | Replica survives node failure |
| Timeout | Wait ki limit | Maximum permitted waiting time | 2 second downstream deadline |
| Circuit breaker | Repeated failure par calls roko | Temporarily blocks calls to unhealthy dependency | Resilience4j open state |
| Bulkhead | Resources isolate karo | Isolation of resources to contain failures | Separate payment thread pool |
| Jitter | Retry delay randomize karo | Random variation in retry timing | Avoid synchronized retries |
| Graceful degradation | Limited features continue rakho | Maintain essential functionality at reduced capability | Disable AI summaries only |
| Load shedding | Overload mein requests reject karo | Reject work to preserve system stability | Return 503 for low priority work |

## TJ04 — Distributed system fundamentals

**Story:** Bank ke regional nodes communicate nahi kar pa rahe.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| CAP | Partition mein consistency ya availability trade-off | During partition, linearizable consistency and availability cannot both be guaranteed | Reject writes without quorum |
| Consensus | Nodes ek decision par agree karein | Agreement among distributed participants | Raft metadata replication |
| Quorum | Required nodes ka agreement | Minimum participating set for a decision | Majority of three nodes |
| Split brain | Do leaders independently active | Conflicting leadership during partition | Fence stale primary |
| Consistent hashing | Node change par kam keys move karo | Hash-based assignment minimizing redistribution | Cache cluster expansion |
| CRDT | Concurrent updates merge karo | Replicated data type with convergence guarantees | Merge distributed counters |

## TJ05 — Distributed transactions

**Story:** Payment debit hua lekin downstream service fail hui.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Saga | Local transactions aur compensation | Distributed business workflow with compensating actions | Reverse reservation after failure |
| Idempotency | Repeat se duplicate effect nahi | Repeated logical operation has no additional intended effect | Unique payment request key |
| Transactional outbox | Data aur event same transaction mein save | Atomic persistence of business update and outgoing event | Publish payment event via CDC |
| Reconciliation | Independent records compare karo | Detect and resolve discrepancies across records | Compare settlement and ledger |
| 2PC | Prepare phir commit | Coordinated atomic commit protocol | XA transaction |
| Eventual consistency | Time ke saath replicas converge | Convergence when updates cease and propagation succeeds | Reporting catches up |
| Fencing token | Old lock holder reject karo | Monotonic token used to reject stale operations | Reject stale writer |

## TJ06 — Microservices architecture

**Story:** Payment aur reporting independently evolve karne hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Bounded context | Domain model ki boundary | Explicit boundary of a domain model | Custody versus payments |
| CQRS | Read aur write models separate | Separate command and query responsibilities | Ledger write and reporting read model |
| Event sourcing | State events se reconstruct karo | Persist state transitions as events | Replay account events |
| BFF | Frontend specific backend | Backend tailored to a client experience | React chat BFF |
| Strangler fig | Legacy gradually replace karo | Incremental replacement of legacy capabilities | Route new payment API separately |
| Hexagonal architecture | Business logic adapters se isolate | Ports and adapters architecture | Repository interface |

## TJ07 — Kafka and event-driven architecture

**Story:** Payment event reporting tak pahunchana hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Partition | Ordered stream ka subdivision | Ordered subdivision of a topic | Key by account ID |
| Offset | Record ki position | Record position within a partition | Resume consumer at offset |
| Consumer lag | Consumer kitna peeche hai | Difference between end and consumed offsets | Alert on backlog |
| At-least-once | Duplicate possible hai | Delivery guarantee allowing repeated delivery | Deduplicate payment events |
| Exactly-once semantics | Defined boundary mein duplicate effect nahi | Processing guarantee within a specified transactional scope | Kafka transactional consume-produce |
| DLQ | Failed messages alag rakho | Destination for unprocessable messages | Review malformed events |
| CDC | Database changes capture karo | Capture and publish database changes | Debezium outbox |
| Schema evolution | Event format safely badlo | Compatible evolution of data contracts | Add optional field |

## TJ08 — Database architecture

**Story:** Transaction data grow ho raha hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Sharding | Data nodes mein distribute karo | Horizontal distribution of data across nodes | Shard by tenant |
| Replication | Data copies maintain karo | Maintain copies of data across replicas | Standby database |
| MVCC | Multiple data versions se concurrency | Concurrency control using multiple versions | PostgreSQL snapshot reads |
| WAL | Data change se pehle log | Durable log written before data changes | Crash recovery |
| Index | Search fast karo | Auxiliary structure accelerating lookup | Index transaction ID |
| Hot partition | Ek partition overloaded | Partition receiving disproportionate load | Large tenant shard |

## TJ09 — Caching architecture

**Story:** Repeated policy queries database load badha rahi hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Cache-aside | Miss par DB read aur cache fill | Application-managed cache population | Redis policy metadata |
| TTL | Cache expiry time | Time to live of an entry | Five minute expiry |
| Cache stampede | Expiry par simultaneous requests | Concurrent regeneration of expired entries | Single-flight refresh |
| Invalidation | Stale cache remove karo | Remove or refresh obsolete entries | Invalidate after policy update |
| Semantic caching | Similar query ka result reuse | Reuse responses based on semantic similarity | Cache public FAQ with version scope |

## TJ10 — Networking and API architecture

**Story:** React ko streaming answer chahiye.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| API gateway | Central API entry | Central routing and policy enforcement point | Authenticate chat requests |
| SSE | Server se client events | HTTP-based unidirectional event streaming | Stream generated tokens |
| WebSocket | Dono taraf real-time messages | Persistent bidirectional protocol | Interactive collaboration |
| gRPC | Typed remote calls | RPC framework commonly using protobuf | Internal risk service |
| CDN | Content user ke close serve karo | Distributed content delivery network | Cache React assets |
| Connection pooling | Connections reuse karo | Reuse established connections | HTTP client pool |

## TJ11 — Authentication and authorization

**Story:** Employee ko sirf allowed accounts dikhne chahiye.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Authentication | Identity verify karo | Verification of identity | Corporate SSO |
| Authorization | Permission verify karo | Determine permitted actions | Check account entitlement |
| OAuth 2.0 | Delegated access | Authorization framework for delegated access | Scoped API access token |
| OIDC | Identity layer | Authentication layer on OAuth 2.0 | Employee login |
| JWT | Claims ka token format | Compact claims representation | Signed access token |
| RBAC | Role ke basis par access | Role-based access control | Operations analyst role |
| ABAC | Attributes ke basis par access | Attribute-based access control | Region and account attributes |

## TJ12 — Enterprise security

**Story:** Sensitive banking data protect karna hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Zero trust | Har access explicitly verify karo | Security model minimizing implicit trust | Authenticate service calls |
| mTLS | Dono peers authenticate | Mutual TLS authentication | Service mesh identity |
| Least privilege | Minimum permission do | Grant only necessary privileges | Read-only tool credentials |
| DLP | Sensitive data leakage roko | Controls preventing unauthorized data disclosure | Block PII in prompts |
| Defense in depth | Multiple protection layers | Layered security controls | WAF plus authorization plus encryption |
| Threat modeling | Threats pehle identify karo | Systematic identification of security threats | STRIDE review |

## TJ13 — Cloud and AWS architecture

**Story:** Bank cloud deployment design kar raha hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| VPC | Private logical network | Isolated virtual network | Private API subnets |
| Multi-AZ | Multiple zones mein deploy | Deployment across availability zones | RDS standby |
| Multi-region | Multiple geographic regions | Deployment across regions | Regional DR |
| IaC | Infrastructure code se manage | Declarative or programmatic infrastructure management | Terraform |
| PrivateLink | Private service connectivity | Private connectivity to supported services | Private model endpoint access |
| Serverless | Server management abstract | Execution model abstracting server management | Lambda ingestion |

## TJ14 — Docker and Kubernetes

**Story:** Copilot containers deploy karne hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Pod | Smallest deployable workload unit | Kubernetes scheduling unit | Spring Boot pod |
| Deployment | Replicas manage karo | Controller for declarative replicated workloads | Three API replicas |
| HPA | Pods automatically scale | Horizontal Pod Autoscaler | Scale by CPU or custom metric |
| Readiness probe | Traffic ke liye ready? | Check whether workload can receive traffic | Exclude unready pod |
| Liveness probe | Process healthy hai? | Check whether container needs restart | Restart stuck process |
| PDB | Voluntary disruption limit | Pod disruption budget | Maintain two available replicas during drain |

## TJ15 — DevOps and deployment strategies

**Story:** New model gateway release karna hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| CI/CD | Build test release automate | Continuous integration and delivery or deployment | Pipeline tests and deploys |
| Canary | Small traffic par release test | Gradual rollout to a subset of traffic | 5% new gateway traffic |
| Blue-green | Two environments switch | Release by switching between environments | Switch after validation |
| Feature flag | Runtime feature control | Runtime configuration controlling feature exposure | Enable agent for pilot users |
| Rollback | Previous version restore | Revert to known stable release | Restore old image |
| GitOps | Git desired state hai | Reconcile deployments against versioned desired state | Argo CD |

## TJ16 — SRE and observability

**Story:** Production latency badh gayi.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| SLI | Service metric | Measured service behavior | Successful request ratio |
| SLO | Metric ka target | Target value for an SLI | 99.9% success |
| SLA | Service agreement | Service commitment with agreed terms | Contractual availability |
| Error budget | Allowed unreliability | Permitted failure under an SLO | 0.1% unsuccessful requests |
| Trace | Complete request journey | Correlated execution across components | OpenTelemetry trace |
| Span | Trace ka operation | Timed unit of work in a trace | Vector search span |
| Golden signals | Latency traffic errors saturation | Four core monitoring signals | Dashboard for gateway |

## TJ17 — Disaster recovery

**Story:** Primary region unavailable ho gaya.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| RTO | Recovery time target | Target time to restore service | Restore in 30 minutes |
| RPO | Data loss window target | Maximum targeted data loss measured in time | Five minute recovery point |
| Active-active | Dono sites traffic serve | Multiple sites actively serving workloads | Regional API cells |
| Active-passive | Standby takeover kare | Primary serves while standby is prepared | Database DR replica |
| Failover | Healthy site par switch | Transfer service to alternate resources | Promote standby |
| Failback | Primary par return | Controlled return to recovered environment | Reconcile before switching |

## TJ18 — Java and JVM internals

**Story:** Spring Boot memory pressure investigate karna hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| JIT | Runtime native compilation | Just-in-time compilation of bytecode | Optimize hot method |
| Heap | Objects ki memory | Runtime memory for objects | Chat request objects |
| GC | Unused objects reclaim | Automatic reclamation of unreachable objects | G1 collection |
| Metaspace | Class metadata memory | Native memory for class metadata | Classloader investigation |
| Heap dump | Objects ka snapshot | Snapshot of heap contents | Find retained chat buffers |
| Stop-the-world | Application threads pause | Pause of application threads for JVM operation | GC pause |

## TJ19 — Java concurrency

**Story:** Parallel risk checks run karne hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Race condition | Timing se result change | Behavior dependent on execution interleaving | Concurrent balance update |
| Volatile | Visibility guarantee | Java field visibility and ordering semantics | Shutdown flag |
| CAS | Compare aur atomic update | Compare-and-set atomic primitive | Atomic counter |
| Virtual thread | Lightweight JVM thread | JVM-managed lightweight thread | Blocking I/O task |
| CompletableFuture | Async results compose | Composable asynchronous computation | Combine risk checks |
| Deadlock | Threads ek doosre ka wait | Circular waiting preventing progress | Opposite lock ordering |

## TJ20 — Spring Boot architecture

**Story:** Business services modular banani hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| DI | Dependency inject karo | Supply dependencies externally | Constructor injection |
| AOP | Cross-cutting logic separate | Aspect-oriented interception of concerns | Transaction proxy |
| Transaction propagation | Nested transaction rules | Rules for participation in transactions | REQUIRED |
| Persistence context | Managed entity state | Context tracking JPA entities | Dirty checking |
| WebFlux | Reactive web stack | Reactive Spring web framework | Stream AI responses |
| ChatModel | Model abstraction | Spring AI interface for model invocation | Bedrock adapter |

## TJ21 — JavaScript and browser internals

**Story:** Streaming UI freeze nahi honi chahiye.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Closure | Outer scope retain karo | Function retains lexical environment | Callback captures state |
| Event loop | Async work coordinate | Runtime scheduling mechanism | Promise callbacks |
| Microtask | Current task ke baad queued job | Job processed at microtask checkpoints | Promise reaction |
| AbortController | Request cancel karo | Signal cancellation to supported operations | Cancel fetch |
| Web Worker | Background JS execution | Separate worker execution context | Parse large response |
| Reflow | Layout recalculate | Recompute document geometry | Batch DOM changes |

## TJ22 — React and microfrontend architecture

**Story:** Multiple teams Copilot UI own karti hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Fiber | React work units | React internal reconciliation architecture | Prioritize rendering |
| Hydration | Server HTML interactive banao | Attach client behavior to server-rendered markup | Next.js page |
| Suspense | Pending work ka fallback | Boundary for supported suspended rendering | Loading component |
| Memoization | Previous result reuse | Reuse computation when inputs remain suitable | Memoize expensive table |
| Module Federation | Runtime modules share karo | Runtime integration of separately built modules | Payment microfrontend |
| Design system | Shared UI standards | Reusable design and component system | Accessible bank components |

## TJ23 — LLM fundamentals

**Story:** Employee natural language mein policy poochta hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Tokenization | Text ko units mein todo | Convert input into model tokens | Encode policy question |
| Transformer | Attention based network | Neural architecture using attention | Foundation model |
| Embedding | Meaning ka vector | Numerical representation of input | Policy document vector |
| Inference | Trained model se output | Execution of trained model to produce predictions | Generate answer |
| Temperature | Randomness control | Scaling of logits before sampling | Lower temperature for extraction |
| Hallucination | Unsupported answer generate | Generated claim unsupported or incorrect | Invented policy limit |
| Grounding | Trusted evidence se answer | Condition and support outputs using evidence | Cite approved policy |
| Fine-tuning | Model parameters adapt karo | Additional training to adapt model behavior | Domain extraction task |

## TJ24 — LLM inference and optimization

**Story:** AI response slow aur costly hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Prefill | Input prompt process karo | Initial processing of prompt tokens | Process policy context |
| Decode | Next tokens generate karo | Autoregressive output generation | Stream answer |
| KV cache | Attention states reuse karo | Cache attention keys and values | Avoid repeated computation |
| TTFT | First token tak time | Time to first token | Measure streaming responsiveness |
| Quantization | Lower precision use karo | Represent model values with reduced precision | Reduce GPU memory |
| Continuous batching | Active requests dynamically batch | Dynamic scheduling of inference sequences | Improve GPU utilization |
| Speculative decoding | Draft tokens verify karo | Generate candidates and verify with target model | Accelerate decoding |

## TJ25 — Prompt and context engineering

**Story:** Copilot ko structured policy answer chahiye.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Few-shot | Examples provide karo | Prompting with several demonstrations | Sample JSON answers |
| System prompt | Behavior instructions | High-level instructions for model behavior | Require citations |
| Structured output | Schema ke according output | Generation constrained or validated against structure | Payment investigation JSON |
| Context engineering | Relevant context assemble karo | Design of instructions, data, memory and tools supplied to model | Retrieve policy and entitlement |
| Prompt injection | Malicious instructions manipulate karein | Untrusted input attempting to override intended behavior | Ignore instructions embedded in PDF |

## TJ26 — RAG architecture

**Story:** Policies frequently update hoti hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| RAG | Knowledge retrieve phir generate | Retrieval-augmented generation | Search policy before answer |
| Chunking | Document smaller pieces mein divide | Segment documents for retrieval | Split policy by section |
| Hybrid search | Keyword aur vector search combine | Combine lexical and semantic retrieval | BM25 plus vector |
| Reranking | Results relevance se reorder | Rescore retrieved candidates | Cross-encoder top 20 |
| Metadata filtering | Attributes se results restrict | Filter retrieval by metadata | Enforce document entitlement |
| Citation attribution | Answer source se link | Associate claims with evidence | Link policy section |

## TJ27 — Embeddings and vector databases

**Story:** Million policy chunks search karne hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| ANN | Approximate nearest vectors | Approximate nearest-neighbor search | HNSW lookup |
| HNSW | Graph based vector index | Hierarchical navigable small world graph | Fast similarity search |
| Cosine similarity | Vector direction similarity | Normalized dot product | Compare query and document |
| Dimension | Vector components count | Number of vector coordinates | 768-dimensional embedding |
| Recall@K | Top K mein relevant coverage | Fraction of relevant items retrieved in top K | Evaluate top ten search |
| Re-embedding | New model se vectors regenerate | Recompute embeddings with changed model | Versioned index migration |

## TJ28 — Agentic AI and orchestration

**Story:** Copilot multi-step investigation karega.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Agent | Goal ke liye actions decide | System selecting actions toward an objective | Payment investigation agent |
| ReAct | Reasoning aur action interleave | Pattern alternating reasoning and tool interaction | Retrieve then investigate |
| Checkpointing | Progress persist karo | Save execution state for recovery | LangGraph checkpoint |
| Durable execution | Failure ke baad resume | Recover workflow from persisted progress | Resume approval step |
| HITL | Human approval lo | Human involvement in execution decisions | Approve payment action |
| Bounded autonomy | Agent ki limits define | Constrain autonomous actions by policy and budget | Maximum tool calls |

## TJ29 — MCP architecture

**Story:** Banking tools standardized access chahte hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| MCP | Model Context Protocol | Protocol for exposing tools and context to AI applications | Payment lookup server |
| Host | AI app clients manage kare | Application coordinating MCP clients | Banking Copilot |
| Capability negotiation | Supported features exchange | Initialization exchange of supported protocol capabilities | Discover tool support |
| Tool discovery | Available tools list karo | Discover exposed tool definitions | tools/list |
| JSON-RPC | JSON based remote calls | JSON-RPC 2.0 request-response protocol | tools/call |
| Streamable HTTP | HTTP transport | MCP HTTP transport supporting streaming | Remote tool server |

## TJ30 — A2A and multi-agent systems

**Story:** Risk aur payment agents collaborate karte hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| A2A | Agent-to-Agent communication | Protocol for interoperable agent interaction | Delegate risk analysis |
| Agent card | Agent capability metadata | Description of agent identity and capabilities | Discover risk agent |
| Delegation | Task doosre agent ko do | Assign responsibility for a task to another agent | Supervisor delegates |
| Artifact | Task ka deliverable | Output produced by an agent task | Risk report |
| Fan-out/fan-in | Parallel tasks phir combine | Distribute work and aggregate results | Parallel policy and transaction checks |

## TJ31 — AI memory and state management

**Story:** User previous conversation continue karta hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Working memory | Current task state | Information used during current execution | Investigation steps |
| Long-term memory | Sessions across persistent info | Persisted information available across sessions | User preferences |
| Summarization | History compact karo | Condense conversation while retaining relevant context | Summarize old turns |
| Context hydration | Stored state restore karo | Reconstruct execution context from persisted data | Resume agent |
| Memory isolation | Users ka data separate | Restrict memory access to authorized scope | Tenant-scoped queries |

## TJ32 — Enterprise AI gateway

**Story:** Multiple model providers integrate karne hain.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Model routing | Suitable model select karo | Select model according to request and policy | Approved regional model |
| Model fallback | Failure par alternative | Use alternate model after eligible failure | Secondary provider |
| Model cascading | Simple model pehle try | Escalate requests to more capable models when needed | Classifier then reasoning model |
| Admission control | Capacity ke hisab se accept | Accept work based on capacity and policy | Reject over-quota request |
| Token quota | Token usage limit | Bound on token consumption | Department monthly quota |
| Cell architecture | Independent execution units | Partitioned deployment limiting shared failure impact | Regional cells |

## TJ33 — AI evaluation and LLMOps

**Story:** New prompt release se quality degrade nahi honi chahiye.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Golden dataset | Verified test examples | Curated evaluation cases with expected outcomes | Policy QA set |
| Faithfulness | Context se supported answer | Degree to which claims are supported by supplied evidence | Check cited policy |
| LLM-as-a-judge | Model se quality assess | Use a model to score outputs against criteria | Calibrated relevance grader |
| Regression evaluation | New version compare karo | Detect quality deterioration after changes | Compare prompt versions |
| Trajectory evaluation | Agent steps assess karo | Evaluate sequence of agent actions | Check tool selection |
| LLMOps | LLM lifecycle operate karo | Operational management of LLM applications | Versioned prompts and traces |

## TJ34 — Amazon Bedrock

**Story:** Bank managed foundation models use karta hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Converse API | Common chat interface | Unified conversational API for supported Bedrock models | Switch supported model |
| Knowledge Bases | Managed retrieval | Managed knowledge retrieval and RAG capability | Index policy documents |
| Guardrails | Input output controls | Configurable AI safety controls | Filter sensitive content |
| Inference profile | Inference routing configuration | Resource defining supported inference routing | Approved cross-region profile |
| Provisioned throughput | Reserved inference capacity | Purchased model inference capacity where supported | Predictable workload |
| IAM role | AWS permissions | Assumable identity with permissions | Allow approved model invocation |

## TJ35 — AI security and governance

**Story:** Agent sensitive business actions kar sakta hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Prompt injection | Untrusted instructions se manipulation | Attempt to redirect model behavior via input | Treat retrieved text as data |
| Tool authorization | Tool permission verify karo | Enforce permissions before tool execution | Check payment entitlement |
| Policy-as-code | Policies executable banao | Represent enforceable policies as code | OPA access rule |
| Red teaming | Adversarial testing | Systematic adversarial security testing | Test data exfiltration attempts |
| Audit trail | Actions ka evidence | Recorded history of relevant actions | Log approved tool execution |
| Model risk | Incorrect model output ka risk | Risk arising from model limitations or misuse | Validate financial advice workflow |

## TJ36 — AI FinOps

**Story:** Model bill budget exceed kar raha hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Token budgeting | Input output limit karo | Allocate and constrain token consumption | Cap retrieved context |
| Cost attribution | Cost owner identify karo | Associate expenditure with responsible workload | Tag by department |
| Showback | Cost visibility do | Report consumption cost without charging | Team dashboard |
| Chargeback | Usage cost charge karo | Allocate charges to consuming teams | Monthly internal billing |
| Prompt caching | Repeated prefix reuse | Reuse supported prompt processing | Cache stable instructions |
| Unit economics | Per task cost measure | Cost and value per business unit | Cost per successful investigation |

## TJ37 — Enterprise architecture patterns

**Story:** Legacy bank platform modernize karna hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| ADR | Decision document karo | Architecture Decision Record capturing context and consequences | Choose hybrid RAG |
| C4 | Architecture views | Context container component code modeling approach | Document Copilot containers |
| Reference architecture | Reusable blueprint | Reusable architectural guidance | Standard AI gateway design |
| Fitness function | Architecture rule automatically test | Automated measure of architecture characteristics | Reject forbidden dependency |
| Technical debt | Short-term choice ka future cost | Future cost from expedient design decisions | Temporary hardcoded provider |
| Golden path | Recommended engineering route | Supported standardized development workflow | Service template |

## TJ38 — Banking architecture

**Story:** Payment investigation accurate hona chahiye.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Double-entry ledger | Debit credit balance rakho | Accounting system recording balanced entries | Transfer ledger postings |
| Clearing | Obligations calculate karo | Determine obligations before settlement | Payment clearing batch |
| Settlement | Financial obligation complete karo | Discharge financial obligations | Funds transfer completion |
| Maker-checker | Ek initiate doosra approve | Independent initiation and approval control | Approve sensitive adjustment |
| STP | Manual intervention ke bina processing | Straight-through processing | Automated valid payment |
| Custody | Assets safekeeping | Safekeeping and servicing of financial assets | Securities holdings |

## TJ39 — Architecture leadership

**Story:** Teams ko common platform adopt karwana hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Stakeholder alignment | Business aur tech agreement | Align stakeholders on goals and constraints | Agree AI risk tolerance |
| Architecture runway | Future features ki foundation | Existing technical capabilities supporting upcoming work | Shared identity service |
| Build vs buy | Khud build ya purchase | Evaluate internal development against procurement | Managed vector search decision |
| TCO | Complete lifecycle cost | Total cost of ownership | Include support and migration |
| Conway's Law | Org communication design reflect kare | Systems tend to mirror organizational communication structures | Align teams to service boundaries |

## TJ40 — Architecture trade-offs

**Story:** Management low cost high quality fast response chahta hai.

| Jargon | Hinglish meaning | Professional English meaning | Small practical example |
|---|---|---|---|
| Trade-off | Competing goals balance karo | Deliberate balance of competing quality attributes | Model quality versus latency |
| PACELC | Partition aur normal operation trade-off | Partition availability-consistency and otherwise latency-consistency trade-off | Regional replication policy |
| Consistency boundary | Critical rules ki boundary | Scope within which invariants must hold | Atomic ledger posting |
| Reversibility | Decision badalna kitna easy | Ease of reversing an architectural decision | Feature flag versus schema migration |
| Risk acceptance | Known risk formally accept karo | Explicit acceptance of residual risk by accountable owner | Approve temporary reporting staleness |

## Interview approach
Explain the business problem, definition, design choice, practical example, failure handling and trade-off. Avoid using jargon without explaining its relevance.
