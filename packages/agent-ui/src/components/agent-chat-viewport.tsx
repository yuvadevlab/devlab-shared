/**
 * @file packages/agent-ui/src/components/agent-chat-viewport.tsx
 * @description Scrollable conversation stream with empty-state starter prompts, auto-scroll, and transparent message turns.
 * @module @yuva-devlab/agent-ui/components
 */

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Bot, Sparkles, User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Button,
  Message,
  MessageActions,
  MessageAvatar,
  MessageContent,
  Shimmer,
  Suggestion,
  SuggestionList,
} from "@yuva-devlab/ui";
import { AGENT_CHAT_DEFAULTS, type AgentChatCopy } from "../constants";
import {
  AgentFeedbackRating,
  AgentMessageRole,
  AgentStreamStatus,
} from "../enums";
import type {
  AgentChatFeaturesConfig,
  AgentChatMessageItem,
  AgentChatRenderers,
  AgentStarterPrompt,
} from "../types";
import { AgentChatTurnDetails } from "./agent-chat-turn-details";

export interface AgentChatViewportProps {
  messages: AgentChatMessageItem[];
  status: AgentStreamStatus;
  starterPrompts: AgentStarterPrompt[];
  copy: AgentChatCopy;
  features?: AgentChatFeaturesConfig;
  className?: string;
  rowClassName?: string;
  userBubbleClassName?: string;
  assistantBubbleClassName?: string;
  emptyStateClassName?: string;
  renderers?: AgentChatRenderers;
  onSelectPrompt: (prompt: string) => void;
  onResolveConfirmation: (
    actionId: string,
    approved: boolean,
    editedParams?: Record<string, string | number | boolean>,
  ) => void;
  onRetryStep?: (runId: string, stepId: string) => void;
  onFeedback?: (
    message: AgentChatMessageItem,
    rating: AgentFeedbackRating,
  ) => Promise<void> | void;
}

/** Scrollable message viewport supporting auto-scroll, empty state, and transparent turn blocks. */
export function AgentChatViewport({
  messages,
  status,
  starterPrompts,
  copy,
  features,
  className,
  rowClassName,
  userBubbleClassName,
  assistantBubbleClassName,
  emptyStateClassName,
  renderers,
  onSelectPrompt,
  onResolveConfirmation,
  onRetryStep,
  onFeedback,
}: AgentChatViewportProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [showJumpButton, setShowJumpButton] = useState(false);
  const [feedbackByMessageId, setFeedbackByMessageId] = useState<
    Record<string, AgentFeedbackRating>
  >({});

  const handleFeedback = (
    msg: AgentChatMessageItem,
    rating: AgentFeedbackRating,
  ) => {
    setFeedbackByMessageId((prev) => ({ ...prev, [msg.id]: rating }));
    void onFeedback?.(msg, rating);
  };

  const scrollToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distanceFromBottom <= AGENT_CHAT_DEFAULTS.AUTO_SCROLL_THRESHOLD_PX) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowJumpButton(
      distanceFromBottom > AGENT_CHAT_DEFAULTS.AUTO_SCROLL_THRESHOLD_PX,
    );
  };

  if (messages.length === 0) {
    if (renderers?.renderEmptyState) {
      return (
        <div className={`dl-agent-chat__viewport ${className ?? ""}`.trim()}>
          {renderers.renderEmptyState(onSelectPrompt)}
        </div>
      );
    }

    return (
      <div className={`dl-agent-chat__viewport ${className ?? ""}`.trim()}>
        <div
          className={`dl-agent-chat__empty ${emptyStateClassName ?? ""}`.trim()}
        >
          <div className="dl-agent-chat__empty-badge">
            <Sparkles size={20} />
          </div>
          <h3>{copy.emptyTitle}</h3>
          <p>{copy.emptyDescription}</p>
          {starterPrompts.length > 0 && (
            <SuggestionList className="dl-agent-chat__starters">
              {starterPrompts.map((item, idx) => {
                const label = typeof item === "string" ? item : item.label;
                const prompt = typeof item === "string" ? item : item.prompt;
                return (
                  <Suggestion
                    key={`${label}-${idx}`}
                    onClick={() => onSelectPrompt(prompt)}
                  >
                    {label}
                  </Suggestion>
                );
              })}
            </SuggestionList>
          )}
        </div>
      </div>
    );
  }

  const isStreaming =
    status === AgentStreamStatus.CONNECTING ||
    status === AgentStreamStatus.STREAMING;

  return (
    <div className={`dl-agent-chat__viewport-wrap ${className ?? ""}`.trim()}>
      <div
        ref={scrollRef}
        className="dl-agent-chat__viewport"
        onScroll={handleScroll}
      >
        <div className="dl-agent-chat__stream">
          {messages.map((msg, idx) => {
            const isUser = msg.role === AgentMessageRole.USER;
            const isLast = idx === messages.length - 1;
            return (
              <Message key={msg.id} role={msg.role} className={rowClassName}>
                <MessageAvatar
                  role={msg.role}
                  fallback={isUser ? <User size={15} /> : <Bot size={15} />}
                />
                <div className="dl-agent-chat__msg-body">
                  {!isUser && (
                    <AgentChatTurnDetails
                      message={msg}
                      isStreamingTurn={isLast && isStreaming}
                      copy={copy}
                      features={features}
                      renderers={renderers}
                      onResolveConfirmation={onResolveConfirmation}
                      onRetryStep={onRetryStep}
                    />
                  )}
                  {(msg.content ||
                    (isLast && isStreaming && !msg.reasoning)) && (
                    <MessageContent
                      className={
                        isUser ? userBubbleClassName : assistantBubbleClassName
                      }
                    >
                      {msg.content ? (
                        isUser ? (
                          <div className="dl-agent-chat__plain">
                            {msg.content}
                          </div>
                        ) : (
                          <div className="dl-agent-chat__markdown">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {msg.content}
                            </ReactMarkdown>
                          </div>
                        )
                      ) : (
                        <Shimmer className="dl-agent-chat__shimmer">
                          {copy.thinkingLabel}
                        </Shimmer>
                      )}
                    </MessageContent>
                  )}
                  {!isUser && msg.content && (
                    <>
                      <MessageActions
                        copyText={msg.content}
                        data-feedback={
                          feedbackByMessageId[msg.id] ??
                          msg.feedback ??
                          undefined
                        }
                        onThumbsUp={
                          !(isLast && isStreaming) &&
                          features?.showFeedback !== false &&
                          onFeedback
                            ? () => handleFeedback(msg, AgentFeedbackRating.UP)
                            : undefined
                        }
                        onThumbsDown={
                          !(isLast && isStreaming) &&
                          features?.showFeedback !== false &&
                          onFeedback
                            ? () =>
                                handleFeedback(msg, AgentFeedbackRating.DOWN)
                            : undefined
                        }
                      />
                      {renderers?.renderMessageFooter?.(msg)}
                    </>
                  )}
                </div>
              </Message>
            );
          })}
        </div>
      </div>

      {showJumpButton && (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="dl-agent-chat__jump-btn"
          onClick={scrollToBottom}
        >
          <ArrowDown size={14} /> {copy.scrollToBottomLabel}
        </Button>
      )}
    </div>
  );
}
