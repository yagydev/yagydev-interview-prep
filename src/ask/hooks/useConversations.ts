import {
  buildQuery,
  contextTurns,
  isConcept,
  type Preferences,
} from "../study";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sendFeedback, streamAnswer } from "../services/workspace";
import { findInApp } from "../appSearch";
import type { Conversation, Message } from "../types";

const STORAGE_KEY = "rag-assistant-conversations-v2";
const LEGACY_KEY = "rag-assistant-chat-v1";
const MAX_CONVERSATIONS = 50;
const MAX_MESSAGES = 100;

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function titleFrom(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 48 ? `${clean.slice(0, 47)}…` : clean || "New chat";
}

function load(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Conversation[];

    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const messages = JSON.parse(legacy) as Message[];
      const firstUser = messages.find((m) => m.role === "user");
      if (messages.length && firstUser) {
        return [
          {
            id: makeId(),
            title: titleFrom(firstUser.content),
            messages,
            createdAt: messages[0].createdAt,
            updatedAt: messages[messages.length - 1].createdAt,
          },
        ];
      }
    }
  } catch {
    // corrupted storage: start fresh
  }
  return [];
}

function byRecent(a: Conversation, b: Conversation): number {
  return b.updatedAt - a.updatedAt;
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>(load);
  const [activeId, setActiveId] = useState<string | null>(
    () => [...conversations].sort(byRecent)[0]?.id ?? null,
  );
  const [loadingIds, setLoadingIds] = useState<string[]>([]);
  const [storageNotice, setStorageNotice] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const controllers = useRef(new Map<string, AbortController>());

  useEffect(() => {
    try {
      const trimmed = [...conversations]
        .sort(byRecent)
        .slice(0, MAX_CONVERSATIONS)
        .map((c) => ({ ...c, messages: c.messages.slice(-MAX_MESSAGES) }));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
        setStorageNotice("");
      } catch {
        // Keep chat text and citation metadata when excerpts exhaust browser storage.
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(trimmed, (key, value) =>
            key === "excerpt" ? undefined : value,
          ),
        );
        setStorageNotice(
          "Storage is low. Source previews are available only in this session.",
        );
      }
      localStorage.removeItem(LEGACY_KEY);
    } catch {
      setStorageNotice(
        "Chat changes could not be saved in this browser. Use Tools to save or export.",
      );
    }
  }, [conversations]);

  const sorted = useMemo(
    () => [...conversations].sort(byRecent),
    [conversations],
  );
  const active = conversations.find((c) => c.id === activeId) ?? null;

  const patch = useCallback(
    (id: string, fn: (c: Conversation) => Conversation) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === id ? { ...fn(c), updatedAt: Date.now() } : c,
        ),
      );
    },
    [],
  );

  useEffect(
    () => () => {
      controllers.current.forEach((c) => c.abort());
    },
    [],
  );
  const ask = useCallback(
    async (
      id: string,
      user: Message,
      history: Message[],
      replaceId?: string,
    ) => {
      const prefs = user.preferences;
      // Changing libraries starts a fresh context boundary within this chat.
      const boundary = history.findLastIndex(
        (m) =>
          m.role === "user" &&
          (m.preferences?.document || "") !== (prefs?.document || ""),
      );
      if (boundary >= 0) {
        const start = history.findIndex(
          (m, i) => i > boundary && m.role === "user",
        );
        history = start < 0 ? [] : history.slice(start);
      }
      history =
        prefs?.mode !== "interview" && isConcept(user.content)
          ? []
          : contextTurns(history);
      const query = prefs
        ? buildQuery(user.content, history, prefs)
        : user.content;
      const prior = history.filter((m) => m.role === "user").at(-1);
      const search = [
        user.content,
        prior?.content.slice(0, 250),
        history.at(-1)?.content.slice(-150),
      ]
        .filter(Boolean)
        .join(" ")
        .slice(0, 2400);
      const controller = new AbortController();
      controllers.current.set(id, controller);
      setLoadingIds((prev) => [...prev, id]);

      try {
        // With no files selected, pages of this app are offered to the server as extra evidence.
        const pages =
          prefs?.document || prefs?.mode === "interview"
            ? []
            : await findInApp(user.content, 4).catch(() => []);
        const response = await streamAnswer(
          query,
          user.content,
          search,
          prefs,
          controller.signal,
          (text) => setDrafts((prev) => ({ ...prev, [id]: text })),
          pages.map((m) => ({ title: m.title, url: m.href, text: m.passage })),
        );
        if (controller.signal.aborted) return;
        if (replaceId && response.evaluation !== "reviewed") {
          throw new Error(
            prefs?.hi
              ? "Naya jawab verify nahi hua. Pehle ka jawab rakha hai."
              : "The new answer could not be verified. Your previous answer is still shown.",
          );
        }
        patch(id, (c) => ({
          ...c,
          messages: [
            ...c.messages.filter((m) => m.id !== replaceId),
            {
              id: makeId(),
              role: "assistant",
              content: response.answer,
              evaluation: response.evaluation,
              citations: response.citations,
              model: response.model,
              usage: response.usage,
              requestId: response.request_id,
              createdAt: Date.now(),
            },
          ],
        }));
      } catch (err) {
        if (controller.signal.aborted) return;
        patch(id, (c) => ({
          ...c,
          messages: [
            ...c.messages,
            {
              id: makeId(),
              role: "error",
              content:
                err instanceof Error
                  ? err.message
                  : "Unable to process your request.",
              createdAt: Date.now(),
            },
          ],
        }));
      } finally {
        setDrafts((prev) => ({ ...prev, [id]: "" }));
        if (controllers.current.get(id) === controller)
          controllers.current.delete(id);
        setLoadingIds((prev) => prev.filter((x) => x !== id));
      }
    },
    [patch],
  );

  const send = useCallback(
    (text: string, preferences: Preferences) => {
      const query = text.trim();
      if (!query) return;
      if (activeId && controllers.current.has(activeId)) return;

      const userMessage: Message = {
        id: makeId(),
        role: "user",
        content: query,
        preferences,
        createdAt: Date.now(),
      };
      let id = activeId;

      if (id && conversations.some((c) => c.id === id)) {
        patch(id, (c) => ({ ...c, messages: [...c.messages, userMessage] }));
      } else {
        id = makeId();
        const now = Date.now();
        setConversations((prev) => [
          {
            id: id!,
            title: titleFrom(query),
            messages: [userMessage],
            createdAt: now,
            updatedAt: now,
          },
          ...prev,
        ]);
        setActiveId(id);
      }
      void ask(id, userMessage, active?.messages ?? []);
    },
    [activeId, conversations, patch, ask, active],
  );

  const retry = useCallback(() => {
    if (!active || controllers.current.has(active.id)) return;
    const lastUser = [...active.messages]
      .reverse()
      .find((m) => m.role === "user");
    if (!lastUser) return;
    patch(active.id, (c) => ({
      ...c,
      messages:
        c.messages[c.messages.length - 1]?.role === "error"
          ? c.messages.slice(0, -1)
          : c.messages,
    }));
    const previous = active.messages.slice(
      0,
      active.messages.indexOf(lastUser),
    );
    const replaced = active.messages
      .slice(active.messages.indexOf(lastUser) + 1)
      .find((m) => m.role === "assistant");
    void ask(active.id, lastUser, previous, replaced?.id);
  }, [active, patch, ask]);

  const newChat = useCallback(() => setActiveId(null), []);

  const select = useCallback((id: string) => setActiveId(id), []);

  const remove = useCallback((id: string) => {
    controllers.current.get(id)?.abort();
    controllers.current.delete(id);
    setLoadingIds((prev) => prev.filter((x) => x !== id));
    setConversations((prev) => prev.filter((c) => c.id !== id));
    setActiveId((current) => (current === id ? null : current));
  }, []);

  const rename = useCallback((id: string, title: string) => {
    const clean = title.replace(/\s+/g, " ").trim();
    if (!clean) return;
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: clean.slice(0, 80) } : c)),
    );
  }, []);

  const clearAll = useCallback(() => {
    controllers.current.forEach((c) => c.abort());
    controllers.current.clear();
    setLoadingIds([]);
    setConversations([]);
    setActiveId(null);
  }, []);

  return {
    storageNotice,
    conversations: sorted,
    active,
    activeId: active?.id ?? null,
    messages: active?.messages ?? [],
    isLoading: active ? loadingIds.includes(active.id) : false,
    loadingIds,
    draft: activeId ? drafts[activeId] : "",
    stop: () => activeId && controllers.current.get(activeId)?.abort(),
    rate: (mid: string, value: number) => {
      if (!activeId) return;
      const message = active?.messages.find((m) => m.id === mid);
      const next = message?.rating === value ? 0 : value;
      patch(activeId, (c) => ({
        ...c,
        messages: c.messages.map((m) => (m.id === mid ? { ...m, rating: next } : m)),
      }));
      if (next && message?.requestId) void sendFeedback(message.requestId, next, message.evaluation);
    },
    restore: (chat: Conversation) => {
      const id = makeId();
      setConversations((prev) => [
        { ...chat, id, updatedAt: Date.now() },
        ...prev,
      ]);
      setActiveId(id);
    },
    send,
    retry,
    newChat,
    select,
    remove,
    rename,
    clearAll,
  };
}
