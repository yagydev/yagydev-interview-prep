// A trace is one possible run. The lower row reads right to left.
const patterns = [
  ['Standard RAG','One retrieval pass supplies evidence for a short answer.','Stable policy lookups',
    ['Question','Encoder','Index','Context','Model','Answer'],[
      ['Question','What is a daily limit?','The employee asks for a definition. Scope the search to readable policy documents.'],
      ['Embedding','query vector','Encode the request using the same embedding space as the policy index.'],
      ['Retrieval','R4 §2 · daily limits','Rank permitted passages by similarity. Keep the source reference beside the text.'],
      ['Grounding','question + R4 §2','Provide the definition and its conditions. This single pass has no second search if evidence is missing.'],
      ['Answer','A daily cap on the total amount · R4 §2','Return the definition with a citation. A policy lookup cannot establish what happened to P17.']
    ]],
  ['Agentic RAG','A planner chooses the next lookup from the last result.','Investigations across systems',
    ['Question','Planner','MCP client','Policy search','Synthesis','Answer'],[
      ['Goal','Why did P17 fail?','The planner needs a transaction fact and a rule. Limit the run to two read operations.'],
      ['Tool','payment_status(P17)','The host checks permissions and invokes the status tool through its MCP client.'],
      [2,1,'Observation','P17 · declined · LIMIT','The client returns a validated tool result. The planner can now choose a more precise policy query.'],
      [1,2,'Plan','Find the rule for LIMIT','The planner sends a reason code to retrieval without exposing customer data.'],
      ['Tool','policy_search(LIMIT)','The client calls the approved search tool for the current policy.'],
      ['Evidence','R4 §2 · current revision','Join the live record with the policy passage. If they conflict, escalate.'],
      ['Answer','P17 hit a limit · R4 §2','Stop once both facts are supported. No payment retry is authorized.']
    ]],
  ['RAG with memory','Resolve a follow-up using scoped conversation state.','Multi-turn support',
    ['Follow-up','Memory','Rewrite','Retrieval','Model','Answer'],[
      ['Question','When does it reset?','The pronoun needs context. Look up only the active case and employee session.'],
      ['Context','previous topic · daily cap','Exclude unrelated conversations. Expire case memory when the case closes.'],
      ['Rewrite','When does the daily cap reset?','Make the subject explicit before searching. Ask for clarification if several limits were discussed.'],
      ['Evidence','R4 §3 · midnight branch time','Use the current rule as factual evidence. Earlier chat messages may be outdated.'],
      ['Answer','At midnight in the branch time zone · R4 §3','Answer the follow-up and cite the active revision.']
    ]],
  ['Self-RAG','Critique a draft and retrieve again for unsupported claims.','Answers with exceptions',
    ['Question','Search','Draft','Critique','Revision','Answer'],[
      ['Question','Can every cap be raised?','Retrieve rules covering limit changes.'],
      ['Evidence','R4 §5 · change requests','The first passage describes eligible accounts only.'],
      ['Draft','All accounts qualify','This draft overgeneralizes the passage. Keep it internal.'],
      [5,2,'Critique','Missing exclusions','The support check flags the universal claim and requests evidence on exclusions. This illustrates one critique cycle.'],
      [2,5,'Revision','R4 §6 · locked accounts excluded','Check the revised statement against both passages.'],
      ['Review','Qualified claim supported','Retain the exclusion. If support remains weak, abstain.'],
      ['Answer','Locked accounts are excluded · R4 §§5–6','A critique can miss errors. Evaluate answers against independently labeled cases.']
    ]],
  ['Adaptive RAG','Route each question according to its evidence needs.','Mixed workloads',
    ['Question','Router','Case lookup','Policy search','Merge','Answer'],[
      ['Question','Why P17, and which rule applies?','A definition could use a single search. This query needs a case record as well.'],
      ['Route','case + policy','Select the multi-source route after checking case access.'],
      ['Lookup','reason code LIMIT','Use the status code to narrow the policy query.'],
      ['Evidence','R4 §2','Match the active rule to the code and jurisdiction.'],
      ['Answer','Limit decline · P17 and R4 §2','Measure routing errors separately from search quality. A wrong route may skip required evidence.']
    ]],
  ['Corrective RAG','Evaluate retrieved evidence before generating a response.','Noisy or outdated indexes',
    ['Question','Index','Grader','Fallback','Model','Answer'],[
      ['Question','Which reset rule is current?','Start with the staff index.'],
      ['Candidate','R4 v6 · superseded','A close semantic match can still be obsolete.'],
      ['Reject','Fetch the active revision','The grader rejects stale evidence. Use an authorized policy registry as a fallback.'],
      ['Recovery','R4 v7 §3 · verified','Validate revision and access again. If the registry is unavailable, withhold the answer.'],
      ['Answer','Midnight branch time · R4 v7 §3','Record the stale hit for index repair.']
    ]],
  ['Attention-based RAG','Prioritize relevant passages within a long evidence set.','Long policy manuals',
    ['Question','Chunks','Scorer','Context','Model','Answer'],[
      ['Question','Are locked accounts eligible?','Retrieve candidate sections including definitions and exceptions.'],
      ['Candidates','§1 overview · §5 changes · §6 exceptions','Score the passages against the precise question.'],
      ['Ranking','§6 first · §5 second','This example uses a relevance scorer to order context. Model attention also weights tokens during generation.'],
      ['Context','exclusion + eligibility rule','Keep both sections so the exception stays attached to its rule.'],
      ['Answer','Locked accounts are excluded · R4 §6','Verify the quoted evidence separately. Attention weights alone cannot establish factual support.']
    ]],
  ['Hybrid AI RAG','Combine text retrieval with relationships and explicit rules.','Linked account policies',
    ['Question','Vector search','Graph','Rule check','Synthesis','Answer'],[
      ['Question','Which cap applies to a linked card?','Find the passage describing linked products.'],
      ['Entity','linked card · product L','Resolve the product identifier before following typed relationships.'],
      ['Relation','L → parent account → R4','Traverse only permitted edges and retain their provenance.'],
      ['Decision','parent cap applies','Evaluate the rule against the relationship. A missing link means the result is uncertain.'],
      ['Answer','The parent account cap applies · R4 §4','Include the supporting relationship and rule so the result can be checked.']
    ]],
  ['Cost-constrained RAG','Allocate context and model capacity within a budget.','High-volume queries',
    ['Question','Budget','Retriever','Router','Small model','Answer'],[
      ['Question','Define the daily cap','Estimate complexity before allocating tokens.'],
      ['Budget','800 evidence tokens','Reserve space for instructions and the answer. This example caps only retrieved text.'],
      ['Selection','2 passages · 460 tokens','Deduplicate overlapping sections while preserving the conditions.'],
      ['Route','short definition · small model','Use the cheaper route for clear evidence. Escalate ambiguous cases when the budget permits.'],
      ['Answer','Daily total ceiling · R4 §2','Track cost per supported answer. A cheaper result that omits an exception still fails.']
    ]],
  ['Explainable RAG','Map claims to source records that a reviewer can inspect.','Auditable explanations',
    ['Question','Sources','Citations','Draft','Verifier','Answer'],[
      ['Question','Show evidence for the decline','Read the authorized case record and its applicable policy.'],
      ['Sources','P17 · LIMIT | R4 v7 §2','Preserve identifiers and revision numbers through generation.'],
      ['Attribution','status → P17 · meaning → R4','Associate each claim with the source that can support it.'],
      ['Check','2 of 2 claims supported','Verify that the references resolve, are accessible and actually support the claim.'],
      ['Answer','P17 declined because of a limit · R4 §2','Give a concise evidence-based rationale. Omit private model reasoning and unrelated account details.']
    ]]
];

export const ragFlows = patterns.map(([name,intro,fit,labels,trace])=>{
  const path = [0,1,2,5,4,3];
  const nodes = path.map(i=>labels[i]);
  let cursor = 0;
  const steps = trace.map(row=>{
    const explicit = typeof row[0] === 'number';
    const [from,to,kind,packet,detail] = explicit ? row : [path[cursor],path[cursor+1],...row];
    cursor = path.indexOf(to);
    return [from,to,kind,kind+' · '+nodes[to],packet,detail];
  });
  return {name,intro,fit,nodes,steps,href:'/lab/rag',more:'Enterprise RAG'};
});
