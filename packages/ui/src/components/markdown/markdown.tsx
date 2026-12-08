import React, { type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/** Props for the shared {@link Markdown} component. */
export interface MarkdownProps {
  /** Markdown content to render. */
  content: string;
  /** Shows a pre-token typing indicator when empty or an inline blinking cursor while streaming. */
  streaming?: boolean;
  /** Optional extra class name on the wrapper element. */
  className?: string;
}

const CALLOUT_REGEX = /^\[!(TIP|NOTE|WARNING|SUCCESS|IMPORTANT)\]\s*/i;

const CALLOUT_LABELS: Record<string, string> = {
  tip: "Tip",
  note: "Note",
  warning: "Warning",
  success: "Success",
  important: "Important",
};

function extractCallout(
  children: ReactNode,
): { kind: string; content: ReactNode } | null {
  const nodes = React.Children.toArray(children);
  const first = nodes[0];
  if (!React.isValidElement<{ children?: ReactNode }>(first)) return null;

  const firstChildren = React.Children.toArray(first.props.children);
  const lead = firstChildren[0];
  if (typeof lead !== "string") return null;

  const match = CALLOUT_REGEX.exec(lead);
  if (!match) return null;

  const kind = match[1].toLowerCase();
  const strippedLead = lead.slice(match[0].length);
  const updatedFirst = React.cloneElement(
    first,
    undefined,
    ...[strippedLead, ...firstChildren.slice(1)].filter((n) => n !== ""),
  );

  return {
    kind,
    content: [updatedFirst, ...nodes.slice(1)],
  };
}

/**
 * Shared GFM Markdown renderer with built-in streaming typing indicator,
 * blinking cursor, and theme-aware semantic callouts (`[!TIP]`, `[!NOTE]`, `[!WARNING]`, `[!SUCCESS]`).
 */
export const Markdown = React.memo(function Markdown({
  content,
  streaming = false,
  className,
}: MarkdownProps) {
  if (streaming && !content.trim()) {
    return (
      <span
        className={cn("dl-markdown-typing", className)}
        role="status"
        aria-label="Generating response"
      >
        <span className="dl-markdown-typing__dot" />
        <span className="dl-markdown-typing__dot" />
        <span className="dl-markdown-typing__dot" />
      </span>
    );
  }

  return (
    <div
      className={cn(
        "dl-markdown",
        streaming && "dl-markdown--streaming",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          blockquote: ({ children }) => {
            const callout = extractCallout(children);
            if (!callout) return <blockquote>{children}</blockquote>;
            return (
              <blockquote
                className={cn(
                  "dl-markdown-callout",
                  `dl-markdown-callout--${callout.kind}`,
                )}
              >
                <span className="dl-markdown-callout__title">
                  {CALLOUT_LABELS[callout.kind] ?? callout.kind}
                </span>
                {callout.content}
              </blockquote>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});
