/**
 * @file packages/agent-protocol/src/events.ts
 * @description Canonical SSE event payload contracts and frame serializer for DevLab AI agents.
 * @module @yuva-devlab/agent-protocol/events
 */

import {
  AgentCardType,
  AgentExecutionStatus,
  AgentMode,
  AgentRiskLevel,
  AgentRunLogLevel,
  AgentStreamEventType,
  AgentToolCategory,
  ExecutionPhase,
  PhaseStatus,
} from "./enums";

/** Structured presentation card emitted during an agent turn. */
export interface AgentCard {
  /** Card kind — drives which UI component renders it. */
  type: AgentCardType;
  /** Human-readable card heading. */
  title: string;
  /** Optional key–value rows for table or insight cards. */
  rows?: [string, string][];
  /** Optional renderer key for domain-specific custom cards. */
  rendererKey?: string;
  /** Optional structured payload for domain-specific renderers. */
  data?: Record<string, unknown>;
}

/** Individual step within a streamed execution plan. */
export interface AgentPlanStep {
  /** Unique step identifier. */
  id: string;
  /** Human-readable step title. */
  title: string;
  /** Optional step detail. */
  description?: string;
  /** Current step lifecycle status. */
  status: "pending" | "running" | "completed" | "failed";
}

/** Grounded source citation emitted during RAG or tool lookup. */
export interface AgentSourceReference {
  /** Unique source identifier. */
  id: string;
  /** 1-based inline citation index. */
  index: number;
  /** Human-readable document or page title. */
  title: string;
  /** Canonical link URL. */
  url: string;
  /** Optional hostname or origin label. */
  domain?: string;
  /** Optional short excerpt or snippet. */
  snippet?: string;
  /** Optional source badge (e.g., "DB", "WEB", "DOC"). */
  badge?: string;
}

/** Editable parameter descriptor for interactive HITL approval cards. */
export interface AgentEditableParam {
  key: string;
  label: string;
  type: "text" | "number" | "boolean";
  value: string | number | boolean;
  required?: boolean;
}

/** Real-time runtime activity item emitted during agent execution. */
export interface AgentActivityPayload {
  id: string;
  parentId?: string;
  title: string;
  description?: string;
  status: AgentExecutionStatus;
  tool?: string;
  agent?: string;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  summary?: string;
  retryCount?: number;
}

/** Discriminated union of every Server-Sent Event pushed during an agent run. */
export type AgentStreamEvent =
  | {
      type: typeof AgentStreamEventType.CONVERSATION;
      conversationId: string;
      seq?: number;
    }
  | { type: typeof AgentStreamEventType.TITLE; title: string; seq?: number }
  | { type: typeof AgentStreamEventType.RUN; runId: string; seq?: number }
  | {
      type: typeof AgentStreamEventType.RUN_STATUS;
      runId: string;
      status: AgentExecutionStatus;
      timestamp?: string;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.ACTIVITY;
      activity: AgentActivityPayload;
      seq?: number;
    }
  | { type: typeof AgentStreamEventType.MODE; mode: AgentMode; seq?: number }
  | {
      type: typeof AgentStreamEventType.LOG;
      level: AgentRunLogLevel;
      message: string;
      detail?: string;
      seq?: number;
    }
  | { type: typeof AgentStreamEventType.TOKEN; content: string; seq?: number }
  | {
      type: typeof AgentStreamEventType.REASONING;
      content: string;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.TOKEN_REPLACE;
      content: string;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.TOOL_CALL;
      tool: string;
      runId: string;
      callId?: string;
      category?: AgentToolCategory;
      description?: string;
      stepId?: string;
      startedAt?: string;
      args?: Record<string, unknown> | string;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.TOOL_RETRY;
      tool: string;
      callId?: string;
      attempt: number;
      reason?: string;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.TOOL_RESULT;
      tool: string;
      callId?: string;
      ok: boolean;
      summary?: string;
      label?: string;
      result?: string;
      error?: string;
      retryable?: boolean;
      completedAt?: string;
      durationMs?: number;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.PHASE;
      phase: ExecutionPhase;
      status: PhaseStatus;
      turn?: number;
      pendingAction?: boolean;
      toolCalls?: number;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.PLAN;
      title?: string;
      description?: string;
      steps: AgentPlanStep[];
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.SOURCES;
      items: AgentSourceReference[];
      seq?: number;
    }
  | { type: typeof AgentStreamEventType.CARD; card: AgentCard; seq?: number }
  | {
      type: typeof AgentStreamEventType.UI_CARD;
      rendererKey: string;
      data: Record<string, unknown>;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.CONFIRMATION_REQUIRED;
      actionId: string;
      tool: string;
      card: AgentCard;
      version?: number;
      reason?: string;
      expectedOutcome?: string;
      affectedResources?: string[];
      riskLevel?: AgentRiskLevel;
      editableParams?: AgentEditableParam[];
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.ACTION_UPDATED;
      actionId: string;
      tool: string;
      card: AgentCard;
      message?: string;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.ACTION_RESULT;
      actionId: string;
      ok: boolean;
      card?: AgentCard;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.CONTEXT_COMPACTION;
      beforeTokens: number;
      afterTokens: number;
      strategy?: string;
      timestamp?: string;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.SUGGESTIONS;
      items: string[];
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.USAGE;
      tokensIn: number;
      tokensOut: number;
      cachedTokens?: number;
      reasoningTokens?: number;
      totalTokens?: number;
      contextWindow?: number;
      contextUsedTokens?: number;
      ttftMs?: number;
      costUsd?: number;
      latencyMs?: number;
      modelId?: string;
      provider?: string;
      requestCount?: number;
      toolCallCount?: number;
      seq?: number;
    }
  | {
      type: typeof AgentStreamEventType.ERROR;
      error: string;
      code?: string;
      seq?: number;
    }
  | { type: typeof AgentStreamEventType.DONE; seq?: number };

/**
 * Serializes an {@link AgentStreamEvent} into a single SSE `data:` frame.
 *
 * @param event - Event payload to serialize.
 * @returns Formatted SSE frame terminated by `\n\n`.
 */
export function formatSseFrame(event: AgentStreamEvent): string {
  return `data: ${JSON.stringify(event)}\n\n`;
}
