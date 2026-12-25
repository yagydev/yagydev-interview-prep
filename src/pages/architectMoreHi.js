// Hinglish (Roman script) versions of the "More concepts" notes, in the same order as architectMore.js.
export default [
[
['AI use-case triage kya hota hai?', 'Har idea ko value, data readiness, error tolerance aur effort par score karo. Jin ideas mein value zyada aur galti sahne layak hai woh pehle jaate hain. Jahan ek galat answer bhi mehenga padta hai, wahan automation nahi, insaan ke decision wala assistive tool pehle banao.'],
['Aisa success metric kaise likhein jo fail bhi ho sake?', 'Number, population aur time window likho, jaise “standard cases par median review time 8 hafte mein 25% kam, omission rate badhe bina.” Jo metric fail nahi ho sakta woh release decision mein madad nahi karta.']
],[
['Kab chhota classifier LLM se behtar hai?', 'Jab labels fixed hon, volume zyada ho aur latency ya cost matter karta ho. Chhota trained classifier sasta, tez aur test karne mein aasan hai. LLM ko un long-tail cases ke liye rakho jahan classifier unsure hai.'],
['Structured outputs kya hain aur kyun use karein?', 'Model ko schema mein bandhte ho, jaise named fields wala JSON. Downstream code phir prose scrape karne ki jagah parse, validate aur reject kar sakta hai. Code mein dobara validate zaroor karo. Schema format ki galtiyan kam karta hai, content ko sach nahi banata.']
],[
['Prompt caching kya hai?', 'Provider stable prompt prefix ka processed roop store kar leta hai, toh repeat requests ko usse dobara compute nahi karna padta. Fixed instructions aur reference text pehle rakho, badalne wala user input aakhir mein. Prefix ke andar kuch badla toh uske baad ka cache toot jaata hai.'],
['Reasoning models kya badalte hain?', 'Yeh jawab dene se pehle chhupe hue extra tokens mein sochte hain. Multi-step problems par quality badhti hai, par latency aur cost bhi badhte hain, aur thinking budget ek tuning knob ban jaata hai. Hard planning aur verification ke liye use karo, simple extraction ke liye nahi.'],
['Speculative decoding kya hai?', 'Ek chhota draft model kuch tokens propose karta hai aur bada model unhe ek pass mein verify karta hai. Draft sahi ho toh ek bade step ki keemat mein kai tokens mil jaate hain. Output quality wahi rehti hai kyunki aakhri faisla bade model ka hota hai.']
],[
['Context engineering kya hai?', 'Har call mein tay karna ki window mein kya jaayega: instructions, retrieved evidence, tool results, memory aur examples, har ek ka token budget aur owner ke saath. Zyadatar quality problems context ki hoti hain, model ki nahi.'],
['Model router kya hai?', 'Ek chhoti layer jo task type, risk ya confidence signal ke hisaab se request ko sasta ya strong model bhejti hai. Route aur outcome log karo taaki real data se rules kasoge.']
],[
['Hybrid search kya hai aur kyun?', 'Keyword search, jo codes aur names ke liye precise hai, ko vector search ke saath milao, jo paraphrase sambhalta hai. Rankings merge karo, jaise reciprocal rank fusion se, phir top results rerank karo. Har method doosre ka blind spot dhak deta hai.'],
['Contextual retrieval kya hai?', 'Indexing se pehle har chunk ke saath ek chhota summary jodo ki woh document mein kahan baitha hai, jaise policy title aur section. Chunk akela retrieve hone par bhi apna matlab rakhta hai. Ingestion mahenga hota hai par lost-context misses kam hote hain.'],
['GraphRAG kab kaam aata hai?', 'Jab answer kai documents ke beech ke relationships par depend kare, jaise kaun si entity kisse judi hai, ya poore corpus ke themes ka summary chahiye. Simple lookup sawaalon ke liye plain retrieval sasta aur utna hi achha hai.']
],[
['Lambe agent runs mein context rot kya hai?', 'Jaise tool outputs aur history jamte jaate hain, window purane ya irrelevant text se bhar jaati hai aur model galat hisson par dhyan deta hai. Poore hue steps ka summary banao, raw tool dumps hatao, aur poore transcript ki jagah ek chhota state object rakho.'],
['Ek agent ki jagah multi-agent kab chahiye?', 'Jab task independent hisson mein bante hon, alag tools ya permissions chahiye hon, ya ek context bahut bada ho jaaye. Warna achhe tools wala single agent simple, sasta aur debug karne mein aasan hai. Coordination ki keemat hoti hai.'],
['A2A kya hai aur MCP se kaise alag hai?', 'MCP agent ko tools aur data se jodta hai jinhe woh call kar sakta hai. A2A ek agent ko doosre agent ko task delegate karne deta hai jiska apna reasoning hota hai aur jo der tak chal sakta hai. Socho: tool access versus peer delegation.']
],[
['Outbox pattern kya hai aur AI call ko iski zaroorat kyun?', 'Business change aur model call ka intent ek hi database transaction mein likhte ho, aur ek worker baad mein bhejta hai. Crash hone par intent kho nahi sakta, aur recorded key ke bina do baar nahi jaata.'],
['Retries safe kaise banate ho?', 'Har request ko idempotency key do. Server us key ka pehla result store karke repeat par wahi lautata hai. Sirf transient errors retry karo, backoff aur jitter ke saath, aur total attempts par cap lagao.']
],[
['Lethal trifecta kya hai?', 'Jo agent untrusted content padhta hai, private data tak pahunch sakta hai aur data bahar bhej sakta hai, use trick karke leak karwaya ja sakta hai. Teeno mein se ek hatao ya alag karo: outbound channels hatao, agent ko baanto, ya har send se pehle approval maango.'],
['Least-privilege tool credentials kya hain?', 'Har tool call end user ke apne scoped, short-lived token se chalta hai, shared service account se nahi. Tab model user se zyada kabhi nahi kar sakta. Log karo ki har call mein kaunsi identity use hui.'],
['LLM apps ke liye OWASP-style review mein kya aata hai?', 'Prompt injection, insecure output handling, data leakage, excessive agency, models aur plugins ka supply-chain risk, aur unbounded usage se denial of wallet. Ise checklist ki tarah use karo, phir apne abuse cases jodo.']
],[
['Golden set kya hai aur kitna bada ho?', 'Real, labelled cases ka chuna hua set jisme expected behaviour ho, hard aur adversarial cases bhi. 50 se 100 achhe chune cases se shuru karo, production failures se badhao, aur code ki tarah version karo.'],
['LLM-as-judge ke risks kya hain?', 'Judges lambe answers, apni hi style aur pehle dikhaye gaye option ko pasand karte hain. Saaf rubric rakho, order randomise karo, ek sample par human labels se compare karo, aur judge model badle toh dobara check karo.'],
['Sirf answer nahi, agent ko kaise evaluate karein?', 'Trajectory bhi score karo: sahi tools, sahi order, extra side effects nahi, budget ke andar. Recorded tool responses replay karo taaki runs repeatable hon, aur task success ko cost aur steps se alag track karo.']
],[
['Inference cost ke main levers kya hain?', 'Aasan kaam chhote models ko bhejo, stable prefixes aur repeated answers cache karo, prompts chhote karo, output length cap karo, offline kaam batch karo, aur woh calls bachao jo ek rule se ho sakti hain. Cost per successful task naapo, per token nahi.'],
['Continuous batching kya hai?', 'Server chalte batch mein naye requests jodta hai jaise doosre khatam hote hain, poora batch khatam hone ka intezaar nahi karta. GPU use badhta hai aur queue wait kam hota hai, mixed lengths mein throughput behtar hota hai.'],
['Denial of wallet kya hai?', 'Koi attacker ya bug unbounded model usage chalata hai aur bill badhta hai. Bachav: per-user quotas, budgets, max tokens, timeouts aur spend rate par alerts.']
],[
['Managed model service ya self-hosted?', 'Managed service mein jaldi shuru, scaling aur built-in controls milte hain, par versions par kam control aur per-token price. Self-hosting mein control aur steady high volume par shayad kam cost, par GPUs, upgrades aur on-call tumhare. Data rules aur utilisation se tay karo, pasand se nahi.'],
['AI system ke liye multi-region ka matlab kya hai?', 'Models, indexes, secrets aur state, sabki failover kahani chahiye. Check karo ki standby region mein model available hai, index replicate karo, aur switch test karo. Data residency rules kuch failover paths mana kar sakte hain.']
],[
['Design round mein achha clarifying question kaunsa hai?', 'Wohi pucho jo design badalta hai: users aur volume, data sensitivity, galat answer ki keemat, latency target aur kya deterministic rehna chahiye. Aise sawaal chhodo jinka jawab tumhara design nahi badlega.'],
['Trade-offs kaise present karein?', 'Options, criteria, recommendation aur woh baat batao jisse tum faisla badloge. Jaise: “Main X chunta hoon kyunki Y. Volume das guna hua toh Z dobara dekhunga.”']
],[
['Architecture decision record kab kaam ka hota hai?', 'Chhota note jisme context, dekhe gaye options, decision, consequences aur review trigger ho. Baad mein padhne wale ko pata chalta hai kyun, sirf kya nahi, aur kab dobara dekhna hai.'],
['Fitness function kya hai?', 'Ek automated check jo architectural property ki raksha karta hai, jaise latency budget, ya yeh rule ki koi service seedha model call nahi karegi, ya dependency count ki limit. Yeh principle ko failing build bana deta hai.']
],[
['45 minute ke design interview ka structure kya ho?', 'Lagbhag 5 minute requirements, 10 high-level design, 15 ek ya do deep dives, 10 failure, security aur cost, aur baaki sawaalon ke liye. Plan zor se bolo taaki interviewer tumhe steer kar sake.'],
['Jo sawaal nahi aata uska kya karein?', 'Jo jaante ho woh batao, gap ka naam lo, first principles se reason karo aur batao ki verify kaise karoge. Saaf reasoning path confident guess se behtar hai.']
],[
['Regulated flow mein decision model ke bahar kyun rakhein?', 'Regulator ko reproducible aur explainable decision chahiye. Versioned rule ya reviewer ka decision replay ho sakta hai. Model output bilkul waisa dobara nahi aata, toh woh decision ko support karta hai, leta nahi.'],
['AI-assisted decision ke audit record mein kya jaata hai?', 'Kisne pucha, kaun se inputs aur source versions, prompt aur model version, output, lagu rule, human action aur timestamp. Ise immutably store karo access controls ke saath.']
],[
['Portfolio project mein kya dikhna chahiye?', 'Ek narrow problem, measured baseline, evaluation ke saath ek working slice, ek failure jo mila aur theek hua, aur trade-offs ka chhota write-up. Ek project mein gehrai paanch mein failav se behtar hai.'],
['Tezi se badalte tools ke saath kaise chalein?', 'Pehle stable ideas seekho: retrieval, evaluation, security, cost aur integration patterns. Har naye framework ko inhe lagane ka ek tareeka maano, aur apnane se pehle ek chhota example dobara banao.']
],[
['Apna sabse kamzor area kaise dhundhein?', 'Har readiness item imaandari se mark karo, phir sabse kam wale do domains chuno. Strong areas se pehle inhe timed answers ke saath practise karo.'],
['Done kaisa dikhta hai?', 'Tum reference architecture yaad se bana sakte ho, har layer ka ek metric bol sakte ho, top teen risks mitigations ke saath bata sakte ho, aur har bade choice ko trade-off se justify kar sakte ho.']
]
];
