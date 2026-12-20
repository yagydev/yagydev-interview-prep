import Workspace from "./components/Workspace";
import { useHinglish } from "../useLang.js";
import { buildQuery, type Mode } from "./study";
import { useEffect, useRef, useState } from "react";
import AccessGate from "./components/AccessGate";
import Composer from "./components/Composer";
import Header from "./components/Header";
import MessageBubble from "./components/MessageBubble";
import Sidebar from "./components/Sidebar";
import Welcome from "./components/Welcome";
import { useConversations } from "./hooks/useConversations";
import {
  ACCESS_REVOKED_EVENT,
  clearAccessCode,
  getAccessCode,
} from "./services/auth";
import "./ask.css";

const isMobile = () => window.matchMedia("(max-width: 800px)").matches;

function AskPage() {
  const [unlocked, setUnlocked] = useState(() => Boolean(getAccessCode()));

  useEffect(() => {
    const revoke = () => setUnlocked(false);
    window.addEventListener(ACCESS_REVOKED_EVENT, revoke);
    return () => window.removeEventListener(ACCESS_REVOKED_EVENT, revoke);
  }, []);

  if (!unlocked)
    return (
      <div className="ai-root">
        <AccessGate onUnlock={() => setUnlocked(true)} />
      </div>
    );

  return (
    <Chat
      onLock={() => {
        clearAccessCode();
        setUnlocked(false);
      }}
    />
  );
}

function Chat({ onLock }: { onLock: () => void }) {
  const chat = useConversations();
  const [sidebarOpen, setSidebarOpen] = useState(() => !isMobile());
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [chat.messages, chat.isLoading, chat.activeId, chat.draft]);

  const closeOnMobile = () => {
    if (isMobile()) setSidebarOpen(false);
  };

  const hi = useHinglish();
  const [selection, setSelection] = useState<{
    id: string | null;
    mode: Mode;
    diagram: boolean;
  } | null>(null);
  const last = [...chat.messages]
    .reverse()
    .find((m) => m.role === "user")?.preferences;
  const [settings, setSettings] = useState<{
    id: string | null;
    model: string;
    documentId: string;
  } | null>(null);
  const chosen =
    settings?.id === chat.activeId
      ? settings
      : {
          id: chat.activeId,
          model: last?.model ?? "",
          documentId: last?.document ?? "",
        };
  const current = selection?.id === chat.activeId ? selection : last;
  const mode = current?.mode ?? "chat";
  const diagram = current?.diagram ?? false;
  const interview = mode === "interview";
  const answering =
    interview &&
    last?.mode === "interview" &&
    (last.document || "") === chosen.documentId &&
    chat.messages.at(-1)?.role === "assistant";
  const overhead = buildQuery("x", [], { mode, hi, diagram }).length - 1;
  const maxLength = interview
    ? 1050
    : 2000 - overhead - (chat.messages.length ? 300 : 0);
  const send = (text: string) => {
    chat.send(text, {
      mode,
      hi,
      diagram,
      model: chosen.model,
      document: chosen.documentId,
    });
    setSettings(null);
    setSelection(null);
  };
  const isEmpty = chat.messages.length === 0;

  return (
    <div className={`ai-root shell ${sidebarOpen ? "sidebar-open" : ""}`}>
      <Sidebar
        conversations={chat.conversations}
        activeId={chat.activeId}
        loadingIds={chat.loadingIds}
        open={sidebarOpen}
        onNew={() => {
          chat.newChat();
          closeOnMobile();
        }}
        onSelect={(id) => {
          chat.select(id);
          closeOnMobile();
        }}
        onDelete={chat.remove}
        onRename={chat.rename}
        onClearAll={chat.clearAll}
        onClose={() => setSidebarOpen(false)}
      />
      <div
        className="backdrop"
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <div className="ai-app">
        <Header
          title={chat.active?.title ?? "New chat"}
          onToggleSidebar={() => setSidebarOpen((o) => !o)}
          onLock={onLock}
        />

        <div className="study-bar">
          <div className="study-controls" role="group" aria-label="Answer mode">
            {(["chat", "architect", "interview"] as const).map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={mode === value}
                disabled={chat.isLoading}
                onClick={() =>
                  setSelection({ id: chat.activeId, mode: value, diagram })
                }
              >
                {
                  {
                    chat: "Chat",
                    architect: "Solution Architect",
                    interview: "Mock Interview",
                  }[value]
                }
              </button>
            ))}
            {!interview && (
              <label>
                <input
                  type="checkbox"
                  checked={diagram}
                  disabled={chat.isLoading}
                  onChange={(e) =>
                    setSelection({
                      id: chat.activeId,
                      mode,
                      diagram: e.target.checked,
                    })
                  }
                />{" "}
                Mermaid
              </label>
            )}
            <Workspace
              active={chat.active}
              restore={chat.restore}
              busy={chat.isLoading}
              model={chosen.model}
              documentId={chosen.documentId}
              setModel={(model) => setSettings({ ...chosen, model })}
              setDocument={(documentId) =>
                setSettings({ ...chosen, documentId })
              }
            />
          </div>
          <small>
            {hi ? "Hinglish" : "English"} ·{" "}
            {interview
              ? answering
                ? hi
                  ? "Jawab do aur score aur feedback pao."
                  : "Answer to get a score and feedback."
                : hi
                  ? "Interview ka topic chuno."
                  : "Choose an interview topic."
              : mode === "architect"
                ? hi
                  ? "Design, trade-offs aur failure cases."
                  : "Design decisions, trade-offs and failure cases."
                : hi
                  ? "Is chat ke pichhle 3 sawaal aur jawaab context mein jaate hain."
                  : "Up to three recent exchanges from this chat are sent as context."}
          </small>
        </div>
        {chat.storageNotice && (
          <small role="status">{chat.storageNotice}</small>
        )}
        <main className="thread" aria-live="polite">
          <div className="thread-inner">
            {isEmpty && !chat.isLoading ? (
              <Welcome
                interview={interview}
                onPick={
                  interview
                    ? (topic) =>
                        send(
                          (hi
                            ? "Interview ka topic • "
                            : "Interview topic • ") + topic,
                        )
                    : send
                }
                disabled={chat.isLoading}
              />
            ) : (
              chat.messages.map((m, i) => (
                <MessageBubble
                  key={m.id}
                  message={m}
                  rate={(value) => chat.rate(m.id, value)}
                  regenerate={
                    !chat.isLoading && i === chat.messages.length - 1
                      ? chat.retry
                      : undefined
                  }
                  onRetry={
                    m.role === "error" && i === chat.messages.length - 1
                      ? chat.retry
                      : undefined
                  }
                />
              ))
            )}

            {chat.isLoading && chat.draft && (
              <div
                className="bubble bubble-assistant"
                style={{ whiteSpace: "pre-wrap" }}
              >
                {chat.draft}
              </div>
            )}
            {chat.isLoading && !chat.draft && (
              <div className="row" aria-label="Assistant is typing">
                <div className="avatar" aria-hidden="true">
                  AI
                </div>
                <div className="bubble bubble-assistant typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </main>

        <Composer
          stop={chat.stop}
          maxLength={maxLength}
          key={chat.activeId ?? "new"}
          placeholder={
            interview
              ? answering
                ? hi
                  ? "Apna jawab likho…"
                  : "Write your answer…"
                : hi
                  ? "Interview ka topic likho…"
                  : "Enter an interview topic…"
              : hi
                ? "Documents se sawaal poochho…"
                : "Ask a question about your documents…"
          }
          onSend={send}
          isLoading={chat.isLoading}
          focusKey={chat.activeId}
        />
      </div>
    </div>
  );
}

export default AskPage;
