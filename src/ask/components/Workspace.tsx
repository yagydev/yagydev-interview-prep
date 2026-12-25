import SourcePicker from "./SourcePicker";
import { useEffect, useState } from "react";
import { workspace } from "../services/workspace";
import type { Conversation } from "../types";

type Item = { id: string; title: string; indexed?: boolean };
type Props = {
  active: Conversation | null;
  restore: (c: Conversation) => void;
  model: string;
  documentId: string;
  setModel: (s: string) => void;
  setDocument: (s: string) => void;
  busy: boolean;
  pending: boolean;
  setPending: (value: boolean) => void;
};
function markdown(c: Conversation) {
  const text =
    "# " +
    c.title +
    "\n\n" +
    c.messages
      .map(
        (m) =>
          "## " +
          m.role +
          "\n\n" +
          m.content +
          "\n\n" +
          (m.citations ?? [])
            .map(
              (x) =>
                "- " +
                [x.document_name, x.section, x.page_number]
                  .filter(Boolean)
                  .join(" · "),
            )
            .join("\n"),
      )
      .join("\n\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  link.download = "interview-" + c.id + ".md";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
export default function Workspace({
  active,
  restore,
  model,
  documentId,
  setModel,
  setDocument,
  busy,
  pending,
  setPending,
}: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [models, setModels] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  const [tab, setTab] = useState<"sources" | "tools" | null>(null);
  const selected = documentId ? documentId.split(",") : [];
  const select = (ids: string[]) => setDocument([...ids].sort().join(","));
  async function refresh() {
    const result = await workspace("list");
    setItems(result.items);
    setModels(result.models);
  }
  async function run(fn: () => Promise<string>, progress = "Working…") {
    setPending(true);
    setStatus(progress);
    try {
      setStatus(await fn());
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Request failed");
    } finally {
      setPending(false);
    }
  }
  useEffect(() => {
    if (tab)
      void run(async () => {
        await refresh();
        return "";
      });
  }, [tab]);
  const saved = items.filter((i) => i.id.startsWith("chat-"));
  const docs = items.filter((i) => i.id.startsWith("doc-"));
  const remove = (id: string) => {
    if (confirm("Delete this server copy?"))
      void run(async () => {
        await workspace("remove", { id });
        if (selected.includes(id)) select(selected.filter((x) => x !== id));
        await refresh();
        return "Deleted";
      });
  };
  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-expanded={tab === "sources"}
        onClick={() => setTab(tab === "sources" ? null : "sources")}
      >
        {selected.length
          ? "Selected files only · " + selected.length
          : "+ Sources"}
      </button>
      <button
        type="button"
        disabled={pending}
        aria-expanded={tab === "tools"}
        onClick={() => setTab(tab === "tools" ? null : "tools")}
      >
        Tools {model ? "· " + model.split("/").pop() : ""}{" "}
        {tab === "tools" ? "▴" : "▾"}
      </button>
      {tab && (
        <div className="ask-tools">
          <div role="status">{status}</div>
          {tab === "sources" ? (
            <SourcePicker
              docs={docs}
              selected={selected}
              select={select}
              remove={remove}
              disabled={pending || busy}
              upload={(fn) => run(fn, "Uploading and indexing for RAG…")}
              refresh={refresh}
            />
          ) : (
            <>
              <fieldset disabled={pending || busy}>
                <legend>Answer settings</legend>
                <label>
                  Model{" "}
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                  >
                    <option value="">Server default</option>
                    {models.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <button type="button" onClick={() => setTab("sources")}>
                  Manage sources
                </button>
              </fieldset>
              <fieldset disabled={busy || pending}>
                <legend>Chat history</legend>
                <button
                  disabled={!active}
                  onClick={() =>
                    active &&
                    run(async () => {
                      await workspace("save", {
                        id: "chat-" + active.id,
                        title: active.title,
                        body: JSON.stringify(active),
                      });
                      await refresh();
                      return "Saved to server";
                    })
                  }
                >
                  Save to server
                </button>
                <button
                  disabled={!active}
                  onClick={() => active && markdown(active)}
                >
                  Markdown
                </button>
                <button disabled={!active} onClick={() => window.print()}>
                  Print / PDF
                </button>
                {saved.map((c) => (
                  <div key={c.id}>
                    <button
                      onClick={() =>
                        run(async () => {
                          const row = await workspace("load", { id: c.id });
                          const copy = JSON.parse(row.body);
                          if (
                            typeof copy?.title !== "string" ||
                            !Array.isArray(copy.messages) ||
                            !copy.messages.every(
                              (m: unknown) =>
                                m &&
                                typeof m === "object" &&
                                "content" in m &&
                                typeof m.content === "string",
                            )
                          )
                            throw new Error("Invalid chat snapshot");
                          restore(copy);
                          setTab(null);
                          return "";
                        })
                      }
                    >
                      Open copy · {c.title}
                    </button>{" "}
                    <button onClick={() => remove(c.id)}>Delete</button>
                  </div>
                ))}
              </fieldset>
            </>
          )}
          <small>
            Uploaded text and saved chats use server storage. Saving again
            replaces that chat’s server copy. This browser’s site data contains
            the key to reopen them. Relevant passages are sent to the model.
          </small>
        </div>
      )}
    </>
  );
}

export function Usage({
  model,
  input,
  output,
}: {
  model: string;
  input: number;
  output: number;
}) {
  const key = "ask-rates-" + model;
  const [rates, set] = useState(
    () => localStorage.getItem(key)?.split(",") ?? ["", ""],
  );
  useEffect(() => {
    const sync = () => set(localStorage.getItem(key)?.split(",") ?? ["", ""]);
    window.addEventListener("ask-rate-change", sync);
    return () => window.removeEventListener("ask-rate-change", sync);
  }, [key]);
  return (
    <details>
      <summary>
        {model} · {input} in / {output} out{" "}
        {rates.every((x) => x !== "" && Number(x) >= 0)
          ? " · $" +
            (
              (input * Number(rates[0]) + output * Number(rates[1])) /
              1e6
            ).toFixed(6)
          : " · Set cost"}
      </summary>
      {["Input", "Output"].map((label, i) => (
        <label key={label}>
          {label} USD per million tokens{" "}
          <input
            type="number"
            min="0"
            step="any"
            value={rates[i]}
            onChange={(e) => {
              const next = rates.slice();
              next[i] = e.target.value;
              set(next);
              localStorage.setItem(key, next.join(","));
              window.dispatchEvent(new Event("ask-rate-change"));
            }}
          />
        </label>
      ))}
      <small>Estimated generation cost only. Rates saved for this model.</small>
    </details>
  );
}
