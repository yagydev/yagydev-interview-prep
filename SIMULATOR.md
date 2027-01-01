# Interactive architecture simulator

Run `npm run dev` and open `/simulator` or `/simulator/llm-inference`. The Design menu and the existing inference lab link here. Use fictional prompts. No prompt is transmitted by the simulator. The development reference stream has no prompt input.

## Try it

1. Run the default case at 4×. Pause at Tokenization and inspect the IDs. Use Next to see the vector preview, parallel prompt processing and the first cache write.
2. Choose JSON to see the first sample. Decode starts after the first output frame. The next cache update reuses all previous positions and adds one. The teaching model uses 24 layers, 8 KV heads, a head dimension of 128 and two bytes per element. It has no real weights. The output sequence uses fixed candidate sets and seeded sampling, independent of the text.
3. Rewind on the timeline, inspect a prior span and replay. Changing a sampling control edits the next request. The animation clock is slowed for study. Speed never changes recorded measurements.
4. Reset, run Success and inject Provider fallback before prefill. Compare the second routing decision with the first. Model timeout repeats once and then fails. Failure injection branches a clean run at the current or a future stage. Start another run for another fault.
5. Select Local SSE demo in development and connect. The local service emits 19 spans of synthetic work with real elapsed times. It deliberately provides no token counts or prices. Disconnect or switch modes to drop the trace.
6. Select Live execution to consume a configured gateway. Playback controls operate on browser history. Pausing does not change the server execution. Only the last 500 events are retained. A paused position that ages out moves to the oldest retained event.

## Add an architecture

The typed boundary is `src/simulator/core/types.ts`. Supply a graph, scenario definitions and a pure execution handler for that graph. The LLM example lives in `src/simulator/inference`. Node IDs must be unique. Group nodes by subsystem. The layout places groups with Dagre and places children in definition order. Each handler produces a response, duration and optional metrics. Explicit next-edge IDs select a branch or loop. Without them the scheduler fans out across all non-loop edges. A join waits for one input per incoming edge. Fan-out can model a queued consumer independently of the producer. Use explicit intermediate nodes for queues or acknowledgments. Bound loops with handler conditions and a global event cap. Include tests for each path.

The store projects a prefix of the event log into component states. Simulated spans use virtual milliseconds from submission. Selecting a historical step shows the state through that step. The canvas and timeline use the same event IDs. The page composes an inference-specific request editor, metric summary and illustrative visualizations with reusable engine, state, canvas and telemetry modules. New domains supply their own editor and visualizations. Do not execute code from configuration.

## Live stream contract

Set `VITE_SIMULATOR_SSE_PATH` to a same-origin path such as `/telemetry/inference` at build time. Configure an authenticated gateway route ahead of the SPA rewrite. Without a route the live view stays disconnected. No production collector or credentials are included. The dev-only reference service runs under Vite at `/__simulator/trace`. It cannot resume interrupted traces.

A backend must authorize the browser session and requested tenant and trace, enforce origin checks, redact before transmission and disable intermediary caching and buffering. Never expose a collector or put credentials in the URL. The browser uses EventSource with same-origin cookies. The gateway maps OpenTelemetry spans and approved application events to a single ordered trace per connection. It must issue SSE IDs and honor Last-Event-ID on reconnect.

Example wire frames with invented IDs and times

```text
id: 0
data: {"traceId":"11111111111111111111111111111111","spanId":"2222222222222222","sequence":0,"nodeId":"client","start":0,"durationMs":2,"status":"success"}

id: 1
data: {"traceId":"11111111111111111111111111111111","spanId":"3333333333333333","parentSpanId":"2222222222222222","sequence":1,"nodeId":"gateway","edgeId":"client-gateway","start":2,"durationMs":8,"status":"success","decision":"allow"}

event: complete
data: {}

```

Sequence starts at zero. Use lowercase hexadecimal nonzero trace and span IDs. Start and duration are milliseconds relative to request submission. Follow the runtime schema in `src/simulator/telemetry/stream.ts`. Provide input, generated, approved and delivered as incremental counts exactly once per operation. Emit one delivered token per streaming span for TTFT and throughput. Do not assign counts to start notifications. End the connection with the named complete event. Resume within the same trace. Duplicates are ignored. Missing sequences, malformed frames and trace changes terminate the connection. EventSource handles transport retries with a three-retry ceiling. The viewer drops arbitrary attributes and redacts live payloads. Pricing remains unavailable in live mode.

## Validation

`npm run ci` checks the simulator TypeScript project, executes the Node suite, builds the app and checks existing size budgets. The reference stream integration test binds an ephemeral loopback port. Verify keyboard focus, desktop and 375 px layouts, fullscreen, reduced motion, light and dark themes, failure injection, provider routing and replay in the browser.

## Enterprise AI and distributed systems

Use the Architecture selector or open a deep link. Each example has a fixed illustrative request, a successful trace and an incident. Select a scenario before running or inject it before the affected step. Inspect the timeline to compare payloads and logical time. These simulations do not call external services or measure production latency.

- Open `/simulator/rag` to compare parallel keyword and semantic retrieval. Revoke access at the join to see why the application withholds an answer.
- Open `/simulator/agentic-rag` to inspect the second search for a missing exception. Compare `/simulator/mcp` tool discovery with `/simulator/a2a` task delegation.
- Open `/simulator/kafka` and select the invalid event. Follow the first attempt and two retries through durable dead-letter publication and offset advancement.
- Compare compensation in `/simulator/saga` with degraded service in `/simulator/resilience`. The latter trace includes the background cooldown and probe after the cached response.

## Interview lab

Choose timed (ten minutes) or untimed practice. Questions use the architecture's default success and first incident traces, independent of playback settings. Four questions have computed answers. Three spoken challenges use self-assessment. Completing all seven marks a study day and saves the best combined score locally for this architecture. Switching architectures or leaving the lab discards an unfinished attempt. No microphone or transcript is used.

## Streaming enterprise and distributed workflows

In development, select an architecture such as Kafka, choose Local SSE demo, select the incident and connect. The Vite service uses the same scenario plan as simulation. It measures synthetic waits with OpenTelemetry, runs simultaneous siblings together and sends completed spans in sequence order. Timing is illustrative. External brokers, models and tools are never contacted. Replay uses the received history.

For production, set `VITE_SIMULATOR_WORKFLOW_PATH` to a same-origin gateway prefix such as `/telemetry/workflows`. The viewer appends the selected architecture ID, for example `/telemetry/workflows/kafka`. The existing inference endpoint stays separate. Production never uses the development demo as a fallback.

Apply the live stream contract above. Include the matching `topic` in every workflow frame. Use the node and edge IDs from `build(topic)` in `src/simulator/workflows/build.ts`. For example the first Kafka span uses `"topic":"kafka","nodeId":"s0","sequence":0` in addition to the required span fields. A mismatched or missing workflow topic terminates playback. The original inference stream accepts an omitted topic or `llm-inference`.
