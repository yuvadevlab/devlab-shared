/**
 * @file packages/agent-ui/src/components/agent-chat-turn-details.tsx
 * @description Transparent execution blocks for reasoning, 8-state timeline, tool cards, HITL approvals, sources, cards, and usage.
 * @module @yuva-devlab/agent-ui/components
 */

import {
  Badge,
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
  Shimmer,
  SourceCard,
  Sources,
  SourcesContent,
  SourcesTrigger,
} from "@yuva-devlab/ui";
import type { AgentChatCopy } from "../constants";
import { AgentStreamViewMode } from "../enums";
import { formatCompactTokens, formatExactTokens } from "../formatters";
import type {
  AgentChatFeaturesConfig,
  AgentChatMessageItem,
  AgentChatRenderers,
} from "../types";
import { ApprovalCard } from "./approval-card";
import { ExecutionTimeline } from "./execution-timeline";
import { MetricWithTooltip } from "./metric-tooltip";
import { ToolExecutionCard } from "./tool-execution-card";
import { TurnUsageStrip } from "./usage-context-inspector";

export interface AgentChatTurnDetailsProps {
  message: AgentChatMessageItem;
  isStreamingTurn?: boolean;
  copy: AgentChatCopy;
  features?: AgentChatFeaturesConfig;
  renderers?: AgentChatRenderers;
  onResolveConfirmation: (
    actionId: string,
    approved: boolean,
    editedParams?: Record<string, string | number | boolean>,
  ) => void;
  onRetryStep?: (runId: string, stepId: string) => void;
}

/** Renders configurable agentic execution metadata for an assistant message turn. */
export function AgentChatTurnDetails({
  message,
  isStreamingTurn = false,
  copy,
  features,
  renderers,
  onResolveConfirmation,
  onRetryStep,
}: AgentChatTurnDetailsProps) {
  const isCompact = features?.streamViewMode === AgentStreamViewMode.COMPACT;
  const showReasoning = features?.showReasoning ?? !isCompact;
  const showTimeline = features?.showTimeline ?? !isCompact;
  const showToolDetails = features?.showToolDetails ?? !isCompact;
  const showLiveTokens = features?.showLiveTokens ?? true;
  const showFinalUsage =
    features?.showFinalUsage ?? features?.showUsage ?? true;
  const showCost = features?.showCost ?? true;
  const allowParamEdit = features?.allowParamEdit ?? true;

  const liveCharCount =
    message.content.length + (message.reasoning?.length ?? 0);
  const liveTokenCount =
    message.usage?.totalTokens ??
    (liveCharCount > 0 ? Math.max(1, Math.round(liveCharCount / 4)) : 0);
  const latestActivity =
    message.activities?.[message.activities.length - 1]?.title ??
    copy.thinkingLabel;

  return (
    <div className="dl-agent-chat__turn-details">
      {isStreamingTurn && isCompact && (
        <div className="dl-agent-chat__compact-thinking">
          <Shimmer className="dl-agent-chat__shimmer">{latestActivity}</Shimmer>
          {showLiveTokens && liveTokenCount > 0 && (
            <MetricWithTooltip
              className="dl-agent-chat__live-tokens"
              tooltip={`~${formatExactTokens(liveTokenCount)}`}
            >
              ~{formatCompactTokens(liveTokenCount)} tok
            </MetricWithTooltip>
          )}
        </div>
      )}

      {showReasoning && message.reasoning && (
        <Reasoning
          isStreaming={isStreamingTurn && Boolean(message.isReasoningStreaming)}
          durationMs={message.reasoningDurationMs}
          defaultOpen={false}
          autoCollapse={true}
        >
          <ReasoningTrigger
            label={
              message.isReasoningStreaming
                ? copy.thinkingLabel
                : copy.thoughtProcessLabel
            }
          />
          <ReasoningContent>{message.reasoning}</ReasoningContent>
        </Reasoning>
      )}

      {showTimeline && (
        <ExecutionTimeline
          activities={message.activities}
          plan={message.plan}
          defaultExpanded={features?.timelineDefaultExpanded}
          isStreaming={isStreamingTurn}
          copy={copy}
          onRetryStep={
            message.runId && onRetryStep
              ? (stepId) => onRetryStep(message.runId!, stepId)
              : undefined
          }
        />
      )}

      {showToolDetails &&
        message.toolCalls?.map((tool) => {
          const customTool = renderers?.toolRenderers?.[tool.name];
          if (customTool) return <div key={tool.id}>{customTool(tool)}</div>;
          return (
            <ToolExecutionCard
              key={tool.id}
              tool={tool}
              copy={copy}
              onRetry={
                message.runId && onRetryStep
                  ? (callId) => onRetryStep(message.runId!, callId)
                  : undefined
              }
            />
          );
        })}

      {message.confirmations?.map((conf) =>
        renderers?.renderConfirmation ? (
          <div key={conf.actionId}>
            {renderers.renderConfirmation(conf, onResolveConfirmation)}
          </div>
        ) : (
          <ApprovalCard
            key={conf.actionId}
            confirmation={conf}
            allowParamEdit={allowParamEdit}
            copy={copy}
            onResolve={onResolveConfirmation}
          />
        ),
      )}

      {message.cards?.map((card, index) => {
        const customCard = card.rendererKey
          ? renderers?.cardRenderers?.[card.rendererKey]
          : undefined;
        if (customCard)
          return <div key={`${card.title}-${index}`}>{customCard(card)}</div>;
        return (
          <div key={`${card.title}-${index}`} className="dl-agent-chat__card">
            <div className="dl-agent-chat__card-title">{card.title}</div>
            {card.rows && (
              <dl className="dl-agent-chat__card-rows">
                {card.rows.map(([label, value]) => (
                  <div key={label} className="dl-agent-chat__card-row">
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        );
      })}

      {message.compactions?.map((comp, idx) => (
        <div
          key={`${comp.timestamp ?? idx}`}
          className="dl-agent-chat__compaction"
        >
          <Badge variant="outline">{copy.compactionNoticeLabel}</Badge>
          <span>
            {formatCompactTokens(comp.beforeTokens)} →{" "}
            {formatCompactTokens(comp.afterTokens)} tok
          </span>
        </div>
      ))}

      {message.sources && message.sources.length > 0 && (
        <Sources sources={message.sources} title={copy.sourcesLabel}>
          <SourcesTrigger
            count={message.sources.length}
            label={copy.sourcesLabel}
          />
          <SourcesContent>
            {message.sources.map((src) => (
              <SourceCard key={src.id} source={src} />
            ))}
          </SourcesContent>
        </Sources>
      )}

      {isStreamingTurn &&
        !isCompact &&
        showLiveTokens &&
        liveTokenCount > 0 && (
          <div className="dl-agent-chat__live-tokens-row">
            <MetricWithTooltip
              className="dl-agent-chat__live-tokens"
              tooltip={`~${formatExactTokens(liveTokenCount)}`}
            >
              ~{formatCompactTokens(liveTokenCount)} tok
            </MetricWithTooltip>
          </div>
        )}

      {!isStreamingTurn && showFinalUsage && message.usage && (
        <TurnUsageStrip usage={message.usage} showCost={showCost} />
      )}
    </div>
  );
}
