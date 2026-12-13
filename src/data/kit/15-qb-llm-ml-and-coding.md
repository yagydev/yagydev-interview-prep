---
title: Question bank: LLM internals, ML basics and coding
group: Question bank
summary: Model fundamentals, inference serving, fine-tuning, classic ML metrics, and the small coding tasks that keep appearing.
---

### Model fundamentals

**What happens to a query from submission to the final response?**
Tokenise the text; embed the tokens; the transformer's attention layers build context-aware representations; the model scores every possible next token; a decoding rule (greedy, temperature, top-k, top-p) picks one; it is appended and the loop repeats until a stop token. Around that sits your application: prompt assembly, retrieval, safety checks and logging.

**How does attention work, and why does context length affect cost and latency?**
Each token compares itself to the others to decide what matters. The comparison grows roughly with the square of the length, and the key-value cache grows with the length, so long contexts cost more memory, more time and more money.

**Temperature, top-k, top-p?**
Temperature scales randomness (low is steady and factual, high is varied). Top-k keeps only the k most likely tokens. Top-p keeps the smallest set of tokens whose probabilities add up to p. Use low temperature for extraction and answers over documents.

**Encoder, decoder and encoder-decoder?** Encoders (BERT style) understand text, good for embeddings and classification. Decoders (GPT style) generate text. Encoder-decoder models (T5 style) map one sequence to another, such as translation.

**Bi-encoder vs cross-encoder?** A bi-encoder embeds query and document separately, so documents can be precomputed and searched fast. A cross-encoder reads the pair together, which is more accurate but slower, so it is used for reranking.

**BERT pretraining?** Masked language modelling (predict hidden words) and next-sentence prediction.

### Adapting models

**Prompting, RAG, fine-tuning, LoRA, QLoRA?**
Prompting is cheapest and first. RAG adds knowledge. Fine-tuning changes behaviour or style. LoRA trains small adapter matrices instead of all weights, QLoRA does it on a quantised base model to save memory. Instruction tuning teaches the model to follow instructions. Distillation trains a small model to imitate a large one; quantisation stores weights in fewer bits to cut memory and cost.

**Fine-tuning an embedding model?** Use pairs or triplets (query, a relevant document, a non-relevant one) with a triplet or contrastive loss so relevant items end up closer.

**Repetition or hallucination on high-stakes answers?** Lower temperature, add a repetition penalty or stop sequences, ground answers in retrieved text with citations, add a verification pass, and route uncertain cases to a human.

### Serving and inference

**How do you build an LLM inference service?** A thin API in front of the model: authentication, request validation, prompt processing, timeouts, retries, logging and metrics; behind it the model server.

**What makes LLM inference special?** Responses are generated token by token, so latency and GPU memory depend on input and output lengths, and many users compete for the same GPU.

**Optimisations?** Batching and continuous batching, the KV cache (reuse the attention state of earlier tokens), quantisation, token limits, streaming, and GPU-aware scheduling.

**Autoscaling?** Scale on queue depth, GPU utilisation or tokens per second, not only CPU. Warm up replicas, because model loading is slow.

**Latency metrics?** Time to first token, tokens per second, end-to-end time, queue time, P95 and P99.

### Classic ML (still asked)

**95 percent accuracy but poor in production?** Class imbalance hides failures; training data differs from production (drift); data leakage; the wrong metric. Check precision, recall and per-segment performance.

**Imbalanced data?** Better metrics (precision, recall, F1, PR-AUC), class weights, resampling, threshold tuning, and more data for the rare class.

**Micro vs macro F1?** Micro pools all predictions, so big classes dominate. Macro averages per-class scores equally, so it shows weak performance on small classes.

**MSE vs RMSE?** RMSE is the square root of MSE, so it is in the same units as the target and easier to interpret.

**Bias vs variance; overfitting?** High bias means underfitting; high variance means overfitting. Fix with more data, regularisation, simpler models, cross-validation, early stopping.

**Data drift in production?** Monitor input and prediction distributions against the training data; alert on shifts; retrain or recalibrate; keep a shadow evaluation set.

**Intermittent demand forecasting (for example umbrellas)?** Many zero days, so use methods designed for intermittent series (Croston-style models) or models with weather, season and promotion features and a suitable loss; evaluate on service level, not just average error.

### Coding tasks that keep appearing

- Valid palindrome, coin change, longest palindromic subsequence, binary tree diameter (with time and space complexity).
- Process a very large file without loading it all into memory (stream line by line or in chunks).
- A rate limiter with per-user and global limits (token bucket or sliding window).
- Async retries with exponential backoff, jitter and a timeout.
- A small RAG pipeline over a folder of documents.
- Transform nested JSON into a target schema; a pandas groupby, merge and aggregate task.

Related: [LLM fundamentals](/book/8-llm-fundamentals), [fine-tuning and LoRA](/book/38-ml-foundations-and-fine-tuning-lora), [Python core](/book/20-python-core).
