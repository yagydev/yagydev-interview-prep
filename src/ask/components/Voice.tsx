import { useEffect, useRef, useState } from "react";
import { useHinglish } from "../../useLang.js";

type Recognition = {
  lang: string;
  start: () => void;
  abort: () => void;
  onresult: (e: {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void;
  onerror: () => void;
  onend: () => void;
};
type Engine = new () => Recognition;
export default function Voice({ append }: { append: (text: string) => void }) {
  const hi = useHinglish();
  const browser = window as Window & {
    SpeechRecognition?: Engine;
    webkitSpeechRecognition?: Engine;
  };
  const EngineClass =
    browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
  const ref = useRef<Recognition | null>(null);
  const [label, set] = useState("Voice");
  useEffect(
    () => () => {
      ref.current?.abort();
    },
    [],
  );
  if (!EngineClass) return null;
  return (
    <button
      type="button"
      className="btn btn-small"
      title="Dictate using your browser’s speech service"
      onClick={() => {
        if (ref.current) {
          ref.current.abort();
          return;
        }
        const rec = new EngineClass();
        ref.current = rec;
        rec.lang = hi ? "hi-IN" : "en-IN";
        rec.onresult = (e) => append(e.results[0][0].transcript);
        rec.onerror = () => set("Voice unavailable");
        rec.onend = () => {
          ref.current = null;
          set((old) => (old === "Listening…" ? "Voice" : old));
        };
        try {
          rec.start();
          set("Listening…");
        } catch {
          ref.current = null;
          set("Voice unavailable");
        }
      }}
    >
      {label}
    </button>
  );
}
