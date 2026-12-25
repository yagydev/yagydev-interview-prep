import { useRef, useState } from "react";
import { workspace } from "../services/workspace";
import { useHinglish } from "../../useLang.js";

type Props = {
  docs: { id: string; title: string; indexed?: boolean }[];
  selected: string[];
  select: (ids: string[]) => void;
  remove: (id: string) => void;
  disabled: boolean;
  upload: (task: () => Promise<string>) => void;
  refresh: () => Promise<void>;
};

export default function SourcePicker({
  docs,
  selected,
  select,
  remove,
  disabled,
  upload,
  refresh,
}: Props) {
  const hi = useHinglish();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [typing, setTyping] = useState(false);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");

  function add(files: File[], typed = false) {
    if (disabled || !files.length) return;
    upload(async () => {
      const ids = new Set(docs.map((doc) => doc.id));
      const messages: string[] = [];
      for (const file of files) {
        try {
          if (!/\.(pdf|docx|md|markdown|txt)$/i.test(file.name))
            throw new Error("Unsupported file type");
          if (!file.size || file.size > 5000000)
            throw new Error("Choose a nonempty file up to 5 MB");
          const result = await workspace(
            "upload?name=" + encodeURIComponent(file.name),
            file,
          );
          if (ids.has(result.id))
            messages.push(file.name + " · already indexed");
          ids.add(result.id);
          if (typed) {
            setTitle("");
            setText("");
            setTyping(false);
          }
        } catch (err) {
          messages.push(
            file.name +
              " · " +
              (err instanceof Error ? err.message : "Upload failed"),
          );
        }
      }

      await refresh();
      if (selected.length)
        messages.push(
          hi
            ? "File filter abhi bhi laga hai. Sabhi uploads ke liye filter hatao."
            : "Your existing file filter is still active. Clear it to include all uploads.",
        );
      return (
        messages.join(" · ") ||
        (hi
          ? "RAG index taiyaar hai. Ab sawaal poochho."
          : "Indexed for RAG. Ask a question below.")
      );
    });
  }
  const missing = selected.filter((id) => !docs.some((d) => d.id === id));
  return (
    <fieldset className="source-picker" disabled={disabled}>
      <legend>
        {hi ? "Apne sources" : "Your sources"} · {selected.length}/5
      </legend>
      <small>
        {hi
          ? "Index banane ke liye document ka text OpenAI ko bheja jaata hai."
          : "Document text is sent to OpenAI for embeddings. Your uploads stay separate from the shared library."}
      </small>
      <div className="source-add">
        <button
          type="button"
          className={drag ? "source-drop dragging" : "source-drop"}
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            add(Array.from(e.dataTransfer.files));
          }}
        >
          {hi ? "Files drop karo ya chuno" : "Drop files or browse"}
          <small>PDF · DOCX · MD · TXT · 5 MB {hi ? "har file" : "each"}</small>
        </button>
        <input
          hidden
          ref={input}
          type="file"
          multiple
          accept=".pdf,.docx,.md,.markdown,.txt"
          aria-label="Choose source files"
          onChange={(e) => {
            add(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
        <button
          type="button"
          aria-expanded={typing}
          onClick={() => setTyping(!typing)}
        >
          {hi ? "Likho ya paste karo" : "Type or paste text"}
        </button>
      </div>
      {typing && (
        <div className="source-text">
          <input
            type="text"
            aria-label="Source title"
            placeholder={
              hi ? "Source ka naam (optional)" : "Source title (optional)"
            }
            value={title}
            maxLength={100}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            aria-label="Source text"
            placeholder={
              hi
                ? "Yahaan apna content likho ya paste karo…"
                : "Type or paste your source content here…"
            }
            rows={4}
            value={text}
            maxLength={500000}
            onChange={(e) => setText(e.target.value)}
          />
          <button
            type="button"
            disabled={!text.trim()}
            onClick={() => {
              const name =
                title.trim() || text.trim().split("\n")[0].slice(0, 48);
              add(
                [
                  new File([text], name.replace(/[\\/]/g, "-") + ".txt", {
                    type: "text/plain",
                  }),
                ],
                true,
              );
            }}
          >
            {hi ? "Source jodo" : "Add source"}
          </button>
        </div>
      )}
      <small>
        {hi
          ? "Selection khaali ho toh aapke uploads aur shared library dono search honge. Files chuno toh sirf unmein search hoga."
          : "By default, Ask AI searches your uploads and the shared library. Select files to search only those sources."}
      </small>
      {selected.length > 0 && (
        <button type="button" onClick={() => select([])}>
          {hi ? "Sabhi sources mein khojo" : "Search all sources"}
        </button>
      )}
      {missing.length > 0 && !disabled && (
        <button
          type="button"
          onClick={() => select(selected.filter((id) => !missing.includes(id)))}
        >
          Remove unavailable sources ({missing.length})
        </button>
      )}
      {docs.map((d) => (
        <div key={d.id} className="source-option">
          <label>
            <input
              type="checkbox"
              checked={selected.includes(d.id)}
              disabled={selected.length >= 5 && !selected.includes(d.id)}
              onChange={(e) =>
                select(
                  e.target.checked
                    ? [...selected, d.id]
                    : selected.filter((id) => id !== d.id),
                )
              }
            />
            {d.title}
            {d.indexed !== undefined && (
              <small>
                {d.indexed
                  ? hi
                    ? "Index taiyaar"
                    : "Indexed"
                  : hi
                    ? "Pehli search par index hoga"
                    : "Indexes on first search"}
              </small>
            )}
          </label>
          <button
            type="button"
            aria-label={"Delete " + d.title}
            onClick={() => remove(d.id)}
          >
            {hi ? "Hatao" : "Delete"}
          </button>
        </div>
      ))}
    </fieldset>
  );
}
