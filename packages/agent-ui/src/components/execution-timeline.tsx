/**
 * @file packages/agent-ui/src/components/execution-timeline.tsx
 * @description Unified 8-state interactive Execution Timeline for activities and plan steps.
 * @module @yuva-devlab/agent-ui/components
 */

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Loader2,
  PauseCircle,
  RefreshCw,
  SkipForward,
} from "lucide-react";
import {
  AgentExecutionStatus,
  type AgentActivityPayload,
  type AgentPlanStep,
} from "@yuva-devlab/agent-protocol";
import { Button } from "@yuva-devlab/ui";
import type { AgentChatCopy } from "../constants";
import { formatDuration, formatExactDuration } from "../formatters";
import { MetricWithTooltip } from "./metric-tooltip";

export interface ExecutionTimelineProps {
  activities?: AgentActivityPayload[];
  plan?: { title?: string; description?: string; steps: AgentPlanStep[] };
  defaultExpanded?: boolean;
  isStreaming?: boolean;
  copy: AgentChatCopy;
  onRetryStep?: (stepId: string) => void;
}

function StatusIcon({ status }: { status: AgentExecutionStatus }) {
  switch (status) {
    case AgentExecutionStatus.RUNNING:
      return <Loader2 size={14} className="dl-timeline-spin" />;
    case AgentExecutionStatus.RETRYING:
      return <RefreshCw size={14} className="dl-timeline-spin" />;
    case AgentExecutionStatus.COMPLETED:
      return <CheckCircle2 size={14} />;
    case AgentExecutionStatus.FAILED:
      return <AlertCircle size={14} />;
    case AgentExecutionStatus.WAITING_APPROVAL:
      return <PauseCircle size={14} />;
    case AgentExecutionStatus.CANCELLED:
      return <Ban size={14} />;
    case AgentExecutionStatus.SKIPPED:
      return <SkipForward size={14} />;
    default:
      return <Clock size={14} />;
  }
}

/** Interactive collapsible timeline displaying runtime activities and plan steps. */
export function ExecutionTimeline({
  activities = [],
  plan,
  defaultExpanded = false,
  isStreaming = false,
  copy,
  onRetryStep,
}: ExecutionTimelineProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});
  const wasStreamingRef = useRef(isStreaming);

  useEffect(() => {
    if (wasStreamingRef.current && !isStreaming) {
      setExpanded(false);
    }
    wasStreamingRef.current = isStreaming;
  }, [isStreaming]);

  const items: AgentActivityPayload[] =
    activities.length > 0
      ? activities
      : (plan?.steps ?? []).map((step) => ({
          id: step.id,
          title: step.title,
          description: step.description,
          status:
            step.status === "completed"
              ? AgentExecutionStatus.COMPLETED
              : step.status === "failed"
                ? AgentExecutionStatus.FAILED
                : step.status === "running"
                  ? AgentExecutionStatus.RUNNING
                  : AgentExecutionStatus.PENDING,
        }));

  if (items.length === 0) return null;

  const completedCount = items.filter(
    (i) => i.status === AgentExecutionStatus.COMPLETED,
  ).length;
  const activeItem = items.find(
    (i) =>
      i.status === AgentExecutionStatus.RUNNING ||
      i.status === AgentExecutionStatus.RETRYING,
  );
  const totalDurationMs = items.reduce(
    (acc, i) => acc + (i.durationMs ?? 0),
    0,
  );

  return (
    <div className="dl-agent-timeline">
      <button
        type="button"
        className="dl-agent-timeline__header"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        <span className="dl-agent-timeline__header-left">
          {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          <span className="dl-agent-timeline__title">
            {plan?.title ?? copy.timelineTitle}
          </span>
          {activeItem && (
            <span className="dl-agent-timeline__active-pill">
              <Loader2 size={12} className="dl-timeline-spin" />{" "}
              {activeItem.title}
            </span>
          )}
        </span>
        <span className="dl-agent-timeline__meta">
          <span>
            {completedCount}/{items.length}
          </span>
          {totalDurationMs > 0 && (
            <MetricWithTooltip tooltip={formatExactDuration(totalDurationMs)}>
              {formatDuration(totalDurationMs)}
            </MetricWithTooltip>
          )}
        </span>
      </button>

      {expanded && (
        <div className="dl-agent-timeline__list">
          {items.map((item) => {
            const isItemOpen = Boolean(openItems[item.id]);
            const hasDetails = Boolean(
              item.description || item.summary || item.startedAt,
            );
            return (
              <div
                key={item.id}
                className={`dl-agent-timeline__item ${item.parentId ? "is-nested" : ""}`.trim()}
                data-status={item.status}
              >
                <div className="dl-agent-timeline__row">
                  <span
                    className="dl-agent-timeline__icon"
                    data-status={item.status}
                  >
                    <StatusIcon status={item.status} />
                  </span>
                  <button
                    type="button"
                    className="dl-agent-timeline__row-btn"
                    onClick={() =>
                      hasDetails &&
                      setOpenItems((prev) => ({
                        ...prev,
                        [item.id]: !prev[item.id],
                      }))
                    }
                  >
                    <span className="dl-agent-timeline__item-title">
                      {item.title}
                    </span>
                    {item.tool && (
                      <span className="dl-agent-timeline__tool-tag">
                        {item.tool}
                      </span>
                    )}
                    {item.durationMs !== undefined && (
                      <MetricWithTooltip
                        className="dl-agent-timeline__dur"
                        tooltip={formatExactDuration(item.durationMs)}
                      >
                        {formatDuration(item.durationMs)}
                      </MetricWithTooltip>
                    )}
                  </button>
                  {item.status === AgentExecutionStatus.FAILED &&
                    onRetryStep && (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => onRetryStep(item.id)}
                      >
                        <RefreshCw size={12} /> {copy.retryStepLabel}
                      </Button>
                    )}
                </div>
                {isItemOpen && hasDetails && (
                  <div className="dl-agent-timeline__detail">
                    {item.description && <p>{item.description}</p>}
                    {item.summary && (
                      <p className="dl-agent-timeline__summary">
                        {item.summary}
                      </p>
                    )}
                    {(item.startedAt || item.completedAt) && (
                      <div className="dl-agent-timeline__timestamps">
                        {item.startedAt && <span>Start: {item.startedAt}</span>}
                        {item.completedAt && (
                          <span>End: {item.completedAt}</span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
