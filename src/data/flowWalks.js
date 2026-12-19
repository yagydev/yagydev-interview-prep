// Architect flow walkthroughs per lab section: 4 steps and one design call, in English and Hinglish
export const WALKS = {
 "gateway": {
  "story": {
   "en": {
    "steps": [
     "Each team (Copilot, Fraud, Compliance, Document) writes its own adapter, keys, retries and metrics for every model provider.",
     "A provider outage, a price change or a new model then means editing four codebases and re-testing four times.",
     "Nobody can answer \"which team spent what, on which model, with which data?\" because the evidence is scattered.",
     "The fix is one governed front door: apps speak one contract, the gateway owns providers, policy, routing, budget and telemetry."
    ],
    "call": "Pull cross-cutting concerns (security, cost, resilience, observability) out of the apps and into one platform layer, but keep business logic in the apps."
   },
   "hi": {
    "steps": [
     "Har team (Copilot, Fraud, Compliance, Document) har model provider ke liye apna adapter, keys, retries aur metrics khud likhti hai.",
     "Provider outage, price badlaav ya naya model aane par chaar codebases badalni aur chaar baar test karni padti hain.",
     "\"Kis team ne kis model par, kaun sa data bhejkar kitna kharch kiya?\" ka jawab koi nahi de paata kyunki saboot bikhra hua hai.",
     "Hal hai ek governed front door: apps ek contract bolte hain, gateway providers, policy, routing, budget aur telemetry sambhalta hai."
    ],
    "call": "Cross-cutting concerns (security, cost, resilience, observability) ko apps se nikaal kar ek platform layer mein rakho, par business logic apps mein hi rehne do."
   }
  },
  "who": {
   "en": {
    "steps": [
     "A request enters the AI host (orchestrator). The host decides whether it needs a model call, a tool call, or a normal API call.",
     "Model calls go to the LLM gateway: it governs prompts, models, tokens, cost and provider choice.",
     "Tool calls go to the MCP gateway: it governs which tools exist, who may call them and with what scope.",
     "Plain business APIs stay behind the ordinary API gateway: auth, rate limits, routing of REST traffic."
    ],
    "call": "Three gateways, three jobs. Merging them into one box is how policy for tokens ends up tangled with policy for tools."
   },
   "hi": {
    "steps": [
     "Request AI host (orchestrator) mein aati hai. Host tay karta hai ki model call chahiye, tool call chahiye ya normal API call.",
     "Model calls LLM gateway ko jaati hain: wo prompts, models, tokens, cost aur provider choice govern karta hai.",
     "Tool calls MCP gateway ko jaati hain: wo tay karta hai ki kaun se tools hain, kaun call kar sakta hai aur kis scope ke saath.",
     "Saadi business APIs normal API gateway ke peeche rehti hain: auth, rate limits, REST traffic ki routing."
    ],
    "call": "Teen gateways, teen kaam. Teeno ko ek dibbe mein milane se tokens ki policy aur tools ki policy uljh jaati hai."
   }
  },
  "req": {
   "en": {
    "steps": [
     "Start from the business promises: which workloads, which data classes, which regions, which latency and availability targets.",
     "Turn each promise into a testable requirement (for example \"restricted data never leaves the private endpoint\").",
     "Separate functional needs (unified API, routing, fallback) from quality needs (SLOs, cost caps, audit).",
     "Tick the must-haves in the workshop and keep the list as the acceptance checklist for the design."
    ],
    "call": "Requirements that cannot be tested at the gateway (for example \"be accurate\") belong to evaluation, not to the gateway contract."
   },
   "hi": {
    "steps": [
     "Business ke vaadon se shuru karo: kaun se workloads, kaun si data classes, kaun se regions, kaun se latency aur availability targets.",
     "Har vaade ko testable requirement banao (jaise \"restricted data private endpoint se bahar nahi jaayega\").",
     "Functional needs (unified API, routing, fallback) ko quality needs (SLOs, cost caps, audit) se alag rakho.",
     "Workshop mein must-haves tick karo aur list ko design ki acceptance checklist banao."
    ],
    "call": "Jo requirement gateway par test nahi ho sakti (jaise \"accurate raho\") wo evaluation ka hissa hai, gateway contract ka nahi."
   }
  },
  "hld": {
   "en": {
    "steps": [
     "Start at React. Meera clicks “Summarise dispute”. The web firewall screens the incoming traffic, the load balancer picks a healthy instance and the API gateway forwards the request. The AI host collects the case notes Meera can access and asks for a summary.",
     "Follow the solid arrows inside the data plane. Identity checks establish which employee and application are calling. Classification detects customer identifiers and marks the case confidential. Being allowed to read a case does not give Meera permission to send it to every model.",
     "At the quota box, Redis tracks fast counters across all five apps. The gateway reserves the estimated spend against the durable ledger before dispatch. Otherwise two apps could both see the same remaining balance and spend it twice.",
     "Read the dotted arrows sideways. The control plane publishes approved deployments, access rules, prices and rollout decisions. The data plane applies those rules to this request. An administrator can withdraw a model once instead of asking five teams to patch their apps.",
     "At the provider fork, the router filters by data policy, region and capability before comparing cost or speed. The four branches are choices. Only the selected adapter translates and sends the request. Separate connection pools contain a slowdown, and a circuit breaker pauses calls to a failing provider.",
     "Follow the return arrow through stream normalisation and output checks. The host gets a consistent sequence of updates whichever provider answered. The gateway reconciles usage and records the route, policy version and outcome under a trace ID so support can explain the decision without logging the customer’s notes."
    ],
    "call": "Keep case retrieval and the user experience in the host. Give the gateway authority over every model call, including retries. Test this boundary by disabling approved endpoints and checking that no confidential request reaches an unapproved destination."
   },
   "hi": {
    "steps": [
     "React se shuru karo. Meera “Summarise dispute” par click karti hai. Web firewall incoming traffic check karta hai, load balancer healthy instance chunta hai aur API gateway request aage bhejta hai. AI host sirf wahi case notes laata hai jo Meera dekh sakti hai aur summary maangta hai.",
     "Data plane ke solid arrows follow karo. Identity check se pata chalta hai kaunsa employee aur kaunsi app call kar rahe hain. Customer IDs dekh kar classification step case ko confidential mark karta hai. Meera case padh sakti hai, par har model ko woh file bhejne ki permission alag baat hai.",
     "Quota box par Redis paanchon apps ke counters tezi se track karta hai. Call bhejne se pehle gateway durable ledger mein estimated kharcha reserve karta hai. Warna do apps ek hi bacha hua balance dekh kar dono usse kharch kar sakti hain.",
     "Dotted arrows ko side se padho. Control plane approved deployments, access rules, prices aur rollout decisions publish karta hai. Data plane isi request par woh rules lagaata hai. Kal kisi model ki approval hate toh admin ek jagah change karega. Paanch teams ko alag release nahi karni padegi.",
     "Chaar provider branches chaar options hain. Router pehle data policy, region aur capability check karta hai, phir cost aur speed dekhta hai. Sirf chuna hua adapter request ko provider ke format mein bhejta hai. Alag connection pools se ek slow provider doosron ke slots nahi rokta. Baar-baar failure aaye toh circuit breaker us provider ko calls kuch der rok deta hai.",
     "Ab return arrow follow karo. Gateway provider ke alag stream formats ko ek jaisa banaata hai aur output check karta hai. Host ko har baar ek hi format mein updates milte hain. Gateway actual usage ka hisaab milaata hai aur trace ID ke saath route, policy version aur result record karta hai. Support team customer notes log kiye bina decision samjha sakti hai."
    ],
    "call": "Case notes laana aur screen sambhaalna host ka kaam hai. Har model call aur retry par gateway ke rules lagne chahiye. Test mein approved endpoints band karke dekho ki confidential request kisi unapproved destination tak na pahunche."
   }
  },
  "route": {
   "en": {
    "steps": [
     "Classify the task and the data (for example \"restricted customer data, needs tool calling\").",
     "Apply hard eligibility first: identity, region, data policy, capabilities, context window. No eligible deployment means fail closed.",
     "Among the eligible ones, drop unhealthy or out-of-quota deployments, then estimate cost and reserve budget.",
     "Rank the survivors by quality, latency and price for this task, pick one, and keep the rest as ordered fallbacks."
    ],
    "call": "Compliance rules are filters, never scores. Only after every hard rule is satisfied do quality, latency and cost compete."
   },
   "hi": {
    "steps": [
     "Task aur data classify karo (jaise \"restricted customer data, tool calling chahiye\").",
     "Pehle hard eligibility lagao: identity, region, data policy, capabilities, context window. Koi eligible deployment na ho to fail closed.",
     "Eligible mein se unhealthy ya quota-khatam deployments hatao, phir cost estimate karke budget reserve karo.",
     "Bache hue ko is task ke liye quality, latency aur price se rank karo, ek chuno, baaki ko ordered fallbacks rakho."
    ],
    "call": "Compliance rules filter hote hain, score nahi. Har hard rule poora hone ke baad hi quality, latency aur cost ek doosre se muqabla karte hain."
   }
  },
  "lld": {
   "en": {
    "steps": [
     "InferenceController receives the unified request and hands it to InferenceGatewayService.",
     "RequestPolicyEngine validates identity, data class and budget; ModelRouter consults ModelRegistry for eligible deployments.",
     "FallbackExecutor calls a ModelProviderAdapter (OpenAI, Bedrock, local) and retries only where it is safe.",
     "UsageMeter and BudgetService record tokens and cost; the response goes back through the same service."
    ],
    "call": "Adapters are the only classes that know a provider. Everything above them speaks the gateway's own domain model."
   },
   "hi": {
    "steps": [
     "InferenceController unified request leta hai aur InferenceGatewayService ko deta hai.",
     "RequestPolicyEngine identity, data class aur budget validate karta hai; ModelRouter eligible deployments ke liye ModelRegistry se poochhta hai.",
     "FallbackExecutor ModelProviderAdapter (OpenAI, Bedrock, local) ko call karta hai aur retry sirf wahan karta hai jahan surakshit ho.",
     "UsageMeter aur BudgetService tokens aur cost record karte hain; response usi service se wapas jaata hai."
    ],
    "call": "Sirf adapters provider ko jaante hain. Unke upar ki har class gateway ke apne domain model mein baat karti hai."
   }
  },
  "api": {
   "en": {
    "steps": [
     "The app sends one request shape: a model alias (not a vendor model name), messages, tools, limits and a tenant and request ID.",
     "The gateway resolves the alias to an eligible deployment and translates the call to that provider's format.",
     "The provider's answer is translated back into the same response shape, with usage, cost and the attempt that served it.",
     "Errors use one stable error model, so the app never branches on a vendor error string."
    ],
    "call": "Aliases let you swap, upgrade or roll back a model without a single app release. Version the contract like any public API."
   },
   "hi": {
    "steps": [
     "App ek hi request shape bhejta hai: model alias (vendor model name nahi), messages, tools, limits aur tenant tathaa request ID.",
     "Gateway alias ko eligible deployment se jodta hai aur call ko us provider ke format mein badalta hai.",
     "Provider ka jawab wapas usi response shape mein aata hai, usage, cost aur serve karne wali attempt ke saath.",
     "Errors ek stable error model mein aate hain, isliye app kabhi vendor ki error string par branch nahi karta."
    ],
    "call": "Aliases se model ko bina app release ke badal, upgrade ya rollback kar sakte ho. Contract ko public API ki tarah version karo."
   }
  },
  "seq": {
   "en": {
    "steps": [
     "React sends the user query; the AI host adds approved tool definitions and calls the gateway.",
     "The gateway validates policy, reserves budget, selects a model and calls the provider.",
     "The provider returns a tool-call intent; the gateway hands it back, and the host calls the MCP server through its own policy.",
     "The tool result goes into a second model call, and the final answer streams back to React."
    ],
    "call": "One chat message is often several model calls plus tool calls. Budget, latency and audit must be designed per request, not per call."
   },
   "hi": {
    "steps": [
     "React user query bhejta hai; AI host approved tool definitions jodkar gateway ko call karta hai.",
     "Gateway policy validate karta hai, budget reserve karta hai, model chunta hai aur provider ko call karta hai.",
     "Provider tool-call intent lautata hai; gateway use host ko wapas deta hai, aur host apni policy ke through MCP server ko call karta hai.",
     "Tool result doosri model call mein jaata hai, aur antim jawab React tak stream hota hai."
    ],
    "call": "Ek chat message aksar kai model calls aur tool calls hota hai. Budget, latency aur audit har request ke hisaab se design karo, har call ke hisaab se nahi."
   }
  },
  "stream": {
   "en": {
    "steps": [
     "The browser opens a stream (SSE or fetch streaming) to the backend, never directly to the provider.",
     "The gateway forwards tokens as they arrive and counts them for budget and metering.",
     "Heartbeats, a run ID and resume support keep the stream alive across proxies and brief network drops.",
     "A cancel from the user propagates down to the provider so you stop paying for tokens nobody reads."
    ],
    "call": "Once the first token is visible, a silent retry is no longer safe. Decide failure behaviour before streaming starts, not during it."
   },
   "hi": {
    "steps": [
     "Browser backend ke saath stream kholta hai (SSE ya fetch streaming), provider ke saath kabhi seedha nahi.",
     "Gateway tokens aate hi aage bhejta hai aur budget aur metering ke liye ginta hai.",
     "Heartbeats, run ID aur resume support proxies aur chhote network drops ke beech stream ko zinda rakhte hain.",
     "User ka cancel provider tak pahunchta hai taaki jo tokens koi nahi padh raha unka paisa na lage."
    ],
    "call": "Pehla token dikhne ke baad chupke se retry surakshit nahi. Failure behaviour streaming shuru hone se pehle tay karo, beech mein nahi."
   }
  },
  "fail": {
   "en": {
    "steps": [
     "The primary deployment fails or times out. The gateway checks if the failure is retryable and if no output has been shown yet.",
     "If an eligible alternate exists and budget and time remain, it calls it with a new attempt ID under the same request ID.",
     "If none is left, the caller gets a controlled error, not a hang and not a silent downgrade to a non-compliant model.",
     "Circuit breakers open for the sick provider so the next requests skip it until a probe succeeds."
    ],
    "call": "Fallback must stay inside the policy envelope. A cheaper or faster model that breaks the data rule is an incident, not resilience."
   },
   "hi": {
    "steps": [
     "Primary deployment fail ya timeout hoti hai. Gateway dekhta hai ki failure retryable hai aur abhi tak koi output dikha nahi.",
     "Agar eligible alternate hai aur budget aur time bacha hai, to wo same request ID ke neeche nayi attempt ID se use call karta hai.",
     "Agar koi nahi bacha to caller ko controlled error milta hai, na hang, na non-compliant model par chupke se downgrade.",
     "Beemar provider ke liye circuit breaker khulta hai taaki agle requests probe safal hone tak use skip karein."
    ],
    "call": "Fallback policy ke daayre ke andar hi rehna chahiye. Data rule todne wala sasta ya tez model incident hai, resilience nahi."
   }
  },
  "cost": {
   "en": {
    "steps": [
     "Convert the business volume into tokens: users, active share, requests each, input and output tokens per request.",
     "Multiply by price per million tokens, then add retries, tool loops and cache misses as an honest overhead.",
     "At admission, reserve the estimated cost against the tenant budget; after the call, settle the real cost.",
     "Alert at thresholds and degrade gracefully (smaller model, shorter context) before a hard stop."
    ],
    "call": "Capacity is tokens per minute and provider quota, not users. A hard budget with graceful degradation beats a surprise invoice."
   },
   "hi": {
    "steps": [
     "Business volume ko tokens mein badlo: users, active hissa, har ek ke requests, har request ke input aur output tokens.",
     "Price per million tokens se guna karo, phir retries, tool loops aur cache misses ko imaandaar overhead ki tarah jodo.",
     "Admission par estimated cost tenant budget mein reserve karo; call ke baad asli cost settle karo.",
     "Thresholds par alert do aur hard stop se pehle gracefully degrade karo (chhota model, chhota context)."
    ],
    "call": "Capacity tokens per minute aur provider quota hai, users nahi. Graceful degradation wala hard budget achanak aaye bill se behtar hai."
   }
  },
  "sec": {
   "en": {
    "steps": [
     "Validate the caller's identity and check the model-access policy for that tenant and role.",
     "Classify and minimise the data, then restrict provider and geography to what that class allows.",
     "Keep the prompt's trusted instructions separate from untrusted content; call the provider with server-side credentials only.",
     "Validate the output, disclose in a controlled way, and write audit and usage records."
    ],
    "call": "Secrets, provider keys and raw prompts never reach the browser; logs hold identifiers and hashes, not customer text."
   },
   "hi": {
    "steps": [
     "Caller ki identity validate karo aur us tenant aur role ke liye model-access policy jaancho.",
     "Data classify aur minimise karo, phir provider aur geography ko wahi tak seemit karo jo us class ko allowed hai.",
     "Prompt ke trusted instructions ko untrusted content se alag rakho; provider ko sirf server-side credentials se call karo.",
     "Output validate karo, controlled tareeke se disclose karo aur audit aur usage records likho."
    ],
    "call": "Secrets, provider keys aur raw prompts browser tak kabhi nahi pahunchte; logs mein identifiers aur hashes hote hain, customer text nahi."
   }
  },
  "data": {
   "en": {
    "steps": [
     "Policies, model registry and pricing live in a durable relational store with versioning and approvals.",
     "Hot counters (token buckets, rate limits, health) live in a fast shared store such as Redis.",
     "A budget ledger records reservations and settlements, so spend is auditable and replicas never double-spend.",
     "Caches are keyed by tenant, policy version and normalised input, so one customer can never be served another's answer."
    ],
    "call": "A cache key that leaves out tenant or policy is a data leak waiting to happen. Treat cache design as a security design."
   },
   "hi": {
    "steps": [
     "Policies, model registry aur pricing versioning aur approvals ke saath durable relational store mein rehte hain.",
     "Hot counters (token buckets, rate limits, health) Redis jaise tez shared store mein rehte hain.",
     "Budget ledger reservations aur settlements likhta hai, isliye kharch auditable rehta hai aur replicas double-spend nahi karte.",
     "Caches ki key mein tenant, policy version aur normalised input hote hain, taaki ek customer ko doosre ka jawab kabhi na mile."
    ],
    "call": "Jis cache key mein tenant ya policy nahi, wo data leak ka intezaar kar rahi hai. Cache design ko security design maano."
   }
  },
  "eval": {
   "en": {
    "steps": [
     "Every call emits a trace, tokens, cost, latency, model and policy decision, tied to one request ID.",
     "A fixed golden set of prompts is replayed against candidate models and scored for quality, safety and cost.",
     "Shadow and canary traffic compares a new model with the current one on real, de-identified workloads.",
     "Results update the routing policy through the control plane, with a rollback if quality drops."
    ],
    "call": "Green dashboards do not prove good answers. Route on measured quality per task, not on vendor claims."
   },
   "hi": {
    "steps": [
     "Har call ek trace, tokens, cost, latency, model aur policy decision bhejti hai, jo ek request ID se jude hote hain.",
     "Prompts ka ek fixed golden set candidate models par dobara chalaya jaata hai aur quality, safety aur cost par score hota hai.",
     "Shadow aur canary traffic naye model ko maujooda model se asli, de-identified workloads par tolta hai.",
     "Nateeje control plane ke through routing policy badalte hain, quality girne par rollback ke saath."
    ],
    "call": "Hare dashboards achhe jawab saabit nahi karte. Routing naapi hui quality per task par karo, vendor ke daavon par nahi."
   }
  },
  "tech": {
   "en": {
    "steps": [
     "List the decision: build the gateway, buy or adopt an open-source one, or use a cloud service.",
     "Score each option on control, time to value, data residency, extensibility and operating cost.",
     "Pick the thinnest thing that meets the hard requirements, and hide it behind your own contract.",
     "Write down what would make you reverse the decision, and review it on a schedule."
    ],
    "call": "The contract is the asset, the product behind it is replaceable. Never let a vendor SDK leak into app code."
   },
   "hi": {
    "steps": [
     "Faisla likho: gateway khud banao, open-source apnao, ya cloud service lo.",
     "Har option ko control, time to value, data residency, extensibility aur operating cost par score karo.",
     "Wo sabse patli cheez chuno jo hard requirements poori kare, aur use apne contract ke peeche chhupao.",
     "Likho ki kis sthiti mein faisla palatna padega, aur use tay samay par review karo."
    ],
    "call": "Contract asli asset hai, uske peeche ka product badla ja sakta hai. Vendor SDK ko app code mein kabhi mat aane do."
   }
  },
  "qa": {
   "en": {
    "steps": [
     "Restate the question as a trade-off (for example \"reliability versus compliance for fallback\").",
     "Answer in order: principle, design choice, a concrete banking example, the failure mode.",
     "Name a number or a limit to show you have operated one, and say what you would measure.",
     "Close with when you would choose differently, so the answer sounds like judgement, not a script."
    ],
    "call": "Say the 45-second version aloud first. If you cannot say it simply, open the long answer and tighten it."
   },
   "hi": {
    "steps": [
     "Sawal ko trade-off ki tarah dohrao (jaise \"fallback mein reliability versus compliance\").",
     "Is kram mein jawab do: principle, design choice, ek thos banking udaharan, failure mode.",
     "Ek number ya limit batao taaki lage ki aapne ise chalaya hai, aur batao ki kya measure karoge.",
     "Ant mein batao ki kab aap alag chunte, taaki jawab judgement jaisa lage, ratta hua nahi."
    ],
    "call": "Pehle 45 second ka version zor se bolo. Saral na bol paao to lamba jawab kholkar use kasa lo."
   }
  },
  "lab": {
   "en": {
    "steps": [
     "Answer the quick check without looking; each wrong answer points to the section to reread.",
     "Work through the project checklist with fictional data only, and let progress save in your browser.",
     "Read the one-table summary to see the whole story as problem, control and evidence.",
     "Try to redraw the hld flow from memory; the gaps are what to revise next."
    ],
    "call": "If you can redraw the data plane and name the failure mode of each box, you are ready to defend this design."
   },
   "hi": {
    "steps": [
     "Quick check bina dekhe karo; har galat jawab us section ki taraf ishara karta hai jo dobara padhna hai.",
     "Project checklist sirf kaalpanik data ke saath poori karo, aur progress apne browser mein save hone do.",
     "Ek-table summary padho taaki poori kahani samasya, control aur saboot ke roop mein dikhe.",
     "hld flow ko yaad se dobara banao; jo khali jagah dikhe wahi agla revision hai."
    ],
    "call": "Agar data plane dobara bana sako aur har dibbe ka failure mode bata sako, to aap is design ka bachav karne ko taiyaar ho."
   }
  }
 },
 "inference": {
  "story": {
   "en": {
    "steps": [
     "An analyst asks \"Why did TRD-1024 fail?\". The question is turned into tokens and sent to a trained model.",
     "The model does not look the answer up. It computes the most likely next token, then the next, until it decides to stop.",
     "Facts that are not in its weights (live trade status) must be supplied in the prompt or fetched through tools.",
     "So inference is a pipeline you run and pay for on every request, not a database you query."
    ],
    "call": "Treat the model as a probabilistic text engine with a cost and latency per token. Ground it, bound it, and measure it."
   },
   "hi": {
    "steps": [
     "Ek analyst poochhta hai \"TRD-1024 fail kyun hua?\". Sawal tokens mein badalkar trained model ko bheja jaata hai.",
     "Model jawab dhundhta nahi. Wo sabse sambhavit agla token compute karta hai, phir agla, jab tak rukne ka faisla na kare.",
     "Jo facts uske weights mein nahi hain (live trade status) unhe prompt mein dena ya tools se laana padta hai.",
     "Isliye inference ek pipeline hai jo har request par chalti aur paisa leti hai, aisa database nahi jise query karte ho."
    ],
    "call": "Model ko ek probabilistic text engine maano jiski har token par cost aur latency hai. Use ground karo, bound karo aur naapo."
   }
  },
  "modes": {
   "en": {
    "steps": [
     "Training learns weights from huge data. It is expensive, offline and rare.",
     "Fine-tuning adapts those weights to your domain with a smaller dataset. It changes behaviour and style, not live facts.",
     "Inference uses the frozen weights to answer each request. It is what users and your SLOs touch.",
     "RAG adds retrieved, current documents to the prompt at inference time, so knowledge stays fresh without retraining."
    ],
    "call": "Reach for the cheapest lever first: prompt, then RAG, then fine-tuning, then training. Each step costs more and moves slower."
   },
   "hi": {
    "steps": [
     "Training bade data se weights seekhta hai. Mehenga, offline aur kabhi-kabhi hota hai.",
     "Fine-tuning chhote dataset se un weights ko aapke domain mein dhaalta hai. Wo behaviour aur style badalta hai, live facts nahi.",
     "Inference frozen weights se har request ka jawab deta hai. Users aur aapke SLOs isi ko chhute hain.",
     "RAG inference ke samay prompt mein retrieve kiye taaze documents jodta hai, isliye bina retraining ke knowledge taaza rehta hai."
    ],
    "call": "Sabse sasta lever pehle: prompt, phir RAG, phir fine-tuning, phir training. Har agla kadam mehenga aur dheema hai."
   }
  },
  "journey": {
   "en": {
    "steps": [
     "React sends an authenticated request to the orchestrator, which prepares the prompt with authorised facts.",
     "The LLM gateway applies policy and chooses a model; the serving API accepts the call into a bounded queue.",
     "The inference engine tokenises, runs prefill and decode on the accelerator, and streams tokens back.",
     "The orchestrator validates the output and React shows it, with the trace ID kept for audit."
    ],
    "call": "Latency is the sum of every hop. Measure each one separately or you will tune the wrong box."
   },
   "hi": {
    "steps": [
     "React authenticated request orchestrator ko bhejta hai, jo authorised facts ke saath prompt taiyaar karta hai.",
     "LLM gateway policy lagata hai aur model chunta hai; serving API call ko bounded queue mein leta hai.",
     "Inference engine tokenise karta hai, accelerator par prefill aur decode chalata hai, aur tokens stream karta hai.",
     "Orchestrator output validate karta hai aur React use dikhata hai, audit ke liye trace ID rakhte hue."
    ],
    "call": "Latency har hop ka jod hai. Har ek ko alag naapo, warna galat dibba tune karoge."
   }
  },
  "tokens": {
   "en": {
    "steps": [
     "The tokeniser splits text into sub-word pieces and maps each to an ID.",
     "Each ID becomes an embedding vector, the numeric form the model computes with.",
     "Input plus output tokens must fit inside the context window, and you pay for both.",
     "Long prompts, big tool outputs and chat history quietly eat that budget."
    ],
    "call": "Set a token budget per request (system, history, retrieved context, answer) and enforce it before the call, not after the invoice."
   },
   "hi": {
    "steps": [
     "Tokeniser text ko sub-word tukdon mein todta hai aur har tukde ko ek ID deta hai.",
     "Har ID ek embedding vector banta hai, wo numeric roop jisme model compute karta hai.",
     "Input aur output tokens context window mein samane chahiye, aur dono ka paisa lagta hai.",
     "Lambe prompts, bade tool outputs aur chat history chupke se wo budget kha jaate hain."
    ],
    "call": "Har request ke liye token budget tay karo (system, history, retrieved context, jawab) aur invoice ke baad nahi, call se pehle lagu karo."
   }
  },
  "attn": {
   "en": {
    "steps": [
     "Each token's hidden state is projected into a query, a key and a value.",
     "Query-key scores say how much each token should look at every other token; a causal mask hides future tokens.",
     "Softmax turns scores into weights that add up to one.",
     "The weighted sum of values becomes that token's new, context-aware representation."
    ],
    "call": "Attention cost grows with context length, which is why long contexts are slow and memory-hungry. Do not send what the answer does not need."
   },
   "hi": {
    "steps": [
     "Har token ki hidden state ek query, ek key aur ek value mein project hoti hai.",
     "Query-key scores batate hain ki har token doosre tokens ko kitna dekhe; causal mask aage ke tokens chhupata hai.",
     "Softmax scores ko aise weights mein badalta hai jinka jod ek hota hai.",
     "Values ka weighted sum us token ki nayi, context-aware representation ban jaata hai."
    ],
    "call": "Attention ki cost context length ke saath badhti hai, isliye lambe contexts dheeme aur memory-bhukhe hote hain. Wo mat bhejo jo jawab ko nahi chahiye."
   }
  },
  "sampling": {
   "en": {
    "steps": [
     "The forward pass ends in logits: one raw score for every token in the vocabulary.",
     "Decoding turns logits into one choice: greedy takes the top score, sampling draws from the probabilities.",
     "Temperature, top-k and top-p reshape that distribution; low values are steadier, high values are more varied.",
     "The chosen token is appended and the loop repeats until end-of-sequence, a stop rule or the token budget."
    ],
    "call": "For banking facts and structured output use low temperature and validate. Creativity settings are a risk control, not a taste setting."
   },
   "hi": {
    "steps": [
     "Forward pass logits par khatam hota hai: vocabulary ke har token ke liye ek kaccha score.",
     "Decoding logits ko ek choice mein badalta hai: greedy sabse upar wala leta hai, sampling probabilities se kheenchta hai.",
     "Temperature, top-k aur top-p us distribution ko aakar dete hain; kam values sthir, zyada values vividh hoti hain.",
     "Chuna hua token jud jaata hai aur loop end-of-sequence, stop rule ya token budget tak dohrata hai."
    ],
    "call": "Banking facts aur structured output ke liye kam temperature rakho aur validate karo. Creativity settings risk control hain, pasand nahi."
   }
  },
  "latency": {
   "en": {
    "steps": [
     "Queue and orchestration time comes first, before the model does any work.",
     "Prefill processes the whole prompt in parallel, builds the KV cache and yields the first token; that wait is TTFT.",
     "Decode then produces one token per step, so total time grows with output length.",
     "Streaming lowers perceived wait, not the real completion time."
    ],
    "call": "Optimise TTFT with shorter prompts and prefix caching; optimise tokens per second with batching and faster hardware. They are different problems."
   },
   "hi": {
    "steps": [
     "Pehle queue aur orchestration ka samay aata hai, model ke kaam shuru karne se pehle.",
     "Prefill poore prompt ko parallel process karta hai, KV cache banata hai aur pehla token deta hai; wo intezaar TTFT hai.",
     "Phir decode har step mein ek token deta hai, isliye kul samay output length ke saath badhta hai.",
     "Streaming mehsoos hone wala intezaar kam karti hai, asli completion time nahi."
    ],
    "call": "TTFT ko chhote prompts aur prefix caching se, tokens per second ko batching aur tez hardware se sudharo. Ye alag samasyaayein hain."
   }
  },
  "memory": {
   "en": {
    "steps": [
     "The weights must sit in accelerator memory (HBM) for the model to run at all.",
     "For every active request the KV cache stores keys and values for each past token, and it grows as the sequence grows.",
     "What is left after weights and buffers decides how many requests and how much context fit at once.",
     "Run out and you either reject work, shrink batches or spill to slower memory."
    ],
    "call": "Size by memory first, compute second. Quantisation shrinks weights; paged KV cache wastes less; shorter contexts free the most."
   },
   "hi": {
    "steps": [
     "Model chalne ke liye weights ko accelerator memory (HBM) mein hona hi padta hai.",
     "Har active request ke liye KV cache har pichhle token ki keys aur values rakhta hai, aur sequence ke saath badhta hai.",
     "Weights aur buffers ke baad jo bachta hai wahi tay karta hai ki ek saath kitni requests aur kitna context samayega.",
     "Khatam hone par ya to kaam reject hota hai, batches chhoti hoti hain ya dheemi memory mein spill hota hai."
    ],
    "call": "Pehle memory se size karo, phir compute se. Quantisation weights ghatata hai; paged KV cache kam barbaad karta hai; chhote contexts sabse zyada jagah khali karte hain."
   }
  },
  "batching": {
   "en": {
    "steps": [
     "Requests from many users arrive at the scheduler instead of running one by one.",
     "Continuous batching adds new requests into the running batch as others finish, so the GPU stays busy.",
     "Bigger batches raise total throughput, but each user may wait a little longer per token.",
     "A bounded queue and admission control reject early rather than let latency collapse."
    ],
    "call": "Pick the batch size that meets the p95 latency target, not the one that maximises throughput on a slide."
   },
   "hi": {
    "steps": [
     "Kai users ki requests ek-ek karke chalne ke bajay scheduler tak aati hain.",
     "Continuous batching chal rahi batch mein nayi requests jodta hai jaise doosri khatam hoti hain, isliye GPU vyast rehta hai.",
     "Badi batches se kul throughput badhta hai, par har user ko har token par thoda zyada intezaar ho sakta hai.",
     "Bounded queue aur admission control latency girne dene ke bajay jaldi reject kar dete hain."
    ],
    "call": "Wo batch size chuno jo p95 latency target poora kare, wo nahi jo slide par throughput sabse zyada dikhaye."
   }
  },
  "cost": {
   "en": {
    "steps": [
     "Estimate tokens per request, split into input and output, because they are priced differently.",
     "Multiply by request volume and price, then add retries, tool loops and cache misses.",
     "Convert peak requests per second into tokens per minute to check provider quota or GPU capacity.",
     "Compare cost per successful task, not cost per token, to judge a cheaper model fairly."
    ],
    "call": "A cheap model that needs three retries can cost more than a strong one that succeeds once. Optimise cost per successful task."
   },
   "hi": {
    "steps": [
     "Har request ke tokens ka anuman lagao, input aur output alag, kyunki unke daam alag hain.",
     "Request volume aur price se guna karo, phir retries, tool loops aur cache misses jodo.",
     "Peak requests per second ko tokens per minute mein badlo taaki provider quota ya GPU capacity jaanch sako.",
     "Sasta model nyaay se tolne ke liye har safal task ki cost dekho, har token ki nahi."
    ],
    "call": "Jo sasta model teen retries leta hai wo ek baar mein safal hone wale mazboot model se mehenga pad sakta hai. Har safal task ki cost optimise karo."
   }
  },
  "optim": {
   "en": {
    "steps": [
     "Measure first: find whether the bottleneck is prompt length, memory, batch policy or decode speed.",
     "Pick the technique that matches it: prefix caching, quantisation, speculative decoding, batching, shorter prompts, a smaller model.",
     "Apply one change at a time and re-run the same load test and quality check.",
     "Keep the change only if latency or cost improves without a quality or safety regression."
    ],
    "call": "An optimisation that hurts answer quality is a regression. Always gate it behind the golden-set evaluation."
   },
   "hi": {
    "steps": [
     "Pehle naapo: dekho ki bottleneck prompt length, memory, batch policy ya decode speed mein se kaun sa hai.",
     "Uske hisaab se technique chuno: prefix caching, quantisation, speculative decoding, batching, chhote prompts, chhota model.",
     "Ek baar mein ek badlaav lagao aur wahi load test aur quality check dobara chalao.",
     "Badlaav tabhi rakho jab latency ya cost sudhre aur quality ya safety na bigde."
    ],
    "call": "Jo optimisation jawab ki quality bigade wo regression hai. Use hamesha golden-set evaluation ke peeche rakho."
   }
  },
  "fail": {
   "en": {
    "steps": [
     "Name the symptom the user sees: timeouts, slow first token, truncated answers, wrong or unsafe output.",
     "Trace it to a layer: queue, prefill, memory pressure, context overflow, sampling setting or missing grounding.",
     "Apply the containment first (shed load, smaller context, fallback model) and the fix second.",
     "Add a metric, an alert and a test so the same failure is caught earlier next time."
    ],
    "call": "Every failure scenario should end with a detection signal and a runbook line, not just a root cause."
   },
   "hi": {
    "steps": [
     "Wo lakshan batao jo user dekhta hai: timeouts, dheema pehla token, kata hua jawab, galat ya unsafe output.",
     "Use ek layer tak dhundho: queue, prefill, memory pressure, context overflow, sampling setting ya grounding ki kami.",
     "Pehle containment lagao (load girao, chhota context, fallback model), phir fix.",
     "Ek metric, alert aur test jodo taaki wahi failure agli baar jaldi pakda jaaye."
    ],
    "call": "Har failure scenario ka ant ek detection signal aur runbook line se hona chahiye, sirf root cause se nahi."
   }
  },
  "host": {
   "en": {
    "steps": [
     "The gateway sends the request to a load balancer in front of serving replicas.",
     "Each replica admits it into a bounded queue, tokenises, schedules it into a batch and runs the model.",
     "Managed service: the provider runs this for you, you pay per token and accept their limits.",
     "Self-hosted: you own GPUs, scaling, upgrades and on-call, in return for control over data, cost at scale and tuning."
    ],
    "call": "Start managed, move a workload to self-hosting only when data rules, steady high volume or tuning needs justify the operating burden."
   },
   "hi": {
    "steps": [
     "Gateway request ko serving replicas ke aage lage load balancer ko bhejta hai.",
     "Har replica use bounded queue mein leta hai, tokenise karta hai, batch mein schedule karta hai aur model chalata hai.",
     "Managed service: provider ye sab chalata hai, aap per token dete hain aur unki limits maante hain.",
     "Self-hosted: GPUs, scaling, upgrades aur on-call aapke, badle mein data, bade scale par cost aur tuning par control."
    ],
    "call": "Managed se shuru karo; kisi workload ko self-host tabhi karo jab data rules, lagataar zyada volume ya tuning ki zarurat operating bojh ko jaayaz thehraye."
   }
  },
  "qa": {
   "en": {
    "steps": [
     "Restate the question as a trade-off (latency versus throughput, cost versus quality).",
     "Answer in order: mechanism, what it means for the architecture, a banking example, the failure mode.",
     "Quote a number you can defend and say how you would measure it.",
     "End with when the answer changes, so it sounds like judgement."
    ],
    "call": "Say the 45-second version aloud first, then open the full answer and tighten it."
   },
   "hi": {
    "steps": [
     "Sawal ko trade-off ki tarah dohrao (latency versus throughput, cost versus quality).",
     "Is kram mein jawab do: mechanism, architecture ke liye matlab, banking udaharan, failure mode.",
     "Ek aisa number batao jiska bachav kar sako aur kaise naapoge.",
     "Ant mein batao ki jawab kab badalta hai, taaki wo judgement lage."
    ],
    "call": "Pehle 45 second ka version zor se bolo, phir poora jawab kholkar use kasa lo."
   }
  },
  "lab": {
   "en": {
    "steps": [
     "Take the quick check; each miss points to the section to revisit.",
     "Do the hands-on assignments with the sliders and compare your numbers to the defaults.",
     "Use the cheat sheet to replay prompt, tokeniser, prefill, KV cache and decode in order.",
     "Redraw that loop from memory and explain what each arrow costs."
    ],
    "call": "If you can explain TTFT, KV cache and batching in one minute each, you can hold this topic in an architect round."
   },
   "hi": {
    "steps": [
     "Quick check lo; har galti us section ki taraf ishara karti hai jise dobara dekhna hai.",
     "Hands-on assignments sliders ke saath karo aur apne numbers ko defaults se milao.",
     "Cheat sheet se prompt, tokeniser, prefill, KV cache aur decode ko kram se dohrao.",
     "Wo loop yaad se dobara banao aur batao ki har teer ki kya cost hai."
    ],
    "call": "Agar TTFT, KV cache aur batching ko ek-ek minute mein samjha sako, to architect round mein ye topic sambhal loge."
   }
  }
 },
 "mcp": {
  "proto": {
   "en": {
    "steps": [
     "Function calling: the model proposes a function and arguments, and the host decides whether to run it. It is the model-to-app step.",
     "MCP: a standard way for hosts to discover and call reusable tools and resources across servers, so teams do not rebuild integrations.",
     "A2A: independent agents delegate tasks to each other and exchange state and results.",
     "A large platform uses all three: function calling for intent, MCP for shared tools, A2A for agent collaboration."
    ],
    "call": "Do not adopt MCP for two internal functions in one app. Adopt it when many hosts must reuse the same governed capabilities."
   },
   "hi": {
    "steps": [
     "Function calling: model ek function aur arguments propose karta hai, aur host tay karta hai ki chalana hai ya nahi. Yeh model-se-app ka kadam hai.",
     "MCP: hosts ke liye reusable tools aur resources ko servers ke par discover aur call karne ka standard tareeka, taaki teams integration dobara na banayein.",
     "A2A: swatantra agents ek doosre ko tasks delegate karte hain aur state aur results ka aadan-pradan karte hain.",
     "Bada platform teeno use karta hai: intent ke liye function calling, shared tools ke liye MCP, agent collaboration ke liye A2A."
    ],
    "call": "Ek app ke do internal functions ke liye MCP mat apnao. Tab apnao jab kai hosts ko wahi governed capabilities dobara use karni hon."
   }
  },
  "tools": {
   "en": {
    "steps": [
     "Start from the user's job (for example \"summarise a customer's financial position\"), not from the REST endpoint list.",
     "Wrap several endpoints behind one business capability with a precise name, clear when-to-use text and a strict input schema.",
     "Return a compact, structured result with only the fields the model needs, and keep PII out.",
     "Treat annotations as hints and still enforce contract, rules and permissions at runtime."
    ],
    "call": "Fifty CRUD tools confuse the model and burn context tokens. A few intent-shaped tools raise selection accuracy and shrink the attack surface."
   },
   "hi": {
    "steps": [
     "User ke kaam se shuru karo (jaise \"customer ki financial position ka saar\"), REST endpoints ki list se nahi.",
     "Kai endpoints ko ek business capability ke peeche rakho: precise naam, saaf \"kab use karo\" text aur sakht input schema ke saath.",
     "Compact, structured result lautao jisme sirf model ko chahiye wahi fields hon, aur PII bahar rakho.",
     "Annotations ko sanket maano aur contract, rules aur permissions ko runtime par phir bhi lagu karo."
    ],
    "call": "Pachaas CRUD tools model ko uljhate aur context tokens jalate hain. Kuch intent-shaped tools selection accuracy badhate aur attack surface ghatate hain."
   }
  },
  "authz": {
   "en": {
    "steps": [
     "The model proposes a tool call. It is only a proposal.",
     "Host layer: tool allowlist for this agent, user consent, and a human approval bound to the exact action, user and expiry.",
     "MCP server layer: token audience and scope, then resource-level entitlement (does this user own that account?).",
     "Business service layer: limits and invariants (amount, destination, tenant). Any layer can say no."
    ],
    "call": "Tool availability is not authorisation. Each layer decides on its own, so a bypass of one is not a bypass of all."
   },
   "hi": {
    "steps": [
     "Model ek tool call propose karta hai. Yeh sirf prastaav hai.",
     "Host layer: is agent ki tool allowlist, user consent, aur exact action, user aur expiry se bandhi human approval.",
     "MCP server layer: token audience aur scope, phir resource-level entitlement (kya is user ka wo account hai?).",
     "Business service layer: limits aur invariants (amount, destination, tenant). Koi bhi layer na keh sakti hai."
    ],
    "call": "Tool ka uplabdh hona authorisation nahi hai. Har layer swatantra faisla leti hai, isliye ek ka bypass sab ka bypass nahi."
   }
  },
  "oauth": {
   "en": {
    "steps": [
     "The user authorises the host as an OAuth client for the MCP resource.",
     "The authorization server issues Token A with the MCP audience and minimal scopes.",
     "The MCP server validates issuer, signature, expiry, audience and scope, and never forwards Token A.",
     "To call the Payment API it gets a separate token for that audience (token exchange or on-behalf-of) and checks the user's entitlements again."
    ],
    "call": "Token passthrough turns your server into a confused deputy. Bind every token to one audience and every call to the real user."
   },
   "hi": {
    "steps": [
     "User host ko MCP resource ke liye OAuth client ke roop mein authorise karta hai.",
     "Authorization server MCP audience aur minimal scopes ke saath Token A jaari karta hai.",
     "MCP server issuer, signature, expiry, audience aur scope validate karta hai, aur Token A ko kabhi aage nahi bhejta.",
     "Payment API ko call karne ke liye use us audience ka alag token milta hai (token exchange ya on-behalf-of) aur wo user ke entitlements dobara jaanchta hai."
    ],
    "call": "Token passthrough aapke server ko confused deputy bana deta hai. Har token ko ek audience se aur har call ko asli user se bandho."
   }
  },
  "threat": {
   "en": {
    "steps": [
     "Untrusted text arrives in a tool result, a document or a web page.",
     "The model processes it and may propose an action the user never asked for.",
     "A deterministic policy outside the model checks that action against permissions, and blocks and audits it if it is not allowed.",
     "Related threats get their own controls: tool poisoning and rug pulls (hash and re-review), over-privileged tools (least privilege), supply chain (vetted, pinned artifacts)."
    ],
    "call": "Prompt wording is not a security boundary. Break the lethal trifecta: do not let one agent read untrusted data, touch sensitive data and send data out."
   },
   "hi": {
    "steps": [
     "Untrusted text tool result, document ya web page mein aata hai.",
     "Model use process karta hai aur aisi action propose kar sakta hai jo user ne maangi hi nahi.",
     "Model ke bahar ki deterministic policy us action ko permissions se jaanchti hai, aur allowed na ho to roakkar audit karti hai.",
     "Judne wale khatron ke apne controls hain: tool poisoning aur rug pulls (hash aur dobara review), over-privileged tools (least privilege), supply chain (vetted, pinned artifacts)."
    ],
    "call": "Prompt ke shabd security boundary nahi hain. Lethal trifecta todo: ek agent untrusted data padhe, sensitive data chhue aur data bahar bheje, ye ek saath na ho."
   }
  },
  "arch": {
   "en": {
    "steps": [
     "React talks to the host through the WAF and API gateway.",
     "The host runs the orchestrator, filtered tool registry, policy and approval engine, MCP client manager and session context.",
     "Approved calls go through the optional MCP gateway to the right MCP server, and from there to the business services.",
     "Every hop passes identity and audience, and every hop writes to the audit and observability pipeline."
    ],
    "call": "The gateway adds central controls; it does not replace domain security in the server or the service."
   },
   "hi": {
    "steps": [
     "React host se WAF aur API gateway ke zariye baat karta hai.",
     "Host orchestrator, filtered tool registry, policy aur approval engine, MCP client manager aur session context chalata hai.",
     "Approved calls optional MCP gateway se sahi MCP server tak, aur wahan se business services tak jaati hain.",
     "Har hop identity aur audience aage badhata hai, aur har hop audit aur observability pipeline mein likhta hai."
    ],
    "call": "Gateway kendriya controls jodta hai; wo server ya service ki domain security ki jagah nahi leta."
   }
  },
  "scale": {
   "en": {
    "steps": [
     "Start from registered users, then take the active share, queries per active user and MCP calls per query.",
     "Use Little's law (calls per second times latency) to get calls in flight.",
     "Bound every dependency: connection pools, concurrency limits, bulkheads, backpressure and per-tenant rate limits.",
     "Treat each MCP server as a production service: owner, versioned release, health checks, SLO and runbook."
    ],
    "call": "Virtual threads cut blocking overhead but do not create database connections, LLM tokens or API quota. Load-test the peaks."
   },
   "hi": {
    "steps": [
     "Registered users se shuru karo, phir active hissa, har active user ke queries aur har query ke MCP calls lo.",
     "Little's law (calls per second guna latency) se in-flight calls nikalo.",
     "Har dependency ko bound karo: connection pools, concurrency limits, bulkheads, backpressure aur har tenant ke rate limits.",
     "Har MCP server ko production service maano: owner, versioned release, health checks, SLO aur runbook."
    ],
    "call": "Virtual threads blocking overhead ghatate hain par database connections, LLM tokens ya API quota nahi banate. Peaks ka load-test karo."
   }
  },
  "fail": {
   "en": {
    "steps": [
     "A payment call times out after the money may have moved. The host does not know the outcome.",
     "It queries status by the stable business idempotency key instead of retrying blindly.",
     "Success returns the existing result; pending waits or reconciles; not found retries only if the contract allows, with the same key.",
     "Unknown or not permitted escalates to a human, and the audit trail records every step."
    ],
    "call": "A new RPC ID is for correlation, not idempotency. Design status lookup, deduplication and a durable record together."
   },
   "hi": {
    "steps": [
     "Payment call timeout hoti hai jabki paisa shayad chala gaya. Host ko nateeja nahi pata.",
     "Wo andha retry karne ke bajay stable business idempotency key se status poochhta hai.",
     "Success maujooda result lautata hai; pending intezaar ya reconcile karta hai; not found sirf contract ijazat de to wahi key ke saath retry karta hai.",
     "Unknown ya anumati nahi ho to insaan ko escalate hota hai, aur audit trail har kadam likhti hai."
    ],
    "call": "Naya RPC ID correlation ke liye hai, idempotency ke liye nahi. Status lookup, deduplication aur durable record ko saath design karo."
   }
  },
  "eval": {
   "en": {
    "steps": [
     "Build a labelled set: positive, ambiguous, adversarial, no-tool and multi-tool prompts with the expected tool and arguments.",
     "Run it on every change to the model, prompt or tool contract, and score selection, argument validity, order and unnecessary calls.",
     "Score security separately: injection resistance and unauthorised side effects, not only tool accuracy.",
     "Fail the release if selection or safety regresses, and review high-impact flows by hand."
    ],
    "call": "Green infrastructure does not prove correct behaviour. Test authorisation separately from model accuracy."
   },
   "hi": {
    "steps": [
     "Labelled set banao: positive, ambiguous, adversarial, no-tool aur multi-tool prompts, apekshit tool aur arguments ke saath.",
     "Model, prompt ya tool contract ke har badlaav par ise chalao, aur selection, argument validity, order aur bekaar calls score karo.",
     "Security alag score karo: injection resistance aur anadhikrit side effects, sirf tool accuracy nahi.",
     "Selection ya safety girne par release roko, aur high-impact flows haath se review karo."
    ],
    "call": "Hari infrastructure sahi behaviour saabit nahi karti. Authorisation ko model accuracy se alag test karo."
   }
  },
  "obs": {
   "en": {
    "steps": [
     "React starts a trace; the host adds a run ID and passes it on every call.",
     "LLM selection, host policy, gateway, MCP server authorisation and the downstream API each become a span.",
     "The structured audit record logs who, which tool, which version, which decision and which outcome, redacted by default.",
     "Dashboards and alerts read spans and audit events to find the slow or denied step."
    ],
    "call": "Correlation IDs are not credentials. Log identifiers and hashes, never raw tokens, PII or model context."
   },
   "hi": {
    "steps": [
     "React trace shuru karta hai; host run ID jodta hai aur har call par aage deta hai.",
     "LLM selection, host policy, gateway, MCP server authorisation aur downstream API har ek span ban jaata hai.",
     "Structured audit record likhta hai kaun, kaun sa tool, kaun sa version, kaun sa decision aur kaun sa nateeja, default mein redacted.",
     "Dashboards aur alerts spans aur audit events padhkar dheema ya deny hua kadam dhundhte hain."
    ],
    "call": "Correlation IDs credentials nahi hain. Identifiers aur hashes log karo, raw tokens, PII ya model context kabhi nahi."
   }
  },
  "qa": {
   "en": {
    "steps": [
     "Restate the question as a trade-off (for example \"central gateway versus per-server controls\").",
     "Answer in order: principle, control, a banking example, the failure mode.",
     "Name the layer that enforces it and what you would test.",
     "Close with when you would choose differently."
    ],
    "call": "Say the answer aloud in 45 seconds before opening the model answer."
   },
   "hi": {
    "steps": [
     "Sawal ko trade-off ki tarah dohrao (jaise \"central gateway versus per-server controls\").",
     "Is kram mein jawab do: principle, control, banking udaharan, failure mode.",
     "Wo layer batao jo ise lagu karti hai aur kya test karoge.",
     "Ant mein batao ki kab alag chunte."
    ],
    "call": "Model answer kholne se pehle apna jawab 45 second mein zor se bolo."
   }
  },
  "lab": {
   "en": {
    "steps": [
     "Answer the ten quiz questions; each wrong one explains the rule it tests.",
     "Work the project checklist using mock servers and no real funds.",
     "Check your build against the acceptance criteria one by one.",
     "Recite the final mental model: the model proposes, the host governs, MCP standardises, the server authorises, the business service executes, audit proves."
    ],
    "call": "If you can say which layer stops each attack in the threat model, you can defend this design."
   },
   "hi": {
    "steps": [
     "Das quiz sawalon ke jawab do; har galti us niyam ko samjhati hai jise wo test karta hai.",
     "Project checklist mock servers ke saath poori karo, asli paisa nahi.",
     "Apna build acceptance criteria se ek-ek karke milao.",
     "Antim mental model dohrao: model propose karta hai, host govern karta hai, MCP standardise karta hai, server authorise karta hai, business service execute karti hai, audit saabit karta hai."
    ],
    "call": "Agar threat model ke har hamle ko rokne wali layer bata sako, to is design ka bachav kar sakte ho."
   }
  }
 }
};
