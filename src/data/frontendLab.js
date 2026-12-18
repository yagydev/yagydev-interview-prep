export const FX = {
F01: `flowchart TD
    A["Call stack runs synchronous code"] --> B{"Stack empty?"}
    B -->|"No"| A
    B -->|"Yes"| C["Drain ALL microtasks: promises, queueMicrotask"]
    C --> D["Browser may render a frame"]
    D --> E["Take ONE macrotask: timer, click, network"]
    E --> A`,
F02: `flowchart LR
    A["API response: unknown"] --> B["Runtime validation with a schema"]
    B --> C{"Valid?"}
    C -->|"Yes"| D["Typed data T flows into the app"]
    C -->|"No"| E["Typed error state, shown safely"]
    F["Compile time: TypeScript"] -.->|"erased at build"| G["Plain JavaScript at runtime"]`,
F03: `flowchart LR
    H["HTML bytes"] --> DOM["DOM tree"]
    CSS["CSS bytes"] --> CSSOM["CSSOM"]
    DOM --> RT["Render tree"]
    CSSOM --> RT
    RT --> L["Layout: sizes and positions"]
    L --> P["Paint: draw layers"]
    P --> C["Composite: GPU assembles the frame"]`,
F04: `flowchart TD
    S["setState called"] --> Q["Update scheduled with a priority lane"]
    Q --> R["Render phase: build work-in-progress fiber tree, can pause"]
    R --> D["Reconcile: compare new elements with the current tree"]
    D --> C["Commit phase: apply DOM changes, cannot pause"]
    C --> E["Layout effects, paint, then passive effects"]`,
F05: `sequenceDiagram
    participant U as User
    participant I as Input urgent update
    participant L as List transition update
    U->>I: types a
    I-->>U: input shows a at once
    I->>L: start the heavy list render in the background
    U->>I: types b before the list finished
    I-->>U: input shows ab at once
    Note over L: the old list render is dropped, a new one starts
    L-->>U: list for ab appears when ready`,
F06: `stateDiagram-v2
    [*] --> idle
    idle --> loading: FETCH
    loading --> success: RESOLVE
    loading --> error: REJECT
    error --> loading: RETRY
    success --> loading: REFRESH
    success --> idle: RESET`,
F07: `flowchart TD
    A["The UI feels slow"] --> B["Profile first, do not guess"]
    B --> C{"What is the cost?"}
    C -->|"Too many re-renders"| D["Move state down, memoize, stable props"]
    C -->|"Too many DOM nodes"| E["Virtualize long lists"]
    C -->|"Too much JavaScript"| F["Code split, lazy load"]
    D --> G["Measure again"]
    E --> G
    F --> G`,
F08: `flowchart TD
    D["A piece of state"] --> Q{"Where does the truth live?"}
    Q -->|"On the server"| S["Server state: query cache with refetch"]
    Q -->|"In the address bar"| U["URL state: filters, page, tab"]
    Q -->|"Only in this widget"| C["Local component state"]
    Q -->|"Shared across screens"| G["Global client state: store"]
    Q -->|"Being typed"| F["Form state"]`,
F09: `flowchart LR
    P["A page"] --> Q{"Same for every user?"}
    Q -->|"Yes, rarely changes"| SSG["SSG: built once, served from CDN"]
    Q -->|"Yes, changes sometimes"| ISR["ISR: regenerate every N seconds"]
    Q -->|"No, personal"| R{"Needs SEO or fast first paint?"}
    R -->|"Yes"| SSR["SSR or RSC on the server"]
    R -->|"No"| CSR["CSR: shell, then data in the browser"]`,
F10: `flowchart TD
    CDN["CDN"] --> SH["Shell: routing, auth, layout"]
    SH --> A["Remote A: Orders team"]
    SH --> B["Remote B: Payments team"]
    SH --> C["Remote C: Support team"]
    DS["Shared design system"] -.-> A
    DS -.-> B
    DS -.-> C
    K["Typed event contract"] -.-> SH`,
F11: `flowchart LR
    S["Source modules"] --> G["Module graph"]
    G --> T["Tree shaking: drop unused exports"]
    T --> SP["Code splitting: per route and lazy parts"]
    SP --> M["Minify and hash file names"]
    M --> CDN["CDN with long cache"]
    CDN --> B["Browser loads only what the route needs"]`,
F12: `sequenceDiagram
    participant B as Browser
    participant F as BFF
    participant O as Orders service
    participant U as Users service
    participant R as Recommendations
    B->>F: GET /home-screen
    par in parallel
        F->>O: orders
        F->>U: profile
        F->>R: suggestions
    end
    O-->>F: orders
    U-->>F: profile
    R-->>F: suggestions
    F-->>B: one shaped response`,
F13: `flowchart TD
    N["Need fresh data in the browser"] --> Q{"Who talks?"}
    Q -->|"Server to client only"| SSE["Server-Sent Events"]
    Q -->|"Both ways, low latency"| WS["WebSocket"]
    Q -->|"Rare updates, simple"| POLL["Polling or long polling"]
    SSE --> X["Auto reconnect, works over HTTP"]
    WS --> Y["Needs heartbeat, reconnect and scaling plan"]
    POLL --> Z["Wasteful if nothing changed"]`,
F14: `sequenceDiagram
    participant U as User
    participant UI as Chat UI
    participant BFF as BFF
    participant O as Orchestrator and LLM
    U->>UI: asks a question
    UI->>BFF: POST message and open a stream
    BFF->>O: guardrails, retrieval, model call
    O-->>BFF: tokens and citations
    BFF-->>UI: stream events
    Note over UI: buffer tokens, paint once per frame
    U->>UI: presses Stop
    UI->>BFF: abort the request
    BFF->>O: cancel generation`,
F15: `stateDiagram-v2
    [*] --> Planning
    Planning --> RunningTool: plan ready
    RunningTool --> Planning: read result
    RunningTool --> WaitingApproval: write action proposed
    WaitingApproval --> RunningTool: approved
    WaitingApproval --> Stopped: rejected
    RunningTool --> Done: goal reached
    Planning --> Stopped: user cancels
    Done --> [*]
    Stopped --> [*]`,
F16: `flowchart LR
    M["Measure: field data and lab data"] --> B["Set budgets: LCP, INP, CLS, JS size"]
    B --> F{"Biggest cost?"}
    F -->|"Network"| N["Compress, CDN, preconnect, cache"]
    F -->|"JavaScript"| J["Split, defer, remove dependencies"]
    F -->|"Images"| I["Right size, modern formats, lazy load"]
    N --> G["CI budget check blocks regressions"]
    J --> G
    I --> G`,
F17: `flowchart TD
    U["Untrusted input: user text, AI output, URLs"] --> E["Escape or sanitize before render"]
    E --> R["Render as text by default"]
    CSP["Content Security Policy"] -.-> R
    T["Session in httpOnly cookie"] --> CS["CSRF token or SameSite"]
    DEP["Dependencies"] --> SC["Lockfile, audit, review updates"]
    AI["Model output"] --> U`,
F18: `flowchart TD
    TK["Design tokens: color, space, type"] --> CO["Components: Button, Input, Dialog"]
    CO --> PA["Patterns: forms, tables, empty states"]
    PA --> AP["Product apps"]
    GV["Governance: versioning, deprecation, contribution"] -.-> CO
    DOC["Docs and usage guidance"] -.-> CO
    AP -->|"feedback"| GV`,
F19: `flowchart LR
    S["Semantic HTML first"] --> K["Keyboard reachable and operable"]
    K --> F["Visible, logical focus"]
    F --> A["ARIA only to fill real gaps"]
    A --> C["Contrast, zoom, motion preferences"]
    C --> T["Test with a screen reader and keyboard"]`,
F20: `flowchart TD
    E["End-to-end: few, slow, high confidence"] --> I["Integration: key flows with mocked network"]
    I --> C["Component: behaviour as a user sees it"]
    C --> U["Unit: many, fast, pure logic"]
    V["Visual and accessibility checks"] -.-> C
    K["Contract tests with the API"] -.-> I`,
F21: `flowchart LR
    B["Browser: errors, vitals, traces"] --> CO["Collector"]
    S["Backend: logs, metrics, traces"] --> CO
    CO --> D["Dashboards and SLOs"]
    D --> A{"Error budget burning?"}
    A -->|"Yes"| P["Alert, incident, rollback or fix"]
    A -->|"No"| R["Ship features"]
    P --> PM["Blameless postmortem"]`,
F22: `flowchart LR
    C["Commit"] --> B["Build"]
    B --> T["Test and lint"]
    T --> SC["Security scan"]
    SC --> ST["Deploy to staging"]
    ST --> CA["Canary: small share of users"]
    CA --> PR["Full production"]
    CA -->|"errors rise"| RB["Automatic rollback"]
    PR --> MO["Monitor"]`,
F23: `flowchart TD
    R["Requirements and constraints"] --> O["List realistic options"]
    O --> M["Score against the pillars: cost, speed, reliability, security, effort"]
    M --> D["Decide and write an ADR"]
    D --> RV["Review when the context changes"]
    RV --> O`,
F24: `flowchart LR
    R["R: Requirements"] --> A["A: Architecture"]
    A --> D["D: Data model and state"]
    D --> I["I: Interface and states"]
    I --> O["O: Optimisations and trade-offs"]
    O --> M["Metrics and rollout plan"]`,
};

export const GROUP_INTRO = {
'Language and browser': ['Pehle zameen: JavaScript, types aur browser', 'First the ground: JavaScript, types and the browser', 'Anaya ka chat copilot har jawab ke baad 2 second freeze hota hai. Kuch toota nahi, bas ek thread par ek bada kaam chal raha hai. Yahan se hum us freeze ki jad tak jaate hain: event loop, types aur browser ka rendering pipeline.', 'Anaya\'s chat copilot freezes for two seconds after every answer. Nothing is broken, one big job is simply running on the only thread. Here we trace that freeze to its roots: the event loop, types and the browser rendering pipeline.'],
'React in depth': ['Phir React: screen kaise badalti hai', 'Then React: how the screen changes', 'Freeze ka matlab samajh aaya, ab sawal hai ki React itna kaam kyun kar raha hai. Hum dekhenge Fiber, concurrent rendering, hooks aur optimisation, taaki har keystroke par poori list dobara na bane.', 'Now we know what a freeze is, the question is why React is doing so much work. We look at Fiber, concurrent rendering, hooks and optimisation, so a keystroke does not rebuild the whole list.'],
'Architecture and delivery': ['Ab bada picture: state, rendering, teams aur delivery', 'The bigger picture: state, rendering, teams and delivery', 'Copilot ab bank ke 6 teams use karti hain. Kaun sa state kahan rahe, page kahan render ho, teams kaise alag deploy karein, bundle kaise chhota rahe aur data browser tak kaise pahunche: yeh architecture ke faisle hain.', 'Six bank teams now share the copilot. Where state lives, where pages render, how teams deploy apart, how bundles stay small and how data reaches the browser: these are architecture decisions.'],
'GenAI and agentic frontends': ['AI wali screen: stream, approval aur agent', 'The AI screen: streams, approvals and agents', 'Ab asli test: tokens stream hote hain, agent tools chalata hai, aur kuch actions par insaan ki manzoori chahiye. Interface ko bharosa dena hai bina dhoka diye.', 'Now the real test: tokens stream in, an agent runs tools, and some actions need a human yes. The interface must earn trust without deceiving.'],
'Engineering quality and operations': ['Production mein tikna: speed, security, quality aur operations', 'Staying alive in production: speed, security, quality and operations', 'Launch ke baad kaam shuru hota hai. Performance budget, XSS se bachav, accessible design system, tests, monitoring aur safe deployment: yahi cheezein copilot ko saal bhar chalati hain.', 'The work starts after launch. Performance budgets, XSS defence, an accessible design system, tests, monitoring and safe deployment keep the copilot running all year.'],
'Case studies': ['Antim: sab kuch ek design interview mein', 'Finally: all of it in one design interview', 'Ab Anaya ko interview mein poochha jaata hai: "Ek AI copilot ka frontend design karo." Jo bhi ab tak seekha, RADIO framework mein sajaana hai.', 'Now Anaya is asked in an interview: "Design the frontend of an AI copilot." Everything learnt so far gets arranged into the RADIO framework.'],
};

export const OPEN = [
'Ek thread, ek freeze, chaubees sawal', 'One thread, one freeze, twenty-four questions',
'Anaya ek bank ke AI copilot ki frontend engineer hai. Ek din support team shikayat karti hai: "Jawab aane ke baad screen do second ke liye atak jaati hai." Anaya sochti hai ki yeh ek bug hai. Jaanch karne par pata chalta hai ki yeh ek bug nahi, chaubees cheezon ka silsila hai: JavaScript ka thread, browser ka rendering, React ke re-renders, state kahan rakhi, page kahan render hua, bundle kitna bada hai, stream kaise aata hai, security, accessibility, tests aur deployment. Is lab mein har cheez ko Anaya ki kahani ke saath khud chala ke dekho.',
'Anaya is a frontend engineer on a bank\'s AI copilot. One day support complains: "The screen hangs for two seconds after an answer arrives." She assumes a bug. Digging in, she finds it is not one bug but a chain of twenty-four topics: the JavaScript thread, browser rendering, React re-renders, where state lives, where pages render, bundle size, how the stream arrives, security, accessibility, tests and deployment. In this lab you run each one yourself, alongside her story.',
];
export const REFS = [
['MDN Web Docs', 'https://developer.mozilla.org/'], ['React documentation', 'https://react.dev/'], ['web.dev: Core Web Vitals', 'https://web.dev/articles/vitals'], ['TypeScript handbook', 'https://www.typescriptlang.org/docs/'], ['WCAG 2.2 quick reference', 'https://www.w3.org/WAI/WCAG22/quickref/'], ['OWASP Cheat Sheet Series', 'https://cheatsheetseries.owasp.org/'], ['Google SRE book: SLOs', 'https://sre.google/sre-book/service-level-objectives/'],
];
