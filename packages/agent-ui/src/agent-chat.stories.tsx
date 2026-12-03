import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  AgentCardType,
  AgentExecutionStatus,
  AgentRiskLevel,
} from "@yuva-devlab/agent-protocol";
import { AgentChat } from "./components/agent-chat";
import {
  AgentApprovalState,
  AgentChatLayout,
  AgentMessageRole,
  AgentStreamViewMode,
} from "./enums";
import type { AgentChatThread } from "./types";

const DEMO_THREADS: AgentChatThread[] = [
  {
    id: "thread-q3",
    title: "Q3 Cash Runway & Burn Analysis",
    updatedAt: "2026-12-03T10:30:00.000Z",
    messages: [
      {
        id: "m1",
        role: AgentMessageRole.USER,
        content:
          "Analyze our Q3 cash runway and flag any anomalous vendor spend.",
        createdAt: "2026-12-03T10:30:00.000Z",
      },
      {
        id: "m2",
        role: AgentMessageRole.ASSISTANT,
        content:
          "### Q3 Runway Summary\n- **Current runway:** 18.4 months at $42,100/mo net burn\n- **Anomaly flagged:** Cloud GPU cluster spend rose **+38%** in October ($11,420).\n\nWould you like me to propose a budget cap adjustment?",
        reasoning:
          "Fetched Q3 ledger totals, compared month-over-month cloud infrastructure invoices, and computed net burn.",
        reasoningDurationMs: 1420,
        runId: "run-demo-1",
        runStatus: AgentExecutionStatus.COMPLETED,
        activities: [
          {
            id: "act-1",
            title: "Query Q3 ledger & cash balances",
            status: AgentExecutionStatus.COMPLETED,
          },
          {
            id: "act-2",
            title: "Synthesize variance report",
            status: AgentExecutionStatus.COMPLETED,
          },
        ],
        toolCalls: [
          {
            id: "tc-1",
            name: "fetch_cash_runway",
            status: "success",
            durationMs: 312,
            args: { quarter: "Q3", currency: "USD" },
            result: '{"runwayMonths":18.4,"netBurnUsd":42100}',
          },
        ],
        confirmations: [
          {
            actionId: "act-cap-1",
            tool: "update_budget_limit",
            state: AgentApprovalState.REQUESTED,
            riskLevel: AgentRiskLevel.MEDIUM,
            reason:
              "Cap monthly Cloud GPU spend at $9,000 to preserve 18+ month runway.",
            expectedOutcome: "Alert triggers at 85% utilization.",
            card: {
              type: AgentCardType.CONFIRMATION,
              title: "Adjust Cloud GPU Budget",
              rows: [
                ["Category", "Cloud Infrastructure"],
                ["Proposed Limit", "$9,000 / mo"],
              ],
            },
          },
        ],
        usage: {
          tokensIn: 1240,
          tokensOut: 386,
          totalTokens: 1626,
          costUsd: 0.00142,
          latencyMs: 1890,
          ttftMs: 240,
          contextWindow: 128000,
          contextUsedTokens: 1626,
          modelId: "upstage/solar-mini4",
        },
        createdAt: "2026-12-03T10:30:02.000Z",
      },
    ],
  },
];

const DEMO_TRANSPORT = {
  streamUrl: "/api/v1/gateway/runs/stream",
  appSlug: "ui-storybook-demo",
  profileSlug: "default-agent",
};

const meta: Meta<typeof AgentChat> = {
  title: "AI Elements/AgentChat",
  component: AgentChat,
};

export default meta;
type Story = StoryObj<typeof AgentChat>;

export const VerboseTransparent: Story = {
  render: () => (
    <div className="dl-story-w-xl">
      <AgentChat
        transport={DEMO_TRANSPORT}
        initialThreads={DEMO_THREADS}
        layout={AgentChatLayout.EMBEDDED}
        showSidebar
        defaultSidebarOpen
        features={{
          streamViewMode: AgentStreamViewMode.VERBOSE,
          showReasoning: true,
          showTimeline: true,
          showToolDetails: true,
          showLiveTokens: true,
          showFinalUsage: true,
          showCost: true,
          showContextInspector: true,
          allowFullscreen: true,
        }}
      />
    </div>
  ),
};

export const CompactStreamMode: Story = {
  render: () => (
    <div className="dl-story-w-xl">
      <AgentChat
        transport={DEMO_TRANSPORT}
        initialThreads={DEMO_THREADS}
        layout={AgentChatLayout.EMBEDDED}
        showSidebar
        defaultSidebarOpen={false}
        features={{
          streamViewMode: AgentStreamViewMode.COMPACT,
          showReasoning: false,
          showTimeline: false,
          showToolDetails: false,
          showLiveTokens: true,
          showFinalUsage: false,
          showCost: false,
          showContextInspector: false,
          allowFullscreen: true,
        }}
      />
    </div>
  ),
};

export const LiveTokensOnly: Story = {
  render: () => (
    <div className="dl-story-w-xl">
      <AgentChat
        transport={DEMO_TRANSPORT}
        initialThreads={DEMO_THREADS}
        layout={AgentChatLayout.EMBEDDED}
        showSidebar
        defaultSidebarOpen
        features={{
          streamViewMode: AgentStreamViewMode.VERBOSE,
          showReasoning: true,
          showLiveTokens: true,
          showFinalUsage: false,
          showCost: false,
          showContextInspector: false,
          allowFullscreen: true,
        }}
      />
    </div>
  ),
};
