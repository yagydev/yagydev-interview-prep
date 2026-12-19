import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sec, Code, Dia, fmt } from './InferenceLab.jsx';
import { Table } from './GatewayLab.jsx';

export const RES_SECS = [['idempotency', 'Idempotency key'], ['loadshed', 'Load shedding and backpressure'], ['deadline', 'Deadline and retry budget'], ['reconcile', 'Reconciliation'], ['dlq', 'Dead-letter queue'], ['fencing', 'Fencing token'], ['model', 'Six-category model'], ['compare', 'Quiz and links']];
const LK = 'labs-lang';
const initHi = () => { try { return localStorage.getItem(LK) !== 'en'; } catch { return true; } };
const tr = (hi, en, h) => hi ? h : en;
const Chips = ({ items, v, set }) => <div className="il-chips2">{items.map((x, k) => <button key={k} type="button" className={k === v ? 'on' : ''} onClick={() => set(k)}>{x}</button>)}</div>;
const Mute = ({ children }) => <p className="il-mute">{children}</p>;
const Rng = ({ label, v, set, min, max, step = 1, unit = '' }) => <label className="il-sl"><span>{label}: <b>{fmt(v, 0)}{unit}</b></span><input type="range" min={min} max={max} step={step} value={v} onChange={e => set(+e.target.value)} /></label>;

/* ---------- content ---------- */
const P = [
{ id: 'idempotency', name: 'Idempotency key', tag: 'Transaction consistency',
  story: ['Ritu ne ₹50,000 ka transfer dabaya. Payment ho gaya par response raaste mein kho gaya, app ne timeout dikhaya. Ritu ne dobara dabaya. Bina idempotency key ke bank ne ise naya transfer maana aur paisa do baar gaya. Ab har transfer ke saath ek stable payment ID jaati hai. Doosri baar bank dekhta hai ki ye ID pehle se committed hai aur wahi purana result lauta deta hai. Paisa ek hi baar gaya.',
          'Ritu pressed Send on a ₹50,000 transfer. The payment committed but the response was lost and the app showed a timeout. She pressed again. With no idempotency key the bank treated it as a new transfer and money moved twice. Now every transfer carries a stable payment ID. The second time the bank sees that the ID is already committed and returns the earlier result. Money moves once.'],
  intent: ['Make a retried request produce the same single business effect, by tying every attempt to one stable key that the server remembers durably.', 'Retry hui request ka ek hi business effect rakho: har attempt ko ek stable key se bandho jise server durably yaad rakhta hai.'],
  when: ['Use it for any non-read operation that a client, queue or retry policy might send twice: payments, order creation, refunds, webhook handlers, message consumers.', 'Har us write operation ke liye jo client, queue ya retry policy do baar bhej sakti hai: payments, order creation, refunds, webhook handlers, message consumers.'],
  dia: `sequenceDiagram
participant C as Client
participant P as Payment service
participant D as Idempotency store
participant L as Ledger
C->>P: "POST /payments key PAY-701"
P->>D: "insert key PAY-701 if absent"
D-->>P: "new"
P->>L: "debit once"
L-->>P: "committed"
P->>D: "store result for PAY-701"
Note over C,P: "Response lost, client times out"
C->>P: "retry with same key PAY-701"
P->>D: "lookup PAY-701"
D-->>P: "found, result stored"
P-->>C: "return the earlier result, no second debit"`,
  java: `// Insert-first dedupe: the unique constraint is the lock.
@Transactional
public PaymentResult pay(String key, PaymentRequest req) {
    Optional<IdemRecord> hit = idem.find(key);
    if (hit.isPresent()) {
        if (!hit.get().sameFingerprint(req)) throw new Conflict("key reused with different body");
        return hit.get().result();              // replay the stored answer
    }
    try {
        idem.insert(key, req.fingerprint());    // UNIQUE(key); a racing twin fails here
    } catch (DuplicateKeyException e) {
        return pay(key, req);                   // other attempt won: read its result
    }
    PaymentResult r = ledger.debitOnce(key, req);  // ledger also dedupes by key
    idem.complete(key, r);
    return r;
}`,
  py: `def pay(key: str, req: dict) -> dict:
    row = db.get("idem", key)
    if row:
        if row["fingerprint"] != fingerprint(req):
            raise Conflict("key reused with a different body")
        return row["result"]                 # replay, never re-execute
    try:
        db.insert("idem", key=key, fingerprint=fingerprint(req))   # UNIQUE(key)
    except DuplicateKey:
        return pay(key, req)                 # a twin request won the race
    result = ledger.debit_once(key, req)     # downstream is idempotent too
    db.update("idem", key, result=result)
    return result`,
  pit: [['A random request ID generated per attempt is not an idempotency key. The key must be created once per business operation and reused on every retry.', 'Har attempt par naya random request ID idempotency key nahi hai. Key har business operation par ek baar banti hai aur har retry mein wahi jaati hai.'], ['Keeping the key only in memory or a cache: a restart or eviction forgets it and the duplicate goes through. Store it durably, next to the business write.', 'Key sirf memory ya cache mein rakhna: restart ya eviction se bhool jaati hai aur duplicate nikal jaata hai. Use business write ke saath durably rakho.'], ['Not comparing the request body: the same key with a different amount must be rejected, not silently replayed.', 'Request body na jaanchna: wahi key aur alag amount reject honi chahiye, chupke se replay nahi.']],
  qa: [['Why is a retry safe only with idempotency?', 'A timeout does not tell you whether the first attempt committed. Without a key the retry may repeat the side effect. With a durable key the server returns the stored result, so retrying is safe by construction.', 'Retry sirf idempotency ke saath surakshit kyun hai?', 'Timeout se pata nahi chalta ki pehli attempt commit hui ya nahi. Key ke bina retry side effect dohra sakti hai. Durable key ke saath server stored result lautata hai, isliye retry banawat se surakshit hai.'],
       ['Where do you keep the key and for how long?', 'In the same database transaction as the business write, with a unique constraint. Keep it at least as long as any client or queue may retry, often 24 hours to several days for payments.', 'Key kahan rakhoge aur kitne samay tak?', 'Business write wali hi database transaction mein, unique constraint ke saath. Utne samay tak jitna koi client ya queue retry kar sakta hai, payments mein aksar 24 ghante se kai din.'],
       ['What if two identical requests arrive at the same instant?', 'The unique constraint lets one insert win. The other sees a duplicate-key error, then reads and returns the winner\'s result. Never check-then-insert without the constraint.', 'Agar do ek jaisi requests ek hi pal mein aayein?', 'Unique constraint ek insert ko jitata hai. Doosri duplicate-key error dekhkar winner ka result padhkar lautati hai. Constraint ke bina check-then-insert kabhi nahi.']] },
{ id: 'loadshed', name: 'Load shedding and backpressure', tag: 'Traffic protection',
  story: ['Salary ke din subah 9 baje sab ek saath statement aur payment kholte hain. Ledger ka jawab 100 ms se 5 second ho gaya. Requests jamti gayin, threads khatam ho gaye aur payment bhi atak gayi, jabki statement jaisa kaam wait kar sakta tha. Team ne admission control lagaya: capacity se zyada kaam andar hi nahi aata, aur overload mein pehle reports aur statements reject hote hain, payment nahi.',
          'On salary day at 9 a.m. everyone opens statements and payments at once. Ledger latency went from 100 ms to 5 seconds. Requests piled up, threads ran out and even payments stalled, though statements could have waited. The team added admission control: work beyond capacity is not accepted, and under overload reports and statements are rejected first, never payments.'],
  intent: ['When demand exceeds capacity, refuse the least important work early and cheaply, and signal upstream to slow down, so critical work keeps finishing.', 'Jab demand capacity se zyada ho, kam zaroori kaam ko jaldi aur sasti tarah mana karo aur upstream ko dheema hone ka sanket do, taaki zaroori kaam poora hota rahe.'],
  when: ['Use it in front of any shared dependency with finite concurrency: databases, ledgers, model servers. Latency spikes turn into a concurrency explosion (Little\'s law), so bound it before it happens.', 'Har us shared dependency ke aage jiski concurrency seemit hai: databases, ledgers, model servers. Latency badhne par concurrency phat padti hai (Little\'s law), isliye pehle se bound karo.'],
  dia: `flowchart TD
A["Incoming request"] --> B{"Free slot in the bulkhead?"}
B -->|Yes| C["Admit and run"]
B -->|No| D{"Critical priority?"}
D -->|Yes| E["Short bounded queue"]
D -->|No| F["Shed now: 429 with Retry-After"]
E --> G{"Queue full or deadline near?"}
G -->|Yes| F
G -->|No| C
C --> H["Latency and queue depth signal"]
H -. "backpressure to producers" .-> A`,
  java: `// Priority-aware admission control (Resilience4j style bulkhead + explicit shedding)
Semaphore slots = new Semaphore(200);
BlockingQueue<Runnable> criticalQueue = new ArrayBlockingQueue<>(50);

Response handle(Request r) {
    if (slots.tryAcquire()) {
        try { return process(r); } finally { slots.release(); }
    }
    if (r.priority() == Priority.CRITICAL && criticalQueue.offer(() -> process(r))) {
        return Response.accepted();               // queued, bounded
    }
    return Response.status(429).header("Retry-After", "2").build();   // shed, cheap and fast
}`,
  py: `import asyncio

SLOTS = asyncio.Semaphore(200)
CRITICAL_WAITERS = 0

async def handle(req):
    global CRITICAL_WAITERS
    if not SLOTS.locked():
        async with SLOTS:
            return await process(req)
    if req.priority == "critical" and CRITICAL_WAITERS < 50:
        CRITICAL_WAITERS += 1
        try:
            async with SLOTS:                       # bounded wait for critical work
                return await process(req)
        finally:
            CRITICAL_WAITERS -= 1
    return Response(status=429, headers={"Retry-After": "2"})   # shed fast`,
  pit: [['Unbounded queues are not backpressure, they are delayed failure: memory grows and every request times out together. Bound the queue.', 'Unbounded queue backpressure nahi, der se aaya failure hai: memory badhti hai aur sab requests ek saath timeout hoti hain. Queue ko bound karo.'], ['Shedding without a priority model sheds payments and reports with equal probability. Classify work first.', 'Priority model ke bina shedding payments aur reports ko barabar girati hai. Pehle kaam ko classify karo.'], ['A 429 with no Retry-After makes clients retry immediately and the herd returns. Tell them when to come back.', 'Retry-After ke bina 429 se clients turant retry karte hain aur bheed laut aati hai. Unhe batao kab aana hai.']],
  qa: [['Load shedding, rate limiting, throttling and backpressure: what is the difference?', 'Rate limiting caps a caller\'s share. Throttling paces work you already accepted. Load shedding rejects work when the system is overloaded. Backpressure tells producers to slow down because a consumer is full.', 'Load shedding, rate limiting, throttling aur backpressure mein fark?', 'Rate limiting caller ka hissa seemit karta hai. Throttling pehle se liye gaye kaam ki raftar tay karta hai. Load shedding overload mein kaam reject karta hai. Backpressure producers ko dheema hone ko kehta hai kyunki consumer bhar gaya.'],
       ['Why do you need it when you already have autoscaling?', 'Autoscaling takes minutes and its dependencies (database, ledger) may not scale at all. Shedding protects the system in the seconds before capacity arrives.', 'Autoscaling hote hue iski kya zarurat?', 'Autoscaling mein minutes lagte hain aur uski dependencies (database, ledger) shayad scale hi na hon. Shedding capacity aane se pehle ke seconds mein system bachati hai.'],
       ['How do you decide what to shed first?', 'Rank work by business criticality and by whether it can be retried later. Reports and statements go first, payment initiation last, and health checks are never shed.', 'Pehle kya shed karoge?', 'Kaam ko business criticality aur baad mein retry ho sakne ke hisaab se rank karo. Reports aur statements pehle, payment initiation sabse baad mein, aur health checks kabhi nahi.']] },
{ id: 'deadline', name: 'Deadline propagation and retry budget', tag: 'Communication protection',
  story: ['Arjun ke payment flow mein teen layer thin: gateway, payment service, ledger client. Har layer ne 3 baar retry lagaya tha. Ledger thoda dheema hua to ek payment ne 3 x 3 x 3 = 27 calls bana diye aur ledger gir gaya. Upar se har layer ka apna timeout tha, isliye user 20 second tak latka raha. Ab ek hi deadline upar se neeche jaati hai (3 second), har layer bachi hui deadline dekhti hai, aur poore request ka retry budget ek hai.',
          'Arjun\'s payment flow had three layers: gateway, payment service and ledger client, each retrying 3 times. When the ledger slowed a little, one payment became 3 x 3 x 3 = 27 calls and the ledger collapsed. Each layer also had its own timeout, so the user hung for 20 seconds. Now one deadline (3 seconds) travels top to bottom, each layer checks what is left, and the whole request shares one retry budget.'],
  intent: ['Pass one end-to-end time budget through every hop and cap the total number of retries, so nested timeouts and retries cannot multiply.', 'Har hop se ek hi end-to-end time budget guzaro aur kul retries ki seema rakho, taaki nested timeouts aur retries gunit na hon.'],
  when: ['Use it in any call chain of two or more services, and whenever retries exist at more than one layer. Combine with exponential backoff and jitter.', 'Do ya zyada services ki har call chain mein, aur jahan ek se zyada layer par retry ho. Exponential backoff aur jitter ke saath milao.'],
  dia: `flowchart TD
A["Client: deadline 3000 ms"] --> B["Gateway: 2900 ms left"]
B --> C["Payment service: 2600 ms left"]
C --> D{"Remaining time above the next attempt?"}
D -->|Yes| E["Call ledger, attempt timeout = min(800 ms, remaining)"]
D -->|No| F["Fail fast, do not start the attempt"]
E --> G{"Result"}
G -->|"Transient error and retry budget left"| H["Backoff with jitter, then retry"]
H --> D
G -->|"Ambiguous write"| I["Persist UNKNOWN and reconcile"]
G -->|Success| J["Return"]`,
  java: `// Deadline travels in a header; each hop derives its own attempt timeout.
Instant deadline = Instant.parse(req.header("X-Deadline"));
RetryBudget budget = RetryBudget.of(3);                  // shared per request

for (int attempt = 1; ; attempt++) {
    Duration left = Duration.between(Instant.now(), deadline);
    if (left.compareTo(Duration.ofMillis(150)) < 0) throw new DeadlineExceeded();
    Duration t = min(Duration.ofMillis(800), left);
    try {
        return ledger.call(req, t, deadline);            // passes the deadline on
    } catch (TransientError e) {
        if (!budget.tryConsume()) throw e;                // no retries left for this request
        sleep(jitter(100L * (1L << (attempt - 1))));      // 100, 200, 400 ms with jitter
    }
}`,
  py: `import random, time

def call_with_deadline(fn, deadline, attempt_cap=0.8, retries=3):
    budget = retries
    for attempt in range(1, retries + 1):
        left = deadline - time.monotonic()
        if left < 0.15:
            raise TimeoutError("deadline exceeded before attempt")
        try:
            return fn(timeout=min(attempt_cap, left), deadline=deadline)
        except TransientError:
            budget -= 1
            if budget <= 0 or attempt == retries:
                raise
            time.sleep(random.uniform(0, 0.1 * 2 ** (attempt - 1)))   # full jitter`,
  pit: [['Per-layer timeouts that add up to more than the user\'s patience: the client gave up but the server keeps working. Propagate the deadline.', 'Har layer ke timeouts jod kar user ke sabr se zyada: client chhod chuka par server kaam karta rehta hai. Deadline propagate karo.'], ['Retries at every layer multiply. Retry at one layer, or give the request a shared budget.', 'Har layer par retry gunit hote hain. Ek layer par retry karo, ya request ko shared budget do.'], ['Retrying an ambiguous financial write blindly. Persist UNKNOWN and reconcile instead.', 'Ambiguous financial write ko andha retry karna. Uski jagah UNKNOWN save karke reconcile karo.']],
  qa: [['Why does retry amplification take systems down?', 'With r retries at each of n layers one request can become (r+1) to the power n calls. A slow dependency then receives far more load exactly when it is weakest.', 'Retry amplification system kyun girata hai?', 'n layers par r retries ho to ek request (r+1) ki ghaat n calls ban sakti hai. Dheema dependency tab sabse zyada load pata hai jab wo sabse kamzor hai.'],
       ['What is the worst-case time of N attempts?', 'N x per-attempt timeout plus the backoffs. With 3 attempts of 800 ms and backoffs of 100 and 200 ms it is 2,700 ms, which just fits a 3 second deadline.', 'N attempts ka worst-case samay?', 'N x har attempt ka timeout plus backoffs. 3 attempts, 800 ms aur backoff 100 aur 200 ms ho to 2,700 ms, jo 3 second deadline mein bas fit hota hai.'],
       ['What does jitter add?', 'It spreads retries in time so that thousands of clients that failed together do not all retry together. Full jitter picks a random wait between zero and the backoff cap.', 'Jitter kya jodta hai?', 'Wo retries ko samay mein bikherta hai taaki saath mein fail hue hazaaron clients saath mein retry na karein. Full jitter zero aur backoff cap ke beech random wait chunta hai.']] },
{ id: 'reconcile', name: 'Reconciliation and checkpointing', tag: 'Business recovery',
  story: ['Raat ko ledger deploy ke dauran 40 payments ka response kho gaya. Payment table mein wo UNKNOWN thi, ledger mein kuch committed the aur kuch nahi. Subah koi dekhta tak nahi to customers ka paisa kat chuka tha aur order pending tha. Ab har 5 minute mein ek reconciliation worker UNKNOWN payments ko ledger se milata hai: committed hai to payment ko SUCCESS karta hai, nahi mila to contract ke hisaab se retry ya escalate karta hai. Har run ka checkpoint save hota hai, isliye worker beech mein mar bhi jaye to wahin se chalta hai.',
          'During a ledger deploy overnight, responses for 40 payments were lost. The payment table said UNKNOWN while the ledger had committed some and not others. Nobody noticed until morning: customers were debited and orders were pending. Now a reconciliation worker runs every 5 minutes and matches UNKNOWN payments to the ledger: committed ones become SUCCESS, missing ones are retried or escalated per contract. Each run saves a checkpoint, so a dead worker resumes where it stopped.'],
  intent: ['Compare what you believe happened with what the system of record says, repair the differences automatically, and save progress so the job can resume.', 'Jo aap maante hain hua aur jo system of record kehta hai unki tulna karo, antar apne aap theek karo aur progress save karo taaki job resume ho sake.'],
  when: ['Use it wherever an operation can end in an unknown outcome: payments, settlements, inventory, anything crossing a network and two databases. It is the safety net behind retries, sagas and outbox.', 'Jahan koi operation unknown nateeje par khatam ho sakta hai: payments, settlements, inventory, jo network aur do databases paar karta ho. Yeh retries, sagas aur outbox ke peeche ka safety net hai.'],
  dia: `flowchart TD
A["Scheduler every 5 min"] --> B["Load checkpoint: last processed id"]
B --> C["Select payments in UNKNOWN or PENDING older than 2 min"]
C --> D["Ask ledger by idempotency key"]
D --> E{"Ledger says"}
E -->|"Committed"| F["Mark SUCCESS, emit event"]
E -->|"Not found"| G{"Retry allowed by contract?"}
G -->|Yes| H["Retry with the same key"]
G -->|No| I["Mark FAILED or escalate to operations"]
E -->|"Unknown or error"| J["Leave as is, alert if too old"]
F --> K["Save checkpoint"]
H --> K
I --> K`,
  java: `@Scheduled(fixedDelay = 300_000)
public void reconcile() {
    long from = checkpoints.get("payment-recon");
    List<Payment> batch = payments.findUnknown(from, Duration.ofMinutes(2), 500);
    for (Payment p : batch) {
        LedgerStatus s = ledger.statusByKey(p.idempotencyKey());   // read-only, safe
        switch (s) {
            case COMMITTED -> payments.markSuccess(p.id());
            case NOT_FOUND -> {
                if (p.retryAllowed()) ledger.debitOnce(p.idempotencyKey(), p);   // same key
                else payments.markFailedAndAlert(p.id());
            }
            default -> metrics.counter("recon.undecided").increment();
        }
        checkpoints.save("payment-recon", p.id());                  // resume point
    }
}`,
  py: `def reconcile(batch_size=500):
    last = checkpoints.get("payment-recon", 0)
    for p in payments.find_unknown(after_id=last, older_than_s=120, limit=batch_size):
        status = ledger.status_by_key(p.idempotency_key)    # read only
        if status == "COMMITTED":
            payments.mark_success(p.id)
        elif status == "NOT_FOUND":
            if p.retry_allowed:
                ledger.debit_once(p.idempotency_key, p)      # same key, safe
            else:
                payments.mark_failed_and_alert(p.id)
        else:
            metrics.incr("recon.undecided")
        checkpoints.save("payment-recon", p.id)              # progress survives a crash`,
  pit: [['Reconciling only on failure: drift also comes from bugs and partial deploys. Run it on a schedule as well.', 'Sirf failure par reconcile karna: drift bugs aur partial deploys se bhi aata hai. Schedule par bhi chalao.'], ['Letting reconciliation write with a fresh key: it can duplicate the very payment it is repairing. Always reuse the original key.', 'Reconciliation ko nayi key se likhne dena: wo wahi payment dohra sakti hai jise theek kar rahi hai. Hamesha original key use karo.'], ['No alert on how old the oldest UNKNOWN payment is: a silent backlog hides money problems.', 'Sabse purani UNKNOWN payment ki umra par alert nahi: chupa hua backlog paise ki samasya chhupata hai.']],
  qa: [['Why is reconciliation needed if you already have retries and idempotency?', 'Retries handle what you can detect. Some failures end in an unknown state or a bug. Reconciliation is the independent check that compares outcomes and fixes what the online path missed.', 'Retries aur idempotency ke hote reconciliation kyun?', 'Retries wo sambhalte hain jo aap pakad sakte ho. Kuch failures unknown state ya bug par khatam hote hain. Reconciliation swatantra jaanch hai jo nateeje milati hai aur online path se chhute ko theek karti hai.'],
       ['What is a checkpoint and why does it matter?', 'A durable record of progress, such as the last processed id or saga step. After a crash the job resumes from it instead of restarting or skipping work.', 'Checkpoint kya hai aur kyun zaroori?', 'Progress ka durable record, jaise aakhri processed id ya saga step. Crash ke baad job wahin se chalta hai, dobara shuru ya kaam chhodta nahi.'],
       ['How do you reconcile across two systems of record?', 'Pick one as the source of truth per field, compare by a shared business key, tolerate in-flight items by an age threshold, and route true mismatches to a human queue with evidence.', 'Do systems of record ke beech reconcile kaise?', 'Har field ke liye ek ko source of truth chuno, saajhi business key se milao, age threshold se in-flight items ko chhoot do, aur asli mismatch saboot ke saath insaan ki queue mein bhejo.']] },
{ id: 'dlq', name: 'Dead-letter queue with inbox', tag: 'Business recovery',
  story: ['Kafka par ek transaction event aaya jisme amount field khaali tha. Consumer ne process kiya, exception aaya, retry kiya, phir exception, aur ye ek hi message poori partition ko atka gaya. Peeche ke lakhon sahi events wait karte rahe. Ab 3 baar fail hone ke baad message dead-letter queue mein jaata hai, alert aata hai, baaki events chalte rehte hain, aur fix ke baad operator use safely replay karta hai. Inbox table ensures ki replay se koi event do baar apply nahi hota.',
          'A transaction event arrived on Kafka with an empty amount. The consumer threw, retried, threw again, and that one message blocked the whole partition. Millions of good events waited behind it. Now after 3 failures the message moves to a dead-letter queue, an alert fires, the rest keep flowing, and after a fix an operator replays it safely. The inbox table makes sure replay never applies an event twice.'],
  intent: ['Isolate a message that keeps failing so it cannot block the stream, keep it with its error for diagnosis, and allow a safe replay later.', 'Jo message baar baar fail hota hai use alag karo taaki stream na ruke, error ke saath rakho aur baad mein safely replay karne do.'],
  when: ['Use it on every queue or topic consumer. A poison message is a matter of when, not if. Pair it with an inbox (processed event IDs) so retries and replays stay idempotent.', 'Har queue ya topic consumer par. Poison message kab, yeh sawal hai, kya nahi. Inbox (processed event IDs) ke saath jodo taaki retries aur replays idempotent rahein.'],
  dia: `flowchart TD
A["Topic or queue"] --> B["Consumer"]
B --> C{"Event ID already in inbox?"}
C -->|Yes| D["Skip: duplicate"]
C -->|No| E["Process and insert ID in one transaction"]
E --> F{"Success?"}
F -->|Yes| G["Commit offset"]
F -->|"No, attempts below max"| H["Retry with backoff"]
H --> B
F -->|"No, attempts exhausted"| I["Send to DLQ with error and headers"]
I --> J["Alert"]
J --> K["Fix, then replay from DLQ"]
K --> B`,
  java: `@KafkaListener(topics = "payments.events")
public void on(ConsumerRecord<String, Event> rec) {
    Event e = rec.value();
    if (inbox.exists(e.id())) return;                       // duplicate: ignore
    try {
        tx.run(() -> { apply(e); inbox.insert(e.id()); });  // atomic with the business change
    } catch (RetryableException ex) {
        throw ex;                                           // container retries with backoff
    } catch (Exception ex) {                                // poison: do not retry forever
        dlq.send("payments.events.dlq", rec, ex.getMessage());
        metrics.counter("dlq.sent").increment();
    }
}`,
  py: `MAX_ATTEMPTS = 3

def consume(msg):
    if inbox.exists(msg.id):
        return "duplicate"
    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            with db.transaction():
                apply(msg)
                inbox.insert(msg.id)                 # same transaction as the change
            return "ok"
        except Retryable:
            time.sleep(backoff(attempt))
        except Exception as exc:
            break                                    # poison, stop retrying
    dlq.publish(msg, error=str(exc), attempts=attempt)
    return "dead-lettered"`,
  pit: [['A DLQ nobody watches is a graveyard. Alert on its depth and age and assign an owner.', 'Jis DLQ ko koi dekhta nahi wo kabristan hai. Uski depth aur age par alert do aur owner tay karo.'], ['Replaying without an inbox applies events twice. Replay must be idempotent.', 'Inbox ke bina replay events do baar lagata hai. Replay idempotent hona chahiye.'], ['Sending transient errors (a brief outage) to the DLQ: retry those with backoff and keep the DLQ for poison messages.', 'Transient errors (chhota outage) DLQ mein bhejna: unhe backoff se retry karo, DLQ sirf poison ke liye rakho.']],
  qa: [['Retry queue versus DLQ?', 'A retry queue holds messages that will probably succeed later, with delays. A DLQ holds messages that exhausted retries and need a human or a code fix.', 'Retry queue aur DLQ mein fark?', 'Retry queue un messages ko rakhti hai jo shayad baad mein safal honge, delay ke saath. DLQ un messages ko jinke retries khatam ho gaye aur insaan ya code fix chahiye.'],
       ['How do you keep ordering with a DLQ?', 'Dead-lettering breaks strict order for that key. For ordered entities either block that key until a human decides, or make handlers tolerant of late events using version numbers.', 'DLQ ke saath ordering kaise?', 'Dead-lettering us key ka strict order todta hai. Ordered entities ke liye ya to us key ko insaan ke faisle tak roko, ya version numbers se handlers ko der se aaye events ke liye sahansheel banao.'],
       ['What goes in a DLQ record?', 'The original payload, key and headers, the error and stack summary, attempt count, timestamps, consumer version and a correlation ID, so someone can diagnose and replay without guessing.', 'DLQ record mein kya?', 'Original payload, key aur headers, error aur stack saar, attempt count, timestamps, consumer version aur correlation ID, taaki koi bina anuman ke diagnose aur replay kar sake.']] },
{ id: 'fencing', name: 'Fencing token', tag: 'Infrastructure availability',
  story: ['Payment scheduler ka leader worker A tha. Achanak A ka JVM ek lambe garbage collection mein 40 second ruk gaya. Lease khatam hui, worker B leader ban gaya aur kaam karne laga. Phir A jaag gaya, usse abhi bhi lagta tha ki wo leader hai aur usne purana settlement likh diya. Do leaders ne ek hi settlement do baar likha. Ab har leader ko lease ke saath badhta hua fencing token milta hai (A ko 1, B ko 2) aur storage sirf sabse bada token maanti hai. A ka token 1 reject ho jaata hai.',
          'Worker A was the leader of the payment scheduler. Suddenly A\'s JVM froze for 40 seconds in a long garbage collection. Its lease expired, worker B became leader and started working. Then A woke up, still believed it was leader and wrote an old settlement. Two leaders wrote the same settlement twice. Now every leader gets an increasing fencing token with its lease (1 for A, 2 for B) and storage accepts only the highest token seen. A\'s token 1 is rejected.'],
  intent: ['Make a stale leader or lock holder harmless by attaching a monotonically increasing token to each lease and having the protected resource reject older tokens.', 'Purane leader ya lock holder ko haanirahit banao: har lease ke saath badhta token jodo aur protected resource ko purane tokens reject karne do.'],
  when: ['Use it with leader election, distributed locks and scheduled singleton jobs, wherever a pause, partition or clock skew can leave two nodes believing they are in charge.', 'Leader election, distributed locks aur singleton scheduled jobs ke saath, jahan pause, partition ya clock skew se do nodes khud ko malik maan sakte hain.'],
  dia: `sequenceDiagram
participant A as Worker A
participant B as Worker B
participant L as Lease service
participant S as Settlement store
A->>L: "acquire lease"
L-->>A: "token 1"
A->>S: "write with token 1"
S-->>A: "ok, highest token = 1"
Note over A: "Long GC pause, lease expires"
B->>L: "acquire lease"
L-->>B: "token 2"
B->>S: "write with token 2"
S-->>B: "ok, highest token = 2"
Note over A: "Wakes up, thinks it is leader"
A->>S: "write with token 1"
S-->>A: "rejected: token 1 is below 2"`,
  java: `// Storage side: compare-and-set on the highest token seen.
public boolean write(String key, String value, long token) {
    return jdbc.update(
        "UPDATE settlement SET value = ?, fence = ? WHERE id = ? AND fence <= ?",
        value, token, key, token) == 1;      // 0 rows: a newer leader already wrote
}

// Caller side
long token = leaseService.acquire("settlement-job").token();   // monotonically increasing
if (!store.write("S-901", payload, token)) {
    throw new StaleLeaderException("lost leadership, stop working");
}`,
  py: `def write(key, value, token):
    cur = db.execute(
        "UPDATE settlement SET value=%s, fence=%s WHERE id=%s AND fence <= %s",
        (value, token, key, token))
    return cur.rowcount == 1                  # 0 means a newer token already wrote

token = lease_service.acquire("settlement-job").token   # increases on every grant
if not write("S-901", payload, token):
    raise StaleLeader("another leader holds a higher token; stop")`,
  pit: [['A lease or lock alone does not protect you: the holder can pause after its lease expired. The resource must check the token.', 'Akeli lease ya lock bachati nahi: holder lease khatam hone ke baad bhi ruk kar jaag sakta hai. Resource ko token jaanchna padega.'], ['Using wall-clock timestamps as tokens: clocks drift. Use a counter from a consistent store.', 'Wall-clock timestamps ko token banana: clocks drift karti hain. Consistent store ka counter use karo.'], ['Fencing only some writers: every path that can write the resource must check the token.', 'Sirf kuch writers ko fence karna: resource par likhne wale har raaste ko token jaanchna hoga.']],
  qa: [['Why is a distributed lock with TTL not enough?', 'Process pauses, network delays and clock skew can let a holder act after its TTL expired. Only the resource can tell old from new, which is what the fencing token enables.', 'TTL wala distributed lock kaafi kyun nahi?', 'Process pauses, network delays aur clock skew holder ko TTL khatam hone ke baad bhi kaam karne de sakte hain. Sirf resource purane aur naye mein fark kar sakta hai, jo fencing token sambhav banata hai.'],
       ['Where does a quorum fit?', 'A majority quorum decides who is leader, so two partitions cannot both elect one. The fencing token then protects the data from the minority side that has not noticed yet.', 'Quorum kahan fit hota hai?', 'Majority quorum tay karta hai ki leader kaun hai, isliye do partitions dono leader nahi chun sakte. Fencing token data ko us minority side se bachata hai jise abhi pata nahi chala.'],
       ['Does Kafka or a database give you this for free?', 'Partly: Kafka producer epochs fence zombie producers and a versioned row with compare-and-set does the same. You still have to use them on every write path.', 'Kya Kafka ya database ye muft deta hai?', 'Aanshik roop se: Kafka producer epochs zombie producers ko fence karte hain aur versioned row ke saath compare-and-set wahi karta hai. Har write path par unhe use karna aapka kaam hai.']] },
];

const EXISTING = [
  [24, 'Timeouts', 'Every attempt in the deadline pattern gets a bounded timeout derived from the time left.', 'Deadline pattern ki har attempt ko bacha hua samay dekhkar bounded timeout milta hai.'],
  [25, 'Retry with exponential backoff and jitter', 'Retries are the reason idempotency keys and retry budgets exist.', 'Retries hi wajah hain ki idempotency keys aur retry budgets chahiye.'],
  [26, 'Circuit breaker', 'Stops calls to a sick dependency so that load shedding has less to do.', 'Beemar dependency ko calls rok deta hai taaki load shedding ko kam kaam kare.'],
  [27, 'Bulkhead', 'The concurrency slots that admission control hands out are a bulkhead.', 'Admission control jo concurrency slots deta hai wo bulkhead hi hain.'],
  [20, 'Transactional outbox', 'Pairs with the inbox in the DLQ pattern: atomic publish on one side, atomic consume on the other.', 'DLQ pattern ke inbox ke saath jodi banata hai: ek taraf atomic publish, doosri taraf atomic consume.'],
  [22, 'Saga', 'Checkpoints let a saga resume and reconciliation repairs the steps that ended unknown.', 'Checkpoints se saga resume hoti hai aur reconciliation unknown rahe steps ko theek karti hai.'],
];

/* ---------- simulators ---------- */
function IdemSim({ hi }) {
  const [on, setOn] = useState(true), [log, setLog] = useState([]), [ledger, setLedger] = useState([]);
  const send = lost => { const id = log.length + 1; const dup = on && ledger.includes('PAY-701');
    setLog(l => [...l, dup ? `#${id}: key PAY-701 already committed, returned the stored result` : `#${id}: debit ₹50,000 committed${lost ? ', response lost, client sees timeout' : ''}`]);
    if (!dup) setLedger(l => [...l, 'PAY-701']); };
  return <div className="il-card"><h3>{tr(hi, 'Send, lose the response, retry', 'Bhejo, response khoo do, retry karo')}</h3>
    <label className="il-tog"><input type="checkbox" checked={on} onChange={e => { setOn(e.target.checked); setLog([]); setLedger([]); }} /> {tr(hi, 'Server enforces the idempotency key', 'Server idempotency key lagu karta hai')}</label>
    <div className="il-bar"><button type="button" className="pri" onClick={() => send(true)}>{tr(hi, '1 · Send ₹50,000 (response lost)', '1 · ₹50,000 bhejo (response kho gaya)')}</button><button type="button" onClick={() => send(false)}>{tr(hi, '2 · Client retries the same payment', '2 · Client wahi payment dobara bhejta hai')}</button><button type="button" className="ghost" onClick={() => { setLog([]); setLedger([]); }}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <div className="il-evlog">{log.map((x, i) => <p key={i}>{x}</p>)}{!log.length && <p className="il-mute">{tr(hi, 'Press 1, then 2.', 'Pehle 1, phir 2 dabao.')}</p>}</div>
    <div className="il-kpis"><div><small>{tr(hi, 'Committed debits', 'Committed debits')}</small><b className={ledger.length > 1 ? 'warn' : 'good'}>{ledger.length}</b></div><div><small>{tr(hi, 'Money moved', 'Paisa gaya')}</small><b className={ledger.length > 1 ? 'warn' : ''}>₹{fmt(50000 * ledger.length, 0)}</b></div></div>
    <Mute>{on ? tr(hi, 'With the key the retry is a lookup, not a second debit.', 'Key ke saath retry sirf lookup hai, doosra debit nahi.') : tr(hi, 'Without it each press is a new transfer: duplicate payment.', 'Iske bina har dabana naya transfer hai: duplicate payment.')}</Mute></div>;
}
function LoadSim({ hi }) {
  const [rps, setRps] = useState(1000), [ms, setMs] = useState(100), [shed, setShed] = useState(false);
  const slots = 200, need = rps * ms / 1000, pct = 100 * need / slots, admitted = Math.min(need, slots), crit = 0.3;
  const state = pct <= 100 ? tr(hi, 'Within capacity', 'Capacity ke andar') : shed ? tr(hi, 'Shedding non-critical work', 'Kam zaroori kaam shed ho raha hai') : tr(hi, 'Overload: queues grow, everything times out', 'Overload: queues badhti hain, sab timeout hota hai');
  return <div className="il-card"><h3>{tr(hi, 'Little\'s law and overload', 'Little\'s law aur overload')}</h3>
    <Rng label={tr(hi, 'Requests per second', 'Requests per second')} v={rps} set={setRps} min={100} max={3000} step={100} />
    <Rng label={tr(hi, 'Average response time', 'Average response time')} v={ms} set={setMs} min={50} max={5000} step={50} unit=" ms" />
    <label className="il-tog"><input type="checkbox" checked={shed} onChange={e => setShed(e.target.checked)} /> {tr(hi, 'Admission control sheds non-critical requests (70% of traffic)', 'Admission control kam zaroori requests shed karta hai (70% traffic)')}</label>
    <div className="il-kpis"><div><small>{tr(hi, 'Concurrent demand', 'Concurrent demand')}</small><b className={pct > 100 && !shed ? 'warn' : 'good'}>{fmt(shed && pct > 100 ? Math.min(slots, need * crit) : need, 0)}</b></div><div><small>{tr(hi, 'Slots', 'Slots')}</small><b>{slots}</b></div><div><small>{tr(hi, 'Demand / capacity', 'Demand / capacity')}</small><b className={pct > 100 && !shed ? 'warn' : 'good'}>{fmt(shed && pct > 100 ? Math.min(100, 100 * need * crit / slots) : pct, 0)}%</b></div></div>
    <div className="il-meter"><i style={{ width: Math.min(100, shed && pct > 100 ? 100 * need * crit / slots : pct) + '%', background: pct > 100 && !shed ? 'var(--or)' : 'var(--gr)' }} /></div>
    <p className={pct > 100 && !shed ? 'warn' : 'good'}>{state}</p>
    <Mute>{tr(hi, 'Demand = RPS x seconds. At 1000 RPS, 100 ms needs 100 slots; 5 s needs 5000. Traffic did not change, latency did. Critical work (30%) fits only when the rest is shed.', 'Demand = RPS x seconds. 1000 RPS par 100 ms ko 100 slots chahiye; 5 s ko 5000. Traffic nahi badla, latency badli. Zaroori kaam (30%) tabhi samata hai jab baaki shed ho.')} {tr(hi, 'Accepted:', 'Manjoor:')} {fmt(admitted, 0)}.</Mute></div>;
}
function DeadlineSim({ hi }) {
  const [n, setN] = useState(3), [t, setT] = useState(800), [b, setB] = useState(100), [d, setD] = useState(3000), [layers, setLayers] = useState(3);
  const total = n * t + b * (Math.pow(2, n - 1) - 1), left = d - total, calls = Math.pow(n, layers);
  return <div className="il-card"><h3>{tr(hi, 'Deadline calculator and retry amplification', 'Deadline calculator aur retry amplification')}</h3>
    <Rng label={tr(hi, 'Attempts (initial + retries)', 'Attempts (pehli + retries)')} v={n} set={setN} min={1} max={5} />
    <Rng label={tr(hi, 'Per-attempt budget', 'Har attempt ka budget')} v={t} set={setT} min={200} max={1500} step={100} unit=" ms" />
    <Rng label={tr(hi, 'First backoff', 'Pehla backoff')} v={b} set={setB} min={50} max={500} step={50} unit=" ms" />
    <Rng label={tr(hi, 'End-to-end deadline', 'End-to-end deadline')} v={d} set={setD} min={1000} max={6000} step={500} unit=" ms" />
    <div className="il-kpis"><div><small>{tr(hi, 'Worst-case duration', 'Worst-case duration')}</small><b>{fmt(total, 0)} ms</b></div><div><small>{tr(hi, 'Remaining', 'Bacha hua')}</small><b className={left < 0 ? 'warn' : 'good'}>{fmt(left, 0)} ms</b></div></div>
    <p className={left < 0 ? 'warn' : 'good'}>{left < 0 ? tr(hi, 'Does not fit: skip or shorten attempts. Never exceed the deadline.', 'Fit nahi hota: attempts chhodo ya chhoti karo. Deadline kabhi paar mat karo.') : tr(hi, 'Fits inside the deadline.', 'Deadline ke andar fit hota hai.')}</p>
    <Rng label={tr(hi, 'Layers that each retry', 'Layers jo har ek retry karti hain')} v={layers} set={setLayers} min={1} max={5} />
    <div className="il-kpis"><div><small>{tr(hi, 'Calls at the bottom for ONE user request', 'ONE user request ke liye neeche calls')}</small><b className={calls > 9 ? 'warn' : 'good'}>{fmt(calls, 0)}</b></div></div>
    <Mute>{tr(hi, 'Formula: attempts x budget + backoff x (2^(attempts-1) - 1). Retries multiply per layer: attempts to the power layers. A shared retry budget keeps it near the number of attempts.', 'Formula: attempts x budget + backoff x (2^(attempts-1) - 1). Retries har layer par gunit hote hain: attempts ki ghaat layers. Shared retry budget ise attempts ke aaspaas rakhta hai.')}</Mute></div>;
}
function ReconSim({ hi }) {
  const init = [['P-1', 'SUCCESS', 'COMMITTED'], ['P-2', 'UNKNOWN', 'COMMITTED'], ['P-3', 'UNKNOWN', 'NOT_FOUND'], ['P-4', 'PENDING', 'COMMITTED'], ['P-5', 'SUCCESS', 'COMMITTED'], ['P-6', 'UNKNOWN', 'NOT_FOUND']];
  const [rows, setRows] = useState(init), [cp, setCp] = useState(0), [crash, setCrash] = useState(false);
  const run = () => { let c = cp; const out = rows.map(r => r.slice()); let steps = 0;
    for (let i = c; i < out.length; i++) { if (crash && steps === 3) { setCrash(false); setRows(out); setCp(i); return; }
      const r = out[i]; if (r[1] !== 'SUCCESS') { if (r[2] === 'COMMITTED') r[1] = 'SUCCESS'; else r[1] = 'RETRIED'; } steps++; c = i + 1; }
    setRows(out); setCp(c); };
  const bad = rows.filter(r => r[1] !== 'SUCCESS' && r[1] !== 'RETRIED').length;
  return <div className="il-card"><h3>{tr(hi, 'Payment table versus ledger', 'Payment table versus ledger')}</h3>
    <Table head={['ID', tr(hi, 'Payment says', 'Payment kehta hai'), tr(hi, 'Ledger says', 'Ledger kehta hai'), tr(hi, 'Match?', 'Mel?')]} rows={rows.map((r, i) => [r[0] + (i < cp ? ' ✓' : ''), r[1], r[2], (r[1] === 'SUCCESS' && r[2] === 'COMMITTED') || r[1] === 'RETRIED' ? tr(hi, 'yes', 'haan') : tr(hi, 'MISMATCH', 'BEMEL')])} />
    <label className="il-tog"><input type="checkbox" checked={crash} onChange={e => setCrash(e.target.checked)} /> {tr(hi, 'Worker crashes after 3 rows', 'Worker 3 rows ke baad crash hota hai')}</label>
    <div className="il-bar"><button type="button" className="pri" onClick={run}>{tr(hi, 'Run reconciliation', 'Reconciliation chalao')}</button><button type="button" className="ghost" onClick={() => { setRows(init); setCp(0); setCrash(false); }}>{tr(hi, 'Reset', 'Reset')}</button></div>
    <div className="il-kpis"><div><small>{tr(hi, 'Checkpoint', 'Checkpoint')}</small><b>{cp} / {rows.length}</b></div><div><small>{tr(hi, 'Open mismatches', 'Khule mismatch')}</small><b className={bad ? 'warn' : 'good'}>{bad}</b></div></div>
    <Mute>{tr(hi, 'Committed in the ledger becomes SUCCESS. Not found is retried with the original key. After a crash the next run resumes at the checkpoint.', 'Ledger mein committed ho to SUCCESS. Not found ho to original key se retry. Crash ke baad agla run checkpoint se shuru hota hai.')}</Mute></div>;
}
function DlqSim({ hi }) {
  const [max, setMax] = useState(3), [inbox, setInbox] = useState(true), [fixed, setFixed] = useState(false);
  const [applied, setApplied] = useState({}), [dead, setDead] = useState([]), [ran, setRan] = useState(false);
  const msgs = ['E-1 ₹500', 'E-2 amount missing', 'E-3 ₹1,200', 'E-4 ₹300'];
  const run = () => { const ap = { ...applied }; let dl = dead.slice();
    msgs.forEach((m, i) => { if (i === 1 && !fixed) { if (!dl.includes(m)) dl.push(m); return; }
      dl = dl.filter(x => x !== m); if (inbox && ap[m]) return; ap[m] = (ap[m] || 0) + 1; });
    setApplied(ap); setDead(dl); setRan(true); };
  const reset = () => { setApplied({}); setDead([]); setRan(false); };
  const dup = Object.values(applied).some(v => v > 1);
  return <div className="il-card"><h3>{tr(hi, 'One poison message', 'Ek poison message')}</h3>
    <Rng label={tr(hi, 'Max attempts before DLQ', 'DLQ se pehle max attempts')} v={max} set={setMax} min={1} max={6} />
    <label className="il-tog"><input type="checkbox" checked={inbox} onChange={e => { setInbox(e.target.checked); reset(); }} /> {tr(hi, 'Inbox deduplicates processed event IDs', 'Inbox processed event IDs ka dedup karta hai')}</label>
    <label className="il-tog"><input type="checkbox" checked={fixed} onChange={e => setFixed(e.target.checked)} /> {tr(hi, 'Producer bug fixed (E-2 now valid)', 'Producer bug theek hua (E-2 ab valid)')}</label>
    <div className="il-bar"><button type="button" className="pri" onClick={run}>{ran ? tr(hi, 'Rewind and replay the batch', 'Batch rewind karke replay karo') : tr(hi, 'Consume the batch', 'Batch consume karo')}</button><button type="button" className="ghost" onClick={reset}>{tr(hi, 'Reset', 'Reset')}</button></div>
    {ran ? <div className="il-grid2"><div><b>{tr(hi, 'Applied (times)', 'Lagu hue (baar)')}</b><ul className="il-ul">{msgs.map(m => applied[m] ? <li key={m} className={applied[m] > 1 ? 'warn' : 'good'}>{m} · {applied[m]}x</li> : null)}</ul></div>
      <div><b>DLQ</b><ul className="il-ul">{dead.map(x => <li key={x} className="warn">{x} · {tr(hi, 'after ' + max + ' attempts', max + ' attempts ke baad')}</li>)}{!dead.length && <li className="il-mute">{tr(hi, 'empty', 'khali')}</li>}</ul></div></div>
      : <Mute>{tr(hi, 'E-2 has an empty amount. Consume the batch and watch E-3 and E-4 still get through.', 'E-2 ka amount khaali hai. Batch consume karo aur dekho E-3 aur E-4 phir bhi nikal jaate hain.')}</Mute>}
    {dup && <p className="warn">{tr(hi, 'Duplicate application: without an inbox the replay applied events again.', 'Dohra lagu hona: inbox ke bina replay ne events dobara lagaye.')}</p>}
    <Mute>{tr(hi, 'Without the DLQ the poison message would block E-3 and E-4 forever. After the fix, replay moves E-2 through, and with the inbox E-1, E-3 and E-4 are not applied again.', 'DLQ ke bina poison message E-3 aur E-4 ko hamesha rokta. Fix ke baad replay E-2 ko nikaal deta hai, aur inbox ke saath E-1, E-3 aur E-4 dobara lagu nahi hote.')}</Mute></div>;
}
function FenceSim({ hi }) {
  const [on, setOn] = useState(true), [step, setStep] = useState(0);
  const S = [['A acquires the lease, token 1', 1, '1'], ['A writes settlement S-901 with token 1', 1, 'A'], ['A pauses (long GC), lease expires', 1, 'A'], ['B acquires the lease, token 2', 2, 'A'], ['B writes S-901 with token 2', 2, 'B'], ['A wakes up and writes with token 1', 2, on ? 'B' : 'A']];
  const cur = S[Math.max(0, step - 1)], last = step === 6;
  return <div className="il-card"><h3>{tr(hi, 'A stale leader wakes up', 'Purana leader jaag jaata hai')}</h3>
    <label className="il-tog"><input type="checkbox" checked={on} onChange={e => { setOn(e.target.checked); setStep(0); }} /> {tr(hi, 'Storage checks the fencing token', 'Storage fencing token jaanchti hai')}</label>
    <ol className="il-ul">{S.map((x, i) => <li key={i} className={i < step ? (i === 5 && !on ? 'warn' : 'good') : 'il-mute'}>{x[0]}</li>)}</ol>
    <button type="button" onClick={() => setStep(s => s >= 6 ? 0 : s + 1)}>{step >= 6 ? tr(hi, 'Reset', 'Reset') : tr(hi, 'Next step', 'Agla step')}</button>
    <div className="il-kpis"><div><small>{tr(hi, 'Highest token', 'Sabse bada token')}</small><b>{step ? cur[1] : '-'}</b></div><div><small>{tr(hi, 'Value written by', 'Value kisne likhi')}</small><b className={last && !on ? 'warn' : 'good'}>{step >= 2 ? cur[2] === '1' ? '-' : cur[2] : '-'}</b></div></div>
    {last && <p className={on ? 'good' : 'warn'}>{on ? tr(hi, 'Rejected: token 1 is below 2. The stale leader cannot corrupt data.', 'Reject: token 1, 2 se chhota hai. Purana leader data kharab nahi kar sakta.') : tr(hi, 'Accepted: two leaders wrote, and the old one overwrote the newer result.', 'Accept: do leaders ne likha, aur purane ne naye result par likh diya.')}</p>}</div>;
}
const SIMS = { idempotency: IdemSim, loadshed: LoadSim, deadline: DeadlineSim, reconcile: ReconSim, dlq: DlqSim, fencing: FenceSim };

const CATS = [
  ['Traffic protection', 'System mein kitna traffic enter karega?', 'How much traffic may enter?', 'Rate limiting, throttling, load shedding, admission control, backpressure'],
  ['Communication protection', 'Services safely communicate kaise karengi?', 'How do services talk safely?', 'Timeout, retry, backoff, jitter, deadline propagation, retry budget'],
  ['Failure containment', 'Ek service ke failure se doosri ko kaise bachayein?', 'How does one failure stay contained?', 'Circuit breaker, bulkhead, fallback, fault isolation'],
  ['Transaction consistency', 'Financial transaction correct kaise rahegi?', 'How does money stay correct?', 'Idempotency, saga, outbox, inbox, fencing'],
  ['Business recovery', 'Interrupted transactions kaise recover hongi?', 'How are interrupted payments recovered?', 'Reconciliation, DLQ, checkpointing'],
  ['Infrastructure availability', 'Component fail hone par system kaise chalega?', 'How does it run when a part dies?', 'Redundancy, replication, quorum, health checks, failover, disaster recovery'],
];
const SCEN = [['A client timed out after a payment may have committed. Retrying must not debit twice.', 0], ['Latency of the ledger jumped 50 times and threads are exhausted. Reports must give way to payments.', 1], ['Three layers each retry three times and the ledger is melting.', 2], ['Responses were lost during a deploy and some payments are in UNKNOWN.', 3], ['One malformed event keeps failing and blocks a whole partition.', 4], ['A scheduler node paused, lost its lease, then woke up and wrote.', 5]];
const OPTS = ['Idempotency key', 'Load shedding', 'Deadline and retry budget', 'Reconciliation', 'Dead-letter queue', 'Fencing token'];
function Which({ hi }) {
  const [i, setI] = useState(0), [a, setA] = useState(null), [sc, setSc] = useState(0);
  const q = SCEN[i];
  return <div className="il-card"><h3>{tr(hi, 'Which pattern fits?', 'Kaun sa pattern fit hai?')}</h3>
    <p><b>{q[0]}</b></p>
    <div className="il-chips2">{OPTS.map((o, k) => <button key={o} type="button" className={a === k ? 'on' : ''} disabled={a !== null} onClick={() => { setA(k); if (k === q[1]) setSc(s => s + 1); }}>{o}</button>)}</div>
    {a !== null && <p className={a === q[1] ? 'good' : 'warn'}>{a === q[1] ? tr(hi, 'Correct.', 'Sahi.') : tr(hi, 'Not quite. Best fit: ', 'Bilkul nahi. Sabse sahi: ') + OPTS[q[1]]}</p>}
    <button type="button" onClick={() => { setI((i + 1) % SCEN.length); setA(null); }}>{tr(hi, 'Next scenario', 'Agla scenario')}</button>
    <Mute>{tr(hi, 'Score', 'Score')}: {sc}</Mute></div>;
}

/* ---------- page ---------- */
export default function ResiliencePatterns() {
  const [hi, setHi] = useState(initHi);
  const set = v => { setHi(v); try { localStorage.setItem(LK, v ? 'hi' : 'en'); } catch { /* ignore */ } };
  const l = hi ? 1 : 0;
  return <div className="il-wrap" lang={hi ? 'hi-Latn' : 'en'}>
    <header className="il-hero"><p className="il-mute">{tr(hi, 'Part 11 · Payment resilience patterns', 'Part 11 · Payment resilience patterns')}</p>
      <h1>{tr(hi, 'Patterns that keep a banking payment system correct under failure', 'Wo patterns jo banking payment system ko failure mein bhi sahi rakhte hain')}</h1>
      <p>{tr(hi, 'Design for failure, not just for success. Six patterns from the enterprise resilient payment system, each with a story, a diagram, Java and Python code, a live simulator, pitfalls and interview answers.', 'Failure ke liye design karo, sirf success ke liye nahi. Enterprise resilient payment system ke chhe patterns: har ek mein kahani, diagram, Java aur Python code, live simulator, galtiyan aur interview jawab.')}</p>
      <div className="il-tabs" role="group" aria-label="Language"><button type="button" className={!hi ? 'on' : ''} onClick={() => set(false)}>English</button><button type="button" className={hi ? 'on' : ''} onClick={() => set(true)}>Hinglish</button></div>
      <p className="il-mute"><Link to="/patterns">{tr(hi, 'All architecture patterns', 'Saare architecture patterns')}</Link> · <Link to="/lab/payments">{tr(hi, 'Full resilient banking payments lab', 'Poora resilient banking payments lab')}</Link></p></header>
    <nav className="il-toc" aria-label="Contents">{RES_SECS.map(([id, t]) => <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{t}</button>)}</nav>
    {P.map((p, k) => { const Sim = SIMS[p.id]; return <Sec key={p.id} id={p.id} n={k + 1} title={p.name + ' · ' + p.tag} lead={p.intent[l]}>
      <div className="il-story"><b>{tr(hi, 'Story', 'Kahani')}</b><p>{p.story[1 - l]}</p></div>
      <div className="il-note"><b>{tr(hi, 'When to use it', 'Kab use karein')}:</b> {p.when[l]}</div>
      <Dia id={'rp-' + p.id} code={p.dia} cap={tr(hi, 'Flow', 'Flow')} />
      <Sim hi={hi} />
      <h4>Java</h4><Code lang="java" c={p.java} />
      <h4>Python</h4><Code lang="python" c={p.py} />
      <h4>{tr(hi, 'Pitfalls', 'Galtiyan')}</h4><ul className="il-ul">{p.pit.map((x, i) => <li key={i}>{x[l]}</li>)}</ul>
      <h4>{tr(hi, 'Interview questions', 'Interview sawal')}</h4>
      {p.qa.map((x, i) => <details key={i} className="il-qa"><summary>{hi ? x[2] : x[0]}</summary><p>{hi ? x[3] : x[1]}</p></details>)}
    </Sec>; })}
    <Sec id="model" n={7} title={tr(hi, 'Six-category model', 'Chhe-category model')} lead={tr(hi, 'One way to remember the whole architecture: every pattern answers one of six questions.', 'Poore architecture ko yaad rakhne ka ek tareeka: har pattern chhe sawalon mein se ek ka jawab deta hai.')}>
      <Table head={[tr(hi, 'Category', 'Category'), tr(hi, 'Question', 'Sawal'), tr(hi, 'Patterns', 'Patterns')]} rows={CATS.map(c => [c[0], hi ? c[1] : c[2], c[3]])} />
      <p className="il-remember"><b>{tr(hi, 'Remember:', 'Yaad rakho:')}</b> {tr(hi, 'infrastructure failure must not become application failure, application failure must not become business failure, and business failure must never compromise financial data integrity.', 'infrastructure failure application failure na bane, application failure business failure na bane, aur business failure financial data integrity ko kabhi nahi bigade.')}</p>
    </Sec>
    <Sec id="compare" n={8} title={tr(hi, 'Quiz and links', 'Quiz aur links')} lead={tr(hi, 'Match the symptom to the pattern, then follow the links to the related architecture patterns.', 'Lakshan ko pattern se milao, phir related architecture patterns ke links dekho.')}>
      <Table head={[tr(hi, 'Pattern', 'Pattern'), tr(hi, 'Protects against', 'Kisse bachata hai'), tr(hi, 'Key signal', 'Mukhya sanket')]} rows={[
        [OPTS[0], tr(hi, 'Duplicate business effects', 'Dohre business effects'), tr(hi, 'Duplicate-key hits', 'Duplicate-key hits')],
        [OPTS[1], tr(hi, 'Overload and cascade', 'Overload aur cascade'), tr(hi, 'Slot use, shed rate', 'Slot use, shed rate')],
        [OPTS[2], tr(hi, 'Retry storms, hung users', 'Retry storms, atke users'), tr(hi, 'Attempts per request', 'Har request ke attempts')],
        [OPTS[3], tr(hi, 'Silent drift and unknown outcomes', 'Chupa drift aur unknown nateeje'), tr(hi, 'Oldest UNKNOWN age', 'Sabse purani UNKNOWN ki umra')],
        [OPTS[4], tr(hi, 'Poison messages blocking a stream', 'Stream rokne wale poison messages'), tr(hi, 'DLQ depth and age', 'DLQ depth aur age')],
        [OPTS[5], tr(hi, 'Two leaders after a pause', 'Pause ke baad do leaders'), tr(hi, 'Rejected stale tokens', 'Reject hue purane tokens')]]} />
      <Which hi={hi} />
      <h4>{tr(hi, 'Related architecture patterns', 'Related architecture patterns')}</h4>
      <ul className="il-ul">{EXISTING.map(e => <li key={e[0]}><Link to={'/patterns/' + e[0]}>{e[1]}</Link>: {hi ? e[3] : e[2]}</li>)}</ul>
    </Sec>
  </div>;
}
