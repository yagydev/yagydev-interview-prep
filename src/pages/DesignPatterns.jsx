import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sec, Code, Dia, fmt } from './InferenceLab.jsx';
import { Table } from './GatewayLab.jsx';

export const OO_SECS = [['strategy', 'Strategy'], ['singleton', 'Singleton'], ['factory', 'Factory (Factory Method)'], ['abstract-factory', 'Abstract Factory'], ['compare', 'Side by side and quiz'], ['arch', 'Link to architecture patterns']];
const LK = 'labs-lang';
const initHi = () => { try { return localStorage.getItem(LK) !== 'en'; } catch { return true; } };
const tr = (hi, en, h) => hi ? h : en;
const Chips = ({ items, v, set }) => <div className="il-chips2">{items.map((x, k) => <button key={k} type="button" className={k === v ? 'on' : ''} onClick={() => set(k)}>{x}</button>)}</div>;
const Mute = ({ children }) => <p className="il-mute">{children}</p>;

/* ---------- content ---------- */
const P = [
{ id: 'strategy', name: 'Strategy', tag: 'Behavioural',
  story: ['Meera ke e-commerce checkout mein discount ka ek lamba if-else tha: regular, festive sale, bulk order, employee. Har Diwali par kisi ko is function mein haath daalna padta aur kabhi na kabhi bulk ka rule festive se takra jaata. Meera ne har rule ko apni chhoti class bana di, sab ek PricingStrategy interface ke peeche. Ab naya rule matlab nayi class, purana code chhua hi nahi. Checkout ko bas itna pata hai: "mujhe price chahiye".',
          'Meera had a checkout with one long if-else for discounts: regular, festive sale, bulk, employee. Every festival someone edited that function and sooner or later the bulk rule clashed with the festive one. She moved each rule into its own small class behind a PricingStrategy interface. A new rule is now a new class and the old code is untouched. Checkout only knows one thing: give me a price.'],
  intent: ['Define a family of interchangeable algorithms, put each behind one interface and let the caller pick one at run time.', 'Algorithms ka ek parivar banao, har ek ko ek interface ke peeche rakho aur caller ko run time par chunne do.'],
  when: ['Use it when you see a growing if-else or switch on a "type" that selects behaviour, or when the same job has several valid ways (pricing, sorting, routing, retry policy, model choice in an LLM gateway).', 'Jab type par chalne wala badhta if-else ya switch dikhe, ya ek hi kaam ke kai valid tareeke hon (pricing, sorting, routing, retry policy, LLM gateway mein model ka chunav), tab use karo.'],
  dia: `classDiagram
class Checkout{
  -PricingStrategy strategy
  +total(amount)
}
class PricingStrategy{
  <<interface>>
  +price(amount)
}
class RegularPricing
class FestivePricing
class BulkPricing
Checkout --> PricingStrategy : uses
PricingStrategy <|.. RegularPricing
PricingStrategy <|.. FestivePricing
PricingStrategy <|.. BulkPricing`,
  java: `interface PricingStrategy { double price(double amount); }

class RegularPricing implements PricingStrategy {
    public double price(double a) { return a; }
}
class FestivePricing implements PricingStrategy {
    public double price(double a) { return a * 0.80; }   // 20% off
}
class Checkout {
    private final PricingStrategy strategy;
    Checkout(PricingStrategy s) { this.strategy = s; }   // injected
    double total(double amount) { return strategy.price(amount); }
}
// new Checkout(new FestivePricing()).total(1000) -> 800.0`,
  py: `from typing import Protocol

class PricingStrategy(Protocol):
    def price(self, amount: float) -> float: ...

class Regular:
    def price(self, amount): return amount

class Festive:
    def price(self, amount): return amount * 0.80   # 20% off

class Checkout:
    def __init__(self, strategy: PricingStrategy):
        self.strategy = strategy                    # injected
    def total(self, amount): return self.strategy.price(amount)

# Checkout(Festive()).total(1000) -> 800.0
# In Python a plain function or lambda is often enough as a strategy.`,
  pit: [['Two strategies that differ by one line: use a parameter instead.', 'Do strategies jo sirf ek line se alag hon: parameter use karo.'], ['Caller needs to know which strategy fits, so the if-else just moved. Pick the strategy in one place (config or a factory).', 'Caller ko pata hona chahiye kaun si strategy fit hai, matlab if-else bas hil gaya. Strategy ek hi jagah chuno (config ya factory).'], ['Strategies share hidden state and stop being interchangeable.', 'Strategies chhupi state baantti hain aur interchangeable nahi rehtin.']],
  qa: [['Strategy versus State?', 'Both swap an object behind an interface. In Strategy the caller chooses the algorithm and it rarely changes; in State the object changes its own behaviour as it moves through lifecycle states.', 'Strategy vs State?', 'Dono mein interface ke peeche object badalta hai. Strategy mein caller algorithm chunta hai aur wo kam badalta hai; State mein object lifecycle ke saath khud apna behaviour badalta hai.'],
       ['How does it relate to the Open/Closed principle?', 'New behaviour is added by writing a new class, not by editing Checkout, so Checkout is closed for modification and open for extension.', 'Open/Closed principle se kya rishta?', 'Naya behaviour nayi class likhne se aata hai, Checkout edit nahi hota, yaani modification ke liye band aur extension ke liye khula.'],
       ['Where do you see it in system design?', 'Retry and backoff policies, load-balancing algorithms, rate-limit algorithms, cache eviction and model routing in an LLM gateway are all strategies.', 'System design mein kahan dikhta hai?', 'Retry aur backoff policies, load-balancing algorithms, rate-limit algorithms, cache eviction aur LLM gateway ka model routing sab strategies hain.']] },
{ id: 'singleton', name: 'Singleton', tag: 'Creational',
  story: ['Imran ki service mein ek Config object tha. Teen jagah se new Config() hota tha aur har ek ne file alag padhi, to ek hisse mein purani setting chalti rahi. Usne ek hi shared instance banaya. Par ek din load test mein do threads ne ek saath "instance null hai?" dekha, dono ne naya bana liya aur do connection pools khul gaye. Seekh: Singleton ka asli kaam sirf ek instance nahi, thread-safe ek instance hai.',
          'Imran had a Config object created with new Config() in three places, each reading the file separately, so one part kept running on an old setting. He made one shared instance. Then in a load test two threads checked "is instance null?" at the same moment, both created one and two connection pools opened. The lesson: a Singleton is not just one instance, it is one instance that is safe under threads.'],
  intent: ['Guarantee that a class has exactly one instance and give a single access point to it.', 'Gaarantee do ki class ka sirf ek instance ho aur use paane ka ek hi raasta ho.'],
  when: ['Use it for things that are truly one per process: configuration, a connection pool, a registry. In modern code prefer one instance created at start-up and passed in (dependency injection) over a global.', 'Aisi cheezon ke liye jo sach mein process mein ek hi honi chahiye: configuration, connection pool, registry. Aaj ke code mein global ki jagah start-up par ek instance banakar inject karna behtar hai.'],
  dia: `classDiagram
class Config{
  -static Config instance
  -Config()
  +static getInstance() Config
  +get(key) String
}
class ServiceA
class ServiceB
ServiceA --> Config : getInstance()
ServiceB --> Config : getInstance()`,
  java: `// Initialization-on-demand holder: lazy and thread-safe, no locks
public final class Config {
    private Config() { /* load file once */ }

    private static class Holder {
        static final Config INSTANCE = new Config();
    }
    public static Config getInstance() { return Holder.INSTANCE; }
}

// Even simpler and safe against reflection and serialization:
enum AppConfig { INSTANCE; /* fields and methods */ }`,
  py: `import threading

class Config:
    _instance = None
    _lock = threading.Lock()

    def __new__(cls):
        if cls._instance is None:               # fast path
            with cls._lock:
                if cls._instance is None:       # re-check inside the lock
                    cls._instance = super().__new__(cls)
        return cls._instance

# Often simplest in Python: a module is already a singleton.
# config.py  ->  SETTINGS = load_settings()   then  from config import SETTINGS`,
  pit: [['Lazy check-then-create without a lock or holder: two threads create two instances.', 'Lock ya holder ke bina check-then-create: do threads do instance bana dete hain.'], ['Hidden global state makes unit tests depend on each other. Inject it instead.', 'Chhupi global state se unit tests ek dusre par nirbhar ho jaate hain. Inject karo.'], ['"One per process" is not "one per system": with ten pods you have ten singletons. Use a shared store for global uniqueness.', '"Process mein ek" ka matlab "system mein ek" nahi: das pods mein das singletons. Global uniqueness ke liye shared store chahiye.']],
  qa: [['How do you make a Singleton thread-safe in Java?', 'Use the initialization-on-demand holder idiom or an enum. The class loader guarantees the holder is initialised once and safely. Double-checked locking also works but needs a volatile field.', 'Java mein Singleton thread-safe kaise banate hain?', 'Initialization-on-demand holder ya enum use karo. Class loader holder ko ek baar aur surakshit tareeke se initialise karta hai. Double-checked locking bhi chalta hai par volatile field chahiye.'],
       ['Why is Singleton called an anti-pattern by some?', 'It is a global in disguise: hard to mock, hides dependencies and couples tests. The fix is to keep a single instance but pass it through the constructor.', 'Kuch log ise anti-pattern kyun kehte hain?', 'Yeh bhesh badla hua global hai: mock mushkil, dependencies chhupti hain, tests jud jaate hain. Hal: instance ek hi rakho par constructor se pass karo.'],
       ['Singleton in a microservice?', 'It is one per process, not per cluster. For a cluster-wide single owner use leader election or a distributed lock, not a language singleton.', 'Microservice mein Singleton?', 'Yeh process ke hisaab se ek hai, cluster ke nahi. Cluster mein ek malik ke liye leader election ya distributed lock use karo, language singleton nahi.']] },
{ id: 'factory', name: 'Factory (Factory Method)', tag: 'Creational',
  story: ['Kabir ke checkout mein payment ke liye jagah jagah "if type equals UPI, new UpiPayment()" likha tha. Jab netbanking aur wallet aaye, chaar files edit karni padin aur ek jagah wallet bhool gaye. Usne ek PaymentFactory banayi: type do, Payment lo. Baaki code ko sirf Payment interface pata hai. Naya method aaya to factory mein ek line.',
          'Kabir had "if type is UPI, new UpiPayment()" scattered through checkout. When net banking and wallets arrived he edited four files and missed one. He built a PaymentFactory: give a type, get a Payment. The rest of the code knows only the Payment interface. A new method is now one line in the factory.'],
  intent: ['Move object creation into one place that returns an interface, so callers do not depend on concrete classes.', 'Object banane ka kaam ek jagah le jao jo interface lautaye, taaki callers concrete classes par nirbhar na hon.'],
  when: ['Use it when the exact class depends on input, config or environment, or when construction is complex and you want callers to stay simple. Typical: parsers by file type, payment providers, notification channels, database drivers.', 'Jab exact class input, config ya environment par nirbhar ho, ya construction jatil ho aur callers saral rakhne hon. Jaise file type ke parsers, payment providers, notification channels, database drivers.'],
  dia: `classDiagram
class PaymentFactory{
  +create(type) Payment
}
class Payment{
  <<interface>>
  +pay(amount)
}
class UpiPayment
class CardPayment
class NetBankingPayment
class Checkout
Checkout --> PaymentFactory : asks
PaymentFactory ..> Payment : returns
Payment <|.. UpiPayment
Payment <|.. CardPayment
Payment <|.. NetBankingPayment`,
  java: `interface Payment { String pay(double amount); }
class UpiPayment implements Payment { public String pay(double a) { return "UPI " + a; } }
class CardPayment implements Payment { public String pay(double a) { return "Card " + a; } }

class PaymentFactory {
    static Payment create(String type) {
        return switch (type) {
            case "upi"  -> new UpiPayment();
            case "card" -> new CardPayment();
            default -> throw new IllegalArgumentException("Unknown: " + type);
        };
    }
}
// PaymentFactory.create("upi").pay(500);`,
  py: `class UpiPayment:
    def pay(self, amount): return f"UPI {amount}"

class CardPayment:
    def pay(self, amount): return f"Card {amount}"

_REGISTRY = {"upi": UpiPayment, "card": CardPayment}

def create_payment(kind: str):
    try:
        return _REGISTRY[kind]()
    except KeyError:
        raise ValueError(f"Unknown payment type: {kind}")

# create_payment("upi").pay(500)
# A registry dict lets plugins add types without editing the factory.`,
  pit: [['A giant switch in the factory is the old if-else in a new place. Use a registry map so new types register themselves.', 'Factory mein bada switch purana if-else naye ghar mein hai. Registry map use karo taaki naye types khud register hon.'], ['Returning a concrete class instead of the interface defeats the purpose.', 'Interface ki jagah concrete class lautane se maksad khatam ho jaata hai.'], ['Silent default for an unknown type hides bugs. Fail loudly.', 'Anjaan type par chupka default bugs chhupata hai. Zor se fail karo.']],
  qa: [['Simple factory, Factory Method and Abstract Factory: what is the difference?', 'A simple factory is one function with a switch. Factory Method lets subclasses decide which product to create. Abstract Factory creates a whole family of related products.', 'Simple factory, Factory Method aur Abstract Factory mein fark?', 'Simple factory ek function hai jisme switch hota hai. Factory Method mein subclasses tay karti hain kaun sa product banega. Abstract Factory related products ka poora parivar banati hai.'],
       ['Why not just use new?', 'new ties the caller to one concrete class. A factory lets you swap, configure or mock the product and keeps creation rules in one place.', 'Seedha new kyun nahi?', 'new caller ko ek concrete class se bandh deta hai. Factory se product badal, configure ya mock kar sakte ho aur creation rules ek jagah rehte hain.'],
       ['Where do you see it in real frameworks?', 'Connection and driver managers, logging factories, DI containers and message-converter lookups by content type.', 'Asli frameworks mein kahan?', 'Connection aur driver managers, logging factories, DI containers aur content type se message-converter lookup.']] },
{ id: 'abstract-factory', name: 'Abstract Factory', tag: 'Creational',
  story: ['Neha ki team ek product ko AWS par chalati thi aur ek client ke liye GCP par bhi. Code mein S3 ka storage aur GCP ka queue mil gaya, kyunki kisi ne ek factory se storage aur doosri se queue le liya. Chalta nahi tha. Neha ne CloudFactory banayi jo storage aur queue dono ek hi cloud ke deti hai. Ek jagah cloud chuno, poora set apne aap mel khata hai.',
          'Neha\'s team ran one product on AWS and for one client on GCP. The code ended up with S3 storage and a GCP queue because someone took storage from one factory and the queue from another. It could not work. She built a CloudFactory that gives storage and queue from the same cloud. Choose the cloud in one place and the whole set matches.'],
  intent: ['Provide an interface for creating families of related objects without naming their concrete classes, and guarantee the objects in a family belong together.', 'Related objects ke parivar banane ka interface do, concrete classes ke naam liye bina, aur gaarantee do ki parivar ke objects saath mein chalte hain.'],
  when: ['Use it when you have several products that must be used together and you have more than one family: cloud providers, UI themes per platform, test doubles versus real adapters, database dialects.', 'Jab kai products saath mein use hone chahiye aur aapke paas ek se zyada parivar hon: cloud providers, platform ke UI themes, test doubles bamukabla asli adapters, database dialects.'],
  dia: `classDiagram
class CloudFactory{
  <<interface>>
  +createStorage() Storage
  +createQueue() Queue
}
class AwsFactory
class GcpFactory
class Storage{
  <<interface>>
}
class Queue{
  <<interface>>
}
class S3Storage
class GcsStorage
class SqsQueue
class PubSubQueue
CloudFactory <|.. AwsFactory
CloudFactory <|.. GcpFactory
Storage <|.. S3Storage
Storage <|.. GcsStorage
Queue <|.. SqsQueue
Queue <|.. PubSubQueue
AwsFactory ..> S3Storage
AwsFactory ..> SqsQueue
GcpFactory ..> GcsStorage
GcpFactory ..> PubSubQueue`,
  java: `interface CloudFactory {
    Storage createStorage();
    Queue createQueue();
}
class AwsFactory implements CloudFactory {
    public Storage createStorage() { return new S3Storage(); }
    public Queue createQueue()     { return new SqsQueue(); }
}
class GcpFactory implements CloudFactory {
    public Storage createStorage() { return new GcsStorage(); }
    public Queue createQueue()     { return new PubSubQueue(); }
}

class Uploader {
    Uploader(CloudFactory f) { storage = f.createStorage(); queue = f.createQueue(); }
    // Uploader never names S3 or GCS, so the family always matches.
}`,
  py: `class AwsFactory:
    def create_storage(self): return S3Storage()
    def create_queue(self):   return SqsQueue()

class GcpFactory:
    def create_storage(self): return GcsStorage()
    def create_queue(self):   return PubSubQueue()

FACTORIES = {"aws": AwsFactory, "gcp": GcpFactory}

class Uploader:
    def __init__(self, factory):
        self.storage = factory.create_storage()
        self.queue = factory.create_queue()

# Uploader(FACTORIES[settings.CLOUD]())   <- the only place that picks a cloud`,
  pit: [['Adding a new product type (say a Cache) means changing every factory. It is easy to add families, hard to add products.', 'Naya product type (jaise Cache) jodne par har factory badalni padti hai. Parivar jodna aasan, product jodna mushkil.'], ['Only one family exists and probably ever will: this is over-engineering. Start with a simple factory.', 'Sirf ek parivar hai aur shayad hamesha rahega: over-engineering. Simple factory se shuru karo.'], ['Mixing families by passing a product from one factory into another component.', 'Ek factory ka product doosre component mein dene se parivar mil jaate hain.']],
  qa: [['Abstract Factory versus Factory Method?', 'Factory Method creates one product and uses inheritance. Abstract Factory creates several related products through composition and keeps them consistent.', 'Abstract Factory vs Factory Method?', 'Factory Method ek product banata hai aur inheritance use karta hai. Abstract Factory composition se kai related products banati hai aur unhe mel mein rakhti hai.'],
       ['How would you test code that uses it?', 'Pass a test factory that returns in-memory fakes. The consumer never knows the difference, so tests run without a cloud account.', 'Isse use karne wale code ko test kaise karoge?', 'In-memory fakes lautane wali test factory pass karo. Consumer ko fark nahi padta, isliye tests bina cloud account ke chalte hain.'],
       ['Real example in an AI platform?', 'A ModelProviderFactory returning a matching client, tokenizer and embedder for one vendor, so you never combine one vendor\'s tokenizer with another vendor\'s model.', 'AI platform ka asli udaharan?', 'ModelProviderFactory ek vendor ka client, tokenizer aur embedder saath deti hai, taaki ek vendor ka tokenizer doosre ke model ke saath na mil jaye.']] },
];

const EXISTING = [
  [20, 'Transactional outbox', 'The relay that publishes outbox rows is usually chosen through a Factory (Kafka, SQS or a test publisher).', 'Outbox rows publish karne wala relay aksar Factory se chuna jaata hai (Kafka, SQS ya test publisher).'],
  [22, 'Saga', 'Each saga step and its compensation is a Command, and the orchestrator can pick retry behaviour with a Strategy.', 'Saga ka har step aur uska compensation ek Command hai, aur orchestrator retry behaviour Strategy se chun sakta hai.'],
  [10, 'CQRS', 'Command and query handlers are looked up by type, which is a registry-based Factory.', 'Command aur query handlers type se dhundhe jaate hain, yaani registry wali Factory.'],
  [11, 'Event sourcing', 'Replaying events applies a different handler per event type, a Strategy per event, and events are built by a Factory.', 'Events replay karte waqt har event type ka alag handler lagta hai, yaani har event ki Strategy, aur events Factory se bante hain.'],
];

/* ---------- simulators ---------- */
function StrategySim({ hi }) {
  const [amt, setAmt] = useState(2000), [s, setS] = useState(1);
  const S = [['Regular', a => a, '0%'], ['Festive sale', a => a * 0.8, '20%'], ['Bulk order', a => a >= 5000 ? a * 0.85 : a * 0.95, '5% or 15% above 5,000'], ['Employee', a => a * 0.7, '30%']];
  const out = S[s][1](amt);
  return <div className="il-card"><h3>{tr(hi, 'Swap the pricing strategy', 'Pricing strategy badlo')}</h3>
    <label>{tr(hi, 'Cart amount', 'Cart amount')}: <b>{fmt(amt, 0)}</b><input type="range" min="500" max="10000" step="100" value={amt} onChange={e => setAmt(+e.target.value)} style={{ width: '100%' }} /></label>
    <Chips items={S.map(x => x[0])} v={s} set={setS} />
    <div className="il-kpis"><div><small>{tr(hi, 'Strategy', 'Strategy')}</small><b>{S[s][0]}</b></div><div><small>{tr(hi, 'Rule', 'Niyam')}</small><b>{S[s][2]}</b></div><div><small>{tr(hi, 'Total', 'Total')}</small><b className="good">{fmt(out, 0)}</b></div></div>
    <Mute>{tr(hi, 'Checkout.total() never changed. Only the object behind the interface did.', 'Checkout.total() kabhi nahi badla. Sirf interface ke peeche ka object badla.')}</Mute></div>;
}
function SingletonSim({ hi }) {
  const [safe, setSafe] = useState(false), [step, setStep] = useState(0);
  const unsafe = ['A: instance == null ? yes', 'B: instance == null ? yes', 'A: creates instance #1', 'B: creates instance #2'];
  const guarded = ['A: takes the lock, instance == null ? yes', 'A: creates instance #1, releases lock', 'B: takes the lock, instance == null ? no', 'B: returns instance #1'];
  const L = safe ? guarded : unsafe, made = safe ? Math.min(step, 2) >= 2 ? 1 : 0 : (step >= 3 ? 1 : 0) + (step >= 4 ? 1 : 0);
  return <div className="il-card"><h3>{tr(hi, 'Two threads, one getInstance()', 'Do threads, ek getInstance()')}</h3>
    <Chips items={[tr(hi, 'Unsafe lazy check', 'Unsafe lazy check'), tr(hi, 'Lock or holder', 'Lock ya holder')]} v={safe ? 1 : 0} set={k => { setSafe(k === 1); setStep(0); }} />
    <ol className="il-ul">{L.map((x, i) => <li key={i} className={i < step ? (safe ? 'good' : (i >= 2 ? 'warn' : '')) : 'il-mute'}>{x}</li>)}</ol>
    <button type="button" onClick={() => setStep(s => s >= 4 ? 0 : s + 1)}>{step >= 4 ? tr(hi, 'Reset', 'Reset') : tr(hi, 'Next step', 'Agla step')}</button>
    <div className="il-kpis"><div><small>{tr(hi, 'Instances created', 'Bane instances')}</small><b className={safe || made <= 1 ? 'good' : 'warn'}>{safe ? (step >= 2 ? 1 : 0) : made}</b></div></div>
    <Mute>{safe ? tr(hi, 'The second thread waits, sees the instance and reuses it.', 'Doosra thread ruk kar instance dekhta hai aur wahi use karta hai.') : tr(hi, 'Both threads passed the null check before either created, so two exist: a bug.', 'Dono threads ne null check paas kiya, isliye do ban gaye: bug.')}</Mute></div>;
}
function FactorySim({ hi }) {
  const [t, setT] = useState('upi'); const R = { upi: ['UpiPayment', '0%'], card: ['CardPayment', '2%'], netbanking: ['NetBankingPayment', '1%'] };
  const r = R[t.trim().toLowerCase()];
  return <div className="il-card"><h3>{tr(hi, 'Ask the factory for a payment', 'Factory se payment maango')}</h3>
    <input className="il-search" value={t} onChange={e => setT(e.target.value)} aria-label="payment type" placeholder="upi, card, netbanking" />
    <Mute>{tr(hi, 'Try: upi, card, netbanking, or something unknown like crypto.', 'Try karo: upi, card, netbanking, ya anjaan jaise crypto.')}</Mute>
    {r ? <div className="il-kpis"><div><small>create("{t.trim().toLowerCase()}")</small><b className="good">{r[0]}</b></div><div><small>{tr(hi, 'Fee', 'Fee')}</small><b>{r[1]}</b></div></div>
      : <p className="warn">IllegalArgumentException: Unknown payment type "{t}"</p>}
    <Mute>{tr(hi, 'Callers hold a Payment and never see which class it is. An unknown type fails loudly.', 'Callers Payment rakhte hain, class nahi dekhte. Anjaan type zor se fail hota hai.')}</Mute></div>;
}
function AbstractSim({ hi }) {
  const [c, setC] = useState(0), [mix, setMix] = useState(false);
  const F = [['AwsFactory', 'S3Storage', 'SqsQueue'], ['GcpFactory', 'GcsStorage', 'PubSubQueue']];
  const st = F[c][1], q = mix ? F[1 - c][2] : F[c][2];
  return <div className="il-card"><h3>{tr(hi, 'Pick a family, get a matching set', 'Parivar chuno, mel khata set pao')}</h3>
    <Chips items={['AWS', 'GCP']} v={c} set={setC} />
    <label className="il-tog"><input type="checkbox" checked={mix} onChange={e => setMix(e.target.checked)} /> {tr(hi, 'Take the queue from the other factory (the bug)', 'Queue doosri factory se lo (bug)')}</label>
    <div className="il-kpis"><div><small>Factory</small><b>{F[c][0]}</b></div><div><small>Storage</small><b>{st}</b></div><div><small>Queue</small><b className={mix ? 'warn' : 'good'}>{q}</b></div></div>
    <p className={mix ? 'warn' : 'good'}>{mix ? tr(hi, 'Mismatch: storage and queue belong to different clouds, so the pipeline cannot work.', 'Mismatch: storage aur queue alag clouds ki hain, pipeline nahi chalegi.') : tr(hi, 'Consistent family: everything comes from one factory.', 'Mel khata parivar: sab kuch ek hi factory se.')}</p></div>;
}
const SIMS = { strategy: StrategySim, singleton: SingletonSim, factory: FactorySim, 'abstract-factory': AbstractSim };

const SCEN = [['Discount rules keep growing and every sale edits one big function.', 0], ['Exactly one connection pool must exist per process.', 1], ['The class to create depends on a string in the request, and callers should not care.', 2], ['The product must always get storage and queue from the same cloud.', 3]];
const OPTS = ['Strategy', 'Singleton', 'Factory', 'Abstract Factory'];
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
export default function DesignPatterns() {
  const [hi, setHi] = useState(initHi);
  const set = v => { setHi(v); try { localStorage.setItem(LK, v ? 'hi' : 'en'); } catch { /* ignore */ } };
  const l = hi ? 1 : 0;
  return <div className="il-wrap" lang={hi ? 'hi-Latn' : 'en'}>
    <header className="il-hero"><p className="il-mute">{tr(hi, 'Part 10 · Object-oriented design patterns', 'Part 10 · Object-oriented design patterns')}</p>
      <h1>{tr(hi, 'Strategy, Singleton, Factory and Abstract Factory', 'Strategy, Singleton, Factory aur Abstract Factory')}</h1>
      <p>{tr(hi, 'Four patterns every interview asks about, each with a story, a class diagram, Java and Python code, a live simulator, pitfalls and interview answers.', 'Chaar patterns jo har interview mein poochhe jaate hain: har ek mein kahani, class diagram, Java aur Python code, live simulator, galtiyan aur interview jawab.')}</p>
      <div className="il-tabs" role="group" aria-label="Language"><button type="button" className={!hi ? 'on' : ''} onClick={() => set(false)}>English</button><button type="button" className={hi ? 'on' : ''} onClick={() => set(true)}>Hinglish</button></div>
      <p className="il-mute"><Link to="/patterns">{tr(hi, 'All 47 architecture patterns', 'Saare 47 architecture patterns')}</Link></p></header>
    <nav className="il-toc" aria-label="Contents">{P.map((x, i) => <button key={x.id} type="button" onClick={() => document.getElementById(x.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{i + 1}. {x.name}</button>)}</nav>
    {P.map((p, k) => { const Sim = SIMS[p.id]; return <Sec key={p.id} id={p.id} n={k + 1} title={p.name + ' · ' + p.tag} lead={p.intent[l]}>
      <div className="il-story"><b>{tr(hi, 'Story', 'Kahani')}</b><p>{p.story[1 - l]}</p></div>
      <div className="il-note"><b>{tr(hi, 'When to use it', 'Kab use karein')}:</b> {p.when[l]}</div>
      <Dia id={'dp-' + p.id} code={p.dia} cap={tr(hi, 'Class diagram', 'Class diagram')} />
      <Sim hi={hi} />
      <h4>Java</h4><Code lang="java" c={p.java} />
      <h4>Python</h4><Code lang="python" c={p.py} />
      <h4>{tr(hi, 'Pitfalls', 'Galtiyan')}</h4><ul className="il-ul">{p.pit.map((x, i) => <li key={i}>{x[l]}</li>)}</ul>
      <h4>{tr(hi, 'Interview questions', 'Interview sawal')}</h4>
      {p.qa.map((x, i) => <details key={i} className="il-qa"><summary>{hi ? x[2] : x[0]}</summary><p>{hi ? x[3] : x[1]}</p></details>)}
    </Sec>; })}
    <Sec id="compare" n={5} title={tr(hi, 'Side by side', 'Saath saath')} lead={tr(hi, 'Know the one-line difference and the smell each pattern removes.', 'Har pattern ka ek line ka fark aur wo smell jo wo hatata hai.')}>
      <Table head={[tr(hi, 'Pattern', 'Pattern'), tr(hi, 'Decides', 'Kya tay karta hai'), tr(hi, 'Smell it removes', 'Kaun sa smell hatata hai')]} rows={[
        ['Strategy', tr(hi, 'Which algorithm runs', 'Kaun sa algorithm chale', ), tr(hi, 'Long if-else on a type', 'Type par lamba if-else')],
        ['Singleton', tr(hi, 'How many instances exist', 'Kitne instances hon'), tr(hi, 'Duplicate shared resources', 'Dohre shared resources')],
        ['Factory', tr(hi, 'Which class is created', 'Kaun si class bane'), tr(hi, 'new scattered everywhere', 'Jagah jagah new')],
        ['Abstract Factory', tr(hi, 'Which family is created', 'Kaun sa parivar bane'), tr(hi, 'Mismatched related objects', 'Bemel related objects')]]} />
      <Which hi={hi} />
    </Sec>
    <Sec id="arch" n={6} title={tr(hi, 'The architecture patterns you listed', 'Aapki list ke architecture patterns')} lead={tr(hi, 'Outbox, Saga, CQRS and Event sourcing are already on this site as full pattern pages. Here is how they connect to the four above.', 'Outbox, Saga, CQRS aur Event sourcing is site par pehle se poore pattern pages hain. Yeh unka upar ke chaar se jod hai.')}>
      <ul className="il-ul">{EXISTING.map(e => <li key={e[0]}><Link to={'/patterns/' + e[0]}>{e[1]}</Link>: {hi ? e[3] : e[2]}</li>)}</ul>
    </Sec>
  </div>;
}
