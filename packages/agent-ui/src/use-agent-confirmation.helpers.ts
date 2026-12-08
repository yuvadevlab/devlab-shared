/**
 * @file packages/agent-ui/src/use-agent-confirmation.helpers.ts
 * @description Helpers for resolving tool confirmations and preserving their outcomes in history.
 * @module @yuva-devlab/agent-ui/use-agent-confirmation-helpers
 */

import { AgentApprovalState, AgentMessageRole } from "./enums";
import type { AgentChatMessageItem } from "./types";

/** Returns deterministic outcomes for resolved actions on an assistant turn. */
export function getActionOutcomeSummaries(
  message: AgentChatMessageItem,
): string[] {
  const summaries = [...(message.actionOutcomes ?? [])];
  for (const confirmation of message.confirmations ?? []) {
    const toolCall = [...(message.toolCalls ?? [])]
      .reverse()
      .find((item) => item.name === confirmation.tool);
    const rejected = confirmation.state === AgentApprovalState.REJECTED;
    const failed = !rejected && toolCall?.status === "error";
    const accepted =
      !rejected &&
      !failed &&
      (toolCall?.status === "success" ||
        (confirmation.state === AgentApprovalState.ACCEPTED && !toolCall));
    if (!accepted && !rejected && !failed) continue;
    const summary =
      confirmation.outcomeSummary ??
      (accepted
        ? `[Action Outcome: ${confirmation.tool} EXECUTED (${confirmation.card.title}${formatCardRows(confirmation.card.rows)}). Do not recreate these items unless explicitly requested.]`
        : rejected
          ? `[Action Outcome: ${confirmation.tool} REJECTED by user.]`
          : `[Action Outcome: ${confirmation.tool} FAILED; no items were recorded.]`);
    summaries.push(summary);
  }
  return [...new Set(summaries)];
}

function formatCardRows(rows: Array<[string, string]> = []): string {
  const details = rows
    .filter(([key, value]) => value !== "start" && !key.endsWith("__"))
    .map(([key, value]) => `${key}: ${value}`)
    .join(", ");
  return details ? `: ${details}` : "";
}

/** Updates a pending confirmation and, when requested, its latest matching running tool call. */
export function markConfirmationResolved(
  messages: AgentChatMessageItem[],
  actionId: string,
  approved: boolean,
  resolveToolCall = true,
): AgentChatMessageItem[] {
  return messages.map((message) => {
    const confirmation = message.confirmations?.find(
      (item) => item.actionId === actionId,
    );
    if (!confirmation) return message;
    const pendingToolCall = resolveToolCall
      ? [...(message.toolCalls ?? [])]
          .reverse()
          .find(
            (tool) =>
              tool.name === confirmation.tool && tool.status === "running",
          )
      : undefined;
    return {
      ...message,
      confirmations: message.confirmations?.map((item) =>
        item.actionId === actionId
          ? {
              ...item,
              state: approved
                ? AgentApprovalState.ACCEPTED
                : AgentApprovalState.REJECTED,
            }
          : item,
      ),
      ...(pendingToolCall
        ? {
            toolCalls: message.toolCalls?.map((tool) =>
              tool.id === pendingToolCall.id
                ? {
                    ...tool,
                    status: approved ? "success" : "error",
                    ...(approved ? {} : { errorText: "Cancelled" }),
                  }
                : tool,
            ),
          }
        : {}),
    };
  });
}

/** Adds concise confirmation outcomes to history so completed items are not proposed again. */
export function buildGatewayHistoryPayload(
  messages: AgentChatMessageItem[],
  userMsg: AgentChatMessageItem,
): Array<{ role: AgentMessageRole; content: string }> {
  return [...messages, userMsg].map((message) => {
    if (message.role !== AgentMessageRole.ASSISTANT) {
      return { role: message.role, content: message.content };
    }
    const outcomes = getActionOutcomeSummaries(message);
    const suffix = outcomes.length > 0 ? `\n${outcomes.join(" ")}` : "";
    return {
      role: message.role,
      content: `${message.content}${suffix}`.trim(),
    };
  });
}
