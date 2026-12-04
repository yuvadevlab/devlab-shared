/**
 * @file packages/agent-ui/src/components/agent-chat-header.tsx
 * @description Top workspace header with sidebar history toggle, quick new chat, fullscreen expand, and trace toggle.
 * @module @yuva-devlab/agent-ui/components
 */

import type { ReactNode } from "react";
import {
  Activity,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Sparkles,
} from "lucide-react";
import { Badge, Button } from "@yuva-devlab/ui";
import type { AgentChatCopy } from "../constants";
import { AgentStreamStatus } from "../enums";

export interface AgentChatHeaderProps {
  title: string;
  status: AgentStreamStatus;
  showSidebarToggle: boolean;
  isSidebarOpen: boolean;
  showTraceToggle: boolean;
  isTraceOpen: boolean;
  showFullscreenToggle: boolean;
  isFullscreen: boolean;
  logCount: number;
  copy: AgentChatCopy;
  className?: string;
  actionsSlot?: ReactNode;
  onToggleSidebar: () => void;
  onCreateThread: () => void;
  onToggleTrace: () => void;
  onToggleFullscreen: () => void;
}

/** Workspace header displaying history toggle, active thread title, stream state, fullscreen, and trace toggle. */
export function AgentChatHeader({
  title,
  status,
  showSidebarToggle,
  isSidebarOpen,
  showTraceToggle,
  isTraceOpen,
  showFullscreenToggle,
  isFullscreen,
  logCount,
  copy,
  className,
  actionsSlot,
  onToggleSidebar,
  onCreateThread,
  onToggleTrace,
  onToggleFullscreen,
}: AgentChatHeaderProps) {
  const isBusy =
    status === AgentStreamStatus.CONNECTING ||
    status === AgentStreamStatus.STREAMING;

  return (
    <header className={`dl-agent-chat__header ${className ?? ""}`.trim()}>
      <div className="dl-agent-chat__header-left">
        {showSidebarToggle && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="dl-agent-chat__menu-btn"
            onClick={onToggleSidebar}
            aria-label={copy.toggleSidebarLabel}
            aria-expanded={isSidebarOpen}
            title={copy.toggleSidebarLabel}
          >
            {isSidebarOpen ? (
              <PanelLeftClose size={17} />
            ) : (
              <PanelLeftOpen size={17} />
            )}
          </Button>
        )}
        {showSidebarToggle && !isSidebarOpen && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onCreateThread}
            aria-label={copy.newThread}
            title={copy.newThread}
          >
            <Plus size={17} />
          </Button>
        )}
        <span className="dl-agent-chat__header-icon">
          <Sparkles size={15} />
        </span>
        <h2 className="dl-agent-chat__header-title">{title}</h2>
        {status !== AgentStreamStatus.IDLE && (
          <Badge variant={isBusy ? "default" : "secondary"}>{status}</Badge>
        )}
      </div>

      <div className="dl-agent-chat__header-right">
        {actionsSlot}
        {showTraceToggle && (
          <Button
            type="button"
            variant={isTraceOpen ? "secondary" : "ghost"}
            size="sm"
            onClick={onToggleTrace}
          >
            <Activity size={14} /> {copy.traceToggleLabel}
            {logCount > 0 && (
              <span className="dl-agent-chat__trace-count">{logCount}</span>
            )}
          </Button>
        )}
        {showFullscreenToggle && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? copy.collapseLabel : copy.expandLabel}
            title={isFullscreen ? copy.collapseLabel : copy.expandLabel}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </Button>
        )}
      </div>
    </header>
  );
}
