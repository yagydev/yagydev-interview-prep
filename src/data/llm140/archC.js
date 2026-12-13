// Architect-level spoken answers (part C): KV cache, FlashAttention, serving, quantisation, speculative decoding, coding.
export const ARCH_C = {
Q471: `The KV cache stores the key and value vectors of every previous token, for every layer, during generation. When the model generates the next token, it computes the query, key and value only for that new token, appends the new key and value to the cache, and attends over the cached keys and values instead of recomputing them for the whole sequence.

It turns each decode step from reprocessing the entire context into processing one token, which is essential for practical latency.

The architect’s view is that the KV cache is the main consumer of GPU memory in serving after the weights. Its size grows with layers, key-value heads, head dimension, context length and the number of concurrent requests. It therefore determines how many users fit on a GPU, which drives cost. That is why we use grouped-query attention, paged attention to avoid fragmentation, KV-cache quantisation, prefix caching for shared prompts, and limits on maximum context per tier.`,
Q472: `Without it, generating token t would require recomputing keys and values for all t minus 1 previous tokens in every layer, so generating n tokens would cost on the order of n squared projections, and long answers would become dramatically slower. Because of the causal mask, past keys and values never change, so recomputing them is pure waste.

With the cache, each step computes projections for one new token and reads the stored keys and values. Per-step work becomes roughly constant in compute, plus attention reading the cache, which grows linearly with context.

The trade-off is memory: for a 70-billion-parameter model with grouped-query attention, around 320 kilobytes per token, so a 32,000-token conversation needs about 10 gigabytes. In capacity planning I size GPU memory as weights plus KV cache for the target concurrency and context length, and that calculation, not raw compute, usually decides how many GPUs a service needs.`,
Q474: `The key and value tensors produced in every attention layer, for every past token and every key-value head. Typically each layer stores K and V shaped batch by key-value heads by sequence length by head dimension. With RoPE, keys are cached already rotated. Queries are not cached because each query is only used once, at the step it is created; the hidden states and feed-forward activations are also not kept.

In paged attention systems like vLLM, these tensors are stored in fixed-size blocks, for example 16 tokens per block, managed like virtual memory pages, so requests do not need contiguous memory and blocks for shared prefixes can be reused across requests.

Knowing exactly what is cached matters for optimisation decisions: grouped-query attention reduces the number of key-value heads, KV-cache quantisation to FP8 or INT8 halves the bytes, and prefix caching shares blocks for common system prompts across users.`,
Q477: `In decode, each new token needs attention against all previous tokens. Without caching, the model would run the full sequence again through every layer to regenerate their keys and values. With caching, those keys and values are computed exactly once, when each token is first processed, and reused at every later step.

So a decode step does three things: compute Q, K and V for one token; append K and V to the cache; and attend the single query over the cached keys and values. The expensive part shifts from recomputation to reading memory: each step reads all model weights plus the cache, which is why decode is memory-bandwidth-bound.

The same idea extends across requests. Prefix caching reuses cached keys and values for identical prompt prefixes, such as a long shared system prompt or a document used by many questions, cutting time to first token and cost. Providers expose this as prompt caching with discounted pricing, which is a significant design lever for an architect.`,
Q478: `Linearly: every additional token adds a fixed number of bytes per layer, so memory equals bytes per token multiplied by context length, multiplied again by the number of concurrent sequences. Doubling the context doubles the cache; doubling concurrent users doubles it again.

This is why long contexts are expensive in serving, even when the price per token looks low. A Llama-3-70B-class model needs about 320 kilobytes per token in FP16, so 100 concurrent users at 8,000 tokens each need about 260 gigabytes of KV cache, more than three 80-gigabyte GPUs just for the cache.

Mitigations an architect can choose: grouped- or multi-query attention models; KV-cache quantisation to FP8; paged attention to eliminate fragmentation; prefix caching for shared prompts; context limits per product tier; summarising or truncating conversation history; and routing very long requests to dedicated capacity so they do not starve short requests.`,
Q479: `KV memory equals 2, for keys and values, times number of layers, times number of key-value heads, times head dimension, times bytes per element, times tokens, times concurrent sequences.

Example for a Llama-3-70B-class model: 80 layers, 8 key-value heads with grouped-query attention, head dimension 128, FP16 at 2 bytes. Per token: 2 times 80 times 8 times 128 times 2 equals 327,680 bytes, about 320 kilobytes. For an 8,000-token context that is about 2.6 gigabytes per sequence; for 32 concurrent sequences, about 84 gigabytes.

Compare with the weights: 70 billion parameters in FP16 is about 140 gigabytes. So on a node of eight 80-gigabyte GPUs, after weights and overhead, roughly 400 gigabytes remain for cache, and the formula tells you the maximum concurrency at a given context length. If the model used full multi-head attention with 64 key-value heads, the cache would be eight times larger, which is exactly why GQA matters.`,
Q484: `Because the KV cache stores keys and values per key-value head, and GQA reduces the number of key-value heads while keeping many query heads. For example, 64 query heads might share 8 key-value heads, so each group of 8 query heads attends with the same keys and values. The cache shrinks by the ratio of query heads to key-value heads, here eight times.

Quality stays close to full multi-head attention because queries still differ per head, while multi-query attention, with one shared key-value head, saves more but loses more quality.

The benefits are practical: more concurrent users per GPU, longer contexts and faster decode, because each step reads less memory. It also reduces communication in tensor-parallel serving. When I compare open models for self-hosting, the key-value head count is one of the first specifications I check, because it directly changes cost per user.`,
Q486: `Prefill is the first phase of inference: the model processes the entire prompt in one parallel forward pass, computes keys and values for every prompt token and writes them into the KV cache, and produces the logits for the first output token.

Because all prompt tokens are processed together as large matrix multiplications, prefill is compute-bound and uses the GPU efficiently. Its duration grows with prompt length, and for long prompts attention adds quadratic cost, so it largely determines time to first token.

Architecturally, I manage prefill by keeping prompts lean, using prefix caching for repeated system prompts and documents, and, in large deployments, using chunked prefill so long prompts do not block other users’ decode steps, or even disaggregated serving where prefill and decode run on separate GPU pools sized for their different bottlenecks.`,
Q487: `Decode is the second phase: generating output tokens one at a time. Each step takes the last token, computes its query, key and value, appends to the KV cache, attends over the whole cache, runs the feed-forward layers and produces logits for the next token, then repeats until a stop condition.

Each step does little compute but must read all the model weights and the request’s KV cache from GPU memory, so decode is memory-bandwidth-bound. Its speed is measured as time per output token or inter-token latency, typically 10 to 50 milliseconds.

Because a single request barely uses the GPU’s compute during decode, serving systems batch many requests’ decode steps together, so one read of the weights produces tokens for dozens of users. That is the economics of LLM serving: throughput comes from batching decode, and cost per token falls as concurrency rises until latency SLOs are reached.`,
Q488: `Because prefill processes many tokens at once. For a prompt of n tokens, every weight matrix is multiplied by an n-by-d matrix, so each byte of weights read from memory is reused n times. That gives high arithmetic intensity: lots of computation per byte moved, which keeps the GPU’s tensor cores busy. Attention adds work proportional to n squared.

So prefill time scales with prompt length and model size, and is limited by the GPU’s compute throughput in FLOPS, not by memory bandwidth.

Implications: long prompts directly raise time to first token, and one long prefill can stall other users. Mitigations are prefix caching, which skips recomputing shared prefixes; chunked prefill, which splits long prompts and interleaves them with decode; shorter prompts through retrieval; and, at large scale, dedicated prefill GPUs. When TTFT is the SLO, prompt length is the first variable I look at.`,
Q489: `Because each decode step processes only one new token per sequence. The model must still read all its weights, for example 140 gigabytes for a 70-billion-parameter model in FP16, plus the KV cache, from GPU memory, but performs only about two operations per weight. Arithmetic intensity is very low, so the GPU’s compute sits mostly idle while it waits on memory bandwidth. Time per token is roughly bytes read divided by memory bandwidth.

That explains the main optimisations. **Batching** many sequences shares each weight read across many tokens. **Quantisation** reduces bytes per weight, so INT4 roughly speeds decode up to two to three times. **GQA and KV-cache quantisation** reduce cache reads. **Speculative decoding** verifies several tokens per weight read. **Tensor parallelism** spreads the reads across GPUs’ combined bandwidth.

For capacity planning I estimate single-stream speed from memory bandwidth, then use batching to reach the throughput target within the latency SLO.`,
Q490: `TTFT, time to first token, is the time from when a request is sent to when the first output token arrives. It includes network and gateway overhead, queueing while waiting for capacity, any retrieval or tool calls before the model call, prefill of the prompt, and the first decode step.

It is the latency users feel most in streaming chat, because once tokens start flowing the interaction feels responsive. A typical target is under one second, and under 500 milliseconds for highly interactive experiences.

To improve it I look at each component: reduce queueing with autoscaling and admission control; shorten prompts and use prefix caching to cut prefill; use chunked prefill so long prompts do not block; run retrieval in parallel and cache it; choose a smaller or faster model for the first response; and place inference close to users. I monitor TTFT at p50, p95 and p99, separated by prompt-length bucket, because averages hide the long-prompt tail.`,
Q499: `Continuous batching, also called in-flight or iteration-level batching, schedules work per decode step rather than per request. In static batching, a batch starts together and the GPU waits until the longest sequence finishes, so short requests leave slots idle. In continuous batching, as soon as one sequence finishes, a waiting request is inserted into the batch at the next iteration, so the GPU is always working on a full set of active sequences.

It typically raises throughput by several times, sometimes up to 20 times compared with naive serving, and lowers average latency because requests do not wait for a batch to form or for others to finish. vLLM, TGI, TensorRT-LLM and SGLang all implement it, combined with paged attention.

The trade-off is that bigger batches make each decode step slower, raising inter-token latency for everyone, and new prefills can interrupt decodes. So I cap the maximum batch size or tokens per step to meet p99 latency SLOs, and use chunked prefill.`,
Q504: `Paged attention, introduced by vLLM, manages the KV cache like operating-system virtual memory. Instead of reserving a contiguous block for each request’s maximum possible length, the cache is split into fixed-size blocks, for example 16 tokens each. A block table maps each sequence’s logical positions to physical blocks allocated on demand, and the attention kernel reads through that table.

This eliminates most fragmentation and over-reservation, which previously wasted 60 to 80 percent of KV memory, so far more sequences fit on a GPU, often two to four times the throughput. It also enables sharing: requests with the same prefix, or multiple samples from one prompt, can point to the same physical blocks with copy-on-write.

For an architect, paged attention is the reason modern open-source serving engines are cost-effective. When evaluating serving stacks, I check for paged attention, continuous batching, prefix caching and chunked prefill as baseline features.`,
Q507: `Prefix caching reuses the KV cache computed for a prompt prefix across requests that share it. If many requests start with the same system prompt, tool definitions, few-shot examples or document, the engine finds the cached blocks by hashing the token sequence and only runs prefill for the new suffix.

The benefits are large when prefixes are long and shared: time to first token can drop by 50 to 90 percent for those requests, and compute and cost fall. Managed providers expose it as prompt caching with discounted input prices.

To use it well, I design prompts with **stable content first and variable content last**: system instructions, tool schemas and long reference documents at the start, the user’s question at the end, and no timestamps or request IDs early in the prompt, since any change invalidates the cache from that point onward. I also route requests with the same prefix to the same replicas to raise the hit rate, and monitor it.`,
Q522: `FlashAttention is an exact, IO-aware attention algorithm. Instead of computing the full n-by-n score matrix, writing it to GPU high-bandwidth memory, applying softmax and reading it back, it splits Q, K and V into tiles that fit in the GPU’s fast on-chip SRAM, computes attention tile by tile, and combines results using an online softmax that keeps running maximum and sum values. The full matrix is never stored.

The outcome is identical results with far less memory traffic: memory use for attention becomes linear in sequence length, and training and long-prompt prefill run two to four times faster. FlashAttention 2 and 3 further improve parallelism and use newer hardware features such as FP8 on Hopper GPUs.

For an architect it is effectively free performance: modern frameworks and serving engines use it by default, and it is a key enabler of long-context models. When diagnosing slow prefill, I check that a fused attention kernel is actually in use.`,
Q525: `It solves a memory-bandwidth problem, not a compute problem. Standard attention is dominated by moving the n-by-n score and probability matrices between the GPU’s large but slow high-bandwidth memory and its fast on-chip memory, several reads and writes per step. For long sequences, that traffic, and the quadratic memory to store the matrices, limit speed and maximum context.

FlashAttention restructures the computation so each tile of Q, K and V is loaded once into SRAM, and the scores never leave the chip. Compute is about the same or slightly higher because of recomputation in the backward pass, but memory traffic drops dramatically.

The general lesson I take as an architect is that modern AI workloads are often memory-bound, so optimisations that reduce data movement, such as fused kernels, quantisation, paged KV caches and batching, frequently matter more than raw FLOPS. That shapes how I read GPU specifications: bandwidth and memory capacity often matter as much as peak compute.`,
Q531: `By tiling plus an online softmax. Queries are split into blocks; for each query block, the algorithm loops over key and value blocks, loading each into SRAM. It computes the partial score block, then updates three running statistics per query row: the maximum score seen so far, the sum of exponentials, and the weighted output accumulator. When a new block has a larger maximum, the previous sum and accumulator are rescaled by exp of the old max minus the new max. After the last block, dividing the accumulator by the sum gives the exact softmax-weighted output.

Only the final output, plus small per-row statistics, is written to memory. In the backward pass, attention probabilities are recomputed from the saved statistics instead of being stored, trading a little compute for a lot of memory.

Causal masking is handled by skipping fully masked blocks, which halves work. The same online-softmax idea underpins paged-attention and split-K decode kernels used in serving.`,
Q541: `A workload is **compute-bound** when its speed is limited by how fast the processor can do arithmetic, and **memory-bound** when it is limited by how fast data can be moved from memory. The deciding measure is arithmetic intensity: operations per byte moved. A GPU like the H100 can do roughly 1,000 teraFLOPS in BF16 but move about 3.35 terabytes per second, so a kernel needs around 300 operations per byte to be compute-bound.

In LLMs, training and prefill involve large matrix multiplications over many tokens, so they are compute-bound. Decode processes one token per sequence and reads every weight for a couple of operations, so it is memory-bound. Naive attention is memory-bound because of the score matrices.

This tells me which optimisation will work: for memory-bound decode, batching, quantisation, GQA, KV-cache compression and speculative decoding; for compute-bound prefill, FP8 tensor cores, fused kernels, prefix caching and shorter prompts. Using the wrong lever wastes effort.`,
Q545: `I start from requirements: model and quality bar, traffic and peaks, input and output lengths, latency SLOs for time to first token and inter-token latency, data residency and budget. Then the decision is managed API versus self-hosted; if self-hosting, the architecture looks like this.

An **API gateway** handles authentication, tenant quotas counted in tokens, and routing. A **scheduler or router** places requests on model replicas, aware of queue depth and prefix-cache locality. **Inference servers** such as vLLM, TensorRT-LLM or SGLang run continuous batching, paged attention, prefix caching and streaming, with the model quantised where quality allows and sharded with tensor parallelism if it does not fit on one GPU. **Autoscaling** uses queue depth and KV-cache utilisation, not just GPU utilisation, with warm capacity because loading weights takes minutes.

Around it: model registry and canary releases, fallback to another model or provider, observability of TTFT, inter-token latency, throughput, errors and cost per token, and load tests with realistic prompt distributions before launch.`,
Q547: `A client sends a request over HTTPS. The **API gateway** authenticates it, applies rate limits and token quotas per tenant, validates the payload and logs a trace ID. The **application or orchestration layer** may add the system prompt, retrieve documents, apply input guardrails and choose the model. The **model gateway or router** selects a provider or replica based on load, prefix-cache affinity and health, with retries and fallbacks.

On the **inference server**, the request is tokenised and queued. The scheduler admits it into the running batch when KV-cache blocks are available. **Prefill** processes the prompt, possibly reusing cached prefix blocks, fills the KV cache and produces the first logits. Sampling picks a token; it is detokenised and streamed back through the chain as a server-sent event. **Decode** steps repeat, each in a continuous batch with other requests, until a stop token or the limit. KV blocks are then freed.

Output guardrails may check the stream, and usage, latency and cost are recorded on the trace. Each hop is a place to measure TTFT contributions.`,
Q552: `First, sizing. In FP16, 70 billion parameters need about 140 gigabytes for weights, plus KV cache for the target concurrency and context. So on 80-gigabyte H100s, a typical deployment is one node with 4 or 8 GPUs using **tensor parallelism**, or 2 GPUs with FP8 or INT8 weights if quality holds, or even one GPU with INT4 for lower-throughput use.

The choice follows the SLOs: tensor parallelism across 4 to 8 GPUs on NVLink lowers per-token latency and gives more KV-cache room for concurrency; quantisation lowers cost per token. I would benchmark FP16, FP8 and INT4 on our evaluation set and measure throughput at the p95 latency target.

Serving uses vLLM or TensorRT-LLM with continuous batching, paged attention, prefix caching, chunked prefill and possibly speculative decoding. For scale I add replicas behind a cache-aware router, autoscale on queue depth and KV utilisation, keep warm spares because loading takes minutes, and maintain a fallback model or managed API for capacity spikes or outages.`,
Q555: `Tensor parallelism splits individual weight matrices across GPUs so they compute one layer together. In the Megatron style, the first feed-forward matrix is split by columns, so each GPU computes part of the hidden units, and the second by rows, so each GPU produces a partial output; an all-reduce sums the partial results. Attention is split by heads. Each layer needs two all-reduce operations.

It reduces per-GPU memory for weights and KV cache and cuts per-token latency, because each GPU reads only its share of the weights, aggregating memory bandwidth across GPUs.

The cost is communication on every layer, so it needs very fast interconnects like NVLink within a node and is rarely used across nodes. In serving I use tensor parallelism of 2, 4 or 8 within a node when a model does not fit on one GPU or when latency must be lower, and scale throughput by adding replicas rather than increasing tensor parallelism further.`,
Q557: `Tensor parallelism splits each layer’s matrices across GPUs, so all GPUs work on every layer together and synchronise with all-reduces twice per layer. It lowers latency and per-GPU memory but needs very high bandwidth, so it stays within a node.

Pipeline parallelism splits the model by layers: GPU 1 holds layers 1 to 20, GPU 2 layers 21 to 40, and so on, and activations pass between stages. Communication is light, only at stage boundaries, so it works across nodes, but a single request still flows through stages sequentially, so it does not reduce latency, and it creates pipeline bubbles unless many micro-batches are in flight.

In practice: for inference, use tensor parallelism within a node for latency; add pipeline parallelism only when a model is too large for one node, such as 400-billion-parameter models; and add data-parallel replicas for throughput. For training, large runs combine tensor, pipeline, data and often sequence or expert parallelism.`,
Q577: `Because a GPU can look fully busy while serving users badly, or look idle while being the bottleneck. GPU utilisation as reported by NVIDIA tools only means a kernel was running at sampling time, not how efficiently. Decode is memory-bound, so utilisation can read 100 percent while tensor cores do little work. Conversely, a service can be latency-limited by queueing, KV-cache exhaustion or CPU-side tokenisation while utilisation looks moderate.

What matters for users and cost is latency and throughput against SLOs. I scale on signals closer to the user and the real constraint: request queue depth and wait time, KV-cache block utilisation, active sequences per replica, time to first token and inter-token latency at p95 and p99, and tokens per second.

For cost efficiency I track tokens per second per GPU and cost per million tokens, and for capacity planning, model FLOPS utilisation and memory-bandwidth utilisation. Utilisation alone leads to either over-provisioning or silent SLO breaches.`,
Q579: `An LLM SLO must reflect streaming behaviour and success, not just one latency number. I define it per product tier and request class, for example: **availability**, 99.9 percent of requests complete without a server error or timeout over 30 days; **time to first token**, p95 under 800 milliseconds for prompts under 4,000 tokens; **inter-token latency**, p95 under 50 milliseconds, roughly 20 tokens per second or faster than reading speed; and optionally **end-to-end latency** for non-streaming calls, scaled by output length.

I bucket by prompt length, because long prompts naturally have higher TTFT, and exclude client-side cancellations and requests rejected for quota.

Each SLO gets an error budget and burn-rate alerts. Quality is tracked separately as service-level indicators, such as schema validity rate, guardrail block rate or evaluation scores, because a fast wrong answer is still a failure. The SLO then drives capacity decisions, like maximum batch size and autoscaling thresholds.`,
Q580: `I treat it as an incident with a structured triage. First, **scope**: all traffic or one tenant, model, region or replica; TTFT or inter-token latency; and did anything change, such as a deployment, model version, prompt, configuration or a traffic shift. Correlation with a change usually finds the cause fastest.

Then the usual suspects. **Load and queueing**: a traffic spike or one heavy tenant; check queue wait time and autoscaling lag. **Request mix**: longer prompts or outputs, for example a new feature sending large documents, which raises prefill and batch occupancy. **KV-cache pressure**: memory full, causing pre-emption, recomputation or swapping. **Batching**: larger batches raising inter-token latency. **Prefix-cache hit rate** dropping after a prompt change. **Infrastructure**: a degraded GPU or node, network issues, or an upstream provider slowing.

Mitigate first: shed or deprioritise low-priority traffic, scale out, cap max tokens or batch size, fail over or roll back. Then find root cause with traces broken down by stage, and add an alert or guardrail so it is caught earlier next time.`,
Q591: `An LLM gateway is the single control point between applications and models. It provides a **unified API** across providers and self-hosted models, so applications are not tied to one vendor. It enforces **identity and policy**: authentication, per-team and per-tenant quotas in tokens and money, allowed models per data classification, and regional routing for residency.

It handles **reliability**: timeouts, retries with backoff, circuit breakers, fallback chains to other models or regions, and load balancing across deployments and API keys. It manages **cost and performance**: semantic and exact caching, prompt-caching awareness, routing easy requests to cheaper models, and token budgeting. It applies **safety**: PII redaction, prompt-injection and content checks, and output filtering, possibly as pluggable middleware. And it provides **observability**: logs, traces, token counts, cost attribution by team and feature, latency metrics, and prompt and model version tags.

I build it stateless and horizontally scalable, keep secrets in a vault, and make it streaming-native. Products like LiteLLM, Portkey or cloud API management can be the base, with our policies on top.`,
Q595: `High availability for LLM inference has the same principles as any service, with some special cases. **Redundancy**: multiple replicas across availability zones, never a single GPU node, plus spare capacity, because loading a large model takes minutes and you cannot scale instantly. **Health checks** that test real generation, not just a port, and automatic removal of unhealthy replicas, since GPUs fail in partial ways.

**Multi-region and multi-provider failover**: a secondary region or a managed API as fallback, routed through the gateway with circuit breakers; a fallback chain such as primary model, then smaller model, then cached or graceful degraded response.

**Load protection**: admission control, priority classes and load shedding so overload degrades low-priority traffic instead of everything; timeouts and retries with jitter.

**Safe releases**: canary new model versions, keep the previous version warm for rollback, and version prompts with the model. Finally, regular failover drills and capacity tests, and SLOs with error budgets to judge whether the design meets the business requirement.`,
Q598: `Quantisation stores and computes with model numbers using fewer bits, for example converting 16-bit weights to 8-bit or 4-bit integers or to 8-bit floating point, with scale factors that map the small integers back to real values. Weights are the main target; activations and the KV cache can also be quantised.

Granularity matters: per-tensor, per-channel or per-group scales, for example one scale per 128 weights, trade accuracy against overhead. Methods include simple round-to-nearest, and calibration-based approaches like GPTQ and AWQ that minimise error using sample data.

The benefits are smaller memory footprint, so bigger models or more concurrent users fit per GPU, and faster decode, because decode is memory-bound and fewer bytes are read. The cost is some accuracy loss, especially at 4 bits on maths, code, long outputs and less common languages. So I treat quantisation as an engineering decision validated on our own evaluation set, not a default.`,
Q599: `To cut cost and latency, and sometimes to make deployment possible at all. A 70-billion-parameter model needs about 140 gigabytes in FP16 but around 35 to 40 gigabytes in 4-bit, so it fits on one or two GPUs instead of four. Decode speed is limited by memory bandwidth, so reading half or a quarter of the bytes per weight gives roughly 1.5 to 3 times faster token generation. Freed memory becomes KV cache, which means more concurrent users per GPU and lower cost per token. It also enables edge and on-premise deployment on smaller hardware.

The trade-off is quality risk. INT8 and FP8 are usually near lossless; INT4 is often acceptable for chat but can hurt reasoning, structured output and multilingual quality.

My process: define the quality bar, benchmark the full-precision model as baseline, test FP8, INT8 and INT4 variants on the evaluation set and on latency and throughput, and choose the cheapest that meets the bar, keeping sensitive layers in higher precision if needed.`,
Q600: `FP32 is 32-bit floating point: full precision, used for master weights and optimiser states in training, rarely for serving. FP16 is 16-bit with a small range, so training needs loss scaling to avoid overflow. BF16 is 16-bit with the same range as FP32 but less precision; it is the standard for training and serving today because it is stable without loss scaling. FP8, on Hopper and newer GPUs, is 8-bit floating point, increasingly used for inference and even training, with near-BF16 quality and roughly double throughput.

INT8 uses 8-bit integers with scale factors; weights and often activations can be quantised with near-lossless quality and two times memory savings. INT4 uses 4-bit integers, mostly for weights only, with group-wise scales; about four times memory savings versus 16-bit, with noticeable but often acceptable quality loss.

My default for serving is BF16 or FP8 where hardware supports it; INT8 weights for broader hardware; INT4 for cost-sensitive or memory-constrained deployments after evaluation.`,
Q604: `Post-training quantisation converts an already trained model to lower precision without retraining. The simplest version rounds weights to the nearest representable value with per-channel or per-group scales. Better methods use a small calibration dataset, a few hundred representative samples, to measure activation ranges or to adjust weights to minimise output error, such as GPTQ, AWQ and SmoothQuant.

It is fast, taking minutes to hours, and cheap, which is why almost all LLM quantisation is post-training. Quantisation-aware training, which simulates low precision during training, can recover more quality but is much more expensive.

Practical points: the calibration data should resemble production inputs, including our languages and formats, because a mismatch hurts accuracy. Outlier activations are the main difficulty, handled by mixed precision or smoothing methods. And I always evaluate the quantised model against the original on task-specific metrics, not just perplexity, because perplexity can hide failures on structured output or reasoning.`,
Q606: `GPTQ is a post-training weight quantisation method, commonly used for 4-bit and 3-bit LLMs. It quantises weights layer by layer and column by column, and after quantising each column it updates the remaining unquantised weights to compensate for the error introduced, using second-order information, an approximation of the Hessian computed from calibration data. This minimises the change in each layer’s output rather than just rounding each weight independently.

It achieves good 4-bit quality for large models in a few GPU-hours, and it is widely supported by inference engines.

Alternatives: AWQ protects the small fraction of weights that matter most, based on activation magnitudes, and often generalises better with less calibration sensitivity; FP8 on modern GPUs is simpler and closer to lossless. I choose between them by benchmarking quality and throughput on our evaluation set with the actual serving engine, because kernel support determines real speed-ups.`,
Q621: `I decide by quality bar, hardware, scale and the use case’s sensitivity. **FP16 or BF16** when quality is critical and budget allows, or as the baseline reference; also for small models where memory is not a constraint. **INT8 or FP8** as the default for production self-hosting: about half the memory and faster decode with near-lossless quality on most tasks, especially FP8 on Hopper or Blackwell GPUs. **INT4** when memory or cost is the binding constraint, such as fitting a 70-billion model on one GPU, edge deployment or very high volume, and when evaluation shows acceptable quality.

The process is empirical: build the evaluation set covering our critical tasks, especially structured outputs, reasoning and our languages; measure each precision for quality, throughput at the latency SLO and cost per million tokens; check worst-case categories, not only averages; and choose the cheapest option that passes. I keep the higher-precision version available for rollback or routing of hard cases.`,
Q630: `Speculative decoding speeds up generation by letting a small, fast draft model propose several tokens, say four to eight, and then running the large target model once over all those proposed tokens in parallel to verify them. Tokens are accepted in order as long as they match what the target model would accept, using a rejection-sampling rule; at the first mismatch, the target model’s own token is used and drafting restarts.

Because verification processes several tokens in one pass, and decode is memory-bound, the big model produces multiple tokens for roughly the cost of one step. The output distribution is mathematically identical to the target model alone, so quality is unchanged.

Variants avoid a separate draft model: Medusa adds extra prediction heads, EAGLE drafts from the model’s hidden states, and n-gram or prompt-lookup decoding copies spans from the prompt, which works well for summarisation and code editing. It typically gives 1.5 to 3 times lower latency.`,
Q631: `It exploits the fact that decode is memory-bandwidth-bound. Generating one token reads all the weights for very little computation, so the GPU has spare compute. Verifying k draft tokens in one forward pass reads the weights once and uses that spare compute to score all k positions. If the draft is right most of the time, several tokens are produced per weight read.

Correctness comes from the acceptance rule: each draft token is accepted with probability equal to the target probability divided by the draft probability, capped at one, and on rejection a token is sampled from the corrected residual distribution. This guarantees the final output follows the target model’s distribution exactly, so there is no quality trade-off.

The trade-off is cost elsewhere: extra compute for drafting and wasted verification when drafts are rejected, and more memory for the draft model. It pays off when the acceptance rate is high and the system is latency-focused rather than at maximum batch throughput.`,
Q637: `Speedups are largest when four conditions hold. **High acceptance rate**: the draft model predicts the target well, for example a small model from the same family, or predictable text such as code, structured output, templated responses or summaries that copy from the input, where prompt-lookup drafting shines. **Low batch sizes**: at low concurrency, decode is strongly memory-bound with spare compute, so verification is almost free; at very high batch sizes the GPU is already compute-saturated and the gain shrinks or disappears. **Large target models**, where each weight read is expensive relative to the draft. **Long outputs**, where the per-token savings accumulate.

Speedups are small when outputs are creative or high-temperature, the draft is poorly matched, or the system runs at maximum throughput.

So I use it for latency-sensitive, low-to-medium concurrency workloads like interactive chat with large models or coding assistants, and I measure acceptance rate and end-to-end latency at our real traffic levels before enabling it.`,
Q653: `I would write a function that takes Q, K and V of shape batch by heads by sequence by head dimension, plus an optional boolean mask. First compute scores as Q matmul K transposed on the last two dimensions, divided by the square root of the head dimension. If a mask is given, use masked_fill to set disallowed positions to minus infinity, or to the dtype’s minimum for half precision. Apply softmax over the last dimension, computed in float32 for stability, optionally apply dropout, and return the weights matmul V.

I would state the shapes as I go, note the O of n squared memory for the score matrix, and test it against torch.nn.functional.scaled_dot_product_attention with torch.allclose, including a causal case.

Then I would add the production view: in real systems we call the fused PyTorch function or FlashAttention, which gives identical results with linear memory and much higher speed; the hand-written version is for understanding and testing. The reference code is shown below.`,
Q654: `I would build a module with a single linear layer projecting the input of width d_model to three times d_model for Q, K and V, or three separate layers, plus an output projection. In forward: compute the projection, split into Q, K and V, reshape each from batch by sequence by d_model to batch by heads by sequence by head dimension using view and transpose, apply scaled dot-product attention with the causal or padding mask, transpose back, make it contiguous, reshape to batch by sequence by d_model, and apply the output projection.

Key points to say aloud: d_model must be divisible by the number of heads; the fused QKV projection is a performance optimisation; and for grouped-query attention, K and V have fewer heads and are repeated or broadcast to match query heads.

I would verify against nn.MultiheadAttention by copying weights and comparing outputs, and mention that production code uses fused kernels, RoPE on Q and K, and a KV cache for generation. Reference code below.`,
Q655: `A causal mask is a lower-triangular boolean matrix: position i may attend to positions 0 to i. In PyTorch: mask equals torch.tril of torch.ones of size n by n, as booleans, on the same device. In attention, scores.masked_fill of not mask, with minus infinity, before softmax. With a KV cache, where queries cover only new positions but keys cover the whole cache, the mask must be offset: query position i in the new chunk corresponds to absolute position past length plus i, so I build it with arange comparisons rather than a square tril.

I would also combine it with a padding mask by logical AND, and handle fully masked rows safely to avoid NaN.

To test it, I would change a future token and assert that outputs at earlier positions do not change. In production, fused kernels take an is_causal flag and skip masked tiles entirely, which is both faster and avoids materialising the mask. Reference code below.`,
Q665: `Implementation steps. Compute inverse frequencies: 1 divided by base to the power of arange 0 to head dimension, step 2, divided by head dimension, with base 10,000 or the model’s configured value. Compute angles as the outer product of positions and inverse frequencies, then cos and sin, duplicated to the full head dimension. Apply to Q and K with the rotate-half formulation: x times cos plus rotate_half of x times sin, where rotate_half swaps the two halves and negates the first.

Important details: positions must be absolute positions, including the past length when using a KV cache; precompute and cache cos and sin tables; compute in float32 then cast; and match the model’s convention, interleaved pairs versus split halves, because Llama-style and GPT-NeoX-style implementations differ, and a mismatch silently breaks loaded weights.

For context extension, scale positions or the base as in position interpolation or YaRN. I would test by checking that the q-k dot product depends only on relative offset. Reference code below.`,
Q676: `I would keep, per layer, key and value tensors of shape batch by key-value heads by max length by head dimension, plus a current length. On each forward step, compute K and V only for the new tokens, write them into the cache at positions current length onward, increase the length, and run attention with the new queries against cached keys and values up to that length, using a causal mask offset by the past length and RoPE positions offset the same way.

The generation loop then does one prefill call with the whole prompt and repeated decode calls with a single token.

Then the production considerations, which interviewers want to hear: pre-allocate rather than concatenating every step, to avoid repeated allocation; for many concurrent requests, use paged blocks as in vLLM instead of a contiguous max-length buffer per request; support beam or parallel sampling by sharing blocks; quantise the cache to FP8 to double capacity; and free blocks as soon as a sequence finishes. Reference code below.`,
};
