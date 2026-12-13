---
title: What candidates report: rounds by company
group: Question bank
summary: Round-by-round themes from interview experiences shared on LinkedIn (Microsoft, Google, Deloitte, EY, Accenture, TCS and others), plus one worked multi-document reasoning scenario.
---

> These are summaries of experiences other candidates posted publicly. Loops change by team and year, so use them to see the **shape** of questions, not as a script.

### Microsoft, senior AI architect: a scenario

**Scenario:** your system answers questions about single documents well, but accuracy drops when the answer needs evidence from 20 to 30 documents. How do you redesign it? Follow-up: how do you stop errors accumulating as the model moves from document to document?

A strong answer, in order:

1. **Decompose** the question into sub-questions and decide what evidence each needs.
2. **Retrieve per sub-question**, instead of stuffing 20 to 30 documents into one prompt.
3. **Rerank and filter** to remove noise and duplicates.
4. **Summarise each document** against the sub-question before combining.
5. **Build an evidence table:** each claim linked to its source.
6. **Reason in stages** (map, then reduce), not in one giant step.
7. **Verify at each checkpoint** with a check that the claim is supported by its source, so an early mistake cannot carry forward.
8. **Require citations** in the final answer, and refuse when the evidence is thin.

The goal is structured, traceable, verifiable reasoning.

### Google, AI/ML role (four rounds)

- **Coding and DSA:** valid palindrome, coin change, longest palindromic subsequence, binary tree diameter, and scaling a solution to millions of records.
- **ML fundamentals:** 95 percent accuracy but poor in production; imbalanced fraud data; bias and variance with a real example; designing an experiment to compare two models; choosing metrics.
- **GenAI and LLM:** a Q&A system over millions of documents; evaluating answer quality; retrieval is relevant but the model still hallucinates; RAG vs fine-tuning vs prompting; reducing latency without hurting quality.
- **ML system design:** a production RAG system end to end; model failover; monitoring after deployment; quality, latency and cost together; an evaluation pipeline.

### Deloitte, AI/ML engineer

- **Manager round:** deep dive into your projects: why two agents instead of one, LangGraph vs LangChain, RAG in simple words, handling images and charts, a pandas task.
- **Director round:** MSE vs RMSE, chunking techniques, transformers and encoder-decoder, whether you have deployed a model, your GenAI architecture end to end, embedding and vector database choices, RAG evaluation, hallucination, RAG vs fine-tuning, bias-variance, precision, recall, F1 and ROC-AUC, missing values and outliers, scaling from thousands to millions of users, and the hardest technical challenge.
- **Takeaway:** be ready to explain your **personal contribution**, why you chose each technology, what you rejected, and what you solved.

### EY, senior ML engineer (three rounds)

- **RAG fundamentals:** architecture, parsing, chunking and its effect on retrieval, vector database basics, retrieval configuration, approximate nearest-neighbour algorithms.
- **Embeddings and LLMs:** BERT pretraining, bi-encoders and cross-encoders, fine-tuning embeddings with triplet loss, LLM fine-tuning, PEFT and LoRA, instruction tuning, adapters, decoding.
- **GenAI optimisation:** RAG evaluation, latency, semantic caching, pretrained vs fine-tuned, prompting techniques, improving a classification system.

### STG Labs, AI engineer (two rounds)

- **Round 1:** how to evaluate memory in an LLM or RAG system and the memory types; retrieval and generation metrics; design for 10,000 documents with images, tables and text (ingest, chunk, store, search, rerank, evaluate); your own projects; a Python task.
- **Round 2:** detecting and fixing data drift; an intermittent demand forecast; compressing stored documents without losing quality; improving P95 latency. They wanted caching, model routing, dynamic top-k and scaling each component.

### Accenture, GenAI role

RAG pipeline end to end; chunk size and overlap and how to measure them; dense vs sparse vs hybrid and when to rerank; separate retrieval and generation metrics; fine-tuning vs LoRA vs prompting; attention and the cost of context; temperature, top-k and top-p; tool-using agents, failures and loops; single vs multi-agent; guardrails for PII, prompt injection and harmful content.

### TCS, GenAI role

Round 1 went deep on **serving**: building an LLM inference microservice, optimisation (batching, KV cache, quantisation, streaming), serving parameters, autoscaling, LLM-as-judge, distillation and quantisation, repetition and hallucination, document versioning in RAG, large tables in RAG, imbalanced data and micro vs macro F1. Round 2 covered your project architecture, latency metrics, deployment frameworks, a LangGraph summariser agent, your role, and generation parameters.

### Others (shorter reports)

- **Authorisation:** how to give each user access only to the documents they may see.
- **Scale and failure:** a design for 5,000 concurrent users; handling load spikes; LLM or vector database failure.
- **A skills-search assistant:** find employees with a skill from project documents, and rank when many match.
- **Embeddings:** can the original text be recovered from a vector?
- **A pattern across reports:** round 3 is often a **live demonstration**: show how you think, debug and decide, not only the output.

### How to use this page

Pick the company shapes closest to your target role, answer each question aloud in under two minutes, then check yourself against the question-bank pages for [RAG](/kit/12-qb-rag), [agents](/kit/13-qb-agents-and-mcp), [system design](/kit/14-qb-genai-system-design) and [model and coding basics](/kit/15-qb-llm-ml-and-coding).
