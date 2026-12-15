---
title: MCP.06 — Spring Boot MCP Server
group: MCP Masterclass
summary: Expose a narrow Java service as a read-only tool and test its access boundary.
---

### Case walkthrough

A bank already has a Spring Boot case service. Meera needs page status, but the internal entity also contains identity documents. Build a small adapter that cannot serialize the entire record.

#### Configure

Pin a Spring AI BOM compatible with your Boot release. Add spring-ai-starter-mcp-server-webmvc for a blocking repository. Select STREAMABLE and SYNC. Keep the endpoint private until authentication, origin checks and request limits are configured.

#### Register

Publish a Spring bean with an @McpTool method and a descriptive @McpToolParam. Enable annotation scanning for your version. Use a concrete return record for predictable serialization. Inspect tools/list to catch missing registration and parameter name changes.

#### Authorize

Resolve the authenticated principal inside the trusted boundary. Validate the case ID, check assignment and query by tenant and case in one repository operation. Project only page number and review status. Use a bounded transaction and database timeout.

#### Operate

Translate expected business failures to safe tool errors. Hide stack traces and record a trace ID, outcome and duration. Test the complete handshake, listing and invocation against a running server, including an unassigned reviewer.

#### Practice

Add a private notes column to a test entity. Assert the serialized tool output remains unchanged and an unassigned user receives no status.

### Hinglish

Bank ke Spring Boot service mein poora customer record hai. Meera ko bas page status chahiye. Adapter sirf zaroori fields ka response banayega.

#### Configure

Boot ke compatible BOM aur MVC starter chuno. Blocking repository ke liye SYNC rakho. Login, origin aur size checks lagne tak endpoint private rakho.

#### Register

Spring bean par @McpTool lagao aur parameter describe karo. Scanner aur tools/list se verify karo ki naam aur fields sahi publish hui hain.

#### Authorize

Login se user lo. Case ID aur assignment verify karke tenant ke saath query karo. DTO mein sirf page aur status do. Database timeout lagao.

#### Operate

User ko safe error do. Stack trace mat dikhao. Trace ID aur duration log karo. Real server par handshake, list aur allowed aur denied calls test karo.

#### Practice

Entity mein private note jodo. Output same rehna chahiye aur doosre reviewer ko status nahi milna chahiye.
