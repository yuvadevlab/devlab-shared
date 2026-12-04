/**
 * @file packages/agent-ui/src/components/agent-chat-trace-panel.tsx
 * @description Collapsible execution trace & diagnostics inspector sidebar for AgentChat.
 * @module @yuva-devlab/agent-ui/components
 */

import { Copy, X } from "lucide-react";
import { Button } from "@yuva-devlab/ui";
import type { AgentChatCopy } from "../constants";
import type { AgentTraceLogItem } from "../types";

export interface AgentChatTracePanelProps {
  logs: AgentTraceLogItem[];
  copy: AgentChatCopy;
  className?: string;
  showDiagnostics: boolean;
  onCopyDiagnostics: () => void;
  onClose: () => void;
}

/** Right-hand execution trace & diagnostics sidebar. */
export function AgentChatTracePanel({
  logs,
  copy,
  className,
  showDiagnostics,
  onCopyDiagnostics,
  onClose,
}: AgentChatTracePanelProps) {
  return (
    <aside className={`dl-agent-chat__inspector ${className ?? ""}`.trim()}>
      <div className="dl-agent-chat__inspector-head">
        <h3>{copy.traceTitle}</h3>
        <div>
          {showDiagnostics && (
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={onCopyDiagnostics}
              aria-label={copy.copyDiagnosticsLabel}
              title={copy.copyDiagnosticsLabel}
            >
              <Copy size={13} />
            </Button>
          )}
          <button type="button" onClick={onClose} aria-label="Close trace">
            <X size={15} />
          </button>
        </div>
      </div>
      <div className="dl-agent-chat__inspector-body">
        {logs.length === 0 ? (
          <p className="dl-agent-chat__trace-empty">{copy.traceEmpty}</p>
        ) : (
          logs.map((entry) => (
            <div key={entry.id} className="dl-agent-chat__trace-item">
              <span className="dl-agent-chat__trace-level">{entry.level}</span>
              <div>
                <div className="dl-agent-chat__trace-msg">{entry.message}</div>
                {entry.detail && (
                  <div className="dl-agent-chat__trace-detail">
                    {entry.detail}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
