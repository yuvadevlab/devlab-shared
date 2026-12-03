"use client";

import React from "react";
import { AgentExecutionStatus } from "@yuva-devlab/agent-protocol";
import {
  AgentChat,
  AgentChatLayout,
  AgentMessageRole,
  AgentStreamViewMode,
  type AgentChatThread,
} from "@yuva-devlab/agent-ui";
import {
  ComponentView,
  type ComponentVariant,
  type CssClassDefinition,
  type PropDefinition,
} from "@/components/component-view";

const DEMO_THREADS: AgentChatThread[] = [
  {
    id: "docs-thread-1",
    title: "Q3 Cash Runway Analysis",
    updatedAt: "2026-12-03T10:30:00.000Z",
    messages: [
      {
        id: "dm-1",
        role: AgentMessageRole.USER,
        content: "Summarize our Q3 cash runway and cloud infrastructure spend.",
        createdAt: "2026-12-03T10:30:00.000Z",
      },
      {
        id: "dm-2",
        role: AgentMessageRole.ASSISTANT,
        content:
          "### Q3 Runway Summary\n- **Runway:** 18.4 months at $42,100/mo net burn\n- **Cloud Spend:** $11,420 in October (+22% MoM)",
        reasoning:
          "Compared Q3 ledger totals and isolated month-over-month cloud infrastructure invoices.",
        reasoningDurationMs: 1120,
        runId: "docs-run-1",
        runStatus: AgentExecutionStatus.COMPLETED,
        activities: [
          {
            id: "d-act-1",
            title: "Query Q3 ledger totals",
            status: AgentExecutionStatus.COMPLETED,
          },
        ],
        toolCalls: [
          {
            id: "d-tc-1",
            name: "fetch_cash_runway",
            status: "success",
            durationMs: 245,
            args: { quarter: "Q3" },
            result: '{"runwayMonths":18.4,"netBurnUsd":42100}',
          },
        ],
        usage: {
          tokensIn: 920,
          tokensOut: 240,
          totalTokens: 1160,
          costUsd: 0.00095,
          latencyMs: 1240,
          ttftMs: 190,
          contextWindow: 128000,
          contextUsedTokens: 1160,
          modelId: "upstage/solar-mini4",
        },
        createdAt: "2026-12-03T10:30:02.000Z",
      },
    ],
  },
];

const GATEWAY_BASE_URL =
  process.env.NEXT_PUBLIC_STUDIO_GATEWAY_URL?.replace(/\/+$/, "") ?? "";

const DEMO_TRANSPORT = {
  streamUrl: `${GATEWAY_BASE_URL}/api/v1/gateway/runs/stream`,
  appSlug: "ui-docs-preview",
  profileSlug: "default-agent",
};

const VERBOSE_CODE = `import { AgentChat, AgentChatLayout, AgentStreamViewMode } from "@yuva-devlab/agent-ui";

export function TransparentAgentDemo() {
  return (
    <AgentChat
      transport={{ streamUrl: "/api/v1/gateway/runs/stream", appSlug: "my-app" }}
      layout={AgentChatLayout.EMBEDDED}
      showSidebar
      defaultSidebarOpen
      features={{
        streamViewMode: AgentStreamViewMode.VERBOSE,
        showLiveTokens: true,
        showFinalUsage: true,
        showCost: true,
        allowFullscreen: true,
      }}
    />
  );
}`;

const COMPACT_CODE = `import { AgentChat, AgentChatLayout, AgentStreamViewMode } from "@yuva-devlab/agent-ui";

export function CompactAgentDemo() {
  return (
    <AgentChat
      transport={{ streamUrl: "/api/v1/gateway/runs/stream", appSlug: "my-app" }}
      layout={AgentChatLayout.EMBEDDED}
      showSidebar
      defaultSidebarOpen={false}
      features={{
        streamViewMode: AgentStreamViewMode.COMPACT,
        showLiveTokens: true,
        showFinalUsage: false,
        showCost: false,
        allowFullscreen: true,
      }}
    />
  );
}`;

export default function AgentChatDocPage() {
  const variants: ComponentVariant[] = [
    {
      id: "verbose-transparent",
      title: "Transparent Workspace (Verbose Mode)",
      description:
        "Full execution transparency with collapsible history sidebar, fullscreen expand toggle, reasoning panel, tool cards, and per-turn token/cost telemetry.",
      preview: (
        <div className="dl-demo-frame dl-demo-frame--xl">
          <AgentChat
            transport={DEMO_TRANSPORT}
            initialThreads={DEMO_THREADS}
            layout={AgentChatLayout.EMBEDDED}
            showSidebar
            defaultSidebarOpen
            features={{
              streamViewMode: AgentStreamViewMode.VERBOSE,
              showLiveTokens: true,
              showFinalUsage: true,
              showCost: true,
              allowFullscreen: true,
            }}
          />
        </div>
      ),
      codeSnippet: VERBOSE_CODE,
    },
    {
      id: "compact-focus",
      title: "Compact Streaming & Collapsed History",
      description:
        "Minimal streaming presentation with collapsed conversation sidebar, live running tokens during generation, and hidden post-turn usage/cost strips.",
      preview: (
        <div className="dl-demo-frame dl-demo-frame--xl">
          <AgentChat
            transport={DEMO_TRANSPORT}
            initialThreads={DEMO_THREADS}
            layout={AgentChatLayout.EMBEDDED}
            showSidebar
            defaultSidebarOpen={false}
            features={{
              streamViewMode: AgentStreamViewMode.COMPACT,
              showLiveTokens: true,
              showFinalUsage: false,
              showCost: false,
              allowFullscreen: true,
            }}
          />
        </div>
      ),
      codeSnippet: COMPACT_CODE,
    },
  ];

  const propsList: PropDefinition[] = [
    {
      name: "transport",
      type: "AgentChatTransportConfig",
      default: "required",
      description:
        "Gateway streaming endpoints, appSlug, and auth header provider.",
    },
    {
      name: "layout",
      type: "AgentChatLayout",
      default: "AgentChatLayout.FULL",
      description: "Workspace layout mode: FULL, EMBEDDED, or DRAWER.",
    },
    {
      name: "defaultSidebarOpen",
      type: "boolean",
      default: "true",
      description:
        "Initial desktop conversation sidebar visibility when uncontrolled.",
    },
    {
      name: "fullscreen",
      type: "boolean",
      default: "undefined",
      description:
        "Controlled fullscreen focus mode expanding the workspace over the viewport.",
    },
    {
      name: "features",
      type: "AgentChatFeaturesConfig",
      default: "{}",
      description:
        "Granular flags for streamViewMode, showLiveTokens, showFinalUsage, showCost, showReasoning, showTimeline, showToolDetails, and allowFullscreen.",
    },
  ];

  const cssClasses: CssClassDefinition[] = [
    {
      name: ".dl-agent-chat",
      description: "Root workspace container with theme CSS tokens.",
    },
    {
      name: ".dl-agent-chat__sidebar",
      description: "Collapsible conversation history sidebar.",
    },
    {
      name: ".dl-agent-chat__header",
      description:
        "Workspace header with sidebar toggle, expand, and trace buttons.",
    },
    {
      name: ".dl-agent-chat__viewport",
      description: "Scrollable message stream with auto-scroll.",
    },
  ];

  return (
    <ComponentView
      title="Agent Chat"
      description="Reusable, theme-adaptive agentic chat workspace with collapsible history sidebar, zero-unmount fullscreen focus mode, and configurable streaming telemetry."
      variants={variants}
      propsList={propsList}
      cssClasses={cssClasses}
    />
  );
}
