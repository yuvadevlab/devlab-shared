/**
 * @file packages/agent-ui/src/components/agent-chat.tsx
 * @description Top-level customizable, responsive, theme-adaptive Agentic Chat UI workspace.
 * @module @yuva-devlab/agent-ui/components
 */

import { useMemo, useState } from "react";
import { TooltipProvider } from "@yuva-devlab/ui";
import { DEFAULT_AGENT_CHAT_COPY } from "../constants";
import {
  buildDefaultSlashCommands,
  compactConversationMessages,
  COMPOSER_HELP_MESSAGE,
  DEFAULT_MENTION_ITEMS,
  exportConversationMarkdown,
} from "../composer-commands";
import { AgentChatLayout, AgentChatSlot, AgentMessageRole } from "../enums";
import type { AgentChatProps } from "../types";
import { useAgentChat } from "../use-agent-chat";
import { useAgentShellState } from "../use-agent-shell-state";
import { AgentChatComposer } from "./agent-chat-composer";
import { AgentChatHeader } from "./agent-chat-header";
import { AgentChatSidebar } from "./agent-chat-sidebar";
import { AgentChatTracePanel } from "./agent-chat-trace-panel";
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
  slashCommands,
  mentions,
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

  const effectiveSlashCommands = useMemo(() => {
    const builtIns = buildDefaultSlashCommands({
      onCompact: () => {
        const result = compactConversationMessages(chat.messages);
        if (result) chat.setMessages(result.messages);
      },
      onNewThread: chat.createThread,
      onClear: () => {
        chat.setMessages([]);
        chat.resetTurnUi();
      },
      onExport: () => exportConversationMarkdown(headerTitle, chat.messages),
      onHelp: () => {
        chat.setMessages((prev) => [
          ...prev,
          {
            id: `help-${Date.now()}`,
            role: AgentMessageRole.ASSISTANT,
            content: COMPOSER_HELP_MESSAGE,
            createdAt: new Date().toISOString(),
          },
        ]);
      },
    });
    return slashCommands ? [...builtIns, ...slashCommands] : builtIns;
  }, [chat, headerTitle, slashCommands]);

  const effectiveMentions = useMemo(
    () =>
      mentions
        ? [...DEFAULT_MENTION_ITEMS, ...mentions]
        : DEFAULT_MENTION_ITEMS,
    [mentions],
  );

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
            actionsSlot={renderers?.renderHeaderActions?.(chat.sendMessage)}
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
            slashCommands={effectiveSlashCommands}
            mentions={effectiveMentions}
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
          <AgentChatTracePanel
            logs={chat.logs}
            copy={copy}
            className={classNames?.[AgentChatSlot.INSPECTOR]}
            showDiagnostics={showDiagnostics}
            onCopyDiagnostics={handleCopyDiagnostics}
            onClose={() => setIsTraceOpen(false)}
          />
        )}
      </section>
    </TooltipProvider>
  );
}
