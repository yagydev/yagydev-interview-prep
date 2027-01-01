---
title: Five ways to speed up LLM inference
group: Visual guides
summary: Find where a request spends time, then choose a change that fits the bottleneck. A faster first token and a faster complete answer can require different fixes.
---
Imagine a support assistant that takes a long time to start answering but streams smoothly once it starts. First separate queue time from prompt processing (prefill). Then measure the gaps between generated tokens (decode). Compare the same prompt lengths, output lengths and concurrency before and after each change.

### Quantization

**Large weights → smaller numeric representation → fewer bytes to move**

A serving engine can store groups of weights as low-precision values plus scaling information. In an illustrative example, one billion 16-bit weights occupy about 2 GB. At 8 bits they take about 1 GB before scales and other overhead. The rest of the application still needs memory.

Try this when weights barely fit on the device or decoding spends most of its time reading them. Check hardware support, tokens per second and task accuracy. Conversion overhead can cancel the speedup.

### Paged attention

**Growing conversation → logical token blocks → available GPU blocks**

The keys and values from earlier tokens form a KV cache. A block table lets a request use scattered memory as one ordered history. When a short conversation finishes, another can claim its freed blocks.

This helps serve mixed lengths without reserving a maximum-sized buffer per request. The last block can still have unused space. Measure concurrent requests and rejected admissions at a fixed latency target.

### FlashAttention

**Query tile → stream key and value tiles → update a running result**

A straightforward attention implementation writes a large score matrix to device memory and reads it back. A tiled implementation keeps small working sets close to the compute units and updates the softmax normalization as it goes.

This computes dense attention without storing the whole intermediate matrix. Long prompts can benefit during prefill. Dense attention still compares token pairs, so benchmark representative context lengths.

### Continuous batching

**Step one [A, B] → B finishes → step two [A, C]**

The scheduler can admit C while A is still generating. This avoids leaving a slot idle until the longest answer finishes. Memory and token budgets limit how much work fits in each step.

Watch the slowest users as load increases. A large incoming prompt can delay active streams. Try smaller prefill chunks and compare throughput with the 95th percentile gap between tokens.

### Speculative decoding

**Draft several tokens → verify together → keep the accepted prefix**

A cheaper model proposes a continuation. The target checks it in a single forward pass. At the first rejection, a correct sampling implementation draws a correction and discards the remaining draft. A later token depended on the rejected history.

Try this when one stream is slow and the draft often agrees with the target. Track accepted tokens per verification and end-to-end latency including drafting. Poor agreement can make the extra work a loss.

### Interview drill

**Why did throughput improve while the first token got slower?**

A larger batch may keep the device busy while each request waits longer to enter. I would separate queue delay from prefill, compare short and long prompts under the same load, and choose the largest batch that meets the latency target. These diagrams explain mechanisms. They are not measured speedup claims.
