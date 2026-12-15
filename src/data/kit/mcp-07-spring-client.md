---
title: MCP.07 — Spring AI MCP Client
group: MCP Masterclass
summary: Connect a Spring host to multiple servers and control which callbacks reach the model.
---

### Case walkthrough

ReviewDesk needs CaseDesk for live records and PolicyDesk for written guidance. A slow policy service should leave a clearly labelled partial result rather than an invented answer.

#### Connect

Add spring-ai-starter-mcp-client and a named connection per server. Match transport, endpoint and client mode. Supply per-user authorization through the supported request customization layer. Never reuse user tokens across pooled requests.

#### Initialize

A synchronous client fits a blocking service. For reactive work use an async client and propagate context. Choose whether unavailable dependencies block startup. Check capabilities before listing tools and record which connection owns each callback.

#### Select

Adapt the discovered MCP tools through Spring AI tool callbacks. Filter by user, task and server before supplying callbacks to ChatClient. With direct calls the application chooses the tool deterministically. With a model loop the model suggests the next call and the host enforces limits.

#### Bound

Give the whole turn a deadline and divide it across discovery, reads and generation. Cancel abandoned work, isolate connection failures and close clients at shutdown. Keep missing evidence out of the final recommendation.

#### Practice

Set a two-second turn budget and delay PolicyDesk by three seconds. Check the host stops waiting, returns the gap and releases the connection.

### Hinglish

ReviewDesk ko live record aur policy dono chahiye. Policy service slow ho toh jo mila hai wahi dikhao aur missing evidence saaf likho.

#### Connect

Har server ki named connection banao. Endpoint aur mode match karo. Har request par sahi user ki authorization lagao. Pool mein token share mat karo.

#### Initialize

Blocking kaam ke liye sync aur reactive ke liye async client lo. Decide karo server down ho toh startup rokna hai ya nahi. Callback ka server yaad rakho.

#### Select

ChatClient ko sirf allowed callbacks do. Fixed lookup ke liye direct call karo. Model se suggestion lo toh har step par permission aur limit check karo.

#### Bound

Poore turn ka time budget baanto. Chhoda hua kaam cancel karo. Ek server fail ho toh doosra chalta rahe. Missing policy par recommendation roko.

#### Practice

Do second ka budget do aur policy ko teen second delay karo. Wait rukna chahiye aur resource release hona chahiye.
