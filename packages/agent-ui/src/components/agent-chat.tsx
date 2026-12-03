/**
 * @file packages/agent-ui/src/components/agent-chat.tsx
 * @description Top-level customizable, responsive, theme-adaptive Agentic Chat UI workspace.
 * @module @yuva-devlab/agent-ui/components
 */

import { useMemo, useState } from "react";
import { Copy, X } from "lucide-react";
import { Button, TooltipProvider } from "@yuva-devlab/ui";
import { DEFAULT_AGENT_CHAT_COPY } from "../constants";
import { AgentChatLayout, AgentChatSlot } from "../enums";
import type { AgentChatProps } from "../types";
import { useAgentChat } from "../use-agent-chat";
import { useAgentShellState } from "../use-agent-shell-state";
import { AgentChatComposer } from "./agent-chat-composer";
import { AgentChatHeader } from "./agent-chat-header";
import { AgentChatSidebar } from "./agent-chat-sidebar";
import { AgentChatViewport } from "./agent-chat-viewport";
import { ConversationContextInspector } from "./usage-context-inspector";

/**
 * Reusable, 100% transparent Agentic Chat UI composite.
 * Consumer apps pass transport config, optional custom tool/card renderers, copy, and CSS overrides;
 * `devlab-ai-studio` Gateway executes the agent loop and streams events.
 */
export function AgentChat({
  transport,
  threadAdapter,
  initialThreads,
  initialMessages,
  layout = AgentChatLayout.FULL,
  showSidebar = layout === AgentChatLayout.FULL,
  defaultSidebarOpen = true,
  sidebarOpen: controlledSidebarOpen,
  onSidebarOpenChange,
  fullscreen: controlledFullscreen,
  onFullscreenChange,
  showTraceInspector = true,
  features,
  starterPrompts = [],
  models = [],
  defaultModelId,
  copy: copyOverrides,
  classNames,
  style,
  renderers,
  onPhaseChange,
  onStatusChange,
  onFeedback,
}: AgentChatProps) {
  const shell = useAgentShellState({
    defaultSidebarOpen,
    controlledSidebarOpen,
    onSidebarOpenChange,
    controlledFullscreen,
    onFullscreenChange,
  });
  const [isTraceOpen, setIsTraceOpen] = useState(false);

  const copy = useMemo(
    () => ({ ...DEFAULT_AGENT_CHAT_COPY, ...copyOverrides }),
    [copyOverrides],
  );

  const chat = useAgentChat({
    transport,
    threadAdapter,
    initialThreads,
    initialMessages,
    defaultModelId,
    onPhaseChange,
    onStatusChange,
  });

  const activeThread = chat.threads.find((t) => t.id === chat.activeThreadId);
  const headerTitle = activeThread?.title || copy.defaultTitle;
  const showFollowUps = features?.showFollowUps ?? true;
  const showDiagnostics = features?.showDiagnostics ?? true;
  const allowFullscreen = features?.allowFullscreen ?? true;

  const handleCopyDiagnostics = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(
      JSON.stringify(
        {
          threadId: chat.activeThreadId,
          status: chat.status,
          logs: chat.logs,
          messages: chat.messages,
        },
        null,
        2,
      ),
    );
  };

  return (
    <TooltipProvider delayDuration={180}>
      <section
        className={`dl-agent-chat ${classNames?.[AgentChatSlot.ROOT] ?? ""}`.trim()}
        data-layout={layout}
        data-sidebar-open={shell.isSidebarOpen ? "true" : "false"}
        data-fullscreen={shell.isFullscreen ? "true" : "false"}
        style={style}
      >
        {showSidebar && (
          <AgentChatSidebar
            threads={chat.threads}
            activeThreadId={chat.activeThreadId}
            isOpenMobile={shell.isMobileSidebarOpen}
            copy={copy}
            className={classNames?.[AgentChatSlot.SIDEBAR]}
            headerSlot={renderers?.renderSidebarHeader?.()}
            onCloseMobile={() => shell.setIsMobileSidebarOpen(false)}
            onCreateThread={chat.createThread}
            onSelectThread={chat.selectThread}
            onDeleteThread={chat.deleteThread}
          />
        )}

        <div className="dl-agent-chat__main">
          <AgentChatHeader
            title={headerTitle}
            status={chat.status}
            showSidebarToggle={showSidebar}
            isSidebarOpen={shell.isSidebarOpen}
            showTraceToggle={showTraceInspector && showDiagnostics}
            isTraceOpen={isTraceOpen}
            showFullscreenToggle={allowFullscreen}
            isFullscreen={shell.isFullscreen}
            logCount={chat.logs.length}
            copy={copy}
            className={classNames?.[AgentChatSlot.HEADER]}
            actionsSlot={renderers?.renderHeaderActions?.()}
            onToggleSidebar={shell.toggleSidebar}
            onCreateThread={chat.createThread}
            onToggleTrace={() => setIsTraceOpen((prev) => !prev)}
            onToggleFullscreen={shell.toggleFullscreen}
          />

          <ConversationContextInspector
            messages={chat.messages}
            showUsage={features?.showUsage ?? true}
            showCost={features?.showCost ?? true}
            showContextInspector={features?.showContextInspector ?? true}
            copy={copy}
          />

          <AgentChatViewport
            messages={chat.messages}
            status={chat.status}
            starterPrompts={starterPrompts}
            copy={copy}
            features={features}
            className={classNames?.[AgentChatSlot.VIEWPORT]}
            rowClassName={classNames?.[AgentChatSlot.MESSAGE_ROW]}
            userBubbleClassName={classNames?.[AgentChatSlot.BUBBLE_USER]}
            assistantBubbleClassName={
              classNames?.[AgentChatSlot.BUBBLE_ASSISTANT]
            }
            emptyStateClassName={classNames?.[AgentChatSlot.EMPTY_STATE]}
            renderers={renderers}
            onSelectPrompt={(prompt) => void chat.sendMessage(prompt)}
            onResolveConfirmation={(id, ok, edited) =>
              void chat.resolveConfirmation(id, ok, edited)
            }
            onRetryStep={(runId, stepId) => void chat.retryStep(runId, stepId)}
            onFeedback={onFeedback}
          />

          <AgentChatComposer
            status={chat.status}
            error={chat.error}
            suggestions={showFollowUps ? chat.suggestions : []}
            models={models}
            selectedModelId={chat.selectedModelId}
            copy={copy}
            className={classNames?.[AgentChatSlot.COMPOSER]}
            footerSlot={renderers?.renderComposerFooter?.()}
            onModelChange={chat.setSelectedModelId}
            onSubmit={(prompt, attachments) =>
              void chat.sendMessage(prompt, attachments)
            }
            onStop={chat.stopGeneration}
            onRetry={chat.canRetry ? chat.retryLastMessage : undefined}
            onDismissError={chat.dismissError}
          />
        </div>

        {showTraceInspector && isTraceOpen && (
          <aside
            className={`dl-agent-chat__inspector ${classNames?.[AgentChatSlot.INSPECTOR] ?? ""}`.trim()}
          >
            <div className="dl-agent-chat__inspector-head">
              <h3>{copy.traceTitle}</h3>
              <div>
                {showDiagnostics && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={handleCopyDiagnostics}
                    aria-label={copy.copyDiagnosticsLabel}
                    title={copy.copyDiagnosticsLabel}
                  >
                    <Copy size={13} />
                  </Button>
                )}
                <button
                  type="button"
                  onClick={() => setIsTraceOpen(false)}
                  aria-label="Close trace"
                >
                  <X size={15} />
                </button>
              </div>
            </div>
            <div className="dl-agent-chat__inspector-body">
              {chat.logs.length === 0 ? (
                <p className="dl-agent-chat__trace-empty">{copy.traceEmpty}</p>
              ) : (
                chat.logs.map((entry) => (
                  <div key={entry.id} className="dl-agent-chat__trace-item">
                    <span className="dl-agent-chat__trace-level">
                      {entry.level}
                    </span>
                    <div>
                      <div className="dl-agent-chat__trace-msg">
                        {entry.message}
                      </div>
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
        )}
      </section>
    </TooltipProvider>
  );
}
