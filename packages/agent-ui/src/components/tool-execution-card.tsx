/**
 * @file packages/agent-ui/src/components/tool-execution-card.tsx
 * @description Category-aware expandable tool execution card with masked inputs, outputs, and retry.
 * @module @yuva-devlab/agent-ui/components
 */

import {
  Calculator,
  Database,
  FileText,
  Globe,
  RefreshCw,
  Search,
  Wrench,
} from "lucide-react";
import { AgentToolCategory } from "@yuva-devlab/agent-protocol";
import { Button, ToolCall } from "@yuva-devlab/ui";
import type { AgentChatCopy } from "../constants";
import type { AgentToolCallState } from "../types";

export interface ToolExecutionCardProps {
  tool: AgentToolCallState;
  copy: AgentChatCopy;
  onRetry?: (callId: string) => void;
}

const SENSITIVE_KEY_PATTERN =
  /(token|secret|password|api[-_]?key|authorization|credential)/i;

function sanitizeArgs(
  args: Record<string, unknown> | string | undefined,
): Record<string, unknown> | string | undefined {
  if (!args || typeof args === "string") return args;
  const sanitized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(args)) {
    sanitized[k] = SENSITIVE_KEY_PATTERN.test(k) ? "••••••••" : v;
  }
  return sanitized;
}

function CategoryIcon({ category }: { category?: AgentToolCategory }) {
  switch (category) {
    case AgentToolCategory.DATABASE:
      return <Database size={13} />;
    case AgentToolCategory.API:
      return <Globe size={13} />;
    case AgentToolCategory.SEARCH:
      return <Search size={13} />;
    case AgentToolCategory.FILE:
      return <FileText size={13} />;
    case AgentToolCategory.CALCULATION:
      return <Calculator size={13} />;
    default:
      return <Wrench size={13} />;
  }
}

/** Expandable tool execution card displaying category icon, sanitized inputs, outputs, and retry. */
export function ToolExecutionCard({
  tool,
  copy,
  onRetry,
}: ToolExecutionCardProps) {
  return (
    <div className="dl-agent-tool-card">
      <ToolCall
        name={tool.name}
        status={tool.status}
        durationMs={tool.durationMs}
        icon={<CategoryIcon category={tool.category} />}
        args={sanitizeArgs(tool.args)}
        result={tool.result}
        errorText={tool.errorText}
      />
      {tool.status === "error" && tool.retryable && onRetry && (
        <div className="dl-agent-tool-card__retry">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onRetry(tool.id)}
          >
            <RefreshCw size={12} /> {copy.retryStepLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
