/**
 * @file packages/agent-ui/src/use-agent-chat.helpers.ts
 * @description State helper builders for optimistic chat turns and HITL confirmation updates.
 * @module @yuva-devlab/agent-ui/use-agent-chat-helpers
 */

import type { Dispatch, SetStateAction } from "react";
import {
  AgentStreamEventType,
  type AgentStreamEvent,
  type ExecutionPhase,
  type PhaseStatus,
} from "@yuva-devlab/agent-protocol";
import type { PromptInputAttachmentItem } from "@yuva-devlab/ui";
import {
  AgentApprovalState,
  AgentMessageRole,
  AgentStreamStatus,
} from "./enums";
import { reduceAssistantMessageEvent } from "./sse-parser";
import type {
  AgentChatMessageItem,
  AgentPersistedMessageMetadata,
  AgentTraceLogItem,
} from "./types";

/** Creates optimistic user and empty assistant messages for a new turn. */
export function createOptimisticTurnMessages(
  prompt: string,
  attachments: PromptInputAttachmentItem[],
): { userMsg: AgentChatMessageItem; assistantSeed: AgentChatMessageItem } {
  const now = Date.now();
  return {
    userMsg: {
      id: `usr-${now}`,
      role: AgentMessageRole.USER,
      content: prompt,
      attachments: attachments.length > 0 ? attachments : undefined,
      createdAt: new Date(now).toISOString(),
    },
    assistantSeed: {
      id: `ast-${now + 1}`,
      role: AgentMessageRole.ASSISTANT,
      content: "",
      createdAt: new Date(now + 1).toISOString(),
    },
  };
}

/** Updates a pending confirmation's approval state and syncs matching tool call status across history. */
export function markConfirmationResolved(
  messages: AgentChatMessageItem[],
  actionId: string,
  approved: boolean,
): AgentChatMessageItem[] {
  return messages.map((msg) => {
    const hasMatch = msg.confirmations?.some((c) => c.actionId === actionId);
    if (!hasMatch) return msg;
    return {
      ...msg,
      confirmations: msg.confirmations?.map((conf) =>
        conf.actionId === actionId
          ? {
              ...conf,
              state: approved
                ? AgentApprovalState.ACCEPTED
                : AgentApprovalState.REJECTED,
            }
          : conf,
      ),
      toolCalls: msg.toolCalls?.map((tool) =>
        tool.status === "running"
          ? {
              ...tool,
              status: approved ? "success" : "error",
              ...(approved ? {} : { errorText: "Cancelled" }),
            }
          : tool,
      ),
    };
  });
}

/** Builds gateway turn history with compact confirmation outcome summaries so follow-up turns do not re-propose executed items. */
export function buildGatewayHistoryPayload(
  messages: AgentChatMessageItem[],
  userMsg: AgentChatMessageItem,
): Array<{ role: AgentMessageRole; content: string }> {
  return [...messages, userMsg].map((m) => {
    if (m.role !== AgentMessageRole.ASSISTANT || !m.confirmations?.length) {
      return { role: m.role, content: m.content };
    }
    const outcomes = m.confirmations
      .map((c) => {
        const label = c.card.title || c.tool;
        if (c.state === AgentApprovalState.ACCEPTED) {
          return `[Executed: ${label}]`;
        }
        if (c.state === AgentApprovalState.REJECTED) {
          return `[Cancelled: ${label}]`;
        }
        return null;
      })
      .filter((s): s is string => Boolean(s));
    const suffix = outcomes.length > 0 ? `\n${outcomes.join(" ")}` : "";
    return { role: m.role, content: `${m.content}${suffix}`.trim() };
  });
}

/** Dispatches a single SSE event against the target assistant message and hook setters. */
export function dispatchAgentStreamEvent(params: {
  event: AgentStreamEvent;
  assistantId: string;
  setMessages: Dispatch<SetStateAction<AgentChatMessageItem[]>>;
  setLogs: Dispatch<SetStateAction<AgentTraceLogItem[]>>;
  setSuggestions: Dispatch<SetStateAction<string[]>>;
  setActiveThreadId: Dispatch<SetStateAction<string | undefined>>;
  setError: Dispatch<SetStateAction<string | null>>;
  setStatus: Dispatch<SetStateAction<AgentStreamStatus>>;
  onPhaseChange?: (phase: ExecutionPhase, status: PhaseStatus) => void;
}): void {
  const { event, assistantId } = params;
  if (event.type === AgentStreamEventType.PHASE) {
    params.onPhaseChange?.(event.phase, event.status);
  }
  params.setMessages((prev) =>
    prev.map((item) => {
      if (item.id !== assistantId) return item;
      const reduced = reduceAssistantMessageEvent(item, event);
      if (reduced.log) params.setLogs((l) => [...l, reduced.log!]);
      if (reduced.suggestions) params.setSuggestions(reduced.suggestions);
      if (reduced.conversationId)
        params.setActiveThreadId(reduced.conversationId);
      if (reduced.error)
        params.setError(formatFriendlyStreamError(reduced.error));
      if (reduced.awaitingApproval)
        params.setStatus(AgentStreamStatus.AWAITING_APPROVAL);
      return reduced.message;
    }),
  );
}

const MAX_THREAD_TITLE_LENGTH = 42;

/** Summarizes a user's opening prompt into a concise conversation title. */
export function summarizeThreadTitle(prompt: string): string {
  const normalized = prompt.replace(/\s+/g, " ").trim();
  if (!normalized) return "New conversation";
  if (normalized.length <= MAX_THREAD_TITLE_LENGTH) return normalized;
  return `${normalized.slice(0, MAX_THREAD_TITLE_LENGTH - 1).trimEnd()}…`;
}

/** Converts low-level network/HTTP errors into clear, actionable user-facing copy. */
export function formatFriendlyStreamError(error: unknown): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";
  const lower = raw.toLowerCase();

  if (
    !raw ||
    lower.includes("failed to fetch") ||
    lower.includes("networkerror") ||
    lower.includes("load failed") ||
    lower.includes("econnrefused")
  ) {
    return "Unable to reach the AI Studio Gateway. Please make sure the AI Studio Gateway service is running and try again.";
  }

  if (
    lower.includes("401") ||
    lower.includes("403") ||
    lower.includes("unauthorized")
  ) {
    return "Your session has expired or lacks permission. Please sign in again and retry.";
  }

  if (raw.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(raw) as {
        message?: string;
        error?: { message?: string } | string;
        fieldErrors?: Record<string, string[]>;
      };
      if (typeof parsed.message === "string" && parsed.message)
        return parsed.message;
      if (typeof parsed.error === "string" && parsed.error) return parsed.error;
      if (
        parsed.error &&
        typeof parsed.error === "object" &&
        parsed.error.message
      ) {
        return parsed.error.message;
      }
      const firstFieldError = parsed.fieldErrors
        ? Object.values(parsed.fieldErrors).flat()[0]
        : undefined;
      if (firstFieldError) return firstFieldError;
    } catch {
      // fall through to raw message
    }
  }

  return raw;
}

/** Removes an empty optimistic assistant placeholder when a turn fails before any output. */
export function removeEmptyAssistantSeed(
  messages: AgentChatMessageItem[],
  assistantId: string,
): AgentChatMessageItem[] {
  return messages.filter(
    (m) =>
      m.id !== assistantId ||
      m.content.trim().length > 0 ||
      Boolean(m.reasoning) ||
      (m.toolCalls?.length ?? 0) > 0 ||
      (m.activities?.length ?? 0) > 0,
  );
}

/** Creates a provisional local thread entry with a summarized title for a new conversation. */
export function createProvisionalThread(prompt: string): {
  id: string;
  title: string;
  updatedAt: string;
} {
  return {
    id: `local-${Date.now()}`,
    title: summarizeThreadTitle(prompt),
    updatedAt: new Date().toISOString(),
  };
}

/** Builds persisted turn metadata (usage, compactions, activities, toolCalls) when present. */
export function buildPersistedTurnMetadata(
  message: AgentChatMessageItem,
): AgentPersistedMessageMetadata | undefined {
  const hasPayload =
    Boolean(message.usage) ||
    Boolean(message.compactions?.length) ||
    Boolean(message.activities?.length) ||
    Boolean(message.toolCalls?.length);
  if (!hasPayload) return undefined;
  return {
    turnId: message.id,
    ...(message.usage ? { usage: message.usage } : {}),
    ...(message.compactions?.length
      ? { compactions: message.compactions }
      : {}),
    ...(message.activities?.length ? { activities: message.activities } : {}),
    ...(message.toolCalls?.length ? { toolCalls: message.toolCalls } : {}),
  };
}

/** Applies a replayed SSE event to the matching run message in state. */
export function applyReconnectEvent(
  runId: string,
  event: AgentStreamEvent,
  setMessages: Dispatch<SetStateAction<AgentChatMessageItem[]>>,
): void {
  setMessages((prev) =>
    prev.map((item) =>
      item.runId === runId
        ? reduceAssistantMessageEvent(item, event).message
        : item,
    ),
  );
}
