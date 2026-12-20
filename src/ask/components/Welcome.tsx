interface Suggestion {
  topic: string;
  question: string;
}

const SUGGESTIONS: Suggestion[] = [
  { topic: "GenAI", question: "Explain how RAG works and its main components" },
  {
    topic: "LLMs",
    question: "What is KV cache and why does it help inference?",
  },
  {
    topic: "System design",
    question: "What are the most common GenAI system design questions?",
  },
  {
    topic: "Architecture",
    question: "What is the saga pattern and when should I use it?",
  },
  { topic: ".NET", question: "Explain SOLID principles with examples" },
  {
    topic: "Behavioural",
    question:
      "What are common behavioural interview questions and how do I answer them?",
  },
];

interface Props {
  interview: boolean;
  onPick: (question: string) => void;
  disabled: boolean;
}

export default function Welcome({ interview, onPick, disabled }: Props) {
  return (
    <div className="welcome">
      <h2>
        {interview
          ? "Practise a mock interview"
          : "What do you want to prepare today?"}
      </h2>
      <p>
        {interview
          ? "Choose a topic. Answer one question at a time, then review your score and a sample answer."
          : "Ask about your interview material. Check the sources below each answer when available."}
      </p>

      <div className="suggestions">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.question}
            type="button"
            className="suggestion"
            disabled={disabled}
            onClick={() => onPick(interview ? s.topic : s.question)}
          >
            <span className="suggestion-topic">{s.topic}</span>
            <span className="suggestion-question">
              {interview ? "Start interview" : s.question}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
