import { missingEvidence } from "../study";
import { useHinglish } from "../../useLang.js";
import { Usage } from "./Workspace";
import StudyFlow from "./StudyFlow";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import Sources from "./Sources";
import type { Message } from "../types";

interface Props {
  message: Message;
  rate: (v: number) => void;
  regenerate?: () => void;
  onRetry?: () => void;
}

export default function MessageBubble({
  message,
  onRetry,
  rate,
  regenerate,
}: Props) {
  const hi = useHinglish();
  const [copied, setCopied] = useState(false);

  if (message.role === "user") {
    return (
      <div className="row row-user">
        <div className="bubble bubble-user">{message.content}</div>
      </div>
    );
  }

  if (message.role === "error") {
    return (
      <div className="row">
        <div className="avatar avatar-error" aria-hidden="true">
          !
        </div>
        <div className="bubble bubble-error" role="alert">
          <p>{message.content}</p>
          {onRetry && (
            <button type="button" className="btn btn-small" onClick={onRetry}>
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  // Older chats can contain a refusal that was marked reviewed.
  const evaluation = missingEvidence(message.content)
    ? "insufficient"
    : message.evaluation;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked; nothing to do
    }
  };

  return (
    <div className="row">
      <div className="avatar" aria-hidden="true">
        AI
      </div>
      <div className="assistant-body">
        <div className="bubble bubble-assistant markdown">
          {evaluation === "excerpt" ? (
            <>
              <strong>
                {hi ? "Source se seedha ansh" : "Direct source excerpt"}
              </strong>
              <blockquote style={{ whiteSpace: "pre-wrap" }}>
                {message.content}
              </blockquote>
            </>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw, rehypeSanitize]}
              components={{
                // Generated Markdown must not automatically contact external hosts.
                img: ({ alt }) => <span>{alt}</span>,
                pre: ({ node, children }) => {
                  const code = node?.children[0];
                  if (
                    code?.type === "element" &&
                    code.tagName === "code" &&
                    Array.isArray(code.properties.className) &&
                    code.properties.className.includes("language-mermaid") &&
                    code.children[0]?.type === "text"
                  )
                    return <StudyFlow source={code.children[0].value} />;
                  return <pre>{children}</pre>;
                },
                table: ({ children }) => (
                  <div className="table-wrap">
                    <table>{children}</table>
                  </div>
                ),
                a: ({ children, href }) => (
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                  </a>
                ),
              }}
            >
              {message.content.replace(/\s*【[^】]*】/g, "")}
            </ReactMarkdown>
          )}
        </div>
        {evaluation && (
          <small className="ask-eval">
            {
              {
                excerpt: hi
                  ? "AI ka jawab verify nahi hua. Original text dikhaya hai."
                  : "The generated answer failed review. This is the original source text.",
                reviewed: hi
                  ? "AI ne sources se jawab check kiya"
                  : "AI reviewed against sources",
                blocked: hi ? "Request roki gayi" : "Request blocked",
                unsupported: hi
                  ? "Jawab verify nahi hua"
                  : "Unverified answer withheld",
                insufficient: hi
                  ? "Kaafi evidence nahi mila"
                  : "Insufficient evidence",
              }[evaluation]
            }
          </small>
        )}
        {message.usage && message.model ? (
          <Usage model={message.model} {...message.usage} />
        ) : (
          message.model && (
            <small>{message.model} · Token usage unavailable</small>
          )
        )}
        <div className="assistant-footer">
          {[1, -1].map((v) => (
            <button
              key={v}
              className="btn btn-small"
              aria-pressed={message.rating === v}
              onClick={() => rate(v)}
            >
              {v === 1 ? "Like" : "Dislike"}
            </button>
          ))}
          {regenerate && (!evaluation || evaluation === "reviewed") && (
            <button className="btn btn-small" onClick={regenerate}>
              Regenerate
            </button>
          )}
          {evaluation !== "insufficient" && message.citations && (
            <Sources citations={message.citations} />
          )}
          <button
            type="button"
            className="btn btn-ghost btn-small copy"
            onClick={copy}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
