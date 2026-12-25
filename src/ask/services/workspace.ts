import { API_BASE_URL, API_CONFIGURED } from "./chatApi";
import { getAccessCode, clearAccessCode, ACCESS_REVOKED_EVENT } from "./auth";
import type { Citation, Message } from "../types";
import type { Preferences } from "../study";

function workspaceKey() {
  let key = localStorage.getItem("ask-workspace");
  if (!key) {
    key = Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
    localStorage.setItem("ask-workspace", key);
  }
  return key;
}
export async function request(
  path: string,
  data: object = {},
  signal?: AbortSignal,
) {
  if (!API_CONFIGURED) throw new Error("Ask AI is not connected to a server in this deployment yet.");
  const file = data instanceof File;
  const key = workspaceKey();
  const r = await fetch(API_BASE_URL + "/api/study/" + path, {
    method: "POST",
    signal,
    headers: {
      ...(getAccessCode() ? { Authorization: "Bearer " + getAccessCode() } : {}),
      ...(file
        ? { "X-Study-Key": key }
        : { "Content-Type": "application/json" }),
    },
    body: file ? data : JSON.stringify({ ...data, key }),
  });
  if (r.status === 401) {
    clearAccessCode();
    window.dispatchEvent(new Event(ACCESS_REVOKED_EVENT));
  }
  if (!r.ok) {
    const detail = (await r.json().catch(() => ({}))).detail;
    if (r.status === 404 && detail === "Not Found")
      throw new Error("Study API unavailable");
    throw new Error(
      typeof detail === "string"
        ? detail
        : r.status === 429
          ? "Rate limit reached. Try again shortly."
          : "Request failed (" + r.status + ")",
    );
  }
  return r;
}
export async function workspace(path: string, data: object = {}) {
  return (await request(path, data)).json();
}
// A like or dislike counts toward the answer's outcome on the server. The answer text is not sent.
export function sendFeedback(requestId: string, rating: number, evaluation?: string) {
  return workspace("feedback", { request_id: requestId, rating, evaluation: evaluation ?? "" }).catch(() => {});
}
type Result = {
  evaluation?: Message["evaluation"];
  answer: string;
  citations: Citation[];
  model?: string;
  usage?: { input: number; output: number };
  request_id?: string;
};
export async function streamAnswer(
  query: string,
  question: string,
  search: string,
  prefs: Preferences | undefined,
  signal: AbortSignal,
  update: (s: string) => void,
  context: { title: string; url: string; text: string }[] = [],
): Promise<Result> {
  const response = await request(
    "stream",
    {
      query,
      question,
      search,
      mode: prefs?.mode,
      hi: prefs?.hi,
      model: prefs?.model,
      document: prefs?.document,
      context,
    },
    signal,
  );
  if (!response.body) throw new Error("No response stream");
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "",
    answer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw new Error("Connection interrupted. Please retry.");
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      for (const line of lines) {
        if (!line.trim()) continue;
        const part = JSON.parse(line);
        if (part.stage === "review")
          update(
            prefs?.hi
              ? "Jawab ko sources se check kar rahe hain…"
              : "Checking the answer against the sources…",
          );
        if (part.error) throw new Error(part.error);
        if (part.delta) {
          answer += part.delta;
          // Do not expose a draft until the server supplies its final verdict.
        }
        if (part.done) {
          if (
            ![
              "reviewed",
              "excerpt",
              "insufficient",
              "blocked",
              "unsupported",
            ].includes(part.evaluation) ||
            !answer.trim() ||
            (["reviewed", "excerpt"].includes(part.evaluation) &&
              (!Array.isArray(part.citations) || !part.citations.length))
          ) {
            throw new Error(
              "No valid source review was received. Please retry.",
            );
          }
          return { ...part, answer };
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}
