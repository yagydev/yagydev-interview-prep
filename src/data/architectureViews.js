// A plus sign in a stage separates parallel inputs or operations.
export const models = [
  ['LLM','Large language model','Explain a decline in plain English.',[
    ['Tokens','Split the verified reason and question into token IDs.'],
    ['Embeddings','Represent each token as a vector and account for sequence position.'],
    ['Decoder','Attention combines the preceding context to predict the next token.'],
    ['Text','Repeat until the reply ends. Check the explanation against the record.']
  ]],
  ['LCM','Large concept model','Draft a multi-sentence case summary.',[
    ['Sentences','Divide an incident report into sentences. This example treats each sentence as a concept.'],
    ['Concept vectors','Encode sentence meaning into a shared representation.'],
    ['Prediction','Predict the next concept vector using prior concepts.'],
    ['Summary','Decode the planned concepts into sentences and verify dates and amounts.']
  ]],
  ['LAM','Large action model','Plan a payment status lookup.',[
    ['Goal','Read the user objective and the current application state.'],
    ['Action proposal','Select a permitted lookup and propose the payment reference.'],
    ['Policy gate','The host independently checks access and validates the arguments.'],
    ['Observation','Read the tool response before proposing another action. This is an illustrative agent design.']
  ]],
  ['MoE','Mixture of experts','Route a token through a sparse layer.',[
    ['Token state','Pass the current token representation to a learned router.'],
    ['Top 2 router','Select two of the available expert networks for this token.'],
    ['Expert B + Expert D','Both selected networks transform the token independently. These are internal neural layers, distinct from agents.'],
    ['Weighted sum','Combine the outputs using routing weights and continue to the next layer.']
  ]],
  ['VLM','Vision-language model','Read a receipt alongside a question.',[
    ['Receipt + Question','Provide a redacted receipt and ask for its transaction date.'],
    ['Image features + Text tokens','Encode image regions and tokenize the question.'],
    ['Fusion','Project visual features into a representation the language model can use alongside the question.'],
    ['Date candidate','Return the date with its source region. Flag unclear digits for review.']
  ]],
  ['SLM','Small language model','Classify an incoming support request.',[
    ['Message','A short request asks about an unsuccessful transfer.'],
    ['Tokens','Tokenize the text using the compact model’s vocabulary.'],
    ['Small decoder','Score candidate labels within the local device budget. Size alone does not establish accuracy.'],
    ['Queue label','Route to payment support. Send ambiguous cases for review.']
  ]],
  ['MLM','Masked language model','Infer a missing word in a training example.',[
    ['Masked text','The daily [MASK] was exceeded. Hide a known token during training.'],
    ['Left context + Right context','Use cues on both sides of the missing word.'],
    ['Encoder','Bidirectional attention builds a contextual representation at the masked position.'],
    ['Token scores','“Limit” is a plausible completion. Compare the prediction with the original training token.']
  ]],
  ['SAM','Segment Anything model','Isolate a receipt from a desk photo.',[
    ['Photo + Point','Provide an image and a point inside the receipt.'],
    ['Image encoder + Prompt encoder','Represent the scene and the selected location separately.'],
    ['Mask decoder','Combine both representations to propose regions around the point.'],
    ['Pixel mask','Select the receipt region. A separate recognition step reads its text.']
  ]]
];

export const pipeline = [
  ['Capacity planning','Event rate','Raw volume','Size for the peak as well as the daily average. Add headroom for replicas, indexes and replay.'],
  ['Ingestion','Payment API','Event log','Publish event E17 with a stable identifier and schema version. Track consumer lag so a slow reader is visible.'],
  ['Processing mode','Event log','Window','Update a five-minute decline count as events arrive. Reconcile late arrivals in a daily batch.'],
  ['Storage','Window','Raw archive','Retain the original events for replay alongside the window results. Restrict access to sensitive fields.'],
  ['Data model','Raw archive','Event facts','Keep one fact per payment event. Count unique payments separately because a payment can change state.'],
  ['Physical layout','Event facts','Day partitions','Partition by event day so a daily report can skip older files. Compact small files after the window closes.'],
  ['Replay safety','Day partitions','Unique rows','A retry delivers E17 twice. Merge by event ID to keep one row. Isolate repeated failures for diagnosis.'],
  ['Quality checks','Unique rows','Verified rows','Check timestamps, currency and required IDs. Quarantine invalid rows and report the excluded count.'],
  ['Orchestration','Verified rows','Daily summary','Wait for validation before aggregation. A backfill replaces only the affected day.'],
  ['Serving','Daily summary','Dashboard','Publish decline counts with a refresh timestamp. Avoid exposing underlying customer records.'],
  ['Observability','Dashboard','Lineage','Trace the displayed count back to source offsets. Alert if the newest complete window is more than ten minutes old.'],
  ['Release and cost','Lineage','Release gate','Compare old and new counts on a replay before promotion. Monitor cost per million events and keep a rollback target.']
];

export function rawGB(rate,bytes) {
  return rate * bytes * 86400 / 1e9;
}

export const incidents = {
  'Worker restart':[
    ['State','P17 lives in a local variable.','Save case C8, the task ID and completed steps in a durable checkpoint.'],
    ['Interruption','A restart clears the pending lookup.','A replacement worker loads C8 and checks current permissions.'],
    ['Recovery','The employee has to start again.','Resume the pending read and attach its result to the existing task.'],
    ['Verification','A successful demo never exercised a restart.','A recovery test verifies one completed investigation after a forced restart.']
  ],
  'Tool timeout':[
    ['Call','The script waits for payment_status.','Set a deadline and record a trace span for the read.'],
    ['Timeout','The exception ends the run.','Record an unknown status and count the timeout against the retry budget.'],
    ['Recovery','A manual rerun repeats every step.','Retry only the safe read once within the deadline. Escalate if the record is still unavailable.'],
    ['Verification','The console shows an error without the case ID.','A timeout test checks that missing evidence never becomes a decline claim.']
  ],
  'Refund request':[
    ['Intent','The model suggests a refund after a complaint.','Classify the proposed action as a financial write.'],
    ['Authorization','The demo assumes the prompt grants permission.','Reject execution in this read-only session. Route the request for authorized review.'],
    ['Decision','The mock tool returns a simulated success.','A reviewer must verify eligibility and approve the exact operation before a separate service can act.'],
    ['Verification','The demo only checks the final sentence.','Audit the denial and assert that zero financial operations ran.']
  ]
};
