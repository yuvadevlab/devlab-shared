/**
 * @file packages/agent-ui/src/types.ts
 * @description Public TypeScript contracts for AgentChat transport, state, renderers, and component props.
 * @module @yuva-devlab/agent-ui/types
 */

import type { CSSProperties, ReactNode } from "react";
import type {
  AgentActivityPayload,
  AgentCard,
  AgentEditableParam,
  AgentExecutionStatus,
  AgentPlanStep,
  AgentRiskLevel,
  AgentSourceReference,
  AgentToolCategory,
  ExecutionPhase,
  PhaseStatus,
} from "@yuva-devlab/agent-protocol";
import type { PromptInputAttachmentItem } from "@yuva-devlab/ui";
import type { AgentChatCopy } from "./constants";
import type {
  AgentApprovalState,
  AgentChatLayout,
  AgentChatSlot,
  AgentFeedbackRating,
  AgentMessageRole,
  AgentStreamStatus,
  AgentStreamViewMode,
} from "./enums";

/** Execution status of a single tool call inside an assistant turn. */
export interface AgentToolCallState {
  id: string;
  name: string;
  status: "running" | "success" | "error";
  category?: AgentToolCategory;
  description?: string;
  stepId?: string;
  startedAt?: string;
  completedAt?: string;
  args?: Record<string, unknown> | string;
  result?: string;
  errorText?: string;
  durationMs?: number;
  retryable?: boolean;
  retryCount?: number;
}

/** Human-in-the-loop confirmation request attached to an assistant turn. */
export interface AgentConfirmationState {
  actionId: string;
  tool: string;
  card: AgentCard;
  state: AgentApprovalState;
  version?: number;
  reason?: string;
  expectedOutcome?: string;
  affectedResources?: string[];
  riskLevel?: AgentRiskLevel;
  editableParams?: AgentEditableParam[];
  message?: string;
}

/** Token, latency, context, and cost telemetry for a turn. */
export interface AgentTurnUsage {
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
}

/** Context compaction event recorded during long conversations. */
export interface AgentCompactionEvent {
  beforeTokens: number;
  afterTokens: number;
  strategy?: string;
  timestamp?: string;
}

/** Single structured execution log entry shown in the Trace inspector. */
export interface AgentTraceLogItem {
  id: string;
  level: string;
  message: string;
  detail?: string;
  timestamp: string;
}

/** Single chat message turn with full transparent agent metadata. */
export interface AgentChatMessageItem {
  id: string;
  role: AgentMessageRole;
  content: string;
  runId?: string;
  runStatus?: AgentExecutionStatus;
  reasoning?: string;
  isReasoningStreaming?: boolean;
  reasoningDurationMs?: number;
  plan?: {
    title?: string;
    description?: string;
    steps: AgentPlanStep[];
  };
  activities?: AgentActivityPayload[];
  toolCalls?: AgentToolCallState[];
  confirmations?: AgentConfirmationState[];
  sources?: AgentSourceReference[];
  cards?: AgentCard[];
  compactions?: AgentCompactionEvent[];
  usage?: AgentTurnUsage;
  feedback?: AgentFeedbackRating | null;
  attachments?: PromptInputAttachmentItem[];
  createdAt: string;
}

/** Conversation thread summary. */
export interface AgentChatThread {
  id: string;
  title: string;
  updatedAt: string;
  activeRunId?: string;
  runStatus?: AgentExecutionStatus;
  messages?: AgentChatMessageItem[];
}

/** Selectable model or agent profile option displayed in the composer. */
export interface AgentModelOption {
  id: string;
  label: string;
  provider?: string;
  description?: string;
  contextWindow?: number;
}

/** Granular feature visibility and capability flags for {@link AgentChat}. */
export interface AgentChatFeaturesConfig {
  /** Streaming presentation mode: full transparent details vs ChatGPT-style compact thinking. */
  streamViewMode?: AgentStreamViewMode;
  /** Show or hide the collapsible reasoning/thinking block. */
  showReasoning?: boolean;
  showTimeline?: boolean;
  timelineDefaultExpanded?: boolean;
  showToolDetails?: boolean;
  /** Master toggle for usage/token telemetry (defaults to true). */
  showUsage?: boolean;
  /** Show live streaming progress/token indicator while a turn is actively running. */
  showLiveTokens?: boolean;
  /** Show per-message token/latency strip after the turn completes (falls back to `showUsage`). */
  showFinalUsage?: boolean;
  /** Show USD cost inside per-turn and cumulative usage displays (defaults to true). */
  showCost?: boolean;
  showContextInspector?: boolean;
  showFollowUps?: boolean;
  allowParamEdit?: boolean;
  allowBackgroundRecovery?: boolean;
  showDiagnostics?: boolean;
  /** Allow toggling fullscreen focus mode from the chat header (defaults to true). */
  allowFullscreen?: boolean;
  /** Show like/dislike feedback buttons on completed assistant turns when `onFeedback` is provided (defaults to true). */
  showFeedback?: boolean;
}

/** Explicit transport configuration supplied by the consumer app. */
export interface AgentChatTransportConfig {
  streamUrl: string;
  confirmUrl?: string;
  reconnectUrl?: (runId: string, afterSeq: number) => string;
  pauseUrl?: (runId: string) => string;
  resumeUrl?: (runId: string) => string;
  cancelUrl?: (runId: string) => string;
  redirectUrl?: (runId: string) => string;
  retryStepUrl?: (runId: string, callId: string) => string;
  onConfirmAction?: (
    actionId: string,
    approved: boolean,
    editedParams?: Record<string, string | number | boolean>,
  ) => Promise<void>;
  appSlug: string;
  profileSlug?: string;
  headers?:
    | Record<string, string>
    | (() => Record<string, string> | Promise<Record<string, string>>);
  buildBody?: (input: {
    prompt: string;
    messages: Array<{ role: string; content: string }>;
    threadId?: string;
    modelId?: string;
    attachments: PromptInputAttachmentItem[];
  }) => Record<string, unknown>;
}

import type { AgentMentionItem, AgentSlashCommand } from "./composer-commands";

export type { AgentMentionItem, AgentSlashCommand };

/** Persisted telemetry/context metadata attached to a saved thread message. */
export interface AgentPersistedMessageMetadata {
  usage?: AgentTurnUsage;
  compactions?: AgentCompactionEvent[];
}

/** Optional persistence adapter if the consumer stores threads externally. */
export interface AgentThreadAdapter {
  listThreads?: () => Promise<AgentChatThread[]>;
  loadThread?: (threadId: string) => Promise<AgentChatMessageItem[]>;
  createThread?: (title: string) => Promise<AgentChatThread>;
  saveMessage?: (
    threadId: string,
    message: {
      role: AgentMessageRole;
      content: string;
      metadata?: AgentPersistedMessageMetadata;
    },
  ) => Promise<void>;
  deleteThread?: (threadId: string) => Promise<void>;
}

/** Custom slot and domain card renderers injected by consumer apps. */
export interface AgentChatRenderers {
  toolRenderers?: Record<string, (tool: AgentToolCallState) => ReactNode>;
  cardRenderers?: Record<string, (card: AgentCard) => ReactNode>;
  renderConfirmation?: (
    confirmation: AgentConfirmationState,
    onResolve: (
      actionId: string,
      approved: boolean,
      editedParams?: Record<string, string | number | boolean>,
    ) => void,
  ) => ReactNode;
  renderEmptyState?: (onSelectPrompt: (prompt: string) => void) => ReactNode;
  renderHeaderActions?: () => ReactNode;
  renderSidebarHeader?: () => ReactNode;
  renderMessageFooter?: (message: AgentChatMessageItem) => ReactNode;
  renderComposerFooter?: () => ReactNode;
}

/** Options accepted by {@link useAgentChat}. */
export interface UseAgentChatOptions {
  transport: AgentChatTransportConfig;
  threadAdapter?: AgentThreadAdapter;
  initialThreads?: AgentChatThread[];
  initialMessages?: AgentChatMessageItem[];
  defaultModelId?: string;
  onPhaseChange?: (phase: ExecutionPhase, status: PhaseStatus) => void;
  onStatusChange?: (status: AgentStreamStatus) => void;
  /** Callback fired when the user submits thumbs-up or thumbs-down feedback on an assistant message. */
  onFeedback?: (
    message: AgentChatMessageItem,
    rating: AgentFeedbackRating,
  ) => Promise<void> | void;
}

/** Dynamic or static starter prompt item. */
export type AgentStarterPrompt =
  string | { label: string; prompt: string; icon?: string };

/** Top-level props for {@link AgentChat}. */
export interface AgentChatProps {
  transport: AgentChatTransportConfig;
  threadAdapter?: AgentThreadAdapter;
  initialThreads?: AgentChatThread[];
  initialMessages?: AgentChatMessageItem[];
  layout?: AgentChatLayout;
  showSidebar?: boolean;
  /** Initial desktop sidebar open state when uncontrolled (defaults to true). */
  defaultSidebarOpen?: boolean;
  /** Controlled desktop sidebar open state. */
  sidebarOpen?: boolean;
  /** Callback fired when the sidebar open state changes. */
  onSidebarOpenChange?: (open: boolean) => void;
  /** Controlled fullscreen focus mode state. */
  fullscreen?: boolean;
  /** Callback fired when fullscreen focus mode toggles. */
  onFullscreenChange?: (open: boolean) => void;
  showTraceInspector?: boolean;
  features?: AgentChatFeaturesConfig;
  starterPrompts?: AgentStarterPrompt[];
  models?: AgentModelOption[];
  defaultModelId?: string;
  slashCommands?: AgentSlashCommand[];
  mentions?: AgentMentionItem[];
  copy?: Partial<AgentChatCopy>;
  classNames?: Partial<Record<AgentChatSlot, string>>;
  style?: CSSProperties;
  renderers?: AgentChatRenderers;
  onPhaseChange?: (phase: ExecutionPhase, status: PhaseStatus) => void;
  onStatusChange?: (status: AgentStreamStatus) => void;
  /** Callback fired when the user submits thumbs-up or thumbs-down feedback on an assistant message. */
  onFeedback?: (
    message: AgentChatMessageItem,
    rating: AgentFeedbackRating,
  ) => Promise<void> | void;
}
