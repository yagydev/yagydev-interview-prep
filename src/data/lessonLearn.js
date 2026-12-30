// A scannable opening for lessons whose first paragraph was dense: a table or short list first, the full text second.
export const LEARN = {
  a2: {
    lead: 'In an interview, picking the right kind of step is worth more than picking the biggest model. Match each step to the simplest mechanism that does the job.',
    head: ['Approach', 'Use it when', 'In document routing'],
    rows: [
      ['Rule', 'The logic is exact, deterministic and rarely changes', 'If the file is larger than 25 MB, reject it'],
      ['Classifier', 'You pick from a fixed set of labels, quickly and cheaply', 'Sort incoming files into invoice, contract or resume'],
      ['Generator (LLM)', 'The output is open-ended text or needs nuanced synthesis', 'Draft a three-sentence summary of the main contract risks'],
    ],
    tip: 'Do not use a generator where a classifier or a rule will do. Interviewers listen for cost, latency and predictability first.',
    task: 'In the exercise you decide which steps of a document workflow belong to rules, classifiers or generators.',
  },
};
