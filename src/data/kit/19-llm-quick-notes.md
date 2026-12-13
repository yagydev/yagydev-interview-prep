---
title: LLM basics: quick notes in plain words
group: LLM and Transformer (topic-wise)
summary: Your own short notes on language models, GPT, parameters, the Transformer, attention, next-token prediction, decoder-only and the context window, written out in plain English.
---

### Language model (LM)

A language model is an AI system trained to understand and generate human language. Its main job: **given some text, predict what should come next.** For example, "I am going to the ____" could be "market", "office" or "school". The model has seen a huge number of examples and has learned the patterns of language.

Memory line: *learn the patterns of language, predict the next token, generate text.*

### GPT

GPT stands for **Generative Pre-trained Transformer**. It is one kind of language model. It takes your input and generates a complete reply by predicting one next token after another.

### LLM (large language model)

An LLM is a large neural network trained on a very large amount of text. It learns the patterns of language in its **parameters** and usually uses the **Transformer** architecture. At its core it still predicts the next token, but because it was trained at such a large scale, it can also answer questions, summarise, translate and write code.

**Parameters.** An LLM has no brain; inside it are millions or billions of numbers. Those numbers are, broadly, the parameters: the model's learned settings. During training the model keeps adjusting them.

**How the numbers are learned.** The model makes a prediction from the context and gives each possible next token a probability. If the prediction is wrong there is an error. The error is sent backwards (backpropagation) and an optimiser nudges the parameters, so the next prediction is a little better. This repeats at very large scale.

### The Transformer and attention

A Transformer is a design that helps the model see the **relationships between the tokens** in a text, so it can decide which words matter to which.

Example: *"The dog chased the ball because it was excited."* What does "it" refer to? A person sees at once: the dog. The attention mechanism learns the same thing: the link between "it" and "dog" is strong.

### Next-token prediction

Given the text so far, the model predicts what token should come next, appends it, and repeats. The special **EOS** token (end of sequence) tells the model it can stop.

### Why GPT is called decoder-only

- An **encoder** turns the input into a contextual representation. A **decoder** produces output based on the earlier context and representations.
- GPT uses a **single decoder-only stack** that both processes the context and builds the representations needed to generate the next token. It needs no separate encoder, which is why it is called a decoder-only Transformer.
- *Note from the original notes: encoder vs decoder is marked as a to-do to study further. See the 140 answers for the full explanation.*

### Context window

The context window is the **maximum number of tokens the model can consider in one request**: the input and, depending on the API or model, the generated tokens too. If the limit is exceeded, the request may fail or some text must be removed. A larger window also usually needs more memory and adds latency.

Next: the [140 must-read answers](/kit/17-llm-transformer-140-answers) and the [1000-question bank](/kit/18-llm-transformer-1000-questions). Chapter [8](/book/8-llm-fundamentals) of the book covers the same ground.
