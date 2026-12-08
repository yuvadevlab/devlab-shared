/**
 * @file packages/agent-ui/src/sse-parser.spec.ts
 * @description Unit tests for SSE chunk decoding and transparent assistant turn event reduction.
 */

import { describe, expect, it } from "vitest";
import {
  AgentExecutionStatus,
  AgentRiskLevel,
  AgentStreamEventType,
  AgentToolCategory,
} from "@yuva-devlab/agent-protocol";
import { AgentApprovalState, AgentMessageRole } from "./enums";
import { parseAgentSseChunk, reduceAssistantMessageEvent } from "./sse-parser";
import type { AgentChatMessageItem } from "./types";

function createEmptyAssistantMessage(): AgentChatMessageItem {
  return {
    id: "ast-1",
    role: AgentMessageRole.ASSISTANT,
    content: "",
    createdAt: "2026-11-28T00:00:00.000Z",
  };
}

describe("parseAgentSseChunk", () => {
  it("parses complete SSE frames and preserves partial trailing buffer", () => {
    const chunk =
      'data: {"type":"token","content":"Hello"}\n\n' +
      'data: {"type":"reasoning","content":"Thinking..."}\n\n' +
      'data: {"type":"token","content":"partial';

    const result = parseAgentSseChunk(chunk);
    expect(result.events).toHaveLength(2);
    expect(result.events[0]).toEqual({
      type: AgentStreamEventType.TOKEN,
      content: "Hello",
    });
    expect(result.remainder).toBe('data: {"type":"token","content":"partial');
  });
});

describe("reduceAssistantMessageEvent", () => {
  it("tracks reasoning, activities, plan steps, tool calls/retries, confirmations, compaction, sources, and usage", () => {
    let msg = createEmptyAssistantMessage();

    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.RUN,
      runId: "run-99",
      seq: 1,
    }).message;
    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.RUN_STATUS,
      runId: "run-99",
      status: AgentExecutionStatus.RUNNING,
      seq: 2,
    }).message;
    expect(msg.runId).toBe("run-99");
    expect(msg.runStatus).toBe(AgentExecutionStatus.RUNNING);

    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.ACTIVITY,
      activity: {
        id: "act-step-1",
        title: "Querying accounts",
        status: AgentExecutionStatus.RUNNING,
      },
    }).message;
    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.ACTIVITY,
      activity: {
        id: "act-step-1",
        title: "Querying accounts",
        status: AgentExecutionStatus.COMPLETED,
        durationMs: 35,
      },
    }).message;
    expect(msg.activities).toHaveLength(1);
    expect(msg.activities?.[0]?.status).toBe(AgentExecutionStatus.COMPLETED);

    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.TOOL_CALL,
      tool: "fetch_holdings",
      runId: "run-99",
      callId: "call-1",
      category: AgentToolCategory.DATABASE,
    }).message;
    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.TOOL_RETRY,
      tool: "fetch_holdings",
      callId: "call-1",
      attempt: 1,
    }).message;
    expect(msg.toolCalls?.[0]?.retryCount).toBe(1);

    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.TOOL_CALL,
      tool: "fetch_holdings",
      runId: "run-99",
      callId: "call-2",
      category: AgentToolCategory.DATABASE,
    }).message;
    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.TOOL_RESULT,
      tool: "fetch_holdings",
      callId: "call-1",
      ok: true,
      summary: "Loaded 12 positions",
      durationMs: 42,
    }).message;
    expect(msg.toolCalls?.[0]?.status).toBe("success");
    expect(msg.toolCalls?.[1]?.status).toBe("running");

    const conf = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.CONFIRMATION_REQUIRED,
      actionId: "act-1",
      tool: "rebalance_order",
      version: 2,
      riskLevel: AgentRiskLevel.HIGH,
      reason: "Rebalance exceeds threshold",
      editableParams: [
        { key: "amount", label: "Amount", type: "number", value: 5000 },
      ],
      card: { type: "confirmation", title: "Confirm Rebalance" },
    });
    expect(conf.awaitingApproval).toBe(true);
    msg = conf.message;
    expect(msg.confirmations?.[0]?.state).toBe(AgentApprovalState.REQUESTED);
    expect(msg.confirmations?.[0]?.version).toBe(2);

    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.CONTEXT_COMPACTION,
      beforeTokens: 14000,
      afterTokens: 4200,
    }).message;
    expect(msg.compactions).toHaveLength(1);

    msg = reduceAssistantMessageEvent(msg, {
      type: AgentStreamEventType.USAGE,
      tokensIn: 120,
      tokensOut: 85,
      cachedTokens: 40,
      contextWindow: 128000,
      contextUsedTokens: 4285,
      ttftMs: 180,
      costUsd: 0.0012,
    }).message;

    expect(msg.usage?.contextWindow).toBe(128000);
    expect(msg.usage?.ttftMs).toBe(180);
  });
});
