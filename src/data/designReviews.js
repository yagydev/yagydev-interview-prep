export const references = [
  [
    "Azure · Cloud design patterns",
    "https://learn.microsoft.com/en-us/azure/architecture/patterns/"
  ],
  [
    "AWS · Timeouts and retries",
    "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/"
  ],
  [
    "Google SRE · Handling overload",
    "https://sre.google/sre-book/handling-overload/"
  ],
  [
    "AWS · Transactional outbox",
    "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html"
  ],
  [
    "Google SRE · Canary releases",
    "https://sre.google/workbook/canarying-releases/"
  ],
  [
    "Kubernetes · Health probes",
    "https://kubernetes.io/docs/concepts/workloads/pods/probes/"
  ],
  [
    "IETF · OAuth security",
    "https://www.rfc-editor.org/rfc/rfc9700.html"
  ],
  [
    "OWASP · Excessive agency",
    "https://genai.owasp.org/llm2026/llm032026-excessive-agency/"
  ],
  [
    "Azure · Tenant isolation",
    "https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/considerations/tenancy-models"
  ],
  [
    "OpenTelemetry · Traces",
    "https://opentelemetry.io/docs/concepts/signals/traces/"
  ]
];
export const reviews = {
  "1": {
    "source": 2,
    "en": [
      "Four servers handle 300 requests/s each. Can 1,000/s survive a failure?",
      "Three leave 900/s. Add a fifth before maintenance and test p99 with one drained. Four survivors run at 83% assuming even load."
    ],
    "hi": [
      "4 servers 300/s each sambhalte hain. Ek gaya toh 1,000/s chalega?",
      "Teen se 900/s hi milega. Paanchva jodo aur ek drain karke p99 dekho. Equal load par baaki chaar 83% par honge."
    ]
  },
  "2": {
    "source": 2,
    "en": [
      "Doubling pods doubles DB time. Scale again?",
      "40 pods × 20 connections exhaust an 800-slot DB. Reserve 200 and cap at 15 per pod. Load test pool wait before adding pods."
    ],
    "hi": [
      "Pods double hue aur DB time bhi. Aur badhayein?",
      "40 × 20 se 800 slots bhar gaye. 200 bachao aur har pod ko 15 do. Scale se pehle pool wait test karo."
    ]
  },
  "3": {
    "source": 0,
    "en": [
      "Checkout calls six services. Should the gateway own refunds?",
      "Keep routing and quotas at the edge. A refund service owns the transaction key. Replay through a different gateway and verify one refund."
    ],
    "hi": [
      "Checkout chhe services bulata hai. Refund gateway sambhale?",
      "Routing aur quota edge par rakho. Refund key service sambhale. Doosre gateway se replay par ek hi refund hona chahiye."
    ]
  },
  "4": {
    "source": 0,
    "en": [
      "A mobile screen makes five serial calls over a 120 ms link. Split the API?",
      "One aggregate saves four round trips, about 480 ms before backend work. Compare slow-network p95 and payload size against a shared projection first."
    ],
    "hi": [
      "Mobile par 120 ms link se 5 serial calls hain. API alag karein?",
      "Ek aggregate se chaar trips yani 480 ms bach sakte hain. Pehle shared projection se slow-network p95 aur payload milao."
    ]
  },
  "5": {
    "source": 2,
    "en": [
      "Ten gateway nodes each allow 100/s. Is the tenant capped at 100/s?",
      "Independent counters allow 1,000/s. Lease bounded shares from a common quota. Partition the allocator and measure overshoot and stranded capacity."
    ],
    "hi": [
      "Das nodes 100/s each dete hain. Tenant limit 100 hai?",
      "Alag counters se 1,000/s ho sakta hai. Common quota ke shares do. Allocator disconnect karke extra traffic aur unused quota dekho."
    ]
  },
  "6": {
    "source": 0,
    "en": [
      "A public product page now includes negotiated prices. Keep edge caching?",
      "Cache the public shell and fetch private quotes separately. Warm as dealer A and read as B. Any shared private price blocks rollout."
    ],
    "hi": [
      "Public page par dealer price aa gaya. Edge cache rakhein?",
      "Public shell cache karo aur private quote alag lao. A se warm karke B se kholo. Private price dikhe toh rollout roko."
    ]
  },
  "7": {
    "source": 0,
    "en": [
      "After checkout the order disappears for three seconds. Add replicas?",
      "Carry the commit position. Use a caught-up replica or the primary within budget. Pause replay and verify read-your-writes under failover."
    ],
    "hi": [
      "Checkout ke baad order teen second gayab hai. Replica jodein?",
      "Commit position rakho. Caught-up replica ya primary se padho. Replay rok kar failover mein latest order check karo."
    ]
  },
  "8": {
    "source": 0,
    "en": [
      "One seller owns 60% of writes. Will hashing seller ID fix it?",
      "A single key stays hot. Bucket that seller by order ID if ordering is per order. Benchmark seller-wide fan-out and reconciliation before migration."
    ],
    "hi": [
      "Ek seller ki 60% writes hain. Seller ID hash kaafi hai?",
      "Ek key hot rahegi. Per-order ordering chale toh order ID se buckets banao. Migration se pehle seller report ka fan-out aur totals dekho."
    ]
  },
  "9": {
    "source": 0,
    "en": [
      "Stock and orders must change atomically. Split databases now?",
      "Keep the invariant in one transaction unless the business accepts a pending reservation. Crash after reservation and prove expiry returns every unit."
    ],
    "hi": [
      "Stock aur order atomic chahiye. DB abhi baantein?",
      "Pending reservation acceptable ho tabhi alag karo. Warna ek transaction rakho. Crash ke baad expiry par saara stock wapas check karo."
    ]
  },
  "10": {
    "source": 0,
    "en": [
      "Support sees a cancelled order as active. Can it ship?",
      "Use the projection for display with its watermark. Check state and version on the write side before dispatch. Freeze projection updates to test this."
    ],
    "hi": [
      "Support ko cancelled order active dikha. Ship karein?",
      "Display par watermark dikhao. Dispatch se pehle write side par state aur version check karo. Projection freeze karke test karo."
    ]
  },
  "11": {
    "source": 0,
    "en": [
      "A replay rebuilt balances but resent receipts. Where is the boundary?",
      "Rebuild into an isolated projection with external effects disabled. Compare totals at the same sequence and assert zero outbound messages before swapping."
    ],
    "hi": [
      "Replay ne balance banaya aur receipts phir bhej di. Boundary kahaan hai?",
      "Alag projection mein effects band karke rebuild karo. Same sequence par totals milao aur switch se pehle zero outbound messages dekho."
    ]
  },
  "12": {
    "source": 0,
    "en": [
      "Search and SQL disagree on price. Which wins?",
      "Choose one price owner. Reprice checkout there and request consent on changes. Rebuild search from a checkpoint and measure divergence age."
    ],
    "hi": [
      "Search aur SQL ka price alag hai. Kiski maanein?",
      "Ek price owner chuno. Checkout par price dobara lo aur change par consent maango. Checkpoint se search banao aur lag dekho."
    ]
  },
  "13": {
    "source": 3,
    "en": [
      "CDC lag exceeds log retention. Resume from latest?",
      "That silently skips changes. Take a consistent snapshot with a matching log position, replay deltas and compare counts and checksums before cutover."
    ],
    "hi": [
      "CDC lag retention se bada hai. Latest se chalein?",
      "Latest se changes chhootenge. Matching log position ka snapshot lo, deltas replay karo aur switch se pehle counts aur checksums milao."
    ]
  },
  "14": {
    "source": 0,
    "en": [
      "A price expires while 5,000 readers arrive. Extend TTL?",
      "Coalesce concurrent misses per key. Serve stale only within the display contract and revalidate checkout. Count origin reads during synchronized expiry."
    ],
    "hi": [
      "Price expire hote hi 5,000 readers aaye. TTL badhayein?",
      "Same key ki misses jodo. Allowed window mein stale display karo aur checkout recheck karo. Expiry par origin reads gino."
    ]
  },
  "15": {
    "source": 0,
    "en": [
      "Can a successful cache write confirm a payout?",
      "Only a durable business commit can confirm acceptance. Kill the cache before flush and reconcile accepted IDs. Reserve write-behind for loss-tolerant updates."
    ],
    "hi": [
      "Cache write se payout confirm karein?",
      "Durable business commit se acceptance do. Flush se pehle cache gira kar accepted IDs milao. Write-behind tab jab loss chale."
    ]
  },
  "16": {
    "source": 7,
    "en": [
      "Two customers ask nearly identical balance questions. Reuse the answer?",
      "Bypass semantic reuse for live balances. For public FAQs bind entries to policy version and locale. Test near-identical questions with opposite meanings."
    ],
    "hi": [
      "Do customers ka balance sawaal similar hai. Answer reuse karein?",
      "Live balance fresh lao. Public FAQ mein version aur locale bind karo. Similar words par opposite meaning wale cases test karo."
    ]
  },
  "17": {
    "source": 2,
    "en": [
      "Backlog is 60,000. Workers do 700/s and arrivals are 500/s. Recovery time?",
      "Net drain is 200/s, so five minutes with steady rates. Track oldest age and test a slow dependency before scaling consumers."
    ],
    "hi": [
      "60,000 pending hain. 700/s process aur 500/s naye. Kitna time?",
      "Net 200/s se paanch minute lagenge. Oldest age dekho aur consumers badhane se pehle dependency slow karke test karo."
    ]
  },
  "18": {
    "source": 3,
    "en": [
      "Analytics stalls during a sale. Should email pause too?",
      "Give each subscriber independent progress and retry limits. Stall analytics and verify email latency stays within target while analytics catches up."
    ],
    "hi": [
      "Sale mein analytics ruka. Email bhi rokein?",
      "Har subscriber ka offset aur retry limit alag rakho. Analytics rok kar email latency aur baad mein catch-up dekho."
    ]
  },
  "19": {
    "source": 0,
    "en": [
      "A consumer group has 12 partitions and 20 workers. Why eight idle?",
      "Under exclusive partition assignment only 12 workers can read concurrently. Inspect per-partition lag before repartitioning. Preserve per-key order during cutover."
    ],
    "hi": [
      "12 partitions aur 20 workers hain. Aath idle kyun?",
      "Exclusive assignment mein 12 hi active honge. Partition lag dekho aur migration mein har key ka order bachao."
    ]
  },
  "20": {
    "source": 3,
    "en": [
      "The relay crashes after publish and before marking sent. Lost or duplicated?",
      "The row remains eligible. Republish the same event ID. Crash at that boundary and verify two deliveries produce one business effect."
    ],
    "hi": [
      "Publish ke baad sent mark se pehle crash hua. Loss ya duplicate?",
      "Row pending rahegi. Same event ID dobara bhejo. Wahi crash test karke do deliveries par ek effect dekho."
    ]
  },
  "21": {
    "source": 3,
    "en": [
      "The inbox keeps IDs for seven days. Can operations replay a month?",
      "Old effects may repeat. Extend deduplication to the replay horizon or rebuild separately. Replay day eight against a copy and compare ledger totals."
    ],
    "hi": [
      "Inbox IDs saat din rehti hain. Mahina replay karein?",
      "Purane effects repeat ho sakte hain. Dedup window badhao ya alag rebuild karo. Copy par aathve din ka replay karke ledger milao."
    ]
  },
  "22": {
    "source": 0,
    "en": [
      "Payment succeeded but shipment failed. Delete the order?",
      "Retain history. Retry shipment within deadline, then compensate once with a refund key. Time out the refund and reconcile before another attempt."
    ],
    "hi": [
      "Payment hua par shipment fail. Order hata dein?",
      "History rakho. Deadline tak shipment retry karo phir key se refund do. Timeout par dobara bhejne se pehle status milao."
    ]
  },
  "23": {
    "source": 0,
    "en": [
      "The client lost the 202 response. Submit a second job?",
      "Bind the submission key and payload to a durable job before acknowledging. Repeat the same request and check that the authorized status URL resolves to one job."
    ],
    "hi": [
      "202 response kho gaya. Doosra job banayein?",
      "Ack se pehle key aur payload durable job se jodo. Same request repeat karke status URL par ek job dekho."
    ]
  },
  "24": {
    "source": 1,
    "en": [
      "A 900 ms deadline has spent 550 ms. Can the next hop take 400 ms?",
      "Reserve 50 ms for the response and pass at most 300 ms downstream. Delay connection setup and check that cancellation releases resources."
    ],
    "hi": [
      "900 ms mein 550 ms gaye. Agli call ko 400 ms dein?",
      "Response ke 50 ms bachao aur downstream ko max 300 ms do. Connect delay karke cancellation par resources check karo."
    ]
  },
  "25": {
    "source": 1,
    "en": [
      "Three layers each try three times. What hits the database?",
      "Up to 27 attempts per request. Give one layer three total attempts with jitter and a deadline. Inject timeouts and count actual attempts."
    ],
    "hi": [
      "Teen layers teen attempts karti hain. DB par kitni calls?",
      "Max 27 attempts. Ek layer ko deadline aur jitter ke saath teen attempts do. Timeout inject karke calls gino."
    ]
  },
  "26": {
    "source": 1,
    "en": [
      "A failing provider recovers. Let all callers retry immediately?",
      "Limit half-open probes across instances. Ramp traffic only on sustained success. Flap the provider and measure probe volume and recovery time."
    ],
    "hi": [
      "Provider recover hua. Sab callers ko turant retry dein?",
      "Half-open probes limit karo. Stable success par traffic badhao. Provider ko baar baar gira kar probes aur recovery time dekho."
    ]
  },
  "27": {
    "source": 2,
    "en": [
      "Report queries exhaust all 100 connections. Protect checkout?",
      "Reserve a checkout pool and cap reports at the database too. Saturate reports and verify checkout p99. Separate pools still share CPU and disk."
    ],
    "hi": [
      "Reports ne 100 connections bhar diye. Checkout kaise bachayein?",
      "Checkout pool reserve karo aur DB par reports cap karo. Reports bhar kar checkout p99 dekho. CPU aur disk shared hain."
    ]
  },
  "28": {
    "source": 2,
    "en": [
      "Recommendations and fraud checks both time out. Same fallback?",
      "Hide recommendations. Hold transactions requiring fraud review. Disable both dependencies and verify browsing works while restricted payments remain pending."
    ],
    "hi": [
      "Recommendations aur fraud check dono timeout hue. Same fallback?",
      "Recommendations hatao. Required fraud review wale payments roko. Dono band karke browsing aur pending status verify karo."
    ]
  },
  "29": {
    "source": 5,
    "en": [
      "The shared database stalls. Restart every pod?",
      "Keep liveness local. Reflect inability to serve in readiness and plan for zero ready endpoints. Stall the DB and verify restart counts remain flat."
    ],
    "hi": [
      "Shared DB ruka. Har pod restart karein?",
      "Liveness local rakho. Readiness mein serving ability dikhao. Zero endpoints ka plan rakho. DB rok kar restart count dekho."
    ]
  },
  "30": {
    "source": 0,
    "en": [
      "Replication trails by 45 seconds against a 10-second RPO. Promote?",
      "The target is at risk. Fence the old writer, inspect durable positions and recover missing writes or escalate the loss decision. Drill failback too."
    ],
    "hi": [
      "Replication 45 second peeche hai aur RPO 10 hai. Promote karein?",
      "RPO risk mein hai. Purana writer fence karo, durable positions milao aur missing writes recover karo ya loss decision escalate karo. Failback test karo."
    ]
  },
  "31": {
    "source": 0,
    "en": [
      "Two services always deploy together and make 14 calls per sale. Split further?",
      "Map the atomic business rule. Benchmark a module boundary against remote calls. Keep a split only with clear ownership and demonstrable release or scaling benefit."
    ],
    "hi": [
      "Do services saath deploy aur sale par 14 calls karti hain. Aur split karein?",
      "Atomic rule pehchano. Local module aur remote calls compare karo. Clear ownership aur release ya scaling benefit par split rakho."
    ]
  },
  "32": {
    "source": 0,
    "en": [
      "Legacy and new checkout both write during migration. How to roll back?",
      "Assign one writer per order. Shadow reads first. Before routing back, reconcile new orders and verify legacy can read every new state."
    ],
    "hi": [
      "Migration mein dono checkout likhte hain. Rollback kaise hoga?",
      "Har order ka ek writer rakho. Pehle shadow reads karo. Wapas bhejne se pehle naye orders milao aur legacy compatibility dekho."
    ]
  },
  "33": {
    "source": 0,
    "en": [
      "The old ERP maps missing price to zero. Is that a free item?",
      "Model unknown explicitly. Quarantine ambiguous rows and contract-test free, unknown and paid items separately before changing the adapter."
    ],
    "hi": [
      "ERP missing price ko zero banata hai. Item free hai?",
      "Unknown ko alag rakho. Doubtful rows roko. Adapter badalne se pehle free, unknown aur paid cases alag test karo."
    ]
  },
  "34": {
    "source": 1,
    "en": [
      "Mesh and SDK each retry twice. Who owns recovery?",
      "Three attempts at each layer can produce nine calls. Keep retries where operation safety is known. Verify attempt counts in traces during a reset."
    ],
    "hi": [
      "Mesh aur SDK dono do retries karte hain. Recovery kaun sambhale?",
      "Dono ke teen attempts se nau calls ho sakti hain. Safety samajhne wali layer retry kare. Reset par trace mein attempts gino."
    ]
  },
  "35": {
    "source": 5,
    "en": [
      "DNS removed a pod but clients still send it work. Why?",
      "Persistent connections outlive DNS entries. Drain existing sessions and bound connection lifetime. Measure last request time after deregistration."
    ],
    "hi": [
      "DNS se pod hata par traffic aa raha hai. Kyun?",
      "Connections DNS ke baad bhi chal sakte hain. Sessions drain karo aur lifetime bound karo. Removal ke baad last request time dekho."
    ]
  },
  "36": {
    "source": 4,
    "en": [
      "Green wrote a new enum. Can blue still serve traffic?",
      "Test old readers on new rows before switching. Expand compatibility first and delay destructive changes until the rollback window closes."
    ],
    "hi": [
      "Green ne naya enum likha. Blue traffic le sakta hai?",
      "Switch se pehle old reader ko nayi rows do. Pehle compatibility badhao aur rollback window ke baad purane fields hatao."
    ]
  },
  "37": {
    "source": 4,
    "en": [
      "A 1% canary has 10% errors. Why is fleet error only 0.1%?",
      "With a clean control the weighted impact is 0.01 × 0.10. Compare matched cohorts and stop expansion on a significant regression even if fleet metrics look healthy."
    ],
    "hi": [
      "1% canary mein 10% errors hain. Overall 0.1% kyun?",
      "Clean control mein 0.01 × 0.10 hota hai. Matched cohorts milao aur significant regression par rollout roko."
    ]
  },
  "38": {
    "source": 4,
    "en": [
      "A discount changes halfway through checkout. Which value applies?",
      "Bind the accepted quote to the order with expiry. Flip the flag between steps and verify the receipt matches or asks for fresh consent."
    ],
    "hi": [
      "Checkout ke beech discount badla. Kaunsa lagega?",
      "Accepted quote aur expiry order se jodo. Beech mein flag badal kar receipt ya fresh consent check karo."
    ]
  },
  "39": {
    "source": 9,
    "en": [
      "Two parallel spans take 400 and 600 ms. Why is the root only 650 ms?",
      "Overlapping work counts once on the critical path. Align start times and inspect gaps. Delay the shorter branch by 100 ms to test whether slack absorbs it."
    ],
    "hi": [
      "Parallel spans 400 aur 600 ms hain. Root 650 kyun?",
      "Overlap ek baar gino. Start times aur gaps dekho. Chhoti branch 100 ms slow karke dekho ki root badalta hai ya nahi."
    ]
  },
  "40": {
    "source": 8,
    "en": [
      "A trusted batch worker requests another tenant’s invoice. Allow it?",
      "Check workload identity and delegated resource scope at the invoice service. Swap only the invoice ID in a fixture and require denial plus an audit record."
    ],
    "hi": [
      "Trusted worker doosre tenant ka invoice maangta hai. Dein?",
      "Invoice service par identity aur delegated scope dekho. Test mein sirf invoice ID badlo aur denial plus audit verify karo."
    ]
  },
  "41": {
    "source": 6,
    "en": [
      "A valid access token for inventory reaches payroll. Accept it?",
      "Require payroll as an intended audience alongside issuer, expiry and scope checks. Test a correctly signed token with the wrong audience and expect rejection."
    ],
    "hi": [
      "Inventory ka valid token payroll ko mila. Accept karein?",
      "Issuer, expiry aur scope ke saath payroll audience bhi maango. Valid signature par wrong audience wala token reject hona chahiye."
    ]
  },
  "42": {
    "source": 8,
    "en": [
      "One tenant runs a large export. Is row isolation sufficient?",
      "Add tenant concurrency limits or dedicated capacity for strict SLOs. Saturate one tenant and measure the others’ latency as well as cross-tenant data access."
    ],
    "hi": [
      "Ek tenant bada export chalata hai. Row isolation kaafi hai?",
      "Tenant concurrency cap ya dedicated capacity do. Ek tenant saturate karke baaki ki latency aur data isolation dekho."
    ]
  },
  "43": {
    "source": 7,
    "en": [
      "A perfect citation points to last year’s policy. Is the answer grounded?",
      "Check effective date and entitlement before ranking. Evaluate current-policy recall separately from citation accuracy. Retire a document and rerun the same question."
    ],
    "hi": [
      "Citation pichhle saal ki policy ka hai. Answer chalega?",
      "Ranking se pehle date aur entitlement dekho. Current-policy recall aur citation accuracy alag naapna. Document retire karke sawaal repeat karo."
    ]
  },
  "44": {
    "source": 7,
    "en": [
      "A cheaper fallback lacks the required data region. Route during outage?",
      "Filter for eligible providers before ranking cost. Simulate a primary outage and verify the gateway defers restricted requests with zero ineligible calls."
    ],
    "hi": [
      "Saste fallback mein required region nahi hai. Outage mein bhejein?",
      "Cost se pehle eligible providers chuno. Primary gira kar dekho ki restricted requests rukein aur wrong region mein zero calls hon."
    ]
  },
  "45": {
    "source": 7,
    "en": [
      "A sensitive identifier spans two streamed chunks. Scan each separately?",
      "Buffer to a safe validation boundary before disclosure. Split a synthetic ID at every position and assert that no unapproved fragment reaches the client."
    ],
    "hi": [
      "Sensitive ID do chunks mein hai. Alag scan karein?",
      "Release se pehle safe boundary tak buffer karo. Synthetic ID har position par tod kar dekho ki unsafe fragment client tak na jaaye."
    ]
  },
  "46": {
    "source": 7,
    "en": [
      "The amount changed after human approval. Can the agent resume?",
      "Bind approval to the exact action version. Invalidate it on edit and reauthorize before execution. Replay the old approval and verify zero dispatches."
    ],
    "hi": [
      "Approval ke baad amount badla. Agent chale?",
      "Approval exact version se jodo. Edit par invalidate karke fresh approval lo. Purana approval replay karne par zero dispatch dekho."
    ]
  },
  "47": {
    "source": 4,
    "en": [
      "Average accuracy rises but Hindi refunds regress. Ship?",
      "Hold that cohort. Review paired examples and uncertainty with domain experts. Add confirmed failures to regression tests and rerun on a fresh holdout."
    ],
    "hi": [
      "Average accuracy badhi par Hindi refunds gire. Ship karein?",
      "Us cohort ko roko. Experts se paired cases aur uncertainty dekho. Confirmed failures regression suite mein daalo aur fresh holdout par test karo."
    ]
  }
};
