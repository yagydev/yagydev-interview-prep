// One short connected story per jargon module: Asha builds a Banking Copilot and each problem leads to the next module.
export const JARGON_STORIES = {
 "1": {
  "en": "Asha sketches the Copilot. She keeps services in a loose coupling arrangement behind a provider interface, so swapping a model vendor will not hurt (no vendor lock-in). Payment rules live together (high cohesion), chat history lives in a database (statelessness), and a failure in one region stays inside its cell, which keeps the blast radius small. Policies sit in the control plane, live traffic runs through the data plane. Then launch day arrives and traffic jumps.",
  "hi": "Asha Copilot ka design banati hai. Services loose coupling mein hain aur provider interface ke peeche hain, isliye vendor badalna mehenga nahi (vendor lock-in nahi). Payment ke rules ek jagah hain (high cohesion), chat history database mein hai (statelessness), aur ek region ka failure apni cell mein rehta hai, yaani blast radius chhota. Policies control plane mein hain, live traffic data plane se guzarta hai. Phir launch ka din aata hai aur traffic achanak badh jaata hai.",
  "rem": "Keep parts independent, so one failure stays small."
 },
 "2": {
  "en": "At 9 a.m. the Copilot gets 1,000 requests a second. Latency climbs, so Asha adds replicas; elasticity lets the autoscaler grow and shrink with demand. By Little's Law, 100 requests a second at half a second each means 50 requests in flight, so she plans headroom. When a consumer is slower than the producer, backpressure slows the producer instead of letting it flood. She watches P99, not just the average, because the slowest 1% is what angry users remember.",
  "hi": "Subah 9 baje Copilot ko 1,000 requests per second milti hain. Latency badhti hai, to Asha replicas badhati hai; elasticity se autoscaler demand ke hisab se badhta aur ghatta hai. Little's Law ke hisab se 100 requests per second aur aadha second matlab 50 requests in-flight, isliye wo headroom rakhti hai. Consumer slow ho to backpressure producer ko dheema karta hai. Wo average nahi, P99 dekhti hai, kyunki sabse dheema 1% hi users ko yaad rehta hai.",
  "rem": "Measure the slow tail, and always keep spare capacity."
 },
 "3": {
  "en": "Mid-morning the LLM provider goes down. A timeout stops calls from waiting forever, and the circuit breaker opens after repeated failures so the app stops hammering a sick dependency. A bulkhead keeps payment threads separate from chat threads. Retries use jitter so a thousand clients do not retry at the same instant. Under overload, load shedding rejects low-priority work, and graceful degradation turns off AI summaries but keeps balances working. Availability stays high because the system fails small.",
  "hi": "Subah ke beech LLM provider band ho jaata hai. Timeout calls ko hamesha ke liye wait karne se rokta hai, aur circuit breaker baar-baar failure ke baad khul jaata hai taaki app beemar dependency par hathoda na maare. Bulkhead payment threads ko chat threads se alag rakhta hai. Retries mein jitter hota hai taaki hazaar clients ek hi pal par retry na karein. Overload mein load shedding low-priority kaam reject karta hai, aur graceful degradation AI summaries band karke balances chalta rakhta hai. Availability isliye bachi rehti hai ki system chhota-chhota fail hota hai.",
  "rem": "Fail small: timeout, breaker, bulkhead, shed, degrade."
 },
 "4": {
  "en": "The two regional data centres lose their link. CAP says that during a partition you must choose between consistency and availability; for money, Asha chooses to reject writes without a quorum. A consensus protocol like Raft lets a majority agree on one leader, which prevents split brain where two leaders both accept writes. She fences the stale primary. For caches, consistent hashing moves only a few keys when a node joins, and CRDT counters merge concurrent updates safely.",
  "hi": "Do regional data centres ka link toot jaata hai. CAP kehta hai ki partition mein consistency aur availability mein se ek chunna padta hai; paise ke liye Asha quorum ke bina writes reject karti hai. Raft jaisa consensus protocol majority se ek leader tay karta hai, jisse split brain nahi hota jahan do leaders dono writes le lete. Wo purane primary ko fence karti hai. Cache ke liye consistent hashing node judne par sirf kuch keys hilata hai, aur CRDT counters concurrent updates ko safely merge karte hain.",
  "rem": "In a partition, pick consistency or availability, and keep one leader."
 },
 "5": {
  "en": "Ravi's payment is debited, but the downstream card service fails. A saga runs local transactions and compensates by reversing the reservation. The retry must be idempotent: a unique payment key means a repeat does not charge twice. The transactional outbox saves the payment and its event in one commit, and CDC publishes it. Fencing tokens reject a stale worker. At night, reconciliation compares settlement with the ledger. Two-phase commit would also work but is slow and fragile across services, so eventual consistency is accepted for reports.",
  "hi": "Ravi ka payment debit ho jaata hai, par downstream card service fail ho jaati hai. Saga local transactions chalata hai aur reservation ulta karke compensate karta hai. Retry idempotent hona chahiye: unique payment key ka matlab repeat par dobara charge nahi hota. Transactional outbox payment aur uska event ek hi commit mein save karta hai, aur CDC use publish karta hai. Fencing token purane worker ko reject karta hai. Raat ko reconciliation settlement ko ledger se milata hai. Two-phase commit bhi chalta, par services ke beech dheema aur nazuk hai, isliye reports ke liye eventual consistency maan li jaati hai.",
  "rem": "Do local steps, undo on failure, never charge twice."
 },
 "6": {
  "en": "Payments and reporting teams keep stepping on each other. Asha draws a bounded context around each domain, so custody and payments mean different things by 'account'. Writes go through the ledger, and a CQRS read model serves reports. Event sourcing keeps every change, so an account can be replayed. A BFF shapes responses for the React chat. Old systems are replaced bit by bit using the strangler fig, and hexagonal architecture keeps business logic behind ports and adapters.",
  "hi": "Payments aur reporting teams ek doosre ke raste mein aa rahi hain. Asha har domain ke around bounded context banati hai, isliye custody aur payments 'account' ka alag matlab rakhte hain. Writes ledger se jaate hain aur CQRS read model reports deta hai. Event sourcing har badlaav rakhta hai, to account replay ho sakta hai. BFF React chat ke liye responses ko shape karta hai. Purane systems strangler fig se dheere-dheere badle jaate hain, aur hexagonal architecture business logic ko ports aur adapters ke peeche rakhti hai.",
  "rem": "One boundary per domain; split reads from writes."
 },
 "7": {
  "en": "A payment event must reach reporting. Kafka splits a topic into partitions, keyed by account so one account stays in order. Each consumer tracks its offset and Asha alerts on consumer lag. Delivery is at-least-once, so reporting deduplicates. Exactly-once semantics only hold inside a defined transactional scope. A bad message goes to a DLQ for review, and schema evolution means adding only optional fields, so old consumers keep working.",
  "hi": "Ek payment event reporting tak pahunchna hai. Kafka topic ko partitions mein baantta hai, account ki key se, taaki ek account ke events order mein rahein. Har consumer apna offset yaad rakhta hai aur Asha consumer lag par alert lagati hai. Delivery at-least-once hai, isliye reporting deduplicate karti hai. Exactly-once semantics sirf ek tay transactional scope ke andar sahi hai. Kharab message DLQ mein review ke liye jaata hai, aur schema evolution mein sirf optional fields jodte hain taaki purane consumers chalte rahein.",
  "rem": "Key by account, expect duplicates, park bad messages."
 },
 "8": {
  "en": "Transaction data keeps growing. Asha shards by tenant to spread it, replicates to a standby for safety, and uses indexes on transaction IDs so lookups stay quick. The database uses MVCC so readers do not block writers, and a WAL so a crash can be recovered. One very large tenant creates a hot partition, so she splits that shard further.",
  "hi": "Transaction data badhta ja raha hai. Asha tenant ke hisab se shard karti hai, safety ke liye standby par replicate karti hai, aur transaction ID par index lagati hai taaki lookup tez rahe. Database MVCC use karta hai taaki readers writers ko na roken, aur WAL taaki crash ke baad recovery ho. Ek bahut bada tenant hot partition bana deta hai, isliye wo us shard ko aur todti hai.",
  "rem": "Spread the data, copy it, index it, watch the hot spot."
 },
 "9": {
  "en": "Everyone asks the same policy questions, and the database strains. Asha uses cache-aside: on a miss read the database and fill Redis, with a five-minute TTL. When a popular entry expires, a cache stampede could hit the database, so one request refreshes it (single-flight). After a policy update she does invalidation. For repeated FAQs she tries semantic caching, scoped by version so old answers do not leak.",
  "hi": "Sab log wahi policy sawal poochte hain aur database par bojh padta hai. Asha cache-aside use karti hai: miss par database padho aur Redis bharo, paanch minute ke TTL ke saath. Popular entry expire ho to cache stampede database par toot sakta hai, isliye ek hi request use refresh karti hai (single-flight). Policy update ke baad invalidation karti hai. Baar-baar aane wale FAQs ke liye semantic caching try karti hai, version ke scope mein taaki purane jawab na nikal jaayein.",
  "rem": "Cache the repeat, expire it, refresh once."
 },
 "10": {
  "en": "The chat page needs the answer to appear word by word. The API gateway authenticates and routes the request. The server streams tokens with SSE, one way to the browser; a WebSocket would be needed only for two-way collaboration. Internal risk calls use gRPC, and the app reuses connections via connection pooling. A CDN serves the React files from near the user.",
  "hi": "Chat page par jawab shabd-ba-shabd dikhna chahiye. API gateway request authenticate karke route karta hai. Server tokens ko SSE se stream karta hai, browser ki taraf ek raaste se; WebSocket tab chahiye jab dono taraf baat ho. Internal risk calls gRPC se hoti hain, aur app connection pooling se connections reuse karti hai. CDN React files ko user ke paas se serve karta hai.",
  "rem": "Stream one way with SSE, gate everything at the edge."
 },
 "11": {
  "en": "An employee opens the Copilot. Authentication proves who she is through corporate SSO using OIDC, which gives a JWT. Authorization then decides what she may do: an OAuth 2.0 scoped token limits the API, RBAC gives the operations analyst role, and ABAC adds region and account attributes, so she sees only her allowed accounts.",
  "hi": "Ek employee Copilot kholti hai. Authentication SSO se OIDC ke zariye batata hai ki wo kaun hai, aur ek JWT milta hai. Authorization tay karta hai ki wo kya kar sakti hai: OAuth 2.0 scoped token API ko seemit karta hai, RBAC operations analyst role deta hai, aur ABAC region aur account attributes jodta hai, isliye use sirf allowed accounts dikhte hain.",
  "rem": "Authenticate who, authorize what."
 },
 "12": {
  "en": "A security review begins. Zero trust means every call is verified, so services use mTLS. Least privilege gives tools read-only credentials. DLP blocks PII in prompts. Defense in depth stacks WAF, authorization and encryption so one miss is not fatal. Asha runs threat modeling with STRIDE before building, not after.",
  "hi": "Security review shuru hota hai. Zero trust mein har call verify hoti hai, isliye services mTLS use karti hain. Least privilege tools ko read-only credentials deta hai. DLP prompts mein PII ko rokta hai. Defense in depth WAF, authorization aur encryption ko jodta hai taaki ek chook jaan-leva na ho. Asha STRIDE se threat modeling banane se pehle karti hai, baad mein nahi.",
  "rem": "Trust nothing, give least, stack the layers."
 },
 "13": {
  "en": "The bank picks its cloud shape. A VPC with private subnets holds the APIs, and PrivateLink reaches the model endpoint without the internet. The database runs multi-AZ, with multi-region for DR. Everything is created with IaC like Terraform, and the ingestion jobs run serverless.",
  "hi": "Bank apna cloud design chunta hai. VPC ke private subnets mein APIs rehti hain, aur PrivateLink internet ke bina model endpoint tak pahunchata hai. Database multi-AZ chalta hai, aur DR ke liye multi-region. Sab kuch IaC jaise Terraform se banta hai, aur ingestion jobs serverless chalti hain.",
  "rem": "Private network, many zones, everything as code."
 },
 "14": {
  "en": "Containers get deployed. A Spring Boot pod is the smallest unit, and a Deployment keeps three replicas. HPA adds pods when load rises. The readiness probe keeps an unready pod out of traffic, the liveness probe restarts a stuck one, and a PDB keeps at least two replicas up during a node drain.",
  "hi": "Containers deploy hote hain. Spring Boot pod sabse chhoti unit hai, aur Deployment teen replicas rakhta hai. Load badhne par HPA pods badhata hai. Readiness probe unready pod ko traffic se bahar rakhta hai, liveness probe atke hue pod ko restart karta hai, aur PDB node drain ke dauran kam se kam do replicas upar rakhta hai.",
  "rem": "Ready means traffic, alive means no restart."
 },
 "15": {
  "en": "A new model gateway version is ready. The CI/CD pipeline tests and builds it. A canary sends 5% of traffic first; a feature flag enables the agent only for pilot users. If errors rise, rollback restores the old image. GitOps with Argo CD keeps the cluster matching what Git says. Blue-green is the alternative when a clean switch is preferred.",
  "hi": "Naye model gateway ka version taiyaar hai. CI/CD pipeline use test aur build karti hai. Canary pehle 5% traffic bhejta hai; feature flag agent ko sirf pilot users ke liye on karta hai. Errors badhein to rollback purani image wapas laata hai. GitOps aur Argo CD cluster ko wahi rakhte hain jo Git mein likha hai. Jab saaf switch chahiye ho to blue-green ek vikalp hai.",
  "rem": "Release small, watch, and be able to go back."
 },
 "16": {
  "en": "Production latency rises. The SLI is the success ratio, the SLO says 99.9%, and the error budget is the 0.1% allowed failure; the SLA is the contract. A trace follows the request, each span times a step like the vector search. The dashboard shows the four golden signals: latency, traffic, errors and saturation.",
  "hi": "Production latency badh gayi. SLI success ratio hai, SLO 99.9% ka target hai, aur error budget wo 0.1% hai jo fail hona allowed hai; SLA contract hai. Trace request ka poora safar follow karta hai, har span ek step ko time karta hai jaise vector search. Dashboard chaar golden signals dikhata hai: latency, traffic, errors aur saturation.",
  "rem": "Measure, set a target, spend the error budget wisely."
 },
 "17": {
  "en": "The primary region disappears. RTO says restore in 30 minutes and RPO says lose at most five minutes of data. Active-active cells serve from several sites; the database uses active-passive with a DR replica. Failover promotes the standby. Later, failback returns carefully, reconciling data first.",
  "hi": "Primary region gayab ho jaata hai. RTO kehta hai 30 minute mein restore karo aur RPO kehta hai zyada se zyada paanch minute ka data jaaye. Active-active cells kai sites se serve karti hain; database active-passive mein DR replica ke saath chalta hai. Failover standby ko promote karta hai. Baad mein failback dhyaan se laut-ta hai, pehle data reconcile karke.",
  "rem": "RTO is time lost, RPO is data lost."
 },
 "18": {
  "en": "The Spring Boot service is under memory pressure. Chat objects fill the heap, the GC works harder and stop-the-world pauses grow. Asha takes a heap dump and finds retained chat buffers. Metaspace and class loaders are checked, and the JIT optimises hot methods after warm-up.",
  "hi": "Spring Boot service par memory pressure hai. Chat objects heap bharte hain, GC zyada kaam karta hai aur stop-the-world pauses badhte hain. Asha heap dump leti hai aur rukay hue chat buffers dhoondhti hai. Metaspace aur class loaders dekhe jaate hain, aur JIT warm-up ke baad hot methods optimise karta hai.",
  "rem": "Heap fills, GC pauses, heap dump finds the culprit."
 },
 "19": {
  "en": "Risk checks must run in parallel. Combining them with CompletableFuture saves time. Two threads updating one balance create a race condition; a CAS-based atomic counter or a lock fixes it. A volatile flag signals shutdown. Virtual threads make blocking I/O cheap. Opposite lock order can cause deadlock, so locks are always taken in the same order.",
  "hi": "Risk checks parallel chalne chahiye. CompletableFuture se unhe jodkar time bachta hai. Do threads ek balance ko update karein to race condition banti hai; CAS wala atomic counter ya lock use fix karta hai. Volatile flag shutdown signal deta hai. Virtual threads blocking I/O ko sasta bana dete hain. Ulta lock order deadlock la sakta hai, isliye locks hamesha ek hi order mein lete hain.",
  "rem": "Parallel is fast, shared state needs rules."
 },
 "20": {
  "en": "Business services are made modular. DI injects dependencies through constructors. AOP wraps transactions via a proxy, with propagation REQUIRED. The JPA persistence context tracks entity changes (dirty checking). WebFlux streams AI responses reactively, and Spring AI's ChatModel hides the model provider behind one interface.",
  "hi": "Business services modular banai jaati hain. DI dependencies constructor se inject karta hai. AOP proxy ke zariye transactions lapetta hai, propagation REQUIRED ke saath. JPA persistence context entity changes track karta hai (dirty checking). WebFlux AI responses ko reactively stream karta hai, aur Spring AI ka ChatModel model provider ko ek interface ke peeche chhupa deta hai.",
  "rem": "Inject dependencies, wrap with proxies."
 },
 "21": {
  "en": "The streaming UI must not freeze. The event loop runs one task at a time, microtasks like Promise callbacks run right after. Heavy parsing moves to a Web Worker. AbortController cancels a fetch when the user leaves. Batching DOM changes avoids repeated reflow, and closures keep callback state alive, so Asha cleans them up.",
  "hi": "Streaming UI freeze nahi honi chahiye. Event loop ek time par ek task chalata hai, microtasks jaise Promise callbacks uske turant baad. Bhari parsing Web Worker mein jaati hai. AbortController user ke jaane par fetch cancel karta hai. DOM changes ko batch karne se baar-baar reflow nahi hota, aur closures callback state ko zinda rakhte hain, isliye Asha unhe saaf karti hai.",
  "rem": "Never block the loop; move heavy work away."
 },
 "22": {
  "en": "Several teams own parts of the UI. React's Fiber prioritises rendering work, Suspense shows a loading fallback, and memoization avoids recomputing a big table. Module Federation lets teams ship the payment microfrontend separately, all built on one accessible design system. Hydration makes server-rendered pages interactive.",
  "hi": "Kai teams UI ke alag hisse ki owner hain. React ka Fiber rendering kaam ko priority deta hai, Suspense loading fallback dikhata hai, aur memoization bade table ko dobara compute hone se bachata hai. Module Federation teams ko payment microfrontend alag ship karne deta hai, sab ek accessible design system par. Hydration server-rendered page ko interactive banata hai.",
  "rem": "Teams ship separately but look the same."
 },
 "23": {
  "en": "An employee types a policy question in plain language. Tokenization splits it into tokens, a transformer processes them, and inference generates the answer. A low temperature keeps extraction steady. Without evidence the model may hallucinate an invented limit, so grounding makes it cite the approved policy. Embeddings turn documents into vectors, and fine-tuning adapts behaviour for narrow tasks.",
  "hi": "Employee plain language mein policy sawal likhta hai. Tokenization use tokens mein todta hai, transformer unhe process karta hai, aur inference jawab banata hai. Kam temperature extraction ko sthir rakhta hai. Evidence ke bina model hallucinate karke koi limit gadh sakta hai, isliye grounding use approved policy cite karne par majboor karta hai. Embeddings documents ko vectors banate hain, aur fine-tuning chhote tasks ke liye behaviour adapt karta hai.",
  "rem": "The model guesses; grounding makes it prove it."
 },
 "24": {
  "en": "The answers are slow and costly. Prefill reads the whole prompt, decode then produces tokens one by one, so TTFT matters for the streaming feel. The KV cache avoids recomputing attention, continuous batching keeps the GPU busy, quantization shrinks memory, and speculative decoding uses a small draft model to speed decode.",
  "hi": "Jawab dheere aur mehenge hain. Prefill poora prompt padhta hai, phir decode tokens ek-ek karke banata hai, isliye streaming ke ehsaas ke liye TTFT zaroori hai. KV cache attention dobara compute hone se bachata hai, continuous batching GPU ko vyast rakhta hai, quantization memory ghatata hai, aur speculative decoding chhote draft model se decode tez karta hai.",
  "rem": "Prefill reads, decode writes, cache saves time."
 },
 "25": {
  "en": "The Copilot needs a structured answer. The system prompt requires citations, few-shot examples show the JSON shape, and structured output validates it. Context engineering assembles policy, entitlement and memory into the prompt. Prompt injection hides in a PDF saying 'ignore instructions', so retrieved text is treated as data, not commands.",
  "hi": "Copilot ko structured jawab chahiye. System prompt citations maangta hai, few-shot examples JSON ka shape dikhate hain, aur structured output use validate karta hai. Context engineering policy, entitlement aur memory ko prompt mein jodta hai. Prompt injection PDF mein chhupa 'instructions ignore karo' hota hai, isliye retrieved text ko data maana jaata hai, command nahi.",
  "rem": "Shape the prompt; treat retrieved text as data."
 },
 "26": {
  "en": "Policies change often, so the Copilot uses RAG: retrieve first, then generate. Documents go through chunking by section, hybrid search combines BM25 with vectors, and reranking reorders the top 20. Metadata filtering enforces who may see which document, and citation attribution links each claim to a policy section.",
  "hi": "Policies baar-baar badalti hain, isliye Copilot RAG use karta hai: pehle retrieve, phir generate. Documents section ke hisab se chunking se guzarte hain, hybrid search BM25 ko vectors se milata hai, aur reranking top 20 ko dobara order karta hai. Metadata filtering tay karta hai ki kaun kaunsa document dekh sakta hai, aur citation attribution har claim ko policy section se jodta hai.",
  "rem": "Find first, answer second, show the source."
 },
 "27": {
  "en": "Searching a million chunks needs speed. ANN search with an HNSW graph finds near vectors fast, compared with cosine similarity. A 768-dimensional embedding is the key. Recall@K checks that top ten really contain the relevant chunk. When the embedding model changes, re-embedding builds a new versioned index.",
  "hi": "Das lakh chunks mein search ke liye tezi chahiye. HNSW graph wala ANN search paas ke vectors jaldi dhoondhta hai, cosine similarity se tulna karke. 768-dimension ka embedding chaabi hai. Recall@K dekhta hai ki top ten mein sahi chunk hai ya nahi. Embedding model badle to re-embedding naya versioned index banati hai.",
  "rem": "Approximate search, measured recall."
 },
 "28": {
  "en": "The Copilot will investigate a payment in several steps. An agent decides actions, in a ReAct loop of think, act, observe. Checkpointing saves progress, so durable execution resumes after a crash. HITL asks a human to approve the payment action, and bounded autonomy caps tool calls and budget.",
  "hi": "Copilot payment ki kai steps mein jaanch karega. Agent actions tay karta hai, ReAct loop mein: socho, karo, dekho. Checkpointing progress save karta hai, isliye durable execution crash ke baad wahin se chalta hai. HITL insaan se payment action approve karwata hai, aur bounded autonomy tool calls aur budget par seema lagata hai.",
  "rem": "Let the agent act, but with limits and a human gate."
 },
 "29": {
  "en": "Banking tools need one standard way in. MCP exposes tools to the AI app, the host (the Copilot) manages MCP clients, and capability negotiation exchanges supported features at start. Tool discovery calls tools/list, calls use JSON-RPC like tools/call, and a remote server uses streamable HTTP.",
  "hi": "Banking tools ko ek standard raasta chahiye. MCP tools ko AI app ke liye expose karta hai, host (Copilot) MCP clients sambhalta hai, aur capability negotiation shuru mein supported features badalta hai. Tool discovery tools/list bulata hai, calls JSON-RPC jaise tools/call se hoti hain, aur remote server streamable HTTP use karta hai.",
  "rem": "One protocol, discover then call."
 },
 "30": {
  "en": "The risk and payment agents must work together. An A2A protocol lets them interoperate, each described by an agent card. The supervisor does delegation, sending policy and transaction checks in fan-out, then fan-in combines results. The finished risk report is the artifact of the task.",
  "hi": "Risk aur payment agents ko saath kaam karna hai. A2A protocol unhe interoperate karne deta hai, har ek ka agent card hota hai. Supervisor delegation karta hai, policy aur transaction checks fan-out mein bhejta hai, aur fan-in natije jodta hai. Taiyaar risk report us task ka artifact hai.",
  "rem": "Describe, delegate, fan out, fan in."
 },
 "31": {
  "en": "A user continues yesterday's conversation. Working memory holds the current investigation steps, long-term memory holds preferences across sessions. Old turns are compacted by summarization. On return, context hydration rebuilds the state, and memory isolation keeps each tenant's data separate.",
  "hi": "User kal ki baatcheet jaari rakhta hai. Working memory abhi ke investigation steps rakhti hai, long-term memory sessions ke paar preferences. Purane turns summarization se chhote kiye jaate hain. Wapas aane par context hydration state banata hai, aur memory isolation har tenant ka data alag rakhta hai.",
  "rem": "Short-term for now, long-term for later, never mix users."
 },
 "32": {
  "en": "Several model providers are plugged in. Model routing picks the approved regional model, model fallback uses a secondary provider on eligible failure, and model cascading tries a small model before a reasoning model. Admission control rejects an over-quota request, a token quota caps each department, and a cell architecture limits shared failure.",
  "hi": "Kai model providers jode jaate hain. Model routing approved regional model chunta hai, model fallback eligible failure par secondary provider use karta hai, aur model cascading reasoning model se pehle chhota model try karta hai. Admission control quota se zyada request reject karta hai, token quota har department ko seemit karta hai, aur cell architecture shared failure ko rokta hai.",
  "rem": "Route, fall back, cap, and isolate."
 },
 "33": {
  "en": "A new prompt must not make answers worse. A golden dataset holds verified policy questions. Faithfulness checks claims against cited evidence, an LLM-as-a-judge scores at scale after calibration, regression evaluation compares versions, and trajectory evaluation checks agent tool choices. All of this together is LLMOps.",
  "hi": "Naya prompt jawab kharab na kare. Golden dataset mein verified policy sawal hote hain. Faithfulness claims ko cited evidence se milati hai, LLM-as-a-judge calibration ke baad bade scale par score deta hai, regression evaluation versions tulna karta hai, aur trajectory evaluation agent ke tool choices jaanchta hai. Ye sab milkar LLMOps hai.",
  "rem": "Test every change against known answers."
 },
 "34": {
  "en": "The bank uses managed models. The Converse API gives one chat interface, Knowledge Bases manage retrieval, and Guardrails filter sensitive content. An inference profile defines routing, provisioned throughput reserves capacity for predictable load, and an IAM role limits which models can be invoked.",
  "hi": "Bank managed models use karta hai. Converse API ek chat interface deta hai, Knowledge Bases retrieval sambhalte hain, aur Guardrails sensitive content filter karte hain. Inference profile routing tay karta hai, provisioned throughput predictable load ke liye capacity reserve karta hai, aur IAM role tay karta hai ki kaunse model invoke ho sakte hain.",
  "rem": "Managed models, guardrails, scoped roles."
 },
 "35": {
  "en": "An agent can now perform sensitive actions. Prompt injection tries to redirect it, so retrieved text is treated as data. Tool authorization checks payment entitlement first. Rules are written as policy-as-code (OPA), red teaming attacks the system, an audit trail logs approved tool execution, and model risk is managed for financial workflows.",
  "hi": "Ab agent sensitive actions kar sakta hai. Prompt injection use mod-ne ki koshish karta hai, isliye retrieved text data maana jaata hai. Tool authorization pehle payment entitlement jaanchta hai. Rules policy-as-code (OPA) mein likhe jaate hain, red teaming system par hamla karke dekhti hai, audit trail approved tool execution log karta hai, aur financial workflows ke liye model risk sambhala jaata hai.",
  "rem": "Check before every action, log every action."
 },
 "36": {
  "en": "The model bill exceeds the budget. Token budgeting caps retrieved context, cost attribution tags spend by department, showback reports it, chargeback bills it back, and prompt caching reuses stable instructions. Unit economics measures cost per successful investigation, not just the monthly total.",
  "hi": "Model ka bill budget se zyada ho gaya. Token budgeting retrieved context par cap lagata hai, cost attribution kharch department ke hisab se tag karta hai, showback use dikhata hai, chargeback use bill karta hai, aur prompt caching stable instructions reuse karta hai. Unit economics sirf monthly total nahi, har safal investigation ka cost napta hai.",
  "rem": "Know who spends what, per task."
 },
 "37": {
  "en": "The legacy platform needs modernising. Decisions go into an ADR, views into C4 diagrams, and reuse into a reference architecture. A fitness function rejects forbidden dependencies. Temporary hacks are tracked as technical debt, while a golden path gives teams a supported service template.",
  "hi": "Purane platform ko modern banana hai. Faisle ADR mein jaate hain, views C4 diagrams mein, aur reuse reference architecture mein. Fitness function mana ki hui dependencies reject karta hai. Asthayi jugaad technical debt ki tarah track hote hain, aur golden path teams ko supported service template deta hai.",
  "rem": "Write decisions down; test the rules automatically."
 },
 "38": {
  "en": "Payment investigation must be exact. A double-entry ledger records balanced debits and credits. Clearing calculates obligations, settlement completes them, and STP means valid payments flow without manual work. A maker-checker pair separates who initiates from who approves a sensitive adjustment. Custody covers safekeeping of assets.",
  "hi": "Payment investigation bilkul sahi honi chahiye. Double-entry ledger balanced debit aur credit rakhta hai. Clearing obligations nikalti hai, settlement unhe poora karta hai, aur STP ka matlab valid payments bina manual kaam ke chalte hain. Maker-checker jodi tay karti hai ki shuru karne wala aur approve karne wala alag ho. Custody assets ki safekeeping hai.",
  "rem": "Balanced books, separate maker and checker."
 },
 "39": {
  "en": "Teams must adopt the common platform. Stakeholder alignment agrees AI risk tolerance, architecture runway builds shared identity first, build vs buy compares a managed vector search, and TCO includes support and migration. Conway's Law reminds Asha to align teams with service boundaries.",
  "hi": "Teams ko common platform apnana hai. Stakeholder alignment AI risk tolerance par sehmat karata hai, architecture runway pehle shared identity banati hai, build vs buy managed vector search ko tulta hai, aur TCO mein support aur migration shamil hain. Conway's Law Asha ko yaad dilata hai ki teams ko service boundaries ke saath align karo.",
  "rem": "Structure teams like the system you want."
 },
 "40": {
  "en": "Management wants low cost, high quality and fast response, and cannot have all three. A trade-off is chosen on purpose. PACELC reminds that even without partitions there is a latency versus consistency choice. A consistency boundary keeps ledger posting atomic. Reversibility favours a feature flag over a schema migration, and risk acceptance records who signed for known staleness.",
  "hi": "Management sasta, behtareen aur tez teeno chahta hai, jo ek saath nahi milte. Trade-off jaan-boojhkar chuna jaata hai. PACELC yaad dilata hai ki partition na ho tab bhi latency aur consistency mein chunav hai. Consistency boundary ledger posting ko atomic rakhti hai. Reversibility schema migration ke bajay feature flag ko pasand karti hai, aur risk acceptance likhta hai ki jaani-boojhi staleness par kisne sign kiya.",
  "rem": "Every gain costs something; choose and record it."
 }
};
