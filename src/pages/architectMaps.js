// Slots run left to right in three columns. A number reuses a lesson step.
// Extra nodes describe dependencies, branches and recovery outside the happy path.
export const maps = {
  2: {
    title:['Where a model hands off to a rule','Model se rule tak faisla kaise jaata hai'],
    focus:4, edges:[[0,1],[1,4],[2,4],[4,6],[4,8],[6,7],[8,7],[7,10]],
    nodes:{0:1,1:2,2:3,4:['rule','Format clear?','A known format permits automatic comparison. Ambiguous dates need a reviewer.','Format pakka ho toh rule chalao. Doubt ho toh reviewer ko bhejo.'],
      6:4,8:['person','Check source','A reviewer resolves the ambiguity and reruns the same cutoff rule.','Reviewer date verify karke wahi cutoff rule dobara chalata hai.'],7:5,10:6}
  },
  3: {
    title:['Transformer inference and the decode loop','Transformer ka decode loop'],
    focus:4, edges:[[0,1],[1,2],[2,4],[3,4],[5,4],[4,7],[7,6],[6,3],[7,8]],
    nodes:{0:1,1:2,2:3,4:4,5:['db','KV cache','Earlier keys and values feed attention at each decode step. The runtime appends the new position to the cache.','Purani positions ki keys aur values save karo. Agle token par attention inhe reuse karega.'],
      7:5,6:6,3:['loop','Next input','Feed the sampled token back as an embedding at the next position. Reuse the matching cache.','Sampled token ki embedding agli position par bhejo. Matching cache reuse karo.'],
      8:['check','Stop token','If decoding selects the stop token, end generation. Also enforce an output limit.','Stop token select ho toh generation khatam karo. Output limit bhi lagao.']}
  },
  4: {
    title:['Gateway routing and fallback','Gateway model kaise chunta hai'],
    focus:4, edges:[[0,1],[1,2],[2,4],[4,3],[4,5],[3,7],[5,7],[7,10]],
    nodes:{0:1,1:2,2:3,4:4,
      3:['model','Primary model','Route here when the requested features, region and budget match.','Features, region aur budget match hon toh pehle yeh model chuno.'],
      5:['model','Fallback','Use an approved alternative for a fresh attempt. Never append it to a partial draft.','Naye attempt ke liye approved model chuno. Purane aadhe draft mein text mat jodo.'],7:5,10:6}
  },
  5: {
    title:['Two paths into a grounded answer','Policy aur sawaal kahaan milte hain'],
    focus:7, edges:[[0,1],[1,2],[2,5],[3,4],[4,5],[5,7],[6,7],[7,8],[8,11]],
    nodes:{0:1,1:2,2:3,3:['person','Live question','Meera asks whether a second address document is accepted.','Meera poochti hai kya doosra address proof chalega.'],
      4:['lock','Access scope','Bind the query to the current user, tenant and policy date before searching.','Search se pehle user, tenant aur policy date ka scope lagao.'],
      5:4,6:['file','Parent clause','Fetch the surrounding section within the same access scope so a footnote stays with its rule.','Same access mein poora section lao taaki footnote rule ke saath rahe.'],
      7:5,8:['model','Grounded prompt','Send the question with selected, permitted passages and their page numbers.','Question ke saath sirf allowed passages aur page numbers bhejo.'],11:6}
  },
  6: {
    title:['Agent loop, tool permissions and human review','Agent kab tool chalaye aur kab ruke'],
    focus:4, edges:[[0,1],[1,4],[4,5],[5,8],[8,7],[7,6],[6,4],[6,3],[6,10]],
    nodes:{0:1,1:2,4:['model','Agent runtime','Choose the next allowed step using the plan, prior observation and remaining budget. A new observation can send the loop back here.','Plan, pichhla result aur bacha budget dekh kar agla step chuno. Naya evidence chahiye toh loop yahaan lautega.'],
      5:3,8:['search','Tool call','An authorized tool fetches the scan or current policy. Its result is evidence, not permission for another action.','Allowed tool scan ya policy laata hai. Result evidence hai, agle action ki permission nahi.'],
      7:4,6:5,3:['db','Checkpoint','Retain the evidence and case version so a resumed run can detect a repeat.','Evidence aur case version bachao taaki restart par duplicate result pakad sako.'],
      10:6}
  },
  7: {
    title:['Background work and the browser reconnect path','Background job aur browser reconnect'],
    focus:1, edges:[[0,1],[1,2],[2,5],[5,4],[4,3],[3,0],[5,8],[8,7],[7,6],[6,3]],
    nodes:{0:1,1:2,2:3,5:4,4:5,3:['person','React state','Apply events in order and ignore duplicate IDs. The browser can also rebuild this state from a snapshot.','Events order mein lagao aur duplicate IDs chhodo. Snapshot se bhi state bana sakte ho.'],
      8:['db','Run snapshot','Persist the latest result independently of the live connection.','Live connection se alag latest result save karo.'],
      7:['lock','Reauthorize','Check current access when the browser returns to the same run.','Browser wapas aaye toh usi run ka access phir check karo.'],6:6}
  },
  8: {
    title:['The approval boundary','Approval ke baad bhi kya check hoga'],
    focus:7, edges:[[0,1],[1,2],[2,5],[5,4],[4,7],[6,7],[7,8],[7,10]],
    nodes:{0:1,1:2,2:3,5:4,4:['lock','Approved digest','Bind the approved action to the case version and exact arguments.','Case version aur exact arguments ko approval se baandho.'],
      6:['file','Current draft','Compute the digest of the payload about to be sent, even if the session is still valid.','Bhejne se pehle current payload ka digest nikalo, session valid ho tab bhi.'],
      7:5,8:6,10:['rule','Block changes','A mismatch stops the write. Show the changes and request new approval.','Mismatch par write roko. Changes dikhao aur nayi approval lo.']}
  },
  9: {
    title:['Evaluation cohorts and release gates','Alag groups se release decision tak'],
    focus:1, edges:[[1,3],[1,5],[3,6],[3,4],[6,7],[5,7],[4,7],[7,10],[10,11]],
    nodes:{1:1,3:2,5:4,4:['search','12 misses','Of 80 answerable questions, 12 lacked supporting evidence in the top five. Investigate retrieval before generation.','80 answerable sawaalon mein 12 ka proof top five mein nahi mila. Pehle retrieval check karo.'],
      6:3,7:5,10:6,11:['loop','Monitor','Compare canary corrections against the prior release and stop on a critical regression.','Canary corrections ko purane release se compare karo. Critical error aaye toh rollout roko.']}
  },
  10: {
    title:['What limits capacity at peak traffic?','Peak traffic mein bottleneck kahaan hai?'],
    focus:4, edges:[[0,1],[1,4],[3,4],[4,5],[4,7],[6,7],[5,8],[7,8]],
    nodes:{0:1,1:2,3:['grid','Peak factor ×3','Multiply the average arrival rate by three for this planning scenario.','Is example mein average arrival rate ko teen se multiply karo.'],
      4:3,5:4,6:['file','2,000 tokens','Average input tokens per call determine the input budget. Count output separately.','Average input tokens se input budget niklega. Output alag gino.'],7:5,8:6}
  },
  11: {
    title:['AWS ingestion and live inference','AWS par ingestion aur live inference'],
    focus:7, edges:[[0,1],[1,2],[2,5],[3,4],[4,7],[5,7],[7,6],[7,8],[8,11]],
    nodes:{0:1,1:2,2:3,5:4,3:['person','Live request','A reviewer starts an online lookup. Upload processing runs independently.','Reviewer live lookup karta hai. File processing alag chalti hai.'],
      4:5,7:['grid','Review service','Combine the permitted passages with the case question and send a scoped model request.','Allowed passages aur case question jod kar scoped request bhejo.'],
      6:['db','RDS','Keep case state and approval history in the transactional store.','Case state aur approval history transactional DB mein rakho.'],
      8:6,11:['search','CloudWatch','Inspect latency and errors without writing raw case documents into telemetry.','Raw documents log kiye bina latency aur errors dekho.']}
  },
  12: {
    title:['Five teams and their shared services','Paanch teams ka shared platform'],
    focus:4, edges:[[0,4],[1,4],[2,4],[3,4],[5,4],[4,6],[4,7],[4,8]],
    nodes:{0:2,1:3,2:4,3:5,5:6,4:1,6:['lock','Identity','Enforce tenant scope independently of the requesting application.','Har calling app par tenant scope enforce karo.'],
      7:['model','Model pool','Offer approved models through a common contract and track each app separately.','Approved models ka common contract rakho. Har app ka usage alag gino.'],
      8:['search','Evaluation','Share test infrastructure but keep each team’s acceptance criteria explicit.','Test system share karo, lekin har team ki acceptance criteria alag rakho.']}
  },
  13: {
    title:['Design documents and the tests they support','Design documents se test ka rishta'],
    focus:4, edges:[[1,3],[1,4],[1,5],[4,7],[5,7],[7,10],[3,6],[6,10]],
    nodes:{1:1,3:2,4:3,5:4,7:5,6:['rule','Test criteria','Convert performance and safety limits into checks with a clear pass or fail outcome.','Speed aur safety limits ko pass ya fail wale checks mein badlo.'],10:6}
  },
  14: {
    title:['How to defend a design under questioning','Panel ko design kaise samjhaayein'],
    focus:4, edges:[[0,1],[1,2],[2,4],[4,3],[4,5],[3,6],[5,8],[6,7],[8,7]],
    nodes:{0:1,1:2,2:3,4:4,3:['loop','Queue delay','When queueing dominates, isolate batch jobs and reserve interactive capacity.','Queue slow hai toh batch jobs alag karo aur interactive capacity bachao.'],
      5:['search','Search delay','When retrieval dominates, benchmark filters and ranking on the same test queries.','Search slow hai toh same queries par filters aur ranking benchmark karo.'],
      6:5,8:['rule','Quality check','Compare evidence recall before removing a ranking stage.','Ranking hataane se pehle evidence recall compare karo.'],7:6}
  },
  15: {
    title:['One write, two ways to find the receipt','Ek write ki receipt ke do raaste'],
    focus:5, edges:[[0,1],[1,2],[2,5],[5,4],[4,3],[3,6],[4,7],[7,6],[7,8]],
    nodes:{0:1,1:2,2:3,5:4,4:5,3:['file','R91 received','The successful response contains the receipt. Persist it against operation A17.','Response mein R91 mila. Ise A17 ke saath save karo.'],
      6:6,7:['search','Lookup A17','If the response is lost, query the original ID. A verified receipt leads to confirmation.','Response kho gaya toh original ID se status poochho. Verified receipt mile toh confirm karo.'],
      8:['person','Manual review','If the receiver cannot confirm a result, stop automatic writes and escalate.','Result confirm na ho toh automatic write roko aur review maango.']}
  },
  16: {
    title:['What to build before the capstone','Capstone se pehle kya taiyaar karein'],
    focus:7, edges:[[0,1],[1,2],[2,5],[1,4],[4,7],[5,7],[7,6],[7,8],[8,11]],
    nodes:{0:1,1:2,2:3,5:4,4:['file','API contract','Agree on the request and event schema early so the UI can use a mock service.','Request aur events ka format jaldi tay karo taaki UI mock service use kar sake.'],
      7:5,6:['lock','Access tests','Run revoked-access and tenant isolation tests before the final demo.','Demo se pehle revoked access aur tenant isolation test karo.'],
      8:6,11:['person','Mock panel','Demonstrate recovery and defend one trade-off with measured evidence.','Recovery dikhao aur measured evidence se trade-off samjhao.']}
  },
  17: {
    title:['Evidence behind the final recommendation','Final decision ke peeche ka proof'],
    focus:7, edges:[[1,4],[4,3],[4,5],[3,7],[4,7],[5,7],[7,10],[10,9],[10,11]],
    nodes:{1:1,4:2,3:3,5:4,7:5,10:6,9:['check','Release','Enable approved actions only once evidence, recovery and cost checks pass.','Evidence, recovery aur cost checks pass hone par hi actions chalu karo.'],
      11:['lock','Read only','If recovery fails, restrict the release to reviewed evidence until the write path passes.','Recovery fail ho toh write path pass hone tak sirf evidence review allow karo.']}
  }
};
