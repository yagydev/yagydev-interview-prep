// Rows are laid out left to right. Each message crosses one adjacent edge.
export const flows = [
  {
    name: 'Full workflow', href: '/lab/multi-agent', more: 'Multi-agent orchestration',
    intro: 'An employee asks why payment P17 failed. Follow the evidence back to the employee.',
    nodes: ['Employee','API gateway','Coordinator','Policy index','Policy agent','Payments agent','','MCP server','MCP client'],
    steps: [
      [0,1,'Request','Ask about a payment','Why did P17 fail?','The browser sends a case reference with the session. Keep account details out of the prompt.'],
      [1,2,'Identity','Establish the scope','case C8 · P17 · read only','The gateway checks the employee’s case assignment. Downstream services still check access to each resource.'],
      [2,5,'A2A','Delegate the investigation','task T8 · investigate P17','The coordinator asks the payments specialist for evidence. The specialist decides which tools to use.'],
      [5,8,'Host','Select a read tool','payment_status(P17)','The agent host maps the proposal to an allowed tool. The host owns the MCP client.'],
      [8,7,'MCP','Read payment status','tools/call · payment_status','The server checks the delegated identity and reads the payment service. Open the MCP view for the complete exchange.'],
      [7,8,'MCP','Return a verified record','P17 · declined · LIMIT','The result describes a recorded decline. No money has moved in this investigation.'],
      [8,5,'Evidence','Validate the result','record P17 · code LIMIT','Check the schema and payment ID before using the result. Treat free text as untrusted data.'],
      [5,4,'A2A','Request the matching rule','task T9 · code LIMIT','Send the reason code to the policy agent. It needs neither the customer name nor the payment amount.'],
      [4,3,'Retrieval','Search within permissions','LIMIT · current rules','Filter by access and effective date before ranking passages in the published index.'],
      [3,4,'Evidence','Read the active revision','Policy R4 · §2 · revision 7','The pipeline view shows how this passage became searchable. Check the citation against the active source.'],
      [4,5,'A2A','Return a policy artifact','T9 complete · R4 §2','The policy agent returns a cited rule. A general rule alone cannot prove what happened to a particular payment.'],
      [5,2,'A2A','Combine the evidence','T8 complete · P17 + R4 §2','The coordinator checks both references and excludes unsupported advice.'],
      [2,1,'Response','Release a scoped answer','P17 exceeded a limit · R4 §2','A template is enough for this known reason code. Recheck access and redact restricted fields before release.'],
      [1,0,'Answer','Explain the decline','“P17 exceeded a limit. See R4 §2.”','The employee gets an explanation. A retry or a limit change would require a separate authorized workflow.']
    ]
  },
  {
    name:'Agent to agent', href:'/lab/a2a', more:'Agent delegation',
    intro:'Agent-to-agent (A2A) communication lets one agent assign an outcome and track a task across service boundaries.',
    nodes:['Directory','Coordinator','Payments agent','', 'Case log','Policy agent'],
    steps:[
      [1,0,'Discovery','Look up a specialist','skill · payment investigation','Start with a trusted directory. An Agent Card describes capabilities, endpoints and authentication requirements.'],
      [0,1,'Agent Card','Choose a compatible endpoint','payments · read status · async','Check the issuer and supported interface. Advertising a skill grants no access to a case.'],
      [1,2,'Message','Send a bounded task','context C8 · explain P17','The coordinator supplies a reference, deadline and expected evidence. The receiver authorizes the request.'],
      [2,1,'Task','Acknowledge work','T8 · working','Track T8 separately from the wider conversation C8. The coordinator can poll for updates or subscribe where supported.'],
      [1,4,'Checkpoint','Save the task handle','C8 → T8 · pending','Persist the task reference so a reconnect can resume observation without duplicating work.'],
      [2,5,'Subtask','Ask for policy evidence','T9 · explain LIMIT','After looking up P17 through MCP, the payments agent delegates a narrower question with its own permission check.'],
      [5,2,'Artifact','Return the source','T9 · completed · R4 §2','A structured artifact carries the rule and revision. If the rule is missing, return uncertainty to the caller.'],
      [2,1,'Artifact','Finish the parent task','T8 · completed · P17 + R4 §2','The specialist returns evidence and the final task status. The coordinator verifies that both belong to this investigation.'],
      [1,4,'Checkpoint','Record the outcome','C8 → T8 · verified','Record the evidence references and outcome. On timeout, check the existing task before creating another one.']
    ]
  },
  {
    name:'MCP tools', href:'/lab/mcp-platform', more:'Enterprise MCP platform',
    intro:'The Model Context Protocol (MCP) connects a host to a tool server. Watch a new session open and a read-only call return.',
    nodes:['Agent host','MCP client','MCP server','','','Payment API'],
    steps:[
      [0,1,'Local','Open a connection','approved payment server','The host selects a trusted server and configures credentials for it. The model never receives those credentials.'],
      [1,2,'MCP','Negotiate the session','initialize · client capabilities','The client offers a protocol version and capabilities. These labels show selected fields from the exchange.'],
      [2,1,'MCP','Confirm compatibility','server capabilities · tools','Check the agreed version and tool support before continuing. An incompatible session stops here.'],
      [1,2,'MCP','Signal readiness','notifications/initialized','This notification completes initialization. It has no response ID.'],
      [1,2,'MCP','Discover available tools','tools/list · id 2','List tools for this connection. The host can further restrict what it exposes to the model.'],
      [2,1,'Schema','Receive the input contract','id 2 · payment_status(paymentId)','The server describes the required payment identifier. Schema validation cannot determine who owns a payment.'],
      [1,0,'Local','Expose the allowed tool','payment_status · read only','The host filters the catalog and checks the proposed arguments against the case.'],
      [0,1,'Local','Approve the lookup','paymentId = P17','Only a status lookup is permitted. A proposed refund falls outside this workflow.'],
      [1,2,'MCP','Invoke the tool','tools/call · id 3 · payment_status({paymentId: "P17"})','The server validates the arguments and delegated scope independently. The request ID pairs the response with this call.'],
      [2,5,'HTTP','Read the source record','GET /payments/P17/status','The payment API enforces resource access. This downstream interface is specific to the example bank.'],
      [5,2,'HTTP','Receive the status','P17 · declined · LIMIT','If the API times out, the status is unknown. A timeout does not establish a decline.'],
      [2,1,'MCP','Return the tool result','id 3 · isError false · LIMIT','Match the response ID and check for a tool error before accepting structured content.'],
      [1,0,'Local','Deliver the evidence','P17 · declined · LIMIT','The host validates the record and passes only the needed fields back to the agent.']
    ]
  },
  {
    name:'Data pipeline', href:'/problem/knowledge-ingestion', more:'Knowledge ingestion',
    intro:'Before a question arrives, a policy update moves through an ingestion pipeline. Follow revision 7 from source to search.',
    nodes:['Policy store','Event queue','Parser','Embedding','Chunker','Quality gate','Staging index','Publisher','Policy index'],
    steps:[
      [0,1,'Event','Announce a revision','R4 · v7 · source reference','The document owner publishes a change event. Use document ID and revision to deduplicate replays.'],
      [1,2,'Ingest','Fetch the approved copy','R4 v7 · PDF · access rules','The worker checks the source checksum and reads permissions. Keep the original for audit.'],
      [2,5,'Extract','Preserve page structure','page 3 · §2 · limits table','Keep headings, table headers and coordinates. A detached number may lose its unit or condition.'],
      [5,4,'Validate','Check extraction quality','§2 · verified · staff scope','Quarantine unreadable tables and missing permissions. Attach the source access rules to every passage.'],
      [4,3,'Chunk','Keep the rule with exceptions','R4-v7-02 · LIMIT','Split by section and retain the evidence pointer. Include exceptions needed to interpret the rule.'],
      [3,6,'Index','Stage text and vectors','R4-v7-02 · vector + text + ACL','Encode passages with a known model version. Build keyword and vector entries under the same revision.'],
      [6,7,'Evaluate','Test the staged version','expected §2 · denied reads 0','Run known questions and negative access tests. A failed check blocks publication.'],
      [7,8,'Publish','Switch the active revision','R4 → v7 · searchable','Activate the verified revision together across indexes. The policy agent can now retrieve §2 subject to current permissions.']
    ]
  }
]
