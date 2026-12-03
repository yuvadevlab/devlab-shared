/**
 * @file packages/agent-ui/src/constants.ts
 * @description Centralized UI copy dictionary and execution defaults for AgentChat.
 * @module @yuva-devlab/agent-ui/constants
 */

/** User-facing UI copy contract for {@link AgentChat}, overridable per consumer app. */
export interface AgentChatCopy {
  newThread: string;
  searchThreadsPlaceholder: string;
  noThreads: string;
  untitledThread: string;
  defaultTitle: string;
  emptyTitle: string;
  emptyDescription: string;
  composerPlaceholder: string;
  thinkingLabel: string;
  thoughtProcessLabel: string;
  planTitle: string;
  timelineTitle: string;
  compactModeLabel: string;
  expandedModeLabel: string;
  retryStepLabel: string;
  sourcesLabel: string;
  approveLabel: string;
  approveWithEditsLabel: string;
  rejectLabel: string;
  approvedLabel: string;
  rejectedLabel: string;
  editParamsLabel: string;
  reasonLabel: string;
  expectedOutcomeLabel: string;
  affectedLabel: string;
  riskLabel: string;
  traceToggleLabel: string;
  traceTitle: string;
  traceEmpty: string;
  copyDiagnosticsLabel: string;
  usageTitle: string;
  contextTitle: string;
  cumulativeTokensLabel: string;
  contextOccupancyLabel: string;
  compactionNoticeLabel: string;
  pauseLabel: string;
  resumeLabel: string;
  redirectPlaceholder: string;
  redirectSendLabel: string;
  scrollToBottomLabel: string;
  streamErrorFallback: string;
  retryLabel: string;
  toggleSidebarLabel: string;
  expandLabel: string;
  collapseLabel: string;
}

/** Default English copy catalog for {@link AgentChat}. */
export const DEFAULT_AGENT_CHAT_COPY: AgentChatCopy = {
  newThread: "New conversation",
  searchThreadsPlaceholder: "Search conversations...",
  noThreads: "No conversations yet",
  untitledThread: "New conversation",
  defaultTitle: "AI Workspace",
  emptyTitle: "Transparent AI Workspace",
  emptyDescription:
    "Ask anything. Inspect live reasoning, execution plans, tool calls, grounded sources, and token telemetry in real time.",
  composerPlaceholder: "Ask a question or describe a task...",
  thinkingLabel: "Thinking...",
  thoughtProcessLabel: "Reasoning process",
  planTitle: "Execution Plan",
  timelineTitle: "Execution Timeline",
  compactModeLabel: "Compact",
  expandedModeLabel: "Expanded",
  retryStepLabel: "Retry step",
  sourcesLabel: "Grounded Sources",
  approveLabel: "Approve & Execute",
  approveWithEditsLabel: "Save & Approve",
  rejectLabel: "Reject",
  approvedLabel: "Approved",
  rejectedLabel: "Rejected",
  editParamsLabel: "Edit parameters",
  reasonLabel: "Reason",
  expectedOutcomeLabel: "Expected outcome",
  affectedLabel: "Affected resources",
  riskLabel: "Risk",
  traceToggleLabel: "Trace",
  traceTitle: "Execution Trace",
  traceEmpty:
    "Run logs and phase transitions will appear here during execution.",
  copyDiagnosticsLabel: "Copy diagnostics JSON",
  usageTitle: "Token & Performance Usage",
  contextTitle: "Context Window",
  cumulativeTokensLabel: "Conversation cumulative usage",
  contextOccupancyLabel: "Current model context occupancy",
  compactionNoticeLabel: "Context compacted",
  pauseLabel: "Pause",
  resumeLabel: "Resume",
  redirectPlaceholder: "Redirect agent with new instructions...",
  redirectSendLabel: "Redirect",
  scrollToBottomLabel: "Jump to latest",
  streamErrorFallback: "Unable to complete the request. Please try again.",
  retryLabel: "Retry",
  toggleSidebarLabel: "Toggle conversation history",
  expandLabel: "Expand to full screen",
  collapseLabel: "Exit full screen",
};

/** Behavioral constants for {@link AgentChat}. */
export const AGENT_CHAT_DEFAULTS = {
  MAX_ATTACHMENTS: 5,
  AUTO_SCROLL_THRESHOLD_PX: 96,
  TEXTAREA_PLACEHOLDER_DELAY_MS: 0,
} as const;
