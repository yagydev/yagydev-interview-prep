// Extra concepts, interviewer follow-up chains and related links for the 17 AI Architect lessons.
// Own words, illustrative only. Per lesson: more (current concepts), follow (probe chain), rel (related pages).
// follow rows: [question, answer, hinglish question, hinglish answer]
const L = {
  rag: ['/lab/rag', 'RAG lab'], guard: ['/lab/guardrails', 'Guardrails lab'], mem: ['/lab/memory', 'Memory lab'],
  mcp: ['/lab/mcp', 'MCP lab'], a2a: ['/lab/a2a', 'A2A lab'], multi: ['/lab/multi-agent', 'Multi-agent lab'],
  obs: ['/lab/observability', 'Observability lab'], inf: ['/lab/inference', 'Inference lab'], gw: ['/lab/gateway', 'Gateway lab'],
  appr: ['/lab/approvals', 'Approvals lab'], tool: ['/lab/tool-selection', 'Tool selection lab'], hall: ['/lab/hallucination', 'Hallucination lab'],
  txn: ['/lab/transactions', 'Transactions lab'], bed: ['/lab/bedrock', 'Bedrock lab'], gloss: ['/glossary', 'Glossary'],
  ib: ['/masterclass/interview', 'Interview bank'], pat: ['/patterns', 'Design patterns'], front: ['/lab/frontend', 'Frontend lab']
};
const r = (...k) => k.map(x => L[x]);
export default [
{ // 1 Business goals
  more: [
    ['What is an AI use-case triage?', 'Score each idea on value, data readiness, error tolerance and effort. Ideas with high value and tolerable errors go first. Ideas where one wrong answer is expensive start as assistive tools with a human decision, not as automation.'],
    ['How do I write a success metric a model can miss?', 'State a number, a population and a time window, for example “median review time down 25% on standard cases within 8 weeks without a higher omission rate.” A metric that cannot fail cannot guide a release decision.']
  ],
  follow: [
    ['The pilot looks good. How do you know it is not just novelty?', 'Hold out a comparable group, extend the window beyond the first weeks, and check whether the gain survives once reviewers stop double-checking everything. Compare cost per correct outcome, not speed alone.', 'Pilot achha dikh raha hai. Kaise pata ki sirf novelty nahi hai?', 'Ek comparable group alag rakho, window pehle kuch hafton se lamba karo, aur dekho ki jab reviewers sab kuch double-check karna band kar dein tab bhi fayda bacha rehta hai ya nahi. Sirf speed nahi, sahi outcome ka cost compare karo.'],
    ['Who owns the number after launch?', 'A named product owner owns the business metric and an engineering owner owns the quality gate. Both review a monthly dashboard. Without owners, metrics drift silently.', 'Launch ke baad number ka owner kaun hai?', 'Business metric ka ek naamit product owner aur quality gate ka engineering owner hona chahiye. Dono mahine ka dashboard dekhte hain. Owner ke bina metrics chupchaap drift karte hain.']
  ],
  rel: r('ib', 'gloss')
},
{ // 2 Fundamentals
  more: [
    ['When is a small classifier better than an LLM?', 'When the label set is fixed, volume is high and latency or cost matters. A small trained classifier is cheaper, faster and easier to test. Use the LLM for the long tail the classifier is unsure about.'],
    ['What are structured outputs and why use them?', 'You constrain the model to a schema, such as JSON with named fields. Downstream code can then parse, validate and reject bad output instead of scraping prose. Always validate again in code. A schema reduces format errors but does not make the content true.']
  ],
  follow: [
    ['Why not let the LLM make the whole decision?', 'Because rules need repeatability and an audit trail. The model reads messy input and proposes. Deterministic code decides, and the decision records the rule version.', 'Poora decision LLM se kyun nahi karwate?', 'Kyunki rules ko repeatability aur audit trail chahiye. Model messy input padhta hai aur propose karta hai. Decision deterministic code leta hai, aur record mein rule version rehta hai.'],
    ['How do you pick between two vendors?', 'Run both on the same labelled cases, compare quality by segment, tail latency, data terms and cost at your peak. Choose with a written table, then keep an adapter so you can switch later.', 'Do vendors mein se kaise chunoge?', 'Dono ko same labelled cases par chalao, segment-wise quality, tail latency, data terms aur peak par cost compare karo. Likhi hui table se chuno, aur adapter rakho taaki baad mein badal sako.']
  ],
  rel: r('gw', 'bed', 'gloss')
},
{ // 3 LLM internals
  more: [
    ['What is prompt caching?', 'The provider stores the processed form of a stable prompt prefix, so repeated requests skip recomputing it. Put fixed instructions and reference text first and variable user input last. Any change inside the prefix breaks the cache for what follows.'],
    ['What do reasoning models change?', 'They spend extra hidden tokens thinking before answering. Quality on multi-step problems improves, but latency and cost rise and the thinking budget becomes a tuning knob. Use them for hard planning and verification, not for simple extraction.'],
    ['What is speculative decoding?', 'A small draft model proposes several tokens and the large model verifies them in one pass. When the draft is right, you get several tokens for the price of one large step. Output quality is unchanged because the large model has the final say.']
  ],
  follow: [
    ['Why does the first token feel slow on long prompts?', 'Prefill must process every input token before the first output token appears. Shorten the prompt, cache the stable prefix, or retrieve less. Decode speed is a separate problem.', 'Lambe prompt par pehla token slow kyun lagta hai?', 'Prefill ko pehla output token aane se pehle har input token process karna padta hai. Prompt chhota karo, stable prefix cache karo, ya kam retrieve karo. Decode speed alag masla hai.'],
    ['When would you fine-tune instead of prompt?', 'When behaviour or style must be consistent, prompts are getting huge, and you have good labelled examples. Fine-tuning teaches form and habits. Fresh facts still belong in retrieval.', 'Prompt ki jagah fine-tune kab karoge?', 'Jab behaviour ya style consistent chahiye, prompts bahut bade ho rahe hain, aur achhe labelled examples hain. Fine-tuning form aur aadat sikhata hai. Taaza facts retrieval mein hi rehte hain.']
  ],
  rel: r('inf', 'gloss', 'ib')
},
{ // 4 GenAI system design
  more: [
    ['What is context engineering?', 'Deciding what goes into the window for each call: instructions, retrieved evidence, tool results, memory and examples, each with a token budget and an owner. Most quality problems are context problems, not model problems.'],
    ['What is a model router?', 'A small layer that sends each request to a cheap or strong model based on task type, risk or a confidence signal. Log the route and outcome so you can tighten the rules from real data.']
  ],
  follow: [
    ['Where do you put streaming in the design?', 'The gateway streams tokens to the client over server-sent events or websockets, while the full response is still checked against policy. Decide up front whether output is released before or after checks.', 'Design mein streaming kahan rakhoge?', 'Gateway tokens ko client tak server-sent events ya websockets se stream karta hai, aur poora response policy ke against check hota rehta hai. Pehle hi tay karo ki output checks se pehle release hoga ya baad mein.'],
    ['How do you version prompts?', 'Store them as files with ids and versions, tie each version to an evaluation run, and log the version on every request. A rollback is then a config change.', 'Prompts ka version kaise rakhoge?', 'Unhe id aur version ke saath files mein rakho, har version ko ek evaluation run se jodo, aur har request par version log karo. Tab rollback sirf config change hai.']
  ],
  rel: r('gw', 'inf', 'pat')
},
{ // 5 RAG
  more: [
    ['What is hybrid search and why use it?', 'Combine keyword search, which is precise for codes and names, with vector search, which handles paraphrase. Merge the rankings, for example with reciprocal rank fusion, then rerank the top results. Each method covers the other’s blind spots.'],
    ['What is contextual retrieval?', 'Before indexing, attach a short summary of where each chunk sits in its document, such as the policy title and section. The chunk then keeps its meaning when retrieved alone. It costs more at ingestion but cuts lost-context misses.'],
    ['When does GraphRAG help?', 'When answers depend on relationships across many documents, such as which entities connect to which, or on summarising themes across a corpus. For simple lookup questions, plain retrieval is cheaper and just as good.']
  ],
  follow: [
    ['Retrieval returns the right passage but the answer is wrong. What next?', 'Check whether the passage was actually in the final prompt, then whether the model used it. Look for truncation, bad ordering or conflicting passages. Separate retrieval metrics from generation metrics before changing anything.', 'Retrieval sahi passage deta hai par answer galat hai. Ab kya?', 'Dekho ki passage final prompt mein tha ya nahi, phir model ne use kiya ya nahi. Truncation, galat ordering ya conflicting passages dhundo. Kuch badalne se pehle retrieval aur generation ke metrics alag karo.'],
    ['How do you keep the index fresh?', 'Track document versions, re-embed only changed chunks, delete removed ones, and store the source version in metadata so answers can cite it. Alert when index age exceeds the policy.', 'Index taaza kaise rakhoge?', 'Document versions track karo, sirf badle chunks dobara embed karo, hataaye gaye delete karo, aur metadata mein source version rakho taaki answers cite kar sakein. Index ki umar policy se zyada ho toh alert do.']
  ],
  rel: r('rag', 'hall', 'gloss')
},
{ // 6 Agents
  more: [
    ['What is context rot in long agent runs?', 'As tool outputs and history pile up, the window fills with stale or irrelevant text and the model attends to the wrong parts. Summarise finished steps, drop raw tool dumps, and keep a small state object instead of the whole transcript.'],
    ['When do you need multi-agent instead of one agent?', 'When tasks split into independent parts, need different tools or permissions, or one context would be too large. Otherwise a single agent with good tools is simpler, cheaper and easier to debug. Coordination has a cost.'],
    ['What is A2A and how does it differ from MCP?', 'MCP connects an agent to tools and data it can call. A2A lets one agent delegate a task to another agent that has its own reasoning and may run for a long time. Think tool access versus peer delegation.']
  ],
  follow: [
    ['How do you stop an agent from looping forever?', 'Set a step limit, a token and cost budget, and a timeout. Detect repeated identical calls and stop. On limit, hand off to a person with the trace attached.', 'Agent ko hamesha loop mein jaane se kaise rokoge?', 'Step limit, token aur cost budget, aur timeout lagao. Baar-baar same calls detect karke rok do. Limit par trace ke saath insaan ko hand off karo.'],
    ['How do you pick which tools an agent sees?', 'Expose few, narrowly named tools with clear descriptions and typed arguments. Load the relevant subset per task. Too many similar tools make selection errors rise.', 'Agent ko kaun se tools dikhaoge?', 'Kam, saaf naam wale tools do, jinke descriptions saaf aur arguments typed hon. Har task ke liye relevant subset load karo. Bahut saare milte-julte tools se selection errors badhte hain.']
  ],
  rel: r('mcp', 'a2a', 'multi', 'mem', 'tool')
},
{ // 7 Integration
  more: [
    ['What is the outbox pattern and why does an AI call need it?', 'You write the business change and the intent to call the model in one database transaction, and a worker sends it afterwards. A crash cannot lose the intent or send it twice without a recorded key.'],
    ['How do you make retries safe?', 'Give every request an idempotency key. The server stores the first result for that key and returns it on repeats. Retry only transient errors, with backoff and jitter, and cap total attempts.']
  ],
  follow: [
    ['The model call times out after the payment was taken. What happens?', 'The saga records the payment as done, the order moves to a pending state and a retry or compensation runs. The user sees a clear status, never a silent loss.', 'Payment hone ke baad model call timeout ho gayi. Kya hota hai?', 'Saga payment ko done record karta hai, order pending state mein jaata hai aur retry ya compensation chalta hai. User ko saaf status dikhta hai, kuch chupchaap gaayab nahi hota.'],
    ['How do you show a half-finished answer?', 'Stream with a visible “still working” state, let the user stop it, and mark incomplete output as such. Never present a cut-off answer as final.', 'Aadha-adhura answer kaise dikhaoge?', 'Dikhne wali “abhi kaam chal raha hai” state ke saath stream karo, user ko rokne do, aur incomplete output ko incomplete mark karo. Kata hua answer final jaisa kabhi mat dikhao.']
  ],
  rel: r('txn', 'front', 'pat')
},
{ // 8 Security
  more: [
    ['What is the lethal trifecta?', 'An agent that reads untrusted content, can reach private data and can send data outward can be tricked into leaking. Remove or isolate one leg: strip outbound channels, split the agent, or require approval before any send.'],
    ['What are least-privilege tool credentials?', 'Each tool call runs with the end user’s own scoped, short-lived token, not a shared service account. The model can then never do more than the user could. Log which identity each call used.'],
    ['What does an OWASP-style review for LLM apps cover?', 'Prompt injection, insecure output handling, data leakage, excessive agency, supply-chain risk in models and plugins, and denial of wallet through unbounded usage. Use it as a checklist, then add your own abuse cases.']
  ],
  follow: [
    ['Can a guardrail model alone stop injection?', 'No. It lowers the rate but can be bypassed. Layer it with architecture: least privilege, output validation, approval for risky actions and no secrets in the prompt.', 'Kya sirf guardrail model injection rok sakta hai?', 'Nahi. Yeh rate kam karta hai par bypass ho sakta hai. Isse architecture ke saath layer karo: least privilege, output validation, risky actions par approval aur prompt mein koi secret nahi.'],
    ['How do you handle personal data in prompts?', 'Classify it, minimise what is sent, mask where the task allows, use approved regions and providers, and keep retention and deletion rules in the audit design.', 'Prompts mein personal data kaise sambhaloge?', 'Use classify karo, jitna zaroori ho utna hi bhejo, jahan task allow kare mask karo, approved region aur providers use karo, aur retention aur deletion rules audit design mein rakho.']
  ],
  rel: r('guard', 'appr', 'gloss')
},
{ // 9 Evaluation
  more: [
    ['What is a golden set and how big should it be?', 'A curated set of real, labelled cases with expected behaviour, including hard and adversarial ones. Start with 50 to 100 well-chosen cases, grow it from production failures, and version it like code.'],
    ['What are the risks of LLM-as-judge?', 'Judges favour longer answers, their own style and the first option shown. Use a clear rubric, randomise order, compare against human labels on a sample and re-check when the judge model changes.'],
    ['How do you evaluate an agent, not just an answer?', 'Score the trajectory too: right tools, right order, no extra side effects, within budget. Replay recorded tool responses so runs are repeatable, and track task success separately from cost and steps.']
  ],
  follow: [
    ['Offline scores are good, users still complain. Why?', 'The golden set may not match real traffic. Sample production, label the failures, add them to the set and compare segments. Online signals such as edits and retries show gaps offline tests miss.', 'Offline scores achhe hain, phir bhi users shikayat karte hain. Kyun?', 'Ho sakta hai golden set real traffic se match na kare. Production se sample lo, failures label karo, set mein jodo aur segments compare karo. Edits aur retries jaise online signals woh gaps dikhate hain jo offline tests miss karte hain.'],
    ['What blocks a release?', 'A drop beyond the agreed margin on safety, groundedness or a critical segment, even if the average rises. Averages can hide a segment that got worse.', 'Release kab rokoge?', 'Safety, groundedness ya kisi critical segment par tay margin se zyada giravat, chahe average badh jaaye. Average us segment ko chhupa sakta hai jo kharab hua.']
  ],
  rel: r('hall', 'obs', 'rag')
},
{ // 10 Scale and cost
  more: [
    ['What are the main levers on inference cost?', 'Route easy work to smaller models, cache stable prefixes and repeated answers, shorten prompts, cap output length, batch offline work and avoid calls a rule could answer. Measure cost per successful task, not per token.'],
    ['What is continuous batching?', 'The server adds new requests to a running batch as others finish instead of waiting for a whole batch to complete. GPU use rises and queue waits fall, which helps throughput under mixed lengths.'],
    ['What is denial of wallet?', 'An attacker or a bug drives unbounded model usage and the bill. Defend with per-user quotas, budgets, max tokens, timeouts and alerts on spend rate.']
  ],
  follow: [
    ['Traffic spikes 10× at noon. What do you do?', 'Queue and shed low-priority work, rate limit per tenant, scale warm capacity ahead of the known pattern and fall back to a smaller model for non-critical requests. Protect the critical path first.', 'Dopahar mein traffic 10× ho jaata hai. Kya karoge?', 'Kam priority ka kaam queue ya shed karo, har tenant par rate limit lagao, jaane-pehchaane pattern ke hisaab se warm capacity pehle badhao aur non-critical requests ko chhote model par fallback karo. Pehle critical path bachao.'],
    ['Is semantic caching safe?', 'Only where similar questions truly share the same answer and the same access rights. Key the cache by tenant and permissions, and expire it when source data changes.', 'Kya semantic caching safe hai?', 'Sirf wahan jahan milte-julte sawaalon ka answer aur access rights sach mein same hon. Cache ko tenant aur permissions se key karo, aur source data badle toh expire karo.']
  ],
  rel: r('inf', 'gw', 'obs')
},
{ // 11 Cloud
  more: [
    ['Managed model service or self-hosted?', 'A managed service gives fast start, scaling and built-in controls, but less control over versions and a per-token price. Self-hosting gives control and possibly lower cost at steady high volume, but you carry GPUs, upgrades and on-call. Decide with data rules and utilisation, not taste.'],
    ['What does multi-region mean for an AI system?', 'Models, indexes, secrets and state each need a failover story. Check that your model is available in the standby region, replicate the index, and test the switch. Data residency rules may forbid some failover paths.']
  ],
  follow: [
    ['What belongs in a private network path?', 'Calls to model endpoints and data stores for restricted data should go through private endpoints with no public route. Log egress and block everything else by default.', 'Private network path mein kya hona chahiye?', 'Restricted data wale model endpoints aur data stores ke calls private endpoints se jaane chahiye, bina public route ke. Egress log karo aur baaki sab default mein block karo.'],
    ['How do you pick RPO and RTO for the index?', 'The index can be rebuilt from source, so RPO is how stale it may be and RTO is how long you can run without it or on a degraded path. Price the rebuild time against the business tolerance.', 'Index ke liye RPO aur RTO kaise chunoge?', 'Index source se dobara ban sakta hai, toh RPO yeh hai ki woh kitna purana ho sakta hai aur RTO yeh ki uske bina ya degraded path par kitni der chal sakte ho. Rebuild time ko business tolerance se tolo.']
  ],
  rel: r('bed', 'gw', 'obs')
},
{ // 12 Design scenarios
  more: [
    ['What is a good clarifying question in a design round?', 'Ask what changes the design: users and volume, data sensitivity, cost of a wrong answer, latency target and what must stay deterministic. Skip questions whose answer would not change your design.'],
    ['How do I present trade-offs?', 'Name the options, the criteria, a recommendation and what would make you change it. For example: “I choose X because of Y. If volume grows ten times, I revisit Z.”']
  ],
  follow: [
    ['The interviewer doubles the scale. What changes first?', 'Find the bottleneck by measurement: usually retrieval fan-out, model capacity or the database. Then add caching, async paths, sharding or a smaller model there, and say what you would monitor.', 'Interviewer scale double kar deta hai. Pehle kya badlega?', 'Bottleneck measurement se dhundo: aam taur par retrieval fan-out, model capacity ya database. Phir wahin caching, async paths, sharding ya chhota model lagao, aur bolo ki kya monitor karoge.'],
    ['What would you cut for a two-week MVP?', 'Keep one narrow flow with retrieval, citations, a basic evaluation set and an audit log. Cut multi-agent, fancy routing and broad integrations. Say what risk each cut leaves.', 'Do hafte ke MVP ke liye kya kaatoge?', 'Ek narrow flow rakho jisme retrieval, citations, basic evaluation set aur audit log ho. Multi-agent, fancy routing aur broad integrations kaato. Har kat se kaunsa risk bacha, woh bolo.']
  ],
  rel: r('ib', 'pat', 'rag')
},
{ // 13 ADRs
  more: [
    ['What makes an architecture decision record useful?', 'A short note with context, options considered, the decision, consequences and a review trigger. Readers later learn why, not just what, and know when to revisit it.'],
    ['What is a fitness function?', 'An automated check that guards an architectural property, such as a latency budget, a rule that no service calls a model directly or a limit on dependency count. It turns a principle into a failing build.']
  ],
  follow: [
    ['How do you disagree with a decision already made?', 'Bring evidence, propose an experiment or a reversible step and write the alternative as an ADR. Disagree in the record, then commit to the outcome.', 'Pehle se liye gaye decision se kaise asehmat hoge?', 'Evidence lao, ek experiment ya reversible step propose karo aur alternative ko ADR mein likho. Record mein asehmat ho, phir outcome ke liye commit karo.'],
    ['When do you revisit a decision?', 'When an assumption in the ADR breaks: volume, price, a new model or a compliance change. List those triggers in the record so reviews are scheduled by evidence.', 'Decision ko dobara kab dekhte ho?', 'Jab ADR ki koi assumption toot jaaye: volume, price, naya model ya compliance change. Un triggers ko record mein likho taaki reviews evidence se tay hon.']
  ],
  rel: r('ib', 'pat')
},
{ // 14 Interview practice
  more: [
    ['What structure works for a 45-minute design interview?', 'Spend about 5 minutes on requirements, 10 on a high-level design, 15 on one or two deep dives, 10 on failure, security and cost, and the rest on questions. Say the plan out loud so the interviewer can steer you.'],
    ['How do I handle a question I do not know?', 'Say what you know, name the gap, reason from first principles and give how you would verify. A clear reasoning path beats a confident guess.']
  ],
  follow: [
    ['How do you practise alone?', 'Answer aloud against a timer, record yourself, compare with the reference answer and write the one thing you missed. Repeat the same question a week later.', 'Akele practice kaise karte ho?', 'Timer ke saath zor se bolo, apni recording lo, reference answer se compare karo aur woh ek cheez likho jo chhoot gayi. Wahi sawaal ek hafte baad dobara karo.'],
    ['What do strong candidates do differently?', 'They quantify, name trade-offs, mention failure modes without being asked and tie decisions to a business outcome.', 'Strong candidates alag kya karte hain?', 'Woh numbers dete hain, trade-offs batate hain, bina pooche failure modes bolte hain aur decisions ko business outcome se jodte hain.']
  ],
  rel: r('ib', 'gloss')
},
{ // 15 Banking capstone
  more: [
    ['Why keep the decision outside the model in a regulated flow?', 'A regulator needs a reproducible, explainable decision. A versioned rule or reviewer decision can be replayed. A model output cannot be reproduced exactly, so it supports the decision but does not make it.'],
    ['What goes in an audit record for an AI-assisted decision?', 'Who asked, which inputs and source versions, the prompt and model version, the output, any rule applied, the human action and a timestamp. Store it immutably with access controls.']
  ],
  follow: [
    ['How do you handle a customer asking why a claim was flagged?', 'Show the evidence passages, the rule that applied and the reviewer’s decision. Avoid exposing internal prompts or other customers’ data.', 'Customer poochhe ki claim kyun flag hua toh?', 'Evidence passages, lagu hua rule aur reviewer ka decision dikhao. Internal prompts ya doosre customers ka data expose mat karo.'],
    ['What would you monitor in production here?', 'Omission and false-flag rates by segment, reviewer override rate, latency, cost per case, retrieval freshness and drift in document types.', 'Production mein yahan kya monitor karoge?', 'Segment-wise omission aur false-flag rates, reviewer override rate, latency, cost per case, retrieval freshness aur document types mein drift.']
  ],
  rel: r('appr', 'guard', 'obs')
},
{ // 16 Learning plan
  more: [
    ['What should a portfolio project show?', 'A narrow problem, a measured baseline, a working slice with evaluation, one failure you found and fixed and a short write-up of trade-offs. Depth in one project beats breadth across five.'],
    ['How do I keep up with fast-moving tools?', 'Learn the stable ideas first: retrieval, evaluation, security, cost and integration patterns. Treat each new framework as one way to apply them, and rebuild a small example before adopting it.']
  ],
  follow: [
    ['What is the first project to build?', 'A permission-aware document assistant with citations and a small evaluation set. It touches retrieval, security, evaluation and cost in one slice.', 'Pehla project kaunsa banaoge?', 'Citations aur chhote evaluation set ke saath ek permission-aware document assistant. Ek hi slice mein retrieval, security, evaluation aur cost sab aa jaate hain.'],
    ['How do you show depth in an interview?', 'Walk through one real failure: what you measured, what you changed and what improved. Specifics prove experience.', 'Interview mein depth kaise dikhaoge?', 'Ek asli failure ka walkthrough do: kya measure kiya, kya badla aur kya sudhra. Specifics experience sabit karte hain.']
  ],
  rel: r('ib', 'gloss', 'rag')
},
{ // 17 Readiness
  more: [
    ['How do I find my weakest area?', 'Mark each readiness item honestly, then pick the lowest two domains. Practise those with timed answers before touching strong areas.'],
    ['What does done look like?', 'You can draw the reference architecture from memory, state one metric per layer, name the top three risks with mitigations and justify every major choice with a trade-off.']
  ],
  follow: [
    ['One week left. How do you spend it?', 'Two days on weak areas, two on full mock designs, one on security and cost questions, one on your project stories and one resting. Do not learn new frameworks now.', 'Ek hafta bacha hai. Kaise bitaoge?', 'Do din weak areas par, do din poore mock designs par, ek din security aur cost sawaalon par, ek din apni project stories par aur ek din aaram. Abhi naye frameworks mat seekho.'],
    ['What is the last thing to check before the interview?', 'Your opening: a two-minute summary of your experience and one number-backed result. A strong start sets the tone.', 'Interview se pehle aakhri cheez kya check karoge?', 'Apna opening: do minute mein experience ka saar aur ek number-backed result. Mazboot shuruaat tone set karti hai.']
  ],
  rel: r('ib', 'gloss')
}
];
