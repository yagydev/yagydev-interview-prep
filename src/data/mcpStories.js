// One case follows the employee, the platform architect and the payment operator.
// Each diagram has a title and three beats in reading order.
export const diagramStories = {
  three: {
    en: ['Who answers Meera’s question?',
      'Meera opens Banking Copilot and asks, “Why was Ravi’s transfer flagged?” Start at the host. The model proposes a transaction lookup through function calling.',
      'Follow the two-way A2A arrows. The host can ask Fraud to investigate and Support to prepare an explanation. Each agent returns its own result.',
      'Follow the MCP arrows down. Each client uses the shared gateway to reach an approved server. Account data comes from the Account API, transfers from the Transaction API and rules from the policy store.'],
    hi: ['Meera ka sawaal kaun samjhega?',
      'Meera Banking Copilot kholti hai. “Ravi ke transfer par flag kyun laga?” Host se shuru karo. Model function calling se transaction lookup suggest karta hai.',
      'A2A ke dono taraf waale arrows dekho. Host Fraud agent se jaanch aur Support agent se customer ke liye explanation maang sakta hai. Dono apna result lautate hain.',
      'Ab MCP arrows ke saath neeche aao. Har client shared gateway se approved server tak jaata hai. Account API se account, Transaction API se transfer aur policy store se rules milte hain.']
  },
  wrap: {
    en: ['Fifty endpoints and one question',
      'On the left, Farhan shows Meera the bank’s raw endpoints. Several mention transactions. Which one answers her question?',
      'The wrapper in the middle groups API calls by business purpose and validates the fields each task accepts.',
      'On the right she picks find_suspicious_transactions for the investigation. A financial summary would be too broad. Eligibility answers a different question about whether a payment may proceed.'],
    hi: ['Pachaas endpoints aur ek sawaal',
      'Left par Farhan bank ke raw endpoints dikhata hai. Kai naamon mein transaction likha hai. Meera ka sawaal kaunsa solve karega?',
      'Beech ka wrapper business kaam ke hisaab se API calls jodta hai aur har kaam ke input fields check karta hai.',
      'Right par Meera jaanch ke liye find_suspicious_transactions chunti hai. Financial summary mein extra data aayega. Eligibility se pata chalega ki payment aage badh sakti hai ya nahi.']
  },
  auth: {
    en: ['Where the transfer can stop',
      'Meera hands the case to Arjun, a payment operator. From React, follow his proposed action to the first diamond. The host checks policy, consent and any required approval for this exact transfer.',
      'An expired approval takes the rejection branch. Even with approval, the MCP server checks the token, scope and Arjun’s right to operate account A101.',
      'The Payment API checks the beneficiary and limit. Only the valid branch reaches execution and audit. Try removing entitlement while leaving approval on.'],
    hi: ['Transfer kahaan ruk sakta hai?',
      'Meera case payment operator Arjun ko deti hai. React se pehle diamond tak chalo. Host policy, consent aur isi transfer ke liye zaroori approval check karta hai.',
      'Approval expire hua toh rejection branch milegi. Approval ho tab bhi MCP server token, scope aur A101 par Arjun ka haq check karta hai.',
      'Payment API beneficiary aur limit dekhti hai. Sirf valid branch execution aur audit tak jaati hai. Approval on rakh kar entitlement hata ke dekho.']
  },
  bad: {
    en: ['The token reaches the wrong counter',
      'In a rehearsal, Farhan follows the first arrow from the host. Token A names the MCP server as its audience.',
      'The next arrow forwards that same token to the Payment API. The intended recipient has changed but the token has not.',
      'The Payment API should reject the audience mismatch. Arjun’s login alone cannot authorize this second hop. Switch tabs to see the delegated route.'],
    hi: ['Token galat counter par pahuncha',
      'Rehearsal mein Farhan host se pehla arrow follow karta hai. Token A ki audience MCP server hai.',
      'Agla arrow wahi token Payment API tak le gaya. Jise token mila woh badal gaya, par token ki audience wahi rahi.',
      'Payment API ko audience mismatch par request rokni chahiye. Sirf Arjun ka login doosre hop ke liye kaafi nahi hai. Agle tab mein delegation dekho.']
  },
  good: {
    en: ['Two recipients, two tokens',
      'Read from the top. Arjun starts the action and the host obtains a narrowly scoped Token A for the MCP server. The host sends it with tools/call.',
      'The server checks issuer, expiry, audience, scopes and entitlement. In this design it then obtains Token B from the authorization server for the Payment API.',
      'The API verifies the delegated identity and account rights. Follow the return arrows back to the host. The result travels back through MCP. Token B stays downstream.'],
    hi: ['Do recipients ke liye do tokens',
      'Upar se padho. Arjun action shuru karta hai. Host MCP server ke liye limited scope ka Token A leta hai aur tools/call ke saath bhejta hai.',
      'Server issuer, expiry, audience, scopes aur entitlement check karta hai. Is design mein phir authorization server se Payment API ke liye Token B leta hai.',
      'API delegated identity aur account rights check karti hai. Wapas jaate arrows dekho. MCP se result host tak aata hai. Token B downstream hi rehta hai.']
  },
  inj: {
    en: ['A note in Ravi’s transaction',
      'Meera opens a transaction note. Buried in the text is an unrelated request to send the account report elsewhere.',
      'Follow the arrow from the note to the proposed action. The model can read the note and suggest an action. The policy check uses Meera’s actual permissions and task.',
      'An unrelated export follows the block-and-audit branch. An authorized lookup can take the permitted branch. Inspect which action the policy is deciding on.'],
    hi: ['Ravi ke transaction mein ek note',
      'Meera transaction note kholti hai. Beech mein account report kahin aur bhejne ki baat likhi hai.',
      'Note se proposed action tak arrow dekho. Model note padh kar action suggest kar sakta hai. Policy check Meera ke asli permissions aur kaam par hota hai.',
      'Bina permission ka export block aur audit branch par gaya. Allowed lookup doosri branch le sakta hai. Dekho policy kis action ka faisla kar rahi hai.']
  },
  tri: {
    en: ['Three paths meet at one agent',
      'Farhan marks three inputs to the diamond. The agent can read Ravi’s note, see private balances and send email.',
      'Together these capabilities create a possible disclosure path. The warning describes exposure. It does not establish that a message was sent.',
      'Turn off the outbound channel below. Meera can still inspect the note, but this agent can no longer send the balance through that channel. Other paths still need review.'],
    hi: ['Teen raaste ek agent par mile',
      'Farhan diamond mein aate teen arrows dikhata hai. Agent Ravi ka note padh sakta hai, private balance dekh sakta hai aur email bhej sakta hai.',
      'Teeno saath hon toh data bahar jaane ka risk hai. Warning se yeh saabit nahi hota ki email gaya.',
      'Neeche outbound channel off karo. Meera note dekh sakti hai par agent ab us channel se balance nahi bhej sakta. Baaki raaste bhi check karne hain.']
  },
  arch: {
    en: ['Follow Arjun’s request across the bank',
      'Start at React. The edge gateway admits the request. Inside the host, the orchestrator loads session context, offers filtered tools to the model and sends its proposal for policy and approval checks.',
      'Follow the client manager to the MCP gateway. It validates the token, limits load and routes only to registered servers. Choose the Payment branch for Arjun’s transfer. The other branches serve account, fraud and policy queries.',
      'The Payment API records the business change and outbox event together for later Kafka delivery. The dotted lines send diagnostics to observability. To verify the transfer, read the business record.'],
    hi: ['Bank mein Arjun ki request ka safar',
      'React se shuru karo. Edge gateway request andar leta hai. Host ka orchestrator session context laata hai, model ko filtered tools deta hai aur proposal policy aur approval check ke liye bhejta hai.',
      'Client manager se MCP gateway tak aao. Gateway token check karta hai, load limit karta hai aur sirf registered servers ko call bhejta hai. Arjun ke liye Payment branch chuno. Baaki branches account, fraud aur policy queries ke liye hain.',
      'Payment API business change aur outbox event saath save karti hai. Event baad mein Kafka par jaata hai. Dotted lines diagnostics bhejti hain. Transfer confirm karne ke liye business record dekho.']
  },
  pay: {
    en: ['The missing ₹50,000 receipt',
      'Arjun sends PAYMENT-701. Read down the three columns. The host calls the Payment MCP server, which carries the same business key to the Payment API.',
      'The API records success and replies to the server. The reply to the host gets lost. Arjun sees a timeout even though the debit has posted.',
      'The lower arrows are a status lookup. The API reads the saved outcome for PAYMENT-701 and the server returns it. Arjun can show Meera the receipt without another debit.'],
    hi: ['₹50,000 ki receipt kahaan gayi?',
      'Arjun PAYMENT-701 bhejta hai. Teen columns ko upar se neeche padho. Host Payment MCP server ko call karta hai aur server wahi business key Payment API tak le jaata hai.',
      'API success save karke server ko reply deti hai. Host tak reply nahi pahuncha. Debit ho chuka hai par Arjun ko timeout dikha.',
      'Neeche ke arrows status lookup hain. API PAYMENT-701 ka saved result padhti hai aur server use lautata hai. Arjun bina doosre debit ke Meera ko receipt dikha sakta hai.']
  },
  payd: {
    en: ['Would you press Pay again?',
      'Farhan covers the receipt and asks Arjun to start at “Unknown”. Look up the original key first. Success means show the existing result.',
      'If pending, wait or reconcile. If the outcome remains unknown, escalate. A missing record alone cannot prove the debit never happened.',
      'For “Not found”, follow the second diamond. Only an explicit retry contract permits another attempt with the same key and unchanged details. Otherwise escalate.'],
    hi: ['Kya Pay dobara dabayenge?',
      'Farhan receipt chhupa kar Arjun ko “Unknown” se shuru karne ko kehta hai. Pehle original key se status dekho. Success mile toh wahi result dikhao.',
      'Pending ho toh ruko ya reconcile karo. Unknown rahe toh escalate karo. Record na milne se yeh pakka nahi ki debit nahi hua.',
      '“Not found” se doosre diamond par jao. Contract retry allow kare tabhi same key aur wahi details se phir try karo. Warna escalate karo.']
  },
  trace: {
    en: ['Meera reconstructs the call',
      'Begin at React and follow the trace into the host run. The model receives permitted tools and returns its intent. The host checks policy and approval before the RPC leaves.',
      'Track the RPC across the gateway, MCP server and business API. In the waterfall above, the API runs from 350 to 750 ms. The two model spans together take 500 ms.',
      'Follow the result back to the host. The model drafts the response and React receives the stream. Meera links the redacted audit record to the payment ID to confirm what actually happened.'],
    hi: ['Meera ne call ka safar joda',
      'React se trace ko host run tak follow karo. Model ko allowed tools milte hain aur woh intent lautata hai. RPC bhejne se pehle host policy aur approval check karta hai.',
      'RPC ko gateway, MCP server aur business API tak dekho. Upar waterfall mein API 350 se 750 ms tak chali. Dono model spans ne milkar 500 ms liye.',
      'Result ke saath host tak wapas aao. Model jawab banata hai aur React ko stream milti hai. Meera redacted audit record ko payment ID se mila kar outcome confirm karti hai.']
  }
};

export const flowScenes = {
  poison: [
    'Yesterday Meera approved a balance lookup. Today the same tool name carries a new description. Change the text below and compare the fingerprints. Farhan pauses the tool until a reviewer checks the new definition and its deployment.',
    'Kal Meera ne balance lookup approve kiya tha. Aaj naam wahi hai par description badal gaya. Neeche text badal kar fingerprints milao. Farhan tool rokta hai jab tak reviewer nayi definition aur deployment check na kar le.'
  ],
  over: [
    'Meera needs a single balance. Farhan asks why the assistant would need access to every table. Read each row from left to right and identify which permission the narrower tool removes.',
    'Meera ko sirf ek balance chahiye. Farhan poochta hai, “Assistant ko har table ka access kyun dein?” Har row mein left se right dekho ki chhote tool se kaunsi permission hat gayi.'
  ],
  supply: [
    'A vendor sends a new build just before the branch opens. Farhan checks who built it, what it can read and where it can connect. He keeps the last reviewed build available in case the update fails.',
    'Branch khulne se pehle vendor ka naya build aaya. Farhan dekhta hai kisne banaya, kya padh sakta hai aur kahaan connect karega. Update fail hua toh pichhla reviewed build ready hai.'
  ],
  scale: [
    'At noon the branch manager worries about 100,000 users. Farhan starts with the 10% who are active. Two requests per minute each and four tool calls per request give about 1,333 calls per second. Double the average call time and watch how many calls overlap.',
    'Dopahar mein manager ko ek lakh users ki chinta hai. Farhan pehle 10% active users ginta hai. Har minute do requests aur har request mein chaar tool calls se lagbhag 1,333 calls per second banti hain. Average time double karke dekho kitni calls saath chalti hain.'
  ],
  eval: [
    'Meera tests 1,000 prompts. The model makes 940 correct choices. She separates the remaining 60 into 35 wrong selections and 25 unresolved cases. Try changing the split while keeping accuracy fixed. Which examples would you review first?',
    'Meera 1,000 prompts test karti hai. Model ke 940 choices sahi hain. Baaki 60 mein 35 galat choices aur 25 unresolved cases hain. Accuracy same rakh kar split badlo. Pehle kaunse examples check karoge?'
  ],
  qa: [
    'The review panel asks Farhan why a valid login did not guarantee permission to pay. Before opening his answers, follow Arjun’s request from the host to the account check and name who can stop it.',
    'Panel Farhan se poochta hai, “Login sahi tha, phir bhi payment kyun ruk sakti thi?” Jawab kholne se pehle Arjun ki request host se account check tak le jao aur batao kaun rok sakta hai.'
  ],
  lab: [
    'Meera closes Ravi’s case with one receipt. For the handover, Arjun rehearses a lost reply in the sandbox. Use the checklist below to show that the team can recover the original result and explain every authorization decision.',
    'Meera ek receipt ke saath Ravi ka case band karti hai. Handover ke liye Arjun sandbox mein reply loss simulate karta hai. Checklist se dikhao ki team original result la sakti hai aur har permission ka reason samjha sakti hai.'
  ]
};
