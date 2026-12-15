---
title: MCP.09 — MCP OAuth and Authentication
group: MCP Masterclass
summary: Follow a remote client from an HTTP challenge to a scoped case read.
---

### Case walkthrough

Meera signs in to ReviewDesk. The remote MCP server still needs proof that the client may read cases on her behalf. A session ID only identifies protocol state.

#### Discover

For a protected HTTP resource, inspect the 401 WWW-Authenticate challenge and protected resource metadata. Discover the authorization server from trusted metadata and verify its issuer. Use a registered client and exact redirect URI.

#### Delegate

For an interactive user, use authorization code with PKCE S256. Bind state to the initiating browser session. Request the intended MCP resource and minimum scope. OAuth delegates access, while OpenID Connect can establish user identity.

#### Exchange

Exchange the short-lived code with its verifier at the token endpoint, specifying the target resource. Keep credentials in a protected store. Send the access token as a Bearer header over TLS on each protected HTTP request.

#### Enforce

Validate token issuer, audience, expiry and required scopes using verified signatures or introspection. Check tenant and assignment separately. Reject invalid tokens with 401 and insufficient permissions with 403. Obtain separate downstream credentials instead of forwarding the incoming token.

#### Practice

Build a decision table covering expired, wrong audience, missing scope and valid but unassigned cases. Record where each request stops without recording tokens.

### Hinglish

Meera ReviewDesk mein login hai. Remote server ko phir bhi proof chahiye ki client uski taraf se case padh sakta hai. Session ID permission nahi hai.

#### Discover

401 challenge se resource metadata dekho. Trusted issuer verify karo. Registered client aur exact redirect URI use karo.

#### Delegate

User ke liye authorization code aur PKCE use karo. State browser session se jodo. Sirf zaroori scope maango. Login identity aur delegated access alag hain.

#### Exchange

Code ke saath verifier aur target resource bhej kar token lo. Token secure store mein rakho. Har protected request mein HTTPS par Bearer header do.

#### Enforce

Issuer, audience, expiry aur scope verify karo. Tenant aur assignment alag check karo. Invalid token par 401 aur kam permission par 403. Downstream ke liye alag token lo.

#### Practice

Expired token, galat audience, missing scope aur unassigned case ki table banao. Token log kiye bina rejection point likho.
