/**
 * @file packages/agent-ui/src/sse-parser.ts
 * @description Pure SSE frame decoder and immutable turn reducer for @yuva-devlab/agent-protocol events.
 * @module @yuva-devlab/agent-ui/sse-parser
 */

import {
  AgentStreamEventType,
  SSE_DATA_PREFIX,
  SSE_DONE_SENTINEL,
  type AgentStreamEvent,
} from "@yuva-devlab/agent-protocol";
import { AgentApprovalState } from "./enums";
import { reduceTurnToolEvent, upsertTurnActivity } from "./sse-tool-reducer";
import type { AgentChatMessageItem, AgentTraceLogItem } from "./types";

/** Parses a raw SSE text buffer into decoded {@link AgentStreamEvent} items plus trailing tail. */
export function parseAgentSseChunk(buffer: string): {
  events: AgentStreamEvent[];
  remainder: string;
} {
  const normalized = buffer.replace(/\r\n/g, "\n");
  const frames = normalized.split("\n\n");
  const remainder = frames.pop() ?? "";
  const events: AgentStreamEvent[] = [];

  for (const frame of frames) {
    const dataLines = frame
      .split("\n")
      .filter((line) => line.startsWith(SSE_DATA_PREFIX))
      .map((line) => line.slice(SSE_DATA_PREFIX.length).trimStart());

    if (dataLines.length === 0) continue;
    const rawJson = dataLines.join("\n").trim();
    if (!rawJson || rawJson === SSE_DONE_SENTINEL) continue;

    try {
      const parsed = JSON.parse(rawJson) as AgentStreamEvent;
      if (parsed && typeof parsed.type === "string") {
        events.push(parsed);
      }
    } catch {
      // Ignore malformed keep-alive or partial JSON frames
    }
  }

  return { events, remainder };
}

/** Applies a single {@link AgentStreamEvent} to an assistant message turn immutably. */
export function reduceAssistantMessageEvent(
  message: AgentChatMessageItem,
  event: AgentStreamEvent,
): {
  message: AgentChatMessageItem;
  log?: AgentTraceLogItem;
  suggestions?: string[];
  conversationId?: string;
  title?: string;
  runId?: string;
  seq?: number;
  error?: string;
  awaitingApproval?: boolean;
} {
  const seq = "seq" in event ? event.seq : undefined;

  switch (event.type) {
    case AgentStreamEventType.RUN:
      return {
        message: { ...message, runId: event.runId },
        runId: event.runId,
        seq,
      };

    case AgentStreamEventType.RUN_STATUS:
      return {
        message: { ...message, runId: event.runId, runStatus: event.status },
        seq,
      };

    case AgentStreamEventType.ACTIVITY:
      return { message: upsertTurnActivity(message, event.activity), seq };

    case AgentStreamEventType.TOKEN:
      return {
        message: {
          ...message,
          content: message.content + event.content,
          isReasoningStreaming: false,
        },
        seq,
      };

    case AgentStreamEventType.TOKEN_REPLACE:
      return {
        message: {
          ...message,
          content: event.content,
          isReasoningStreaming: false,
        },
        seq,
      };

    case AgentStreamEventType.REASONING:
      return {
        message: {
          ...message,
          reasoning: (message.reasoning ?? "") + event.content,
          isReasoningStreaming: true,
        },
        seq,
      };

    case AgentStreamEventType.PLAN:
      return {
        message: {
          ...message,
          plan: {
            title: event.title,
            description: event.description,
            steps: event.steps,
          },
        },
        seq,
      };

    case AgentStreamEventType.SOURCES:
      return { message: { ...message, sources: event.items }, seq };

    case AgentStreamEventType.TOOL_CALL:
    case AgentStreamEventType.TOOL_RETRY:
    case AgentStreamEventType.TOOL_RESULT:
      return { message: reduceTurnToolEvent(message, event), seq };

    case AgentStreamEventType.CARD:
      return {
        message: { ...message, cards: [...(message.cards ?? []), event.card] },
        seq,
      };

    case AgentStreamEventType.UI_CARD:
      return {
        message: {
          ...message,
          cards: [
            ...(message.cards ?? []),
            {
              type: "custom",
              title: event.rendererKey,
              rendererKey: event.rendererKey,
              data: event.data,
            },
          ],
        },
        seq,
      };

    case AgentStreamEventType.CONFIRMATION_REQUIRED:
      return {
        awaitingApproval: true,
        message: {
          ...message,
          confirmations: [
            ...(message.confirmations ?? []),
            {
              actionId: event.actionId,
              tool: event.tool,
              card: event.card,
              state: AgentApprovalState.REQUESTED,
              version: event.version,
              reason: event.reason,
              expectedOutcome: event.expectedOutcome,
              affectedResources: event.affectedResources,
              riskLevel: event.riskLevel,
              editableParams: event.editableParams,
            },
          ],
        },
        seq,
      };

    case AgentStreamEventType.CONTEXT_COMPACTION:
      return {
        message: {
          ...message,
          compactions: [
            ...(message.compactions ?? []),
            {
              beforeTokens: event.beforeTokens,
              afterTokens: event.afterTokens,
              strategy: event.strategy,
              timestamp: event.timestamp,
            },
          ],
        },
        seq,
      };

    case AgentStreamEventType.USAGE:
      return {
        message: { ...message, usage: { ...event } },
        seq,
      };

    case AgentStreamEventType.LOG:
      return {
        message,
        seq,
        log: {
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          level: event.level,
          message: event.message,
          detail: event.detail,
          timestamp: new Date().toISOString(),
        },
      };

    case AgentStreamEventType.SUGGESTIONS:
      return { message, suggestions: event.items, seq };

    case AgentStreamEventType.CONVERSATION:
      return { message, conversationId: event.conversationId, seq };

    case AgentStreamEventType.TITLE:
      return { message, title: event.title, seq };

    case AgentStreamEventType.ERROR:
      return { message, error: event.error, seq };

    case AgentStreamEventType.DONE:
      return { message: { ...message, isReasoningStreaming: false }, seq };

    default:
      return { message, seq };
  }
}
