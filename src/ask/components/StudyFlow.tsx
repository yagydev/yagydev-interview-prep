import { useState } from "react";
import Flow from "../../Flow.jsx";
import { flowEdges } from "../study";
import { useHinglish } from "../../useLang.js";

export default function StudyFlow({ source }: { source: string }) {
  const edges = flowEdges(source);
  const [step, setStep] = useState(edges.length);
  const hi = useHinglish();
  if (!edges.length)
    return (
      <pre>
        <code>{source}</code>
      </pre>
    );
  return (
    <div className="study-flow">
      <div className="study-controls">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep(step - 1)}
        >
          {hi ? "Peechhe" : "Back"}
        </button>
        <span aria-live="polite">
          {hi ? "Kadam" : "Step"} {step} / {edges.length}
        </span>
        <button
          type="button"
          disabled={step === edges.length}
          onClick={() => setStep(step + 1)}
        >
          {hi ? "Aage" : "Next"}
        </button>
        <button
          type="button"
          onClick={() => setStep(step === edges.length ? 1 : edges.length)}
        >
          {step === edges.length
            ? hi
              ? "Shuru se"
              : "Replay"
            : hi
              ? "Poora flow"
              : "Show all"}
        </button>
      </div>
      <Flow
        key={step}
        code={["flowchart TD", ...edges.slice(0, step)].join("\n")}
        id="ask"
      />
      <details>
        <summary>Mermaid</summary>
        <pre>
          <code>{source}</code>
        </pre>
      </details>
    </div>
  );
}
