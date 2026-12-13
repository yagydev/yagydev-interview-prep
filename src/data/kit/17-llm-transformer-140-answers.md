---
title: "LLM and Transformer: 140 must-read questions with answers"
group: LLM and Transformer (topic-wise)
summary: The senior-level core set. Each question has a 1 to 1.5 minute AI Architect answer (mechanism, numbers, production trade-offs, a real decision) plus a short version, covering LLM basics, attention, modern architecture, decoding, KV cache, inference, quantization, troubleshooting and system design.
---

### How to use this page

First learn the question, then say the answer aloud in your own words. Open the **Architect answer** first: it explains the mechanism, gives real numbers, and ends with the production decision an architect makes. Use the **Short answer** for quick revision. The question numbers match the [1000-question master bank](/kit/18-llm-transformer-1000-questions). Use the bank only after these 140 are comfortable.

### Study roadmap

1. **LLM basics:** next-token prediction, causal LM, context window, base vs instruction model.
2. **Transformer internals:** self-attention, Q/K/V, tensor shapes, masking, multi-head attention.
3. **Modern architecture:** RoPE, GQA, RMSNorm, SwiGLU, MoE.
4. **Generation:** logits, temperature, greedy, top-k and top-p.
5. **Inference:** KV cache, prefill and decode, time to first token, batching, FlashAttention.
6. **Production:** serving, scaling, SLOs, quantization, troubleshooting, observability.
7. **Architect round:** system design, failure handling, cost and trade-offs.

### The senior answer pattern

- **Architecture and troubleshooting questions:** Problem, requirement, assumptions, architecture, trade-offs, failure modes, metrics, cost, rollout.
- **Technical concepts:** Definition, how it works, why it exists, example, trade-off.

### LLM Fundamentals

**Q1. What is a language model?**

A language model learns the probability of text sequences. In simple terms, given the previous text, it learns which token is likely to come next. Modern LLMs use this basic idea at very large scale, which lets them generate, summarize, classify and transform text.

**Q4. What is an LLM?**

An LLM is a large neural language model trained on a very large amount of text data. It has many learned parameters and usually uses a Transformer architecture. Its core job is still to predict tokens, but scale and training make it capable of many downstream tasks.

**Q8. What is next-token prediction?**

Next-token prediction means the model looks at the tokens already seen and predicts a probability distribution for the next token. For example, after 'The sky is' it may give a high probability to 'blue'. During generation, we select or sample a token and repeat the process.

**Q10. What is causal language modeling?**

Causal language modeling trains the model to predict the next token using only previous tokens, not future ones. A causal mask enforces this rule during training. GPT-style models use this objective because it matches autoregressive text generation.

**Q12. What is the difference between causal LM and masked LM?**

Causal LM predicts the next token from the left context, while masked LM hides some tokens and asks the model to reconstruct them using both left and right context. GPT is a common causal example; BERT is a classic masked-LM example. The training objective leads to different architecture and usage patterns.

**Q13. Why is GPT considered decoder-only?**

GPT is called decoder-only because it keeps the Transformer decoder-style causal self-attention stack, but it does not use a separate encoder. Each position can attend only to earlier positions. That makes the architecture naturally suited to autoregressive generation.

**Q36. What is a context window?**

The context window is the maximum number of tokens the model can consider in one request, including the input and, depending on the API/model, generated tokens. If the context limit is exceeded, the request may fail or some text must be removed. A larger window also usually increases memory and latency requirements.

### Transformer Fundamentals

**Q57. Why were Transformers introduced?**

Transformers were introduced mainly to overcome the sequential nature and long-range limitations of RNNs. Attention lets the model connect tokens directly, and training can process many positions in parallel. That made large-scale training much more efficient.

**Q58. What problems with RNNs/LSTMs motivated Transformers?**

RNNs and LSTMs process tokens step by step, so parallelism is limited. They can also struggle to preserve information across very long sequences. Transformers replace that recurrence with attention, giving more direct paths between tokens and better hardware utilization during training.

**Q59. Why are Transformers easier to parallelize during training than RNNs?**

During Transformer training, the complete input sequence is available, so the model can calculate attention for all positions in parallel. An RNN has a dependency from one time step to the next, which forces more sequential computation. So Transformers fit GPUs much better for large-batch training.

**Q60. What is the fundamental idea behind the Transformer?**

The core idea is: for every token, dynamically decide which other tokens are relevant and combine their information. Self-attention does this using queries, keys and values. Transformer blocks repeat this operation with normalization and a feed-forward network.

**Q61. Explain the original Transformer architecture end to end.**

The original Transformer is an encoder-decoder architecture. The encoder has self-attention and feed-forward layers; the decoder has masked self-attention, cross-attention to the encoder output, and feed- forward layers. Residual connections and normalization surround these sublayers.

**Q67. What is self-attention?**

Self-attention lets tokens look at other tokens in the same sequence and build context-aware representations. For each token, the model creates a query and compares it with keys from the sequence, then uses the resulting weights to combine the values.

**Q69. What is the difference between self-attention and cross-attention?**

In self-attention, Q, K and V come from the same sequence. In cross-attention, Q comes from one sequence or representation while K and V come from another. Encoder-decoder Transformers use cross- attention so the decoder can use information from the encoder output.

**Q87. During training, can all tokens be processed in parallel?**

Yes. In causal LM training, the whole target sequence is known, so all token positions can be processed in parallel. The causal mask still prevents each position from seeing future tokens. This is one of the major reasons Transformer training is efficient.

**Q88. During generation, can all future output tokens be generated in parallel?**

No, not for a normal autoregressive decoder. Token N depends on tokens 1 through N-1, so the model must generate them step by step. Optimizations such as speculative decoding can reduce the effective cost, but the dependency still exists in standard generation.

**Q90. What is the difference between training-time and inference-time parallelism?**

Training has the whole sequence available, so it is highly parallel. Inference generates one new token at a time for autoregressive models, so decode is sequential. This difference explains why a model can train efficiently but still have noticeable generation latency.

### Attention

**Q112. What is attention in simple terms?**

I explain attention as a smart lookup mechanism. Each token asks, 'Which other tokens are useful for understanding me right now?' The model calculates relevance scores and then combines information from the useful tokens.

**Q113. Explain Q, K and V using an analogy.**

A simple analogy is a person searching a library. The Query is what I am looking for, the Key describes what each document is about, and the Value is the actual information I take from the matching documents. Attention compares the query with keys and uses the values from the best matches.

**Q114. Why are Query, Key and Value needed?**

We need Q, K and V to separate three jobs: what the current token is looking for, what each token can match on, and what information each token will provide. That separation makes attention flexible instead of just copying token representations.

**Q115. How are Q, K and V generated?**

Q, K and V are produced by learned linear projections of the hidden states. In simple notation, Q = XWq, K = XWk and V = XWv. The matrices Wq, Wk and Wv are learned during training.

**Q124. Why is attention divided by the square root of key dimension?**

The Q-K dot product measures how well a query matches a key. A larger value means the two representations are more aligned for the current attention step. After scaling and softmax, those scores become attention weights.

**Q127. What does softmax do inside attention?**

Softmax converts raw attention scores into normalized weights. Higher scores get larger weights, and the weights across the attended positions sum to one. That lets the model form a weighted combination of the value vectors.

**Q132. Explain the complete equation for scaled dot-product attention.**

The scaled dot-product attention equation is: Attention(Q,K,V) = softmax(QK^T / sqrt(d_k))V. First we calculate QK^T for relevance, scale it for numerical stability, convert scores to weights with softmax, and finally use those weights to combine V.

**Q133. What are the dimensions of Q, K and V?**

If the input is shaped as batch x sequence x hidden, then after splitting into heads, Q, K and V are typically shaped as batch x heads x sequence x head_dim. The exact layout can vary by implementation, but the important point is that each head works on a smaller head dimension.

**Q135. Why is attention score matrix of shape sequence-length x sequence-length?**

Each query position compares itself with every key position. So with sequence length S, we get one score for every query-key pair, which gives an S x S attention matrix per head. This is why standard full attention has quadratic sequence-length cost.

**Q136. How does attention allow a token to use information from another token?**

I would explain it step by step: project hidden states into Q, K and V; compute QK^T; divide by sqrt(d_k); apply the mask if needed; apply softmax; multiply by V; then pass the result through the output projection. That is the core self-attention pipeline.

**Q137. Why is attention useful for long-range dependencies?**

For sequence length S, hidden size D, and H heads, head_dim is D/H. Per head, Q, K and V are approximately S x head_dim, and across heads they are H x S x head_dim, with batch dimension added in practice. Keeping these shapes clear is very important for debugging attention code.

**Q138. What is self-attention mathematically?**

The Q, K and V tensors represent the token representations after projection. For example, with batch B, heads H, sequence S and head_dim Dh, each has shape B x H x S x Dh. The score matrix becomes B x H x S x S.

**Q154. Derive multi-head attention mathematically.**

For multi-head attention, I split the hidden dimension into several heads, create Q, K and V for each head, run attention independently, concatenate the head outputs, and apply a final linear projection. Mathematically: MHA(X) = Concat(head_1,...,head_H)Wo, where each head uses scaled dot-product attention.

**Q170. What happens to KV-cache size under MHA, MQA and GQA?**

With MHA, every query head has its own K and V, so the KV cache is largest. With GQA, several query heads share one KV head, so the cache becomes smaller. With MQA, all query heads share one KV head, giving the smallest KV cache but potentially a larger quality trade-off. Roughly, KV memory scales with the number of KV heads.

*Interviewer follow-up cue: How does this change KV-cache memory?*

### Attention Masks

**Q177. Why do we need a causal mask?**

A causal mask prevents a token from attending to future tokens that would not be known at generation time. It is usually an upper-triangular mask applied before softmax, with future positions effectively given -infinity scores.

**Q180. How does a causal mask prevent information leakage?**

The mask makes future positions impossible to select. Before softmax, those positions get a very negative value such as -infinity, so their softmax probability becomes effectively zero. This prevents information leakage from future tokens.

**Q182. How does masking interact with softmax?**

Masking happens before softmax. We add the attention mask to the raw scores, so blocked positions become very negative and softmax turns them into near-zero probability. If masking is done incorrectly, the model can leak future information or attend to padding.

**Q186. What is the difference between padding mask and causal mask?**

A causal mask controls time direction: it stops a token from looking at future positions. A padding mask controls invalid positions: it stops attention from using PAD tokens. In a batched system, you may need both at the same time.

### Transformer Block Internals

**Q198. What happens inside one Transformer block?**

A Transformer block usually contains attention, a feed-forward network, normalization, and residual connections. A simplified flow is: normalize -> attention -> residual add -> normalize -> FFN -> residual add in a Pre-LN design. The exact ordering varies by architecture.

**Q199. What is the order of operations in a Transformer block?**

For a common Pre-LN decoder block, I would say: input -> LayerNorm/RMSNorm -> masked self- attention -> residual add -> normalization -> FFN -> residual add. At the end, the stack is followed by a final normalization and an LM head for token prediction.

**Q200. What is Pre-LN?**

Pre-LN means the normalization is applied before the sublayer, such as before attention or the FFN. This tends to make optimization of deep Transformers more stable because the residual path stays cleaner. Many modern LLMs use a Pre-LN-like design.

**Q202. Compare Pre-LN and Post-LN.**

Post-LN puts normalization after the attention or FFN plus residual operation. Pre-LN puts normalization before the sublayer. Pre-LN is often easier to train for very deep networks, while Post-LN is closer to the original Transformer design and can have different optimization behavior.

**Q206. What is RMSNorm?**

RMSNorm is a normalization method that scales a vector using its root-mean-square value, without subtracting the mean. It is simpler than LayerNorm and is widely used in modern LLMs because it can be efficient while working well in deep Transformer stacks.

**Q207. Compare LayerNorm and RMSNorm.**

LayerNorm normalizes using both mean and variance. RMSNorm mainly normalizes the magnitude using the root-mean-square and does not center the values. RMSNorm is simpler and often slightly cheaper; the choice is an architecture trade-off rather than a universal rule.

**Q219. Why is SwiGLU popular in modern LLMs?**

SwiGLU adds a learned gate to the feed-forward transformation. The gate lets the network control how much information passes through different dimensions. It has become popular because it often gives a good quality-to-parameter trade-off in modern LLMs.

### Positional Information

**Q239. Why do Transformers need positional information?**

Transformers need positional information because self-attention by itself is largely permutation- invariant: without position, the model can see which tokens exist but not their order. Positional information tells the model that 'dog bites man' and 'man bites dog' have different token arrangements.

**Q240. Why doesn't self-attention inherently know token order?**

Self-attention calculates relationships between tokens, but the same set of token vectors can be arranged in different orders. Position information adds the missing order signal. That can be encoded as absolute positions, relative positions, or methods such as RoPE.

**Q242. What is positional encoding?**

Positional encoding is a mechanism that injects information about token position into the model. Classic Transformers used deterministic sinusoidal vectors, while other models use learned position embeddings or relative-position methods.

**Q251. What is RoPE?**

RoPE stands for Rotary Positional Embedding. Instead of simply adding a position vector to the token representation, it rotates parts of the query and key vectors according to position. This makes attention naturally sensitive to relative position.

**Q253. How does RoPE work mathematically?**

RoPE applies a position-dependent rotation to pairs of dimensions in Q and K. Because the rotation angle depends on position, the dot product between rotated Q and K carries information about the relative distance between tokens. That is the main intuition behind why RoPE works well for decoder LLMs.

**Q255. Why is RoPE usually applied to Q and K?**

RoPE is usually applied to Q and K because attention scores are computed from Q dot K. Rotating both consistently changes their relationship in a position-aware way. V usually stays unrotated because it carries the content that attention eventually aggregates.

**Q260. Why does long-context extension become difficult?**

The key idea is that position should influence which tokens match each other, so Q and K are the natural place. RoPE changes the geometry of Q-K similarity while leaving the value content mostly unchanged. This makes the attention pattern position-aware.

### LLM Architecture Families

**Q282. Explain decoder-only architecture.**

A decoder-only architecture is a stack of causal Transformer blocks. The model receives the existing token sequence, each block applies masked self-attention and an FFN, and the final hidden state is projected to vocabulary logits. This structure is a natural fit for next-token generation.

**Q283. Explain encoder-decoder architecture.**

An encoder-decoder architecture has two parts. The encoder reads and represents the source sequence, and the decoder generates the target sequence while using masked self-attention plus cross-attention to the encoder output. It is common for sequence-to-sequence tasks such as translation.

**Q284. Compare BERT, GPT and T5.**

BERT is encoder-only and is built mainly for understanding tasks. GPT is decoder-only and is designed for autoregressive generation. T5 is encoder-decoder and treats many tasks as sequence-to-sequence text-to- text problems. The architecture matches the training objective and use case.

**Q290. Why did decoder-only architectures become dominant in generative AI?**

Decoder-only models became dominant because one simple next-token objective scales very well with large datasets and compute, and the same model can handle many tasks through prompting. The architecture also maps naturally to autoregressive generation and large-scale pretraining.

**Q298. What is instruction tuning?**

Instruction tuning is supervised fine-tuning on examples of instructions and desired responses. The goal is to teach the pretrained model how to follow user intent and produce useful task-oriented outputs, instead of only continuing raw text.

**Q307. What is top-1 routing?**

Mixture of Experts, or MoE, has multiple expert networks and a router that sends each token to only a small subset of experts. The model can have a very large total parameter count while activating only part of the network per token, which can improve the quality-versus-compute trade-off.

### LLM Pre-training

**Q326. What is pre-training?**

Pre-training is the large-scale phase where the base model learns language patterns from a huge corpus, usually with a self-supervised objective such as next-token prediction. The output is a general-purpose foundation model that is later adapted for tasks and instruction following.

**Q334. How can contamination make benchmark scores misleading?**

Data quality matters because the model learns patterns from the data it sees. Low-quality, duplicated, biased or contaminated data can waste compute or hurt behavior. In large-scale training, filtering and deduplication can be as important as simply collecting more data.

**Q343. What is next-token cross-entropy loss?**

Next-token cross-entropy measures how much probability the model assigns to the correct next token. For each position, we take the negative log of the probability assigned to the target token and average over the training positions. Lower loss means the model is assigning more probability to the correct next tokens.

**Q355. What are scaling laws?**

Scaling laws are empirical relationships showing how model loss changes as we scale model size, data and compute. They help answer questions like whether the next unit of compute is better spent on more parameters, more training tokens or a different training setup.

**Q370. What is expert parallelism?**

Data parallelism means each GPU has a copy of the model and works on a different mini-batch, then gradients are synchronized. It is conceptually simple and scales well when the model fits on one device, but very large LLMs usually also need model-parallel techniques.

### Post-training

**Q403. What happens after pre-training?**

After pre-training, the model usually goes through post-training such as supervised instruction tuning and preference or alignment training. Then it is evaluated for quality, safety and robustness, and the final model is optimized and deployed. The exact pipeline differs by organization.

**Q405. What is supervised fine-tuning?**

Supervised fine-tuning, or SFT, trains the pretrained model on curated input-output examples. The model uses the desired response as the target and updates its weights to become better at following the task or instruction format.

**Q408. What is RLHF?**

RLHF, or Reinforcement Learning from Human Feedback, typically has three stages: collect preferred and rejected responses, train a reward model from those preferences, then optimize the language model against that reward. The goal is to align model behavior with human preferences beyond raw next-token likelihood.

**Q431. What is QLoRA?**

RAG is usually better when the problem is giving the model fresh, private or changing information at inference time. Fine-tuning is better when we need the model to learn a stable behavior, format or task pattern. In many systems they are complementary: fine-tune behavior and use RAG for dynamic knowledge.

### Decoding

**Q434. What is a logit?**

A logit is the raw score the model produces for each token in the vocabulary before converting scores into probabilities. Higher logit means the model currently prefers that token more strongly relative to the others. Softmax is then used to turn the logits into probabilities.

**Q438. What is temperature?**

Temperature controls how sharp or flat the probability distribution becomes. Lower temperature makes high-probability tokens more dominant and makes output more deterministic; higher temperature spreads probability across more tokens and increases randomness. It changes sampling behavior, not the model weights.

**Q443. What is greedy decoding?**

Greedy decoding simply picks the highest-probability next token at every step. It is simple and deterministic, and it can work well for focused tasks, but it can also produce repetitive or less diverse text.

**Q445. What is top-k sampling?**

Top-k sampling keeps only the k highest-probability tokens, renormalizes their probabilities, and samples from that smaller set. It prevents very unlikely tokens from being selected while still allowing some randomness.

**Q446. What is top-p / nucleus sampling?**

Top-p, or nucleus sampling, keeps the smallest set of tokens whose cumulative probability reaches p, then samples from that set. Unlike top-k, the number of candidate tokens changes with the model's confidence on each step.

**Q447. Compare top-k and top-p.**

Top-k uses a fixed number of candidates; top-p uses a probability mass threshold. Top-k is simpler and more predictable, while top-p adapts to whether the model is confident or uncertain. Both are decoding controls, not training methods.

### KV Cache

**Q471. What is KV cache?**

KV cache stores the key and value tensors from previous tokens during autoregressive generation. On the next step, the model can reuse those tensors instead of recomputing them for the whole prefix. This is one of the most important inference optimizations for decoder-only LLMs.

**Q472. Why is KV caching necessary?**

Without KV caching, every generated token would repeatedly recompute the K and V projections for all previous tokens. KV caching keeps those past K and V tensors in memory and only computes the new token's entries. The trade-off is lower compute but higher memory usage.

**Q474. Which tensors are cached?**

For each Transformer layer, we normally cache the key and value tensors for the tokens already processed. We do not need to cache the previous queries in the same way because the current generation step only needs the current query to attend over the stored keys and values.

**Q477. How does KV cache reduce redundant computation?**

KV cache removes repeated work. At generation step N, the model only creates K and V for the new token and reuses the cached K and V from earlier tokens. That makes each decode step much cheaper than recomputing the entire prefix.

**Q478. How does KV-cache memory grow with context length?**

KV-cache memory grows roughly linearly with the number of cached tokens. It also grows with the number of layers, KV heads, head dimension, batch size and bytes per element. This is why long context plus high concurrency can create GPU memory pressure even when model weights fit comfortably.

**Q479. Derive approximate KV-cache memory usage.**

A useful approximation is: KV memory = 2 x layers x KV_heads x sequence_length x head_dim x batch_size x bytes_per_element. The 2 represents K and V. Real systems also have allocator and runtime overhead, but this formula is a good interview estimate.

*Interviewer follow-up cue: Can you calculate this for a real model?*

**Q484. Why does GQA reduce KV-cache memory?**

GQA uses fewer KV heads than query heads. Several query heads share the same K and V head, so the KV cache becomes smaller. That directly reduces memory pressure and can improve inference efficiency while usually keeping quality closer to MHA than extreme MQA.

**Q486. What is prefill?**

Prefill is the phase where the system processes the input prompt and builds the initial KV cache. Because the whole prompt is available, the model can process many prompt tokens in parallel. Prefill is often compute-intensive.

**Q487. What is decode?**

Decode is the generation phase after prefill. The model usually adds one new token at a time, creates the new K and V, reads the cached history, predicts the next token, and repeats. Decode is therefore sequential from the user's perspective.

**Q488. Why is prefill compute-heavy?**

Prefill has many tokens to process at once, so large matrix operations dominate and GPUs can be compute-bound. Decode often processes only a small number of new tokens per step but repeatedly reads a large KV cache, so memory bandwidth and data movement become major bottlenecks.

**Q489. Why is decode memory-bandwidth-heavy?**

Decode is often memory-bandwidth heavy because each step has to read model weights and cached K/V data while doing relatively little new computation per token. So the limiting resource can be how quickly data moves from memory rather than raw arithmetic throughput.

**Q490. What is TTFT?**

TTFT means Time To First Token. It measures how long the user waits before seeing the first generated token, including things like queueing, routing, prompt processing and model execution. A system can have good token generation speed but still have poor TTFT.

**Q499. What is continuous batching?**

Continuous batching lets the serving engine dynamically add new requests into an active generation batch and remove requests when they finish. Instead of waiting for a fixed batch to complete, the scheduler keeps the GPU busy. The trade-off is that scheduling must manage fairness and latency carefully.

**Q504. What is paged attention?**

Paged attention manages KV cache in fixed-size blocks or pages instead of requiring one large contiguous region per request. This reduces memory fragmentation and makes it easier to share and allocate KV blocks dynamically as sequences grow.

**Q507. What is prefix caching?**

Prefix caching reuses the KV cache for a shared prompt prefix. For example, if many requests share the same long system prompt, the server can compute that prefix once and reuse the result. This can reduce repeated prefill work and improve cost and latency.

### FlashAttention / Attention Optimization

**Q522. What is FlashAttention?**

FlashAttention is an exact, optimized implementation of attention that is designed around GPU memory movement. Instead of materializing the full attention matrix in high-bandwidth memory, it computes attention in tiles and keeps useful intermediate data closer to the GPU compute units.

**Q525. What problem does FlashAttention actually solve?**

The main problem is not only the number of arithmetic operations; it is also moving a huge amount of intermediate data between GPU memory levels. FlashAttention reduces this memory traffic and avoids storing the full S x S attention matrix in the usual way, which can improve speed and memory efficiency.

**Q531. How does FlashAttention avoid materializing the full attention matrix?**

FlashAttention tiles the Q, K and V computations and performs the softmax and weighted value accumulation in blocks. That means the implementation does not need to write the complete attention matrix to HBM and then read it back. The math remains exact; the implementation is more IO-efficient.

**Q541. Compute-bound vs memory-bound - what does that mean?**

A compute-bound workload is limited mainly by arithmetic capacity, while a memory-bound workload is limited by moving data. In LLM inference, prefill can be more compute-heavy, while decode can become memory-bandwidth limited because of repeated weight and KV-cache reads. Profiling tells us which bottleneck is actually dominant.

### Inference Architecture & Scaling

**Q545. How do you serve an LLM in production?**

In production, I separate the system into gateway, request scheduler, tokenizer, model-serving workers, monitoring and scaling layers. The serving layer loads the model onto GPUs, batches compatible requests, runs prefill and decode, and streams tokens back to the client. Around it I add authentication, rate limits, quotas, retries, fallbacks and observability.

**Q547. Explain request flow from API gateway to generated token.**

The request typically goes: client -> API gateway -> authentication/rate limit -> model routing -> scheduler -> tokenizer/prompt preparation -> inference worker -> prefill -> decode -> streaming response -> telemetry. The exact components can change, but I want a clear view of where latency and failures occur.

**Q552. How would you deploy a 70B model?**

For a 70B model, I first estimate weight memory. At FP16/BF16, weights alone are roughly 70B x 2 bytes, or about 140 GB, before KV cache and runtime overhead. So I would usually need multiple GPUs, often with tensor parallelism, and I would evaluate quantization, batching, context length and network topology as part of the design.

*Interviewer follow-up cue: What about KV cache, batching and GPU interconnect?*

**Q555. What is tensor parallelism?**

Tensor parallelism splits large matrix operations across multiple GPUs. Each GPU holds a shard of the weights and computes part of the operation, then the devices exchange the required results. It helps a single model fit and can reduce single-request latency, but communication overhead becomes important.

*Interviewer follow-up cue: What is the communication overhead?*

**Q557. Compare tensor parallelism and pipeline parallelism.**

Tensor parallelism splits layers' computations across GPUs within a layer; pipeline parallelism splits the model by groups of layers and passes activations between stages. Tensor parallelism usually needs faster GPU interconnects, while pipeline parallelism can introduce pipeline bubbles and more scheduling complexity.

**Q577. Why is GPU utilization alone an insufficient scaling metric?**

GPU utilization alone is not enough because a GPU can look busy while being limited by memory bandwidth, synchronization, communication, or an inefficient batch. Conversely, low GPU utilization can happen because requests are queued at the CPU or gateway. I monitor TTFT, TBT, throughput, queue time, memory, KV usage and GPU metrics together.

*Interviewer follow-up cue: Which additional metrics would you monitor?*

**Q579. How would you define an SLO for an LLM API?**

For an LLM API, I would define SLOs around user-visible behavior, for example availability, p95/p99 TTFT, p95/p99 time between tokens, error rate and perhaps output-quality or safety metrics for critical workflows. The SLO should match the product requirement rather than only an infrastructure metric.

**Q580. What would you do when p99 latency suddenly increases?**

If p99 latency rises, I first split the latency into queueing, prompt processing, decode and network time. Then I check traffic mix, long prompts, batch sizes, cache hit rate, GPU memory, GPU utilization, communication and recent deployments. I want evidence that identifies the bottleneck before changing the architecture.

*Interviewer follow-up cue: How would you isolate queueing from prefill?*

**Q591. How would you architect an LLM gateway?**

An LLM gateway should handle authentication, authorization, rate limits, token quotas, model routing, request validation, timeout policies, retries, fallbacks, observability and sometimes caching. It should also protect the inference cluster through admission control and backpressure, because a few very large requests can otherwise hurt every tenant.

*Interviewer follow-up cue: How do you protect the cluster from huge requests?*

**Q595. How would you make LLM inference highly available?**

For high availability, I would run multiple inference replicas across failure domains, keep the gateway stateless, add health checks and automatic failover, and keep model versions deployable independently. I would also define a fallback strategy, capacity headroom and clear recovery procedures so one GPU node or zone failure does not take down the service.

*Interviewer follow-up cue: How do you do rollback and failover?*

### Quantization & Compression

**Q598. What is quantization?**

Quantization means representing model values with lower numerical precision, such as INT8 or INT4 instead of FP16. The main goal is to reduce memory footprint and data movement, and sometimes improve cost or throughput. The trade-off is possible quality loss and hardware-dependent performance.

**Q599. Why quantize an LLM?**

I quantize mainly when the model is too large or expensive for the available serving hardware. Lower precision reduces weight memory and can improve memory bandwidth efficiency. But I validate quality and actual latency on the target hardware because lower bits do not automatically mean faster inference.

**Q600. FP32 vs FP16 vs BF16 vs INT8 vs INT4?**

FP32 uses about 4 bytes per value. FP16 and BF16 use about 2 bytes. INT8 is about 1 byte and INT4 about 0.5 byte per raw value, before scales and other overhead. BF16 keeps a wider exponent range than FP16, while INT4 provides much stronger compression but usually needs more careful quality validation.

**Q604. What is post-training quantization?**

Post-training quantization means quantizing an already-trained model without fully retraining it. We usually use representative calibration data to choose scaling parameters and then convert weights or activations to a lower precision. It is attractive because it is much cheaper than full quantization-aware retraining.

**Q606. What is GPTQ?**

GPTQ is a post-training, weight-focused quantization approach that uses calibration data and an approximate second-order reconstruction idea to minimize the error introduced when weights are quantized. In practice it is used for lower-bit LLM weights, often 4-bit, when memory savings are important.

**Q621. How would you choose between FP16, INT8 and INT4?**

I choose precision based on the latency, memory, quality and hardware constraints. If the model fits comfortably, BF16/FP16 may be the simplest choice. If memory is tight, INT8 or INT4 may be justified, but I would compare quality, throughput and end-to-end cost on a representative workload before deciding.

*Interviewer follow-up cue: How do you validate quality after quantization?*

### Speculative Decoding

**Q630. What is speculative decoding?**

Speculative decoding uses a smaller draft model to propose several next tokens quickly, then uses the larger target model to verify those tokens. Accepted tokens can be generated faster than asking the large model to generate every token one by one. It is an inference optimization, not a new training objective by itself.

**Q631. Why does speculative decoding work?**

It works because the draft model proposes likely continuations and the target model can verify multiple candidates in a more parallel-friendly step. If the draft model is good enough, many proposed tokens are accepted, reducing the number of expensive target-model decoding steps.

**Q637. When does speculative decoding provide large speedups?**

It tends to help when the draft model is much cheaper and still agrees with the target model often enough. It helps less when the draft model is a poor predictor, the target model is already highly optimized, or the workload has conditions that reduce acceptance. I would benchmark acceptance rate and end-to-end latency rather than assume a fixed speedup.

*Interviewer follow-up cue: What workload would make speculative decoding ineffective?*

### LLM Coding / PyTorch

**Q653. Implement scaled dot-product attention from scratch.**

I would implement scaled dot-product attention in a few clear steps: compute QK^T, scale by sqrt(d_k), apply the mask if needed, softmax the scores, and multiply by V. The important part in an interview is to show both the math and the tensor shapes.

```python
import torch
import math
 
def attention(Q, K, V, mask=None):
    scores = Q @ K.transpose(-2, -1) / math.sqrt(Q.size(-1))
    if mask is not None:
        scores = scores.masked_fill(mask == 0, float('-inf'))
    weights = torch.softmax(scores, dim=-1)
    return weights @ V
```

**Q654. Implement self-attention without using torch.nn.MultiheadAttention.**

For self-attention, I first project the same input X into Q, K and V with three learned linear layers. Then I run scaled dot-product attention. In a real multi-head implementation I would split the hidden dimension into heads, transpose to a head-friendly layout, and merge the heads after attention.

```python
import torch
import torch.nn as nn
import math
 
class SelfAttention(nn.Module):
    def __init__(self, d_model):
        super().__init__()
        self.qkv = nn.Linear(d_model, 3 * d_model)
        self.out = nn.Linear(d_model, d_model)
 
    def forward(self, x, mask=None):
        q, k, v = self.qkv(x).chunk(3, dim=-1)
        scores = q @ k.transpose(-2, -1) / math.sqrt(q.size(-1))
        if mask is not None:
            scores = scores.masked_fill(mask == 0, float('-inf'))
        return self.out(torch.softmax(scores, dim=-1) @ v)
```

**Q655. Implement causal masking from scratch.**

Causal masking means positions in the future must become inaccessible. I create an upper-triangular mask, apply it to the attention scores before softmax, and then verify that future positions receive zero attention probability. In an interview, I would also test a tiny 4- or 5-token example.

```python
S = 4
causal_mask = torch.tril(torch.ones(S, S, dtype=torch.bool))
scores = scores.masked_fill(~causal_mask, float('-inf'))
weights = torch.softmax(scores, dim=-1)
# weights[i, j] should be ~0 whenever j > i
```

**Q665. Implement RoPE.**

For RoPE, I rotate pairs of Q and K dimensions using position-dependent sine and cosine values. I would explain the geometry first and then implement the rotation on the last dimension. The exact code can vary with tensor layout, so I would state my expected shape before coding.

```python
def apply_rope(x, cos, sin):
    # x: [..., seq, dim], dim is even
    x1 = x[..., ::2]
    x2 = x[..., 1::2]
    rot_x = torch.stack((x1 * cos - x2 * sin,
                         x1 * sin + x2 * cos), dim=-1)
    return rot_x.flatten(-2)
```

**Q676. Implement KV cache.**

A KV-cache implementation stores the past K and V for each layer and appends the new token's K and V at every decode step. The current query attends over the cached keys and values. In production, I would use a memory-efficient cache structure rather than repeatedly concatenating large tensors.

```python
# Toy single-layer cache
if past_k is None:
    past_k, past_v = k_new, v_new
else:
    past_k = torch.cat([past_k, k_new], dim=-2)
    past_v = torch.cat([past_v, v_new], dim=-2)
 
context = attention(q_new, past_k, past_v)
```

### Production Troubleshooting

**Q732. Output quality dropped after quantization. How do you debug it?**

I would first freeze the model, prompt and evaluation set and compare the quantized model against the original model. Then I would check which layers were quantized, calibration data quality, quantization method, tensor types and any activation or KV-cache quantization. I would look for quality regressions by task and, if needed, keep sensitive layers in higher precision.

**Q733. TTFT increased by 3x. What do you investigate?**

A 3x TTFT increase makes me separate queueing time from prefill time first. I would check traffic and concurrency, prompt length, cache hit rate, batch scheduling, GPU saturation, model-loading events, CPU/tokenization time and recent deployments. The goal is to identify whether the slowdown is before inference, inside prefill, or in the serving infrastructure.

*Interviewer follow-up cue: What exact latency breakdown would you inspect?*

**Q739. GPU utilization is low but latency is high. Explain possible causes.**

Low GPU utilization with high latency often means the GPU is not the true bottleneck. Possible causes are request queueing, small batches, CPU tokenization, network delay, synchronization, data transfer, slow scheduling, cache misses or a downstream dependency. I would profile the end-to-end path instead of looking only at GPU utilization.

*Interviewer follow-up cue: What would you profile first?*

**Q756. Continuous batching improves throughput but hurts p99 latency. Why?**

Continuous batching can raise throughput because the GPU stays busy, but p99 latency can get worse when requests wait too long to join batches or when long-running requests dominate scheduling. I would tune batch-token limits, scheduler fairness, priority, chunked prefill and admission control so throughput gains do not violate the latency SLO.

*Interviewer follow-up cue: How do you protect p99 while keeping throughput?*

**Q769. A new model version is slightly better offline but worse in production. How do you  investigate?**

I would compare the offline and production populations first. Then I would isolate model quality from prompt changes, decoding settings, context length, retrieval/tool behavior, latency timeouts, safety filters and traffic mix. A production-only regression usually means the real workload is different from the benchmark, so I would reproduce representative traffic before changing the model.

*Interviewer follow-up cue: How do you reproduce the production regression?*

### LLM Evaluation

**Q771. How do you evaluate an LLM?**

I evaluate an LLM on more than one number. I use task quality, factuality, instruction following, safety, robustness, latency, throughput and cost, plus human or judge-based evaluation where needed. Most importantly, I use a representative test set and then validate the same signals in production.

**Q775. What is LLM-as-a-judge?**

LLM-as-a-judge means using another language model to score or compare responses. It can scale evaluation faster than human review, but it can have bias, prompt sensitivity, verbosity preference and correlated errors. So I use it as one signal and calibrate it against human judgments for important tasks.

**Q789. How would you separate model quality from system quality?**

I separate them by holding one layer constant while testing another. For example, compare two models on the same fixed prompts and no external tools to measure model quality; then evaluate the full application with retrieval, tools, prompts and infrastructure included. This tells me whether a regression comes from the model or the surrounding system.

### Architecture / System Design

**Q801. Design an LLM inference service for 1 million users.**

For 1 million users, I would not put the model directly behind one API instance. I would use a stateless gateway, authentication and quotas, a scheduler with continuous batching, horizontally scaled inference workers, model routing, caching where safe, and strong observability. For resilience I would spread replicas across failure domains and use overload protection and fallbacks.

*Interviewer follow-up cue: How do you estimate capacity for peak traffic?*

**Q802. Design a low-latency LLM API with a 500 ms TTFT target.**

For a 500 ms TTFT target, I would start with a fast model that actually meets the quality requirement. Then I would reduce prompt size, use prefix caching where possible, keep warm GPU replicas, minimize queueing, use efficient prefill and continuous batching, stream the response, and set strict request limits. I would measure each latency component rather than optimize blindly.

*Interviewer follow-up cue: What if the 500 ms target cannot be met?*

**Q807. Design a cost-optimized LLM service.**

A cost-optimized LLM service usually combines model routing, caching, quantization, batching and prompt optimization. I may route simple tasks to a smaller model, use a larger model only when needed, and enforce token budgets. I would optimize for cost per successful task, not only cost per token, because a cheap model that fails often can be more expensive overall.

*Interviewer follow-up cue: How do you measure cost per successful task?*

**Q813. How would you decide between managed APIs and self-hosted models?**

I compare managed APIs and self-hosting on quality, latency, privacy, data residency, customization, availability, operational effort, scaling, GPU cost and vendor dependency. Managed APIs reduce infrastructure ownership; self-hosting gives more control. The correct choice depends on requirements, not on the technology name.

*Interviewer follow-up cue: Which requirement makes you prefer self-hosting?*

**Q818. How would you choose batch size?**

I choose batch size based on the target latency, GPU memory, KV-cache capacity and workload shape. More batching usually improves throughput, but it can increase queueing and memory pressure. For online serving I prefer dynamic or continuous batching and tune a token-based limit rather than relying only on a fixed request count.

*Interviewer follow-up cue: How do you tune scheduler fairness?*

**Q831. How would you observe inference health?**

I want observability at four levels: API, scheduler, model and hardware. Key metrics include request rate, errors, queue time, TTFT, TBT, tokens per second, prompt/output token counts, cache hit rate, GPU memory, GPU utilization, KV-cache usage, communication time and per-model cost. I also want traces with a request ID so one slow request can be followed end to end.

*Interviewer follow-up cue: How would you design alert thresholds?*

**Q839. How would you estimate cost per 1M generated tokens?**

For a managed API, a simple estimate is input_tokens/1M x input_price plus output_tokens/1M x output_price. For self-hosting, I estimate GPU cost divided by tokens successfully served per second, then add storage, networking and platform overhead. I use production traffic mix because input and output token ratios strongly affect the result.

*Interviewer follow-up cue: Show the formula and assumptions.*

### Senior AI Architect Scenarios

**Q849. The business says, "Use the biggest model possible." What technical questions do  you ask first?**

Before choosing the biggest model, I ask: what quality do we need, what latency and throughput SLO do we have, what is the cost budget, how much context is needed, what data and privacy constraints exist, and what hardware or API limits apply? Then I benchmark a few model sizes on representative tasks. I start with requirements, not the model name.

*Interviewer follow-up cue: What would make you reject the biggest model?*

**Q851. The model is accurate but too slow. What is your optimization decision tree?**

If the model is accurate but too slow, I profile first. Then I look at prompt length, caching, batching, quantization, a smaller model, model parallelism, speculative decoding and hardware placement. I change the cheapest layer that can meet the latency target without breaking quality.

*Interviewer follow-up cue: What order would you test the optimizations?*

**Q871. What do you do when an AI solution fails in production?**

When an AI solution fails in production, my first step is to stabilize the system: rollback, fallback or rate-limit if necessary. Then I collect evidence and isolate whether the failure is model quality, data, prompt, tool integration, infrastructure or architecture. After fixing the root cause, I add a regression test and update monitoring so the same failure is detected earlier.

*Interviewer follow-up cue: What is your rollback and learning process?*

**Q872. How do you determine whether the problem is the model, prompt, data,  infrastructure or architecture?**

I isolate the layers with controlled experiments. Run the same model with a fixed prompt and fixed data; then change only the retrieval, tools, model version or infrastructure one at a time. If the model-alone test is good but the end-to-end result is bad, the issue is likely in the application or infrastructure rather than the base model.

*Interviewer follow-up cue: How do you prove which layer failed?*

### Why? Deep-Dive

**Q881. Why self-attention?**

I prefer self-attention because it gives every token a direct path to every other relevant token and trains efficiently in parallel. Compared with recurrent processing, it handles long-range relationships more directly and maps well to modern GPU hardware. The trade-off is the high cost for long sequences.

**Q900. Why does KV cache help?**

KV cache helps because autoregressive generation repeatedly uses the same past keys and values. We compute those once and reuse them, instead of recalculating them at every decode step. The trade-off is that the cache consumes memory, so concurrency and context length must be managed.

**Q907. Why does batching improve throughput?**

Batching improves throughput because the GPU can process multiple sequences together and amortize fixed kernel and scheduling overhead. It also increases hardware utilization. The trade-off is higher memory use and possibly more waiting time, so the scheduler has to balance throughput against latency.

**Q911. Why is long-context inference expensive?**

Long context is expensive for two main reasons: attention work increases strongly with sequence length, and the KV cache grows with every token. Standard full attention has roughly O(S^2) score computation during prefill, while decode must keep reading a larger cache as the context grows.

*Interviewer follow-up cue: How do KV cache and attention cost grow?*

### Comparisons

**Q927. MHA vs GQA.**

MHA gives every query head its own K and V heads, so it has the largest KV cache. GQA groups several query heads to share one K/V head, so it reduces cache size and memory traffic. In practice, GQA is often a useful quality-efficiency compromise between MHA and MQA.

**Q958. Prefill vs decode.**

Prefill processes the input prompt and builds the initial KV cache; decode generates new tokens one step at a time using that cache. Prefill is often more compute-heavy, while decode often becomes more memory-bandwidth and latency sensitive. TTFT is dominated by the path through queueing plus prefill, while TBT is closely tied to decode performance.

### Expert Whiteboard

**Q970. Derive scaled dot-product attention from first principles.**

Starting from a token representation X, project it to Q, K and V. Then compute similarity with QK^T, scale by sqrt(d_k), apply the causal or padding mask, run softmax to get attention weights, and multiply those weights by V. So the final equation is Attention(Q,K,V) = softmax(QK^T / sqrt(d_k))V.

**Q975. Derive KV-cache memory consumption.**

The KV cache stores K and V for every layer, every KV head, every cached token and every batch item. So a practical estimate is: memory = 2 x L x Hkv x S x Dh x B x bytes_per_element. The result is multiplied by two because we store both K and V. This formula immediately shows why GQA, lower precision and shorter context reduce cache memory.

*Interviewer follow-up cue: How does GQA change this formula?*

### Final revision checklist

- Can I explain next-token prediction without jargon?
- Can I draw Q, K, V and calculate the attention shapes?
- Can I explain causal masking and why future-token leakage is dangerous?
- Can I explain RoPE, GQA and RMSNorm in simple words?
- Can I explain logits, temperature, top-k and top-p?
- Can I explain prefill, decode, KV cache, TTFT and continuous batching?
- Can I estimate KV-cache memory and model weight memory?
- Can I explain compute-bound vs memory-bound behavior?
- Can I design a production LLM serving architecture and defend trade-offs?
- Can I troubleshoot a latency, OOM or quality regression problem systematically?
- Can I explain how I would evaluate and roll out an LLM safely?

Use the 1000-question master bank only after these 140 are comfortable.
