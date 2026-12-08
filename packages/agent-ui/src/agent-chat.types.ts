/**
 * @file packages/agent-ui/src/agent-chat.types.ts
 * @description Public component and renderer contracts for the AgentChat workspace.
 * @module @yuva-devlab/agent-ui/agent-chat-types
 */

import type { CSSProperties, ReactNode } from "react";
import type { AgentChatCopy } from "./constants";
import type { AgentMentionItem, AgentSlashCommand } from "./composer-commands";
import type {
  AgentChatLayout,
  AgentChatSlot,
  AgentFeedbackRating,
} from "./enums";
import type {
  AgentChatFeaturesConfig,
  AgentChatMessageItem,
  AgentChatThread,
  AgentChatTransportConfig,
  AgentConfirmationState,
  AgentModelOption,
  AgentStarterPrompt,
  AgentToolCallState,
} from "./types";
import type { AgentThreadAdapter } from "./types.persistence";

/** Custom slots and domain-card renderers injected by consumer applications. */
export interface AgentChatRenderers {
  /** Renders a custom representation for a tool call. */
  toolRenderers?: Record<string, (tool: AgentToolCallState) => ReactNode>;
  /** Renders a custom representation for an agent card. */
  cardRenderers?: Record<
    string,
    (card: import("@yuva-devlab/agent-protocol").AgentCard) => ReactNode
  >;
  /** Renders a custom confirmation and receives its approve/reject callback. */
  renderConfirmation?: (
    confirmation: AgentConfirmationState,
    onResolve: (
      actionId: string,
      approved: boolean,
      editedParams?: Record<string, string | number | boolean>,
    ) => void,
  ) => ReactNode;
  /** Renders an empty state and receives the prompt selection callback. */
  renderEmptyState?: (onSelectPrompt: (prompt: string) => void) => ReactNode;
  /** Renders header actions and optionally receives AgentChat's prompt-sending function. */
  renderHeaderActions?: (
    sendMessage?: (prompt: string) => Promise<void>,
  ) => ReactNode;
  /** Renders content in the chat sidebar header. */
  renderSidebarHeader?: () => ReactNode;
  /** Renders a custom footer for a message. */
  renderMessageFooter?: (message: AgentChatMessageItem) => ReactNode;
  /** Renders content below the chat composer. */
  renderComposerFooter?: () => ReactNode;
}

/** Props accepted by the top-level AgentChat component. */
export interface AgentChatProps {
  /** Gateway transport configuration for chat and action operations. */
  transport: AgentChatTransportConfig;
  /** Optional adapter for loading and persisting conversation threads. */
  threadAdapter?: AgentThreadAdapter;
  /** Optional initial conversation list. */
  initialThreads?: AgentChatThread[];
  /** Optional initial conversation messages. */
  initialMessages?: AgentChatMessageItem[];
  /** Layout preset for the chat workspace. */
  layout?: AgentChatLayout;
  /** Whether to show the conversation sidebar. */
  showSidebar?: boolean;
  /** Initial desktop sidebar state when uncontrolled. */
  defaultSidebarOpen?: boolean;
  /** Controlled desktop sidebar state. */
  sidebarOpen?: boolean;
  /** Callback fired when the desktop sidebar state changes. */
  onSidebarOpenChange?: (open: boolean) => void;
  /** Controlled fullscreen state. */
  fullscreen?: boolean;
  /** Callback fired when fullscreen state changes. */
  onFullscreenChange?: (open: boolean) => void;
  /** Whether to show the trace inspector. */
  showTraceInspector?: boolean;
  /** Optional granular feature visibility settings. */
  features?: AgentChatFeaturesConfig;
  /** Suggested prompts shown in the empty conversation state. */
  starterPrompts?: AgentStarterPrompt[];
  /** Optional model choices shown in the composer. */
  models?: AgentModelOption[];
  /** Initially selected model identifier. */
  defaultModelId?: string;
  /** Additional slash commands available in the composer. */
  slashCommands?: AgentSlashCommand[];
  /** Additional mention choices available in the composer. */
  mentions?: AgentMentionItem[];
  /** Partial copy overrides for the chat interface. */
  copy?: Partial<AgentChatCopy>;
  /** CSS class overrides for named chat slots. */
  classNames?: Partial<Record<AgentChatSlot, string>>;
  /** Inline style overrides for the chat root. */
  style?: CSSProperties;
  /** Optional custom renderers for chat content. */
  renderers?: AgentChatRenderers;
  /** Callback fired when an execution phase changes. */
  onPhaseChange?: (
    phase: import("@yuva-devlab/agent-protocol").ExecutionPhase,
    status: import("@yuva-devlab/agent-protocol").PhaseStatus,
  ) => void;
  /** Callback fired when the stream status changes. */
  onStatusChange?: (status: import("./enums").AgentStreamStatus) => void;
  /** Callback fired when a user submits message feedback. */
  onFeedback?: (
    message: AgentChatMessageItem,
    rating: AgentFeedbackRating,
  ) => Promise<void> | void;
}
