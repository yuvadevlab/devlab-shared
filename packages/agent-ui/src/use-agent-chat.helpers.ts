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
import type { AgentChatMessageItem, AgentTraceLogItem } from "./types";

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

/** Updates a pending confirmation's approval state across message history. */
export function markConfirmationResolved(
  messages: AgentChatMessageItem[],
  actionId: string,
  approved: boolean,
): AgentChatMessageItem[] {
  return messages.map((msg) => ({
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
  }));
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
      if (reduced.error) params.setError(reduced.error);
      if (reduced.awaitingApproval)
        params.setStatus(AgentStreamStatus.AWAITING_APPROVAL);
      return reduced.message;
    }),
  );
}
