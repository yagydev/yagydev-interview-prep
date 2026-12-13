// Architect-level spoken answers (part B): masks, block internals, positions, families, training, decoding.
export const ARCH_B = {
Q177: `A causal mask stops each position from attending to future positions. Without it, during training the model could simply look at the next token it is supposed to predict, so the loss would collapse and the model would learn nothing useful for generation.

It also keeps training and inference consistent. At inference the future does not exist yet, so the model must learn to predict using only the past. The mask creates exactly that condition during training while still letting all positions be computed in parallel.

There is an engineering bonus: because no token ever depends on later tokens, the keys and values of earlier tokens never change as generation continues. That is precisely what makes the KV cache valid. In system terms, the causal mask is the reason we can reuse computation across decode steps and across requests sharing a prefix, through prefix caching.`,
Q180: `The mask is added to the attention scores before softmax: positions j greater than i get minus infinity, or a very large negative number. After softmax, exp of minus infinity is zero, so future tokens get exactly zero weight, and therefore zero contribution from their values. No information from the future can enter position i’s output in any layer, because every layer applies the same mask and residual streams only carry information that was allowed in.

In practice the mask is an upper-triangular matrix, usually generated on the fly by the kernel rather than stored. Fused kernels like FlashAttention skip the fully masked tiles entirely, which roughly halves the attention work for causal models.

A subtle leak to check in real systems is document packing: when several documents are packed into one training sequence, you also need a block-diagonal mask, or tokens can attend across document boundaries. Small details like this cause contaminated training or evaluation, so I verify masks with unit tests.`,
Q182: `Masking works by changing the scores, and softmax turns that change into zero weights. We add minus infinity, or the minimum value of the data type, to the scores of disallowed positions. Softmax then exponentiates: exp of minus infinity is zero, so those positions get zero probability, and the remaining weights renormalise to sum to one over the allowed positions.

Two practical details matter. First, numerical stability: implementations subtract the maximum score per row before exponentiating, and in FP16 they use a large finite negative value, because true infinities can produce NaN if an entire row is masked, for example a fully padded row. Second, masks are combined: a causal mask and a padding mask are added together, so a position is blocked if either says so.

Bugs here are silent and expensive: a wrong mask still trains, just badly, or leaks future tokens and makes offline metrics look great. So I test masks directly by checking that changing a future token does not change earlier outputs.`,
Q186: `A padding mask hides padding tokens that were added to make sequences in a batch the same length; it prevents real tokens from attending to meaningless pad positions. A causal mask hides future tokens so the model cannot look ahead. Padding masks depend on the data, specifically each sequence’s real length; causal masks depend only on position.

Encoder models like BERT use padding masks only; decoder models use both, combined by adding them.

In modern serving, padding is largely avoided rather than masked. Continuous batching and paged attention handle variable-length requests natively, so the GPU does not waste work on pad tokens; training packs documents into full sequences. That matters for cost: padding a batch to its longest sequence can waste half the compute when lengths vary widely. When I review an inference stack, checking that it does not pad to max length is one of the first efficiency questions.`,
Q198: `One Transformer block has two sub-layers, each wrapped in a residual connection. First, **attention**: the hidden states are normalised, projected into queries, keys and values, positions are applied with RoPE, masked self-attention mixes information across tokens, and an output projection adds the result back to the residual stream. Second, the **feed-forward network**: normalise again, apply an MLP, today usually SwiGLU, that expands the width about three to four times, then project back and add to the residual stream.

A useful mental model is that attention moves information **between** tokens, and the feed-forward network processes information **within** each token; the feed-forward layers hold much of the model’s stored knowledge and about two-thirds of its parameters.

For serving, this tells you where the cost is: feed-forward and projection matrices dominate weight memory and per-token compute, while attention dominates for long contexts and owns the KV cache. In mixture-of-experts models, the feed-forward network is the part replaced by experts.`,
Q199: `In a modern pre-norm decoder block the order is: take the residual stream x; normalise it with RMSNorm; compute multi-head self-attention with rotary positions and a causal mask; add the result back, so x becomes x plus attention of norm x; normalise again; apply the feed-forward network, usually SwiGLU; add back, so x becomes x plus FFN of norm x. After the last block, a final norm and the language-model head produce logits.

The original Transformer used post-norm, applying normalisation after each addition.

Why the order matters: in pre-norm the residual stream is an unnormalised highway from input to output, which keeps gradients healthy in very deep networks of 80 or more layers, so training is stable without careful warm-up. Some recent models also add extra normalisation, such as QK-norm, to stabilise attention at large scale. These details matter to an architect mainly when choosing or fine-tuning models: stable architectures tolerate higher learning rates and longer contexts.`,
Q200: `Pre-LN, or pre-layer-normalisation, applies the normalisation **before** each sub-layer instead of after it. Each sub-layer computes x plus sublayer of LayerNorm of x, so the residual path from input to output is never normalised.

The benefit is training stability at depth. Gradients flow directly through the identity residual path, so very deep models train reliably, with less sensitivity to learning-rate warm-up. That is why GPT-2 onwards and nearly all modern LLMs use pre-norm, usually with RMSNorm.

The trade-off is that the residual stream can grow in magnitude through the layers, and some research shows deeper layers contribute less; a final normalisation before the output head handles the scale. For practical work, such as fine-tuning or merging models, pre-norm models are forgiving, and it is one reason LoRA fine-tuning is stable with standard settings.`,
Q202: `Post-LN, used in the original Transformer, normalises after adding the residual: x becomes LayerNorm of x plus sublayer of x. Pre-LN normalises the input to each sub-layer: x becomes x plus sublayer of LayerNorm of x.

Post-LN can reach slightly better final quality when it trains successfully, but gradients near the input can vanish or explode in deep stacks, so it needs careful learning-rate warm-up and can diverge. Pre-LN is much more stable and scales to 100-plus layers, which is why it became the default for large language models, at the cost of a residual stream that grows in magnitude and some under-use of deeper layers.

Variants try to get the best of both, such as DeepNorm, which scales the residual, or adding normalisation in both places. As an architect, I mainly care that stability reduces training risk and cost: a diverged run at scale wastes days of GPU time, so the industry consistently chooses stability.`,
Q206: `RMSNorm, root-mean-square normalisation, rescales each vector by its root-mean-square value and a learned gain, without subtracting the mean and usually without a bias. The formula is x divided by the square root of the mean of x squared plus epsilon, times gamma.

It works as well as LayerNorm for Transformers in practice, while being simpler and faster: it skips the mean computation and has fewer parameters. Across the billions of tokens processed in training and serving, that saving adds up, and it fuses well into GPU kernels.

Llama, Mistral, Qwen and most modern LLMs use RMSNorm with pre-norm placement. From a deployment perspective, normalisation layers are small but sensitive: they are often kept in higher precision during quantisation, because errors there affect every downstream layer.`,
Q207: `LayerNorm subtracts the mean of the vector, divides by the standard deviation, then applies a learned scale and bias. RMSNorm skips mean subtraction and bias, dividing only by the root-mean-square and applying a learned scale.

Quality is similar for LLMs: the re-centring in LayerNorm turns out to contribute little, while re-scaling does the important work of keeping activations in a stable range. RMSNorm is cheaper, roughly 10 to 40 percent faster for the normalisation operation itself, uses fewer parameters, and fuses neatly with adjacent operations.

That is why modern decoder LLMs default to RMSNorm, while encoder models like BERT and many vision models still use LayerNorm. In practice I do not choose between them; the model family has decided. What matters operationally is handling them correctly in quantisation and when converting models between frameworks, because a mismatch in epsilon or norm type silently degrades output quality.`,
Q219: `SwiGLU is a gated feed-forward layer. Instead of one expansion followed by an activation, it uses two parallel projections: one goes through the Swish activation, the other acts as a gate, and they are multiplied element-wise before projecting back down. In formula terms, FFN of x equals Swish of x W1, multiplied by x W3, then times W2.

It is popular because it gives consistently better quality per unit of compute than ReLU or GELU feed-forward layers. Gating lets the network decide, per dimension, how much information to pass, which improves expressiveness and training dynamics. To keep parameters equal, the hidden width is reduced to about two-thirds of the usual four times expansion, giving about 2.7 times d_model.

Llama, Mistral, PaLM and most modern LLMs use it. Operationally it means three weight matrices instead of two in each feed-forward layer, which matters for tensor-parallel partitioning and for quantisation, where these large matrices are the main memory savings.`,
Q239: `Because self-attention on its own is permutation-invariant: it treats the input as a set. “Dog bites man” and “man bites dog” would produce the same attention weights between tokens, only shuffled, so the model could not tell who did what. Position information breaks that symmetry and lets the model learn order, distance and structure.

There are several ways to provide it: absolute learned or sinusoidal embeddings added to inputs, relative position biases, and rotary position embeddings that rotate queries and keys. The causal mask also gives decoder models an implicit sense of position, but explicit position information is much stronger.

For an architect, the choice of positional scheme determines how well a model handles long contexts and whether its context window can be extended after training. RoPE-based models can be extended with techniques like position interpolation or YaRN, which is why long-context variants of many open models exist.`,
Q240: `Because attention scores depend only on the content of the vectors, not on where they are. The score between token i and token j is the dot product of their query and key; if you swap two tokens, their vectors and scores swap with them, and each output is the same weighted sum, just in a different place. The operation has no built-in notion of first, next or distance.

The feed-forward layers are applied per token and do not see order either.

So order must be injected, either by adding position vectors to the token embeddings, or, as in modern models, by rotating queries and keys with RoPE so that their dot product depends on relative distance. The engineering implication: the model only knows positions in the range it was trained on. Going beyond that, it may fail unpredictably, which is why context extension needs deliberate techniques and evaluation rather than just raising a configuration limit.`,
Q242: `Positional encoding is any mechanism that tells the model where each token is in the sequence. The original Transformer used fixed sinusoidal vectors with different frequencies added to the token embeddings, so each position had a unique pattern and relative offsets were expressible. GPT-2 and BERT learned an absolute embedding per position. Later approaches encode relative distance directly: T5 uses learned relative biases, ALiBi adds a distance-based penalty to attention scores, and RoPE rotates queries and keys.

The key trade-off is **extrapolation**. Learned absolute embeddings cannot go beyond the trained maximum length at all. Relative schemes generalise better, and RoPE can be stretched with interpolation methods.

Most modern LLMs use RoPE. For an architect choosing models, the positional scheme and how it was extended tell you whether advertised context length is trustworthy, so I always validate long-context quality on my own tasks rather than relying on the spec sheet.`,
Q251: `RoPE, rotary position embedding, encodes position by rotating the query and key vectors. Each pair of dimensions is treated as a 2D point and rotated by an angle proportional to the token’s position, with different frequencies for different pairs. Because of how rotations combine, the dot product between a query at position m and a key at position n depends only on their relative distance, m minus n, plus their content.

This gives relative position awareness without extra parameters, works naturally with the KV cache because each key is rotated once by its absolute position, and decays attention smoothly with distance.

RoPE is used by Llama, Mistral, Qwen, Gemma and most open models. Its practical importance is context extension: by rescaling the rotation frequencies, through position interpolation, NTK-aware scaling or YaRN, a model trained on 8,000 tokens can be extended to 32,000 or 128,000 tokens with modest fine-tuning. That is how many long-context models are produced.`,
Q253: `Split the head dimension into d over 2 pairs. For pair i, define a frequency theta_i equal to base to the power of minus 2i over d, with a base usually of 10,000 or larger. For a token at position m, rotate each pair by the angle m times theta_i: the first value becomes x1 cos of m theta minus x2 sin of m theta, and the second becomes x1 sin of m theta plus x2 cos of m theta. This is done to queries and keys after their projections.

For a query at position m and key at position n, the dot product of the rotated vectors equals the dot product with a rotation of angle m minus n between them, so attention depends on relative distance. Low-index pairs rotate fast and capture local order; high-index pairs rotate slowly and capture long-range position.

Context extension works by changing these angles: position interpolation divides positions by a scale factor; NTK and YaRN increase the base or rescale frequencies unevenly, preserving local resolution while stretching the long-range range.`,
Q255: `Because position only needs to influence **which tokens attend to which**, and that is decided by the query-key dot product. Rotating Q and K makes their dot product depend on relative distance. Values carry the content that is mixed in; rotating them would not help matching and would distort the information being passed.

There is also an efficiency benefit: a key is rotated once, using its absolute position, when it is computed, and then stored in the KV cache. Future queries, rotated by their own positions, automatically produce the right relative score against it. Nothing has to be recomputed as generation continues.

One implication for serving: because cached keys are already rotated, techniques that shift positions, such as reusing a cached prefix at a different offset or certain context-compression methods, must handle rotation carefully. Prefix caching works smoothly because shared prefixes keep the same positions.`,
Q260: `Several problems combine. **Positional generalisation**: a model trained on 8,000 tokens has never seen larger rotary angles, so attention patterns break beyond the trained length unless positions are rescaled and the model is fine-tuned on long data. **Cost**: attention compute grows with the square of length, and the KV cache grows linearly with length and users; a 128,000-token context can need tens of gigabytes per request for a large model. **Data**: genuinely long, coherent training documents that require long-range reasoning are scarce. And **effective use**: even when models accept long inputs, they often retrieve information in the middle less reliably.

Solutions include RoPE scaling methods like YaRN, continued training on long documents, FlashAttention and ring or context parallelism, and evaluation with long-context benchmarks.

As an architect, I treat long context as expensive and validate it: I compare quality, latency and cost against RAG, which often matches quality at a fraction of the price, and I use long context only where whole-document reasoning is truly needed.`,
Q282: `A decoder-only model is a stack of identical blocks of causal self-attention and feed-forward layers, with token embeddings at the bottom and a language-model head at the top. The prompt and the generated answer form a single sequence; each token attends only to earlier tokens, and generation appends one token at a time.

Its strengths are simplicity and generality: every task is framed as continuing text, so one model handles chat, extraction, code and reasoning; it scales predictably; and it serves efficiently with the KV cache, prefix caching and continuous batching.

Its weaknesses are that the prompt is processed causally, prefill cost grows with prompt length, and output is sequential. As an architect I default to decoder-only models for generative features, choose the size by measured quality against cost and latency, and pair them with smaller encoder models for embeddings and reranking where bidirectional understanding is cheaper and better.`,
Q283: `An encoder-decoder model has two stacks. The encoder reads the full input with bidirectional self-attention and produces contextual representations. The decoder generates output tokens one at a time with causal self-attention, and in each layer uses cross-attention to look at the encoder outputs. T5, BART, the original Transformer and Whisper follow this design.

It fits tasks with a clear input-to-output mapping, such as translation, summarisation and speech recognition. The input is encoded once with full bidirectional context, and the encoder output is reused for every generated token, which is efficient when inputs are long and outputs short.

Decoder-only models won for general generative AI because one stack is simpler to scale and serve, and instruction-following covers all tasks. I would still choose an encoder-decoder for specialised, high-volume transformation tasks such as speech-to-text or domain translation, where a small fine-tuned model can beat a large general model on cost and latency.`,
Q284: `BERT is encoder-only and trained with masked language modelling, so it sees context in both directions; it is great at understanding tasks such as classification, entity extraction, embeddings and reranking, but does not generate long text. GPT is decoder-only and trained to predict the next token; it is built for generation and, at scale, in-context learning across almost any task. T5 is encoder-decoder and frames every task as text-to-text, trained with span corruption; it is strong for transformations like summarisation and translation.

In a production AI system they often coexist. BERT-style models, such as sentence-transformer embedders and cross-encoder rerankers, power retrieval because they are fast and accurate for scoring. A GPT-style model generates the final answer. T5-style or Whisper-style encoder-decoders handle specialised transformation tasks.

The architect’s rule is to use the smallest architecture that solves the task: scoring and classification rarely need a generative model, and a small fine-tuned encoder can be many times cheaper at high volume.`,
Q290: `Four reasons. **Generality**: framing every task as text continuation means one model and one interface handle everything through prompting, which made general assistants possible. **Scaling**: a single homogeneous stack trained on next-token prediction over raw text scales predictably with data and compute, and every token is a training signal. **In-context learning** emerged strongly in large decoder models, so few-shot prompts replaced task-specific fine-tuning. **Serving efficiency**: the KV cache, prefix caching, continuous batching and speculative decoding are all natural for causal decoders.

Encoder-decoder models are not worse at their specialities, but they need task framing and two stacks, and they gain less from conversational prompting.

The business consequence is ecosystem: tooling, inference engines, quantisation and fine-tuning methods are all optimised for decoder-only models, so choosing them lowers engineering risk. I still use encoder models for retrieval and classification, where they remain cheaper and better.`,
Q298: `Instruction tuning is supervised fine-tuning of a pre-trained base model on examples of instructions paired with good responses, covering many task types: answer this, summarise that, write code, refuse this harmful request. The base model already has knowledge and language skills; instruction tuning teaches it to follow requests, use a chat format with roles, and respond helpfully instead of just continuing text.

It typically uses tens of thousands to millions of high-quality examples, followed by preference optimisation such as RLHF or DPO to improve helpfulness and safety.

For enterprise work, the lesson is that quality of examples beats quantity. When I fine-tune a model for a domain, for example to produce structured claim summaries in a fixed format, a few thousand carefully reviewed examples with LoRA usually achieve the behaviour, provided the evaluation set proves the gain and checks that general instruction-following and safety did not regress.`,
Q307: `In a mixture-of-experts layer, a small router scores every expert for each token, and top-1 routing sends the token to only the single highest-scoring expert; its output is scaled by the router probability. Switch Transformer popularised it. Top-2 routing, used by Mixtral, sends each token to two experts and combines them.

Top-1 minimises compute and communication: each token activates one expert’s feed-forward network, so a model can have huge total parameters but low per-token compute. The risks are load imbalance, where popular experts get overloaded and tokens are dropped, and less robust quality; these are handled with auxiliary load-balancing losses, capacity factors and, in newer models, shared experts.

For serving, mixture-of-experts changes the cost profile: compute per token is small, but all experts’ weights must sit in GPU memory, so memory, not compute, drives hardware choice. Expert parallelism across GPUs adds all-to-all communication, which is why MoE models need fast interconnects to deliver their theoretical speed.`,
Q326: `Pre-training is the first and most expensive stage of building an LLM: training a randomly initialised Transformer to predict the next token on a massive, diverse corpus, typically trillions of tokens of web text, books, code and scientific content, that has been filtered, de-duplicated and cleaned. It produces a base model with broad knowledge and language ability, but it does not yet follow instructions reliably.

The cost is enormous: thousands of GPUs for weeks or months. That is why enterprises almost never pre-train from scratch. The data mixture largely determines what the model is good at; for example, more code improves reasoning.

For an architect, the practical options are: use a pre-trained model via API or open weights, adapt it with prompting and RAG, fine-tune it with LoRA, or occasionally run **continued pre-training** on a large domain corpus, such as legal or medical text in a specific language, when the base model lacks the vocabulary and the use case justifies the cost.`,
Q334: `Contamination happens when benchmark test questions or answers appear in the pre-training data, often because benchmarks are published on the web that gets crawled. The model can then reproduce memorised answers, so scores measure recall rather than real capability, and comparisons between models become misleading.

Signs include suspiciously high scores, strong performance on exact benchmark wording but a drop on paraphrased or newer versions of the questions, and the model completing benchmark text verbatim. Mitigations include n-gram overlap checks against training data, held-out or time-gated benchmarks, and dynamic evaluations.

For enterprise decisions this is why I never choose a model purely from public leaderboards. I build a private evaluation set from our own real tasks, with questions that cannot have been in anyone’s training data, and compare candidate models on quality, latency and cost there. Public benchmarks are a shortlist, not a decision.`,
Q343: `At each position the model outputs a probability distribution over the vocabulary. Cross-entropy loss is the negative log of the probability assigned to the actual next token, averaged over all positions and sequences. If the model gives the correct token probability 0.9, the loss is about 0.1; if it gives 0.01, the loss is about 4.6. Minimising it maximises the likelihood of the training data.

Perplexity is the exponential of this loss and can be read as the effective number of choices the model is uncertain between.

As an architect I find two points useful. Lower loss correlates with better capability but does not guarantee usefulness, instruction-following or safety, so downstream task evaluation still matters. And during fine-tuning, a validation loss that keeps falling while task metrics stagnate, or a training loss much lower than validation loss, signals overfitting, which is a reason to stop early or add more diverse data.`,
Q355: `Scaling laws are empirical relationships showing that a model’s loss falls smoothly and predictably as a power law when you increase parameters, training data and compute. The Chinchilla result refined this: for a fixed compute budget, the best results come from balancing model size and data, roughly 20 training tokens per parameter, so many earlier models were too big for the data they saw.

They matter because they let labs predict the performance of a huge run from small experiments and allocate budgets rationally.

Recent practice goes further than Chinchilla for deployment reasons: models like Llama 3 8B are trained on 15 trillion tokens, far more than compute-optimal, because a smaller model that is over-trained is cheaper to serve for years. That is the architect’s view: total cost includes inference, so a smaller, heavily trained model is often the right choice for high-volume products.`,
Q370: `Expert parallelism is a way to distribute a mixture-of-experts model across GPUs by placing different experts on different devices. After the router decides which expert each token needs, tokens are sent to the GPUs holding those experts using an all-to-all communication step, processed, and sent back with another all-to-all.

It is necessary because MoE models have many experts, such as 8, 64 or 256, whose total weights do not fit on one GPU, even though each token only uses a few.

The trade-offs are communication and balance. All-to-all traffic needs fast interconnects like NVLink or InfiniBand; uneven routing creates hot GPUs and stragglers, so serving systems use load-balancing, expert replication and capacity limits. It is usually combined with tensor, pipeline and data parallelism. For an architect evaluating self-hosted MoE models, interconnect bandwidth and memory, not raw compute, usually decide the hardware.`,
Q403: `Post-training turns a base model, which only continues text, into a helpful, safe assistant. It usually has stages. **Supervised fine-tuning** on high-quality instruction and response examples teaches format and following instructions. **Preference optimisation**, through RLHF with a reward model and PPO, or simpler methods like DPO, aligns responses with human preferences for helpfulness, honesty and safety. Increasingly, **reinforcement learning with verifiable rewards**, such as maths answers or passing tests, builds reasoning skills. Safety training and red-teaming then reduce harmful behaviour, and tool-use and long-context training are often added.

This is also where models learn to use chat templates, system prompts and function calling.

For enterprises the relevance is twofold. Choose instruct models for products, not base models. And when you fine-tune, you are doing a small post-training step yourself, which can erode safety or general behaviour, so you must re-run safety and general evaluations, not just your task metric.`,
Q405: `Supervised fine-tuning trains a pre-trained model on labelled pairs of prompts and ideal responses, using the same next-token loss but usually computing loss only on the response tokens. It teaches behaviour: following instructions, a specific output format, tone, domain conventions or tool-calling patterns.

In enterprise practice, I use SFT when prompting and RAG have plateaued on a behavioural problem: a consistent JSON schema, a house style, or distilling a large model’s capability into a smaller, cheaper model for one high-volume task. I typically use LoRA or QLoRA, with a few thousand carefully reviewed examples that reflect real inputs, including edge cases and refusals.

The risks are overfitting, forgetting general skills and safety regressions, and the data must be clean and legally usable. So the process is: baseline on the evaluation set, train, compare on task metrics plus general and safety checks, then roll out behind a flag. SFT does not reliably add new facts; that remains a job for RAG.`,
Q408: `RLHF, reinforcement learning from human feedback, aligns a model with human preferences. First, humans compare pairs of model responses to the same prompt and choose the better one. Second, a reward model is trained on those comparisons to predict which response humans prefer. Third, the LLM is optimised with reinforcement learning, classically PPO, to produce responses that score highly, with a KL penalty that keeps it close to the original model so it does not drift or exploit the reward model.

It improves helpfulness, tone and safety in ways that are hard to specify with examples alone. Its costs are complexity, instability and reward hacking, where the model learns to please the reward model, for example by becoming verbose or sycophantic.

DPO and related methods now often replace the reward model and RL loop with a direct loss on preference pairs, which is simpler and cheaper. For enterprises, preference tuning is rarely needed; SFT plus good prompts and guardrails usually suffice.`,
Q431: `QLoRA combines 4-bit quantisation of the base model with LoRA adapters. The frozen base model is stored in a 4-bit NormalFloat format, which is designed for normally distributed weights; LoRA adapters are trained in 16-bit on top, and gradients flow through the quantised weights into the adapters. It adds double quantisation of the quantisation constants and paged optimisers to handle memory spikes.

The result is dramatic memory savings: a 65-billion-parameter model can be fine-tuned on a single 48-gigabyte GPU, and 7 to 13 billion models on consumer GPUs, with quality close to 16-bit LoRA.

As an architect, I use QLoRA to make fine-tuning experiments cheap and fast. For production, I often merge adapters into a 16-bit model or serve the adapter on a full-precision or 8-bit base, then quantise for inference separately, and I always compare quality against a 16-bit LoRA baseline on the evaluation set before committing.`,
Q434: `A logit is the raw, unnormalised score the model outputs for each token in the vocabulary at a given step. The final hidden state is multiplied by the output embedding matrix, giving one number per token, perhaps 128,000 numbers. Softmax turns logits into probabilities; temperature divides logits before softmax; top-k and top-p filter them; logit bias and constrained decoding manipulate them directly.

Logits are where you control generation without retraining. Setting invalid tokens to minus infinity enforces a JSON grammar or a fixed set of labels; adding a bias can discourage certain words.

They are also useful for system design. Log-probabilities give a confidence signal, for example for routing low-confidence classifications to a human or a bigger model. And because the vocabulary is large, computing logits is a measurable part of each decode step, so some engines compute them only for the last position and only return the top values.`,
Q438: `Temperature scales the logits before softmax: each logit is divided by T. With T below one, the distribution becomes sharper, so likely tokens become even more likely; at T equal to zero, decoding is effectively greedy and near-deterministic. With T above one, the distribution flattens, so unlikely tokens get more chance, giving more variety and more errors.

I set it per use case, not globally. Extraction, classification, SQL generation and policy answers: zero to 0.2, for consistency and auditability. Summaries and rewriting: around 0.3 to 0.7. Brainstorming and creative copy: 0.8 to 1.0. Temperature does not make answers more accurate; grounding does.

Two production notes. Even at temperature zero, outputs can vary slightly across runs because of batching and floating-point non-determinism, so systems that need strict reproducibility should cache results or use deterministic modes. And temperature interacts with top-p, so I usually tune one and leave the other at default.`,
Q443: `Greedy decoding picks the single highest-probability token at every step. It is fast, simple and deterministic in principle, which makes it the default for tasks with one correct answer, such as extraction, classification, function calling and code completion.

Its weakness is that locally best choices can lead to globally poor text: it can get stuck in repetition loops, produce bland output and miss better sequences that start with a slightly less likely token. Beam search keeps several candidate sequences to reduce that, but is rarely used for chat models because it also favours generic text and costs more.

In practice I use greedy, or temperature zero, combined with structural safeguards: constrained decoding for schemas, a repetition penalty where loops appear, a maximum token limit, and validation of the output. For open-ended tasks I prefer sampling with a moderate temperature and top-p.`,
Q445: `Top-k sampling keeps only the k most likely tokens at each step, renormalises their probabilities and samples from them. With k of 1 it is greedy; with k of 40 or 50 it allows variety while cutting off the long tail of very unlikely, often nonsensical tokens.

Its weakness is that k is fixed regardless of the model’s confidence. When the model is very sure, say one token has 95 percent probability, k of 50 still admits 49 poor options with small chances; when the model is genuinely uncertain across 200 reasonable tokens, k of 50 cuts some good ones.

That is why top-p, which adapts the candidate set to the distribution, is more common today, often combined with a temperature. In production, sampling parameters should be set per feature, versioned with the prompt, and evaluated, because they change behaviour as much as the prompt does.`,
Q446: `Top-p, or nucleus sampling, keeps the smallest set of most-likely tokens whose cumulative probability reaches p, for example 0.9, renormalises and samples from that set. When the model is confident, the nucleus may contain only one or two tokens; when it is uncertain, it may include dozens.

That adaptivity is its advantage over top-k: it removes the unreliable tail without cutting off genuinely plausible options. Typical values are 0.9 to 0.95 for open-ended generation, combined with temperature.

In practice I tune temperature or top-p, not both aggressively, because they interact. For deterministic business tasks I set temperature to zero, which makes top-p irrelevant. Newer methods like min-p, which keeps tokens above a fraction of the top token’s probability, work well at higher temperatures; I would evaluate them on our own tasks rather than assume.`,
Q447: `Top-k keeps a fixed number of candidates; top-p keeps a variable number determined by cumulative probability. Top-k is simple and predictable but ignores the shape of the distribution: it can be too permissive when the model is confident and too restrictive when it is uncertain. Top-p adapts to the model’s confidence, so it usually gives better quality-diversity balance, which is why most APIs expose it.

They can be combined: apply top-k as a hard cap, then top-p within it, after temperature scaling.

My production guidance: for deterministic tasks, temperature zero and neither matters. For creative or conversational tasks, temperature around 0.7 with top-p around 0.9. Treat these settings as part of the prompt version, evaluate them on the golden set, and do not tweak them in production without testing, because small changes visibly alter tone, length and error rates.`,
};
