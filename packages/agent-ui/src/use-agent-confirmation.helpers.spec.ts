/**
 * @file packages/agent-ui/src/use-agent-confirmation.helpers.spec.ts
 * @description Unit tests for confirmation outcomes and Gateway conversation history.
 */

import { describe, expect, it } from "vitest";
import { AgentCardType } from "@yuva-devlab/agent-protocol";
import { AgentApprovalState, AgentMessageRole } from "./enums";
import {
  buildGatewayHistoryPayload,
  getActionOutcomeSummaries,
  markConfirmationResolved,
} from "./use-agent-confirmation.helpers";
import { buildPersistedTurnMetadata } from "./use-agent-chat.helpers";
import type { AgentChatMessageItem } from "./types";

const assistantMessage: AgentChatMessageItem = {
  id: "assistant-1",
  role: AgentMessageRole.ASSISTANT,
  content: "I can record this transaction.",
  runId: "run-1",
  createdAt: "2026-01-01T00:00:00.000Z",
  confirmations: [
    {
      actionId: "action-1",
      tool: "transactions.create",
      state: AgentApprovalState.REQUESTED,
      version: 3,
      card: {
        type: AgentCardType.CONFIRMATION,
        title: "Coffee",
        rows: [
          ["Amount", "₹120"],
          ["Date", "2026-01-01"],
        ],
      },
    },
  ],
  toolCalls: [
    {
      id: "tool-1",
      name: "transactions.create",
      status: "running",
    },
  ],
};

describe("markConfirmationResolved", () => {
  it("keeps a Gateway tool call running until its completion event arrives", () => {
    const updated = markConfirmationResolved(
      [assistantMessage],
      "action-1",
      true,
      false,
    );

    expect(updated[0]?.confirmations?.[0]?.state).toBe(
      AgentApprovalState.ACCEPTED,
    );
    expect(updated[0]?.toolCalls?.[0]?.status).toBe("running");
  });
});

describe("buildGatewayHistoryPayload", () => {
  it("includes recorded item details and tells the model not to recreate them", () => {
    const recordedMessage: AgentChatMessageItem = {
      ...assistantMessage,
      content: "",
      confirmations: assistantMessage.confirmations?.map((confirmation) => ({
        ...confirmation,
        state: AgentApprovalState.ACCEPTED,
      })),
      toolCalls: assistantMessage.toolCalls?.map((toolCall) => ({
        ...toolCall,
        status: "success",
      })),
    };
    const history = buildGatewayHistoryPayload([recordedMessage], {
      id: "user-2",
      role: AgentMessageRole.USER,
      content: "What did I record?",
      createdAt: "2026-01-01T00:01:00.000Z",
    });

    expect(history[0]?.content).toContain("Do not recreate these items");
    expect(history[0]?.content).toContain("Amount: ₹120");
    expect(history[0]?.content).toContain("Date: 2026-01-01");
  });

  it("persists action outcomes from the final tool-result snapshot", () => {
    const completedMessage: AgentChatMessageItem = {
      ...assistantMessage,
      content: "",
      toolCalls: [
        {
          id: "tool-1",
          name: "transactions.create",
          status: "success",
          result: '{"id":"transaction-1"}',
        },
      ],
    };

    expect(getActionOutcomeSummaries(completedMessage)[0]).toContain(
      "EXECUTED",
    );
    expect(
      buildPersistedTurnMetadata(completedMessage)?.actionOutcomes?.[0],
    ).toContain("Do not recreate these items");
  });

  it("uses the terminal tool error instead of treating approval as execution", () => {
    const failedMessage: AgentChatMessageItem = {
      ...assistantMessage,
      content: "",
      confirmations: assistantMessage.confirmations?.map((confirmation) => ({
        ...confirmation,
        state: AgentApprovalState.ACCEPTED,
      })),
      toolCalls: [
        {
          id: "tool-1",
          name: "transactions.create",
          status: "error",
        },
      ],
    };

    expect(getActionOutcomeSummaries(failedMessage)[0]).toContain("FAILED");
    expect(getActionOutcomeSummaries(failedMessage)[0]).not.toContain(
      "EXECUTED",
    );
  });

  it("waits for the terminal tool result before summarizing an approved action", () => {
    const awaitingMessage: AgentChatMessageItem = {
      ...assistantMessage,
      content: "",
      confirmations: assistantMessage.confirmations?.map((confirmation) => ({
        ...confirmation,
        state: AgentApprovalState.ACCEPTED,
      })),
    };

    expect(getActionOutcomeSummaries(awaitingMessage)).toEqual([]);
  });
});
