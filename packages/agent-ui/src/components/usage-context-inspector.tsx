/**
 * @file packages/agent-ui/src/components/usage-context-inspector.tsx
 * @description Per-message token/latency telemetry and cumulative conversation + context window inspector.
 * @module @yuva-devlab/agent-ui/components
 */

import { useState } from "react";
import { ChevronDown, ChevronRight, Cpu } from "lucide-react";
import type { AgentChatCopy } from "../constants";
import type { AgentChatMessageItem, AgentTurnUsage } from "../types";

export interface TurnUsageStripProps {
  usage: AgentTurnUsage;
  showCost?: boolean;
}

/** Compact per-message usage telemetry strip driven strictly by real provider metrics. */
export function TurnUsageStrip({
  usage,
  showCost = true,
}: TurnUsageStripProps) {
  const total = usage.totalTokens ?? usage.tokensIn + usage.tokensOut;
  return (
    <div className="dl-agent-chat__usage">
      <span>{total} tok</span>
      {usage.cachedTokens !== undefined && usage.cachedTokens > 0 && (
        <span>{usage.cachedTokens} cached</span>
      )}
      {usage.reasoningTokens !== undefined && usage.reasoningTokens > 0 && (
        <span>{usage.reasoningTokens} reasoning</span>
      )}
      {showCost && usage.costUsd !== undefined && (
        <span>${usage.costUsd.toFixed(5)}</span>
      )}
      {usage.ttftMs !== undefined && <span>TTFT {usage.ttftMs}ms</span>}
      {usage.latencyMs !== undefined && <span>{usage.latencyMs}ms</span>}
      {usage.modelId && <span>{usage.modelId}</span>}
    </div>
  );
}

export interface ConversationContextInspectorProps {
  messages: AgentChatMessageItem[];
  showUsage?: boolean;
  showCost?: boolean;
  showContextInspector?: boolean;
  copy: AgentChatCopy;
}

/** Expandable conversation cumulative usage and current model context window occupancy bar. */
export function ConversationContextInspector({
  messages,
  showUsage = true,
  showCost = true,
  showContextInspector = true,
  copy,
}: ConversationContextInspectorProps) {
  const [open, setOpen] = useState(false);

  const assistantTurns = messages.filter((m) => Boolean(m.usage));
  if (assistantTurns.length === 0 || (!showUsage && !showContextInspector))
    return null;

  const totals = assistantTurns.reduce(
    (acc, m) => {
      const u = m.usage!;
      return {
        tokensIn: acc.tokensIn + u.tokensIn,
        tokensOut: acc.tokensOut + u.tokensOut,
        cachedTokens: acc.cachedTokens + (u.cachedTokens ?? 0),
        reasoningTokens: acc.reasoningTokens + (u.reasoningTokens ?? 0),
        costUsd: acc.costUsd + (u.costUsd ?? 0),
        latencyMs: acc.latencyMs + (u.latencyMs ?? 0),
        toolCalls: acc.toolCalls + (m.toolCalls?.length ?? 0),
      };
    },
    {
      tokensIn: 0,
      tokensOut: 0,
      cachedTokens: 0,
      reasoningTokens: 0,
      costUsd: 0,
      latencyMs: 0,
      toolCalls: 0,
    },
  );

  const latestUsage = assistantTurns[assistantTurns.length - 1]?.usage;
  const contextWindow = latestUsage?.contextWindow;
  const contextUsed = latestUsage?.contextUsedTokens;
  const contextPct =
    contextWindow && contextUsed !== undefined
      ? Math.min(100, Math.round((contextUsed / contextWindow) * 100))
      : undefined;

  return (
    <div className="dl-agent-context-bar">
      <button
        type="button"
        className="dl-agent-context-bar__toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="dl-agent-context-bar__left">
          {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          <Cpu size={13} />
          <span>{totals.tokensIn + totals.tokensOut} tok</span>
          {showCost && totals.costUsd > 0 && (
            <span>· ${totals.costUsd.toFixed(5)}</span>
          )}
        </span>
        {showContextInspector && contextPct !== undefined && (
          <span className="dl-agent-context-bar__pct">
            {contextPct}% ctx ({contextUsed}/{contextWindow})
          </span>
        )}
      </button>

      {open && (
        <div className="dl-agent-context-bar__panel">
          {showUsage && (
            <div className="dl-agent-context-bar__section">
              <strong>{copy.cumulativeTokensLabel}</strong>
              <div className="dl-agent-context-bar__grid">
                <span>Input: {totals.tokensIn}</span>
                <span>Output: {totals.tokensOut}</span>
                {totals.cachedTokens > 0 && (
                  <span>Cached: {totals.cachedTokens}</span>
                )}
                {totals.reasoningTokens > 0 && (
                  <span>Reasoning: {totals.reasoningTokens}</span>
                )}
                <span>Requests: {assistantTurns.length}</span>
                <span>Tools: {totals.toolCalls}</span>
                <span>Duration: {totals.latencyMs}ms</span>
                {showCost && totals.costUsd > 0 && (
                  <span>Cost: ${totals.costUsd.toFixed(5)}</span>
                )}
              </div>
            </div>
          )}

          {showContextInspector &&
            contextWindow !== undefined &&
            contextUsed !== undefined && (
              <div className="dl-agent-context-bar__section">
                <strong>{copy.contextOccupancyLabel}</strong>
                <div className="dl-agent-context-bar__meter">
                  <div
                    className="dl-agent-context-bar__fill"
                    style={{ width: `${contextPct ?? 0}%` }}
                  />
                </div>
                <div className="dl-agent-context-bar__grid">
                  <span>Used: {contextUsed}</span>
                  <span>Capacity: {contextWindow}</span>
                  <span>
                    Remaining: {Math.max(0, contextWindow - contextUsed)}
                  </span>
                </div>
              </div>
            )}
        </div>
      )}
    </div>
  );
}
