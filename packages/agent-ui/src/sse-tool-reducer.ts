/**
 * @file packages/agent-ui/src/sse-tool-reducer.ts
 * @description Pure reducers for activity upserts and tool call/retry/result SSE events.
 * @module @yuva-devlab/agent-ui/sse-tool-reducer
 */

import type { AgentActivityPayload } from "@yuva-devlab/agent-protocol";
import {
  AgentStreamEventType,
  type AgentStreamEvent,
} from "@yuva-devlab/agent-protocol";
import type { AgentChatMessageItem } from "./types";

/** Upserts a runtime activity item by ID on an assistant turn. */
export function upsertTurnActivity(
  message: AgentChatMessageItem,
  activity: AgentActivityPayload,
): AgentChatMessageItem {
  const existing = message.activities ?? [];
  const idx = existing.findIndex((a) => a.id === activity.id);
  const next =
    idx === -1
      ? [...existing, activity]
      : existing.map((a, i) => (i === idx ? { ...a, ...activity } : a));
  return { ...message, activities: next };
}

/** Applies TOOL_CALL, TOOL_RETRY, or TOOL_RESULT events to an assistant turn. */
export function reduceTurnToolEvent(
  message: AgentChatMessageItem,
  event: Extract<
    AgentStreamEvent,
    | { type: typeof AgentStreamEventType.TOOL_CALL }
    | { type: typeof AgentStreamEventType.TOOL_RETRY }
    | { type: typeof AgentStreamEventType.TOOL_RESULT }
  >,
): AgentChatMessageItem {
  const existing = message.toolCalls ?? [];

  if (event.type === AgentStreamEventType.TOOL_CALL) {
    const id = event.callId ?? `${event.tool}-${existing.length + 1}`;
    return {
      ...message,
      toolCalls: [
        ...existing,
        {
          id,
          name: event.tool,
          status: "running",
          category: event.category,
          description: event.description,
          stepId: event.stepId,
          startedAt: event.startedAt,
          args: event.args,
        },
      ],
    };
  }

  if (event.type === AgentStreamEventType.TOOL_RETRY) {
    const nextTools = existing.map((item) =>
      (event.callId ? item.id === event.callId : item.name === event.tool)
        ? { ...item, status: "running" as const, retryCount: event.attempt }
        : item,
    );
    return { ...message, toolCalls: nextTools };
  }

  let targetIndex = -1;
  if (event.callId) {
    targetIndex = existing.findIndex((item) => item.id === event.callId);
  } else {
    for (let i = existing.length - 1; i >= 0; i -= 1) {
      if (
        existing[i]?.name === event.tool &&
        existing[i]?.status === "running"
      ) {
        targetIndex = i;
        break;
      }
    }
  }
  if (targetIndex === -1) return message;

  const nextTools = existing.map((item, idx) =>
    idx === targetIndex
      ? {
          ...item,
          status: event.ok ? ("success" as const) : ("error" as const),
          result: event.result ?? event.summary,
          errorText: event.ok
            ? undefined
            : (event.error ?? event.summary ?? event.label),
          completedAt: event.completedAt,
          durationMs: event.durationMs,
          retryable: event.retryable,
        }
      : item,
  );
  return { ...message, toolCalls: nextTools };
}
