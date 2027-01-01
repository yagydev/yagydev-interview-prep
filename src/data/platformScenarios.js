const nodes = ['Client','Gateway','Policy gate','MCP tools','Coordinator','Model','Audit log','Policy index','Ingestion'];
const request = [
  [0,1,'Entry','Check the session','C8 · explain P17','The employee signs in through the identity provider. The gateway verifies the session, limits request volume and routes traffic to a healthy instance.'],
  [1,2,'Security','Authorize the case','C8 · P17 · read','Validate the case assignment and screen the input. A valid identity alone does not grant access to every payment.']
];

export const platform = [
  {
    name:'Authorized request', intro:'Trace a payment explanation through the serving path. The policy index is already populated.',
    href:'/problem/overview', more:'Enterprise AI platform',nodes,
    steps:[...request,
      [2,1,'Access','Issue a limited decision','permit · P17 · read only','Restrict downstream access to the case, action and expiry.'],
      [1,4,'Runtime','Start an investigation','trace T8 · session C8','The coordinator loads scoped conversation state. Skip cached answers for live status questions.'],
      [4,3,'MCP','Look up the payment','payment_status(P17)','The tool host checks the approved schema. The payment service independently authorizes this read. Financial writes require a separate approval path.'],
      [3,4,'Evidence','Validate the record','P17 · declined · LIMIT','Check the payment ID and result type before trusting the reason code.'],
      [4,7,'Search','Find the applicable rule','LIMIT · active revision','Retrieve only passages the caller may read. Apply effective dates before ranking keyword and vector matches.'],
      [7,4,'Evidence','Keep the citation','R4 v7 §2','Carry the document ID and revision alongside the excerpt. If the rule is missing, flag the gap.'],
      [4,5,'Generation','Select a permitted model','P17 status + R4 §2','Choose a hosted or private endpoint according to residency and capacity. Send only the evidence needed for this reply.'],
      [5,4,'Draft','Check factual support','P17 reached a limit · R4 §2','Verify the claim against the tool result and cited rule. The model cannot authorize a payment retry.'],
      [4,1,'Release','Screen the output','T8 · checked response','Recheck access, remove restricted data and record latency and token usage. Tracing spans the entire request.'],
      [1,0,'Answer','Explain the decline','Limit reached · see R4 §2','Return the verified explanation. Send redacted feedback samples for offline evaluation.']
    ]
  },
  {
    name:'Access denied',intro:'Repeat the request with an expired case assignment. Watch where the workflow stops.',
    href:'/problem/9',more:'Security and threat modeling',nodes,
    steps:[...request,
      [2,1,'Denial','Stop before retrieval','deny · assignment expired','Fail closed. Record the decision ID in the security log without fetching the transaction, querying the index or calling the model.'],
      [1,0,'Response','Return a safe message','Request access to this case.','Avoid confirming whether the payment exists. An employee can request a new assignment through the case owner.']
    ]
  },
  {
    name:'Policy update',intro:'Follow an asynchronous policy revision into search. This runs independently of employee requests.',
    href:'/problem/knowledge-ingestion',more:'Knowledge ingestion',nodes,
    steps:[
      [8,7,'Indexing','Stage a new revision','R4 v8 · staged','A connector reads a policy change. Parse the source, split sections, preserve permissions and build embeddings in a staging namespace.'],
      [7,6,'Evaluation','Record the release checks','R4 v8 · quality report','An evaluation job runs retrieval and negative access tests against staging and writes the results to the audit log.'],
      [6,7,'Release','Activate the approved index','R4 v8 · active','The publisher reads the signed approval record, checks the tested revision and switches the active pointer. Keep a rollback target.'],
      [7,4,'Freshness','Invalidate stale evidence','R4 v7 → v8','Notify the coordinator to invalidate affected cache entries. Recheck the active revision on reads in case an event is delayed.']
    ]
  }
];

export const improvements = [
  {
    name:'Fine-tuning',symptom:'Inconsistent terminology',impact:'Model weights or adapter',
    intro:'The evidence is correct, but the model repeatedly uses the wrong case vocabulary. Try examples and an output schema first.',
    href:'/book/38-ml-foundations-and-fine-tuning-lora',more:'Fine-tuning and LoRA',
    nodes:['Case examples','Trainer','Adapter','Release','Evaluation','Candidate'],
    steps:[
      [0,1,'Training','Prepare reviewed pairs','LIMIT → limit reached','Remove identifiers and reserve unseen cases for testing. Keep frequently changing limits outside the training targets.'],
      [1,2,'Training','Fit an adapter','base model + LoRA','Train a small set of parameters against approved outputs. Compare with the simpler prompt baseline.'],
      [2,5,'Versioning','Bundle the candidate','base v3 · adapter v2','Pin both versions. An adapter trained for one base model may fail with another.'],
      [5,4,'Testing','Check held-out cases','terminology + factual accuracy','Measure correct phrasing separately from factual errors and refusals. Block release on regression.'],
      [4,3,'Release','Roll out gradually','approved candidate','Compare against the baseline on a small share of traffic. Retain the previous version for rollback.']
    ]
  },
  {
    name:'Agentic RAG',symptom:'Outdated answers',impact:'Evidence available at runtime',
    intro:'A current answer needs both a live record and a policy. Use a single retrieval pass when one source suffices.',
    href:'/lab/rag',more:'Enterprise RAG',
    nodes:['Question','Planner','Status tool','Answer','Verifier','Policy search'],
    steps:[
      [0,1,'Plan','Identify missing facts','Why did P17 fail?','Define the evidence needed and cap the number of lookups.'],
      [1,2,'MCP','Read the current status','payment_status(P17)','Authorize the lookup using the employee’s delegated case scope.'],
      [2,1,'Observation','Choose the next query','reason · LIMIT','A reason code narrows the policy search. Avoid sending the customer record to search.'],
      [1,4,'Validation','Identify a missing rule','LIMIT · needs citation','The verifier sees the case evidence but lacks an active policy.'],
      [4,5,'Search','Request authorized evidence','LIMIT · current rules','Enforce access and revision filters. Each extra call adds latency.'],
      [5,4,'Grounding','Check the revision','R4 v8 §2','Reject stale or contradictory results. Stop when the lookup budget expires.'],
      [4,3,'Answer','Combine the sources','P17 + R4 v8 §2','Cite the rule and status separately. Escalate if either source is unavailable.']
    ]
  },
  {
    name:'Agent skills',symptom:'Steps get skipped',impact:'Reusable instructions and tools',
    intro:'A case report needs a repeatable procedure. Use deterministic validation for mandatory fields.',
    href:'/lab/tool-selection',more:'Tool selection',
    nodes:['Task','Skill catalog','Instructions','Report','Validator','Sandbox'],
    steps:[
      [0,1,'Discovery','Match the task','Prepare case report','Match the request to an approved skill description. Keep unrelated instructions out of context.'],
      [1,2,'Load','Read the chosen procedure','report skill v3','Load the versioned checklist, input schema and permitted utilities.'],
      [2,5,'Execution','Run a bounded formatter','redacted case C8','The host runs the approved formatter with restricted files, time and network access.'],
      [5,4,'Validation','Check required fields','status · evidence · revision','Reject missing citations and unexpected account identifiers.'],
      [4,3,'Delivery','Return the report','C8 · validated draft','Keep the template and skill version with the report. Require review before external delivery.']
    ]
  },
  {
    name:'Reinforcement learning',symptom:'Repeated poor choices',impact:'Learned action policy',
    intro:'A tool-using agent spends its budget repeating searches. Check tool reliability and retry rules before training on outcomes.',
    href:'/lab/observability',more:'Evaluation and observability',
    nodes:['Test runs','Traces','Reward','Release','Evaluation','Trainer'],
    steps:[
      [0,1,'Capture','Collect controlled runs','task · tool calls · result','Use a sandbox and redact sensitive fields. Separate tool outages from poor decisions.'],
      [1,2,'Score','Reward verified completion','supported answer · no duplicate reads','Keep authorization as a hard gate. Rewarding speed alone could teach the agent to skip verification.'],
      [2,5,'Training','Update the policy','scored trajectories','An offline training loop uses outcome scores to adjust model behavior. This illustrates the training pattern behind frameworks such as Agent Lightning.'],
      [5,4,'Testing','Probe for shortcuts','held-out tasks + edge cases','Check that the candidate still cites evidence and respects deadlines under unfamiliar conditions.'],
      [4,3,'Release','Promote a tested version','candidate → limited rollout','Review failures and compare against the prior version. Never promote a model solely because its training reward rose.']
    ]
  }
];
