import Workspace from "./components/Workspace";
import { useHinglish } from "../useLang.js";
import { buildQuery, missingEvidence, type Mode } from "./study";
import { useEffect, useRef, useState } from "react";
import AccessGate from "./components/AccessGate";
import AppMatches from "./components/AppMatches";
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
import { needsNoCode } from "./services/chatApi";
import "./ask.css";

const isMobile = () => window.matchMedia("(max-width: 800px)").matches;

function AskPage({ panel = false, visible = true } = {}) {
  const [unlocked, setUnlocked] = useState(() => Boolean(getAccessCode()));
  const [open, setOpen] = useState(false); // the server asks for no code
  const [probed, setProbed] = useState(unlocked);

  useEffect(() => {
    if (probed) return;
    let live = true;
    needsNoCode().then((free) => {
      if (!live) return;
      if (free) {
        setOpen(true);
        setUnlocked(true);
      }
      setProbed(true);
    });
    return () => {
      live = false;
    };
  }, [probed]);

  useEffect(() => {
    const revoke = () => setUnlocked(false);
    window.addEventListener(ACCESS_REVOKED_EVENT, revoke);
    return () => window.removeEventListener(ACCESS_REVOKED_EVENT, revoke);
  }, []);

  if (!probed) return <div className="ai-root" />;

  if (!unlocked)
    return (
      <div className="ai-root">
        <AccessGate onUnlock={() => setUnlocked(true)} />
      </div>
    );

  return (
    <Chat
      panel={panel}
      visible={visible}
      onLock={
        open
          ? undefined
          : () => {
              clearAccessCode();
              setUnlocked(false);
            }
      }
    />
  );
}

function Chat({
  onLock,
  panel,
  visible,
}: {
  onLock?: () => void;
  panel: boolean;
  visible: boolean;
}) {
  const chat = useConversations();
  const [sourcesPending, setSourcesPending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() => !panel && !isMobile());
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;
    endRef.current?.scrollIntoView({ block: "end" });
  }, [chat.messages, chat.isLoading, chat.activeId, chat.draft, visible]);

  const closeOnMobile = () => {
    if (panel || isMobile()) setSidebarOpen(false);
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
  const send = (text: string, documentId = chosen.documentId) => {
    chat.send(text, {
      mode,
      hi,
      diagram,
      model: chosen.model,
      document: documentId,
    });
    setSettings(null);
    setSelection(null);
  };
  const isEmpty = chat.messages.length === 0;
  const lastUser = [...chat.messages].reverse().find((m) => m.role === "user");
  const appQuery = !interview && lastUser ? lastUser.content : "";
  const latest = chat.messages.at(-1);
  const previous = chat.messages.at(-2);
  const canSearchAll =
    previous?.role === "user" &&
    !!previous.preferences?.document &&
    latest?.role === "assistant" &&
    (latest.evaluation === "unsupported" ||
      latest.evaluation === "insufficient" ||
      missingEvidence(latest.content));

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
          active={visible}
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
                disabled={chat.isLoading || sourcesPending}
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
                  disabled={chat.isLoading || sourcesPending}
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
              pending={sourcesPending}
              setPending={setSourcesPending}
              busy={chat.isLoading}
              model={chosen.model}
              documentId={chosen.documentId}
              setModel={(model) => setSettings({ ...chosen, model })}
              setDocument={(documentId) =>
                setSettings({ ...chosen, documentId })
              }
            />
          </div>
          {chosen.documentId && (
            <div className="ask-scope">
              <span>
                {hi
                  ? "Search sirf selected files mein hai."
                  : "Search is limited to selected files."}
              </span>
              <button
                type="button"
                disabled={chat.isLoading || sourcesPending}
                onClick={() => setSettings({ ...chosen, documentId: "" })}
              >
                {hi ? "Filter hatao" : "Clear filter"}
              </button>
            </div>
          )}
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
                disabled={chat.isLoading || sourcesPending}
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

            {appQuery && <AppMatches query={appQuery} />}
            {canSearchAll && !chat.isLoading && (
              <div className="study-controls">
                <button
                  type="button"
                  disabled={sourcesPending}
                  onClick={() => send(previous.content, "")}
                >
                  {hi
                    ? "Sabhi sources mein dobara khojo"
                    : "Retry with all sources"}
                </button>
              </div>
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
          sourcesPending={sourcesPending}
          isLoading={chat.isLoading}
          focusKey={chat.activeId}
        />
      </div>
    </div>
  );
}

export default AskPage;
