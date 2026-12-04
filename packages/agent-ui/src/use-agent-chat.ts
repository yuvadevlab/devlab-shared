/**
 * @file packages/agent-ui/src/use-agent-chat.ts
 * @description Stateful React hook orchestrating threads, Gateway SSE streaming, stop/retry, and HITL confirmations.
 * @module @yuva-devlab/agent-ui/use-agent-chat
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { PromptInputAttachmentItem } from "@yuva-devlab/ui";
import { AgentMessageRole, AgentStreamStatus } from "./enums";
import {
  buildGatewayRequestBody,
  resolveTransportHeaders,
  streamAgentGateway,
} from "./stream-client";
import {
  createOptimisticTurnMessages,
  dispatchAgentStreamEvent,
  formatFriendlyStreamError,
  removeEmptyAssistantSeed,
} from "./use-agent-chat.helpers";
import { useAgentRunActions } from "./use-agent-run-actions";
import { useAgentThreads } from "./use-agent-threads";
import type {
  AgentChatMessageItem,
  AgentCompactionEvent,
  AgentTraceLogItem,
  AgentTurnUsage,
  UseAgentChatOptions,
} from "./types";

/**
 * Manages agentic chat state, SSE streaming, thread switching, and HITL confirmations.
 */
export function useAgentChat({
  transport,
  threadAdapter,
  initialThreads = [],
  initialMessages = [],
  defaultModelId,
  onPhaseChange,
  onStatusChange,
}: UseAgentChatOptions) {
  const [messages, setMessages] =
    useState<AgentChatMessageItem[]>(initialMessages);
  const [status, setStatus] = useState<AgentStreamStatus>(
    AgentStreamStatus.IDLE,
  );
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<{
    prompt: string;
    attachments: PromptInputAttachmentItem[];
  } | null>(null);
  const [logs, setLogs] = useState<AgentTraceLogItem[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string | undefined>(
    defaultModelId,
  );
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    onStatusChange?.(status);
  }, [onStatusChange, status]);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus(AgentStreamStatus.IDLE);
  }, []);

  const resetTurnUi = useCallback(() => {
    setLogs([]);
    setSuggestions([]);
    setError(null);
    setLastFailedPrompt(null);
  }, []);

  const {
    threads,
    activeThreadId,
    setActiveThreadId,
    ensureActiveThread,
    saveThreadMessage,
    createThread,
    selectThread,
    deleteThread,
  } = useAgentThreads({
    threadAdapter,
    initialThreads,
    stopGeneration,
    setMessages,
    resetTurnUi,
  });

  const resolveHeaders = useCallback(
    () => resolveTransportHeaders(transport),
    [transport],
  );

  const sendMessage = useCallback(
    async (prompt: string, attachments: PromptInputAttachmentItem[] = []) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setError(null);
      setLastFailedPrompt(null);
      setSuggestions([]);
      setStatus(AgentStreamStatus.CONNECTING);

      const targetThreadId = await ensureActiveThread(trimmed);
      void saveThreadMessage(targetThreadId, AgentMessageRole.USER, trimmed);

      const { userMsg, assistantSeed } = createOptimisticTurnMessages(
        trimmed,
        attachments,
      );
      const assistantId = assistantSeed.id;
      const historyPayload = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));
      setMessages((prev) => [...prev, userMsg, assistantSeed]);

      let assistantText = "";
      let capturedUsage: AgentTurnUsage | undefined;
      const capturedCompactions: AgentCompactionEvent[] = [];
      try {
        const headers = await resolveHeaders();
        const body = buildGatewayRequestBody({
          transport,
          prompt: trimmed,
          messages: historyPayload,
          threadId: targetThreadId.startsWith("local-")
            ? undefined
            : targetThreadId,
          modelId: selectedModelId,
          attachments,
        });

        setStatus(AgentStreamStatus.STREAMING);
        await streamAgentGateway({
          url: transport.streamUrl,
          headers,
          body,
          signal: controller.signal,
          onEvent: (event) => {
            if (event.type === "token") assistantText += event.content;
            else if (event.type === "token_replace")
              assistantText = event.content;
            else if (event.type === "usage") capturedUsage = { ...event };
            else if (event.type === "context_compaction")
              capturedCompactions.push({
                beforeTokens: event.beforeTokens,
                afterTokens: event.afterTokens,
                strategy: event.strategy,
                timestamp: event.timestamp ?? new Date().toISOString(),
              });
            dispatchAgentStreamEvent({
              event,
              assistantId,
              setMessages,
              setLogs,
              setSuggestions,
              setActiveThreadId,
              setError,
              setStatus,
              onPhaseChange,
            });
          },
        });
        const metadata =
          capturedUsage || capturedCompactions.length > 0
            ? {
                usage: capturedUsage,
                compactions:
                  capturedCompactions.length > 0
                    ? capturedCompactions
                    : undefined,
              }
            : undefined;
        void saveThreadMessage(
          targetThreadId,
          AgentMessageRole.ASSISTANT,
          assistantText,
          metadata,
        );
        setStatus((curr) =>
          curr === AgentStreamStatus.AWAITING_APPROVAL
            ? curr
            : AgentStreamStatus.IDLE,
        );
      } catch (err) {
        if ((err as Error).name === "AbortError") {
          setStatus(AgentStreamStatus.IDLE);
          return;
        }
        setMessages((prev) => removeEmptyAssistantSeed(prev, assistantId));
        setLastFailedPrompt({ prompt: trimmed, attachments });
        setError(formatFriendlyStreamError(err));
        setStatus(AgentStreamStatus.ERROR);
      }
    },
    [
      ensureActiveThread,
      messages,
      onPhaseChange,
      resolveHeaders,
      saveThreadMessage,
      selectedModelId,
      transport,
    ],
  );

  const { resolveConfirmation, retryStep, reconnectRun } = useAgentRunActions({
    transport,
    activeThreadId,
    abortRef,
    resolveHeaders,
    setMessages,
    setStatus,
  });

  const dismissError = useCallback(() => {
    setError(null);
    setLastFailedPrompt(null);
    setStatus(AgentStreamStatus.IDLE);
  }, []);

  const retryLastMessage = useCallback(() => {
    if (!lastFailedPrompt) return;
    const { prompt, attachments } = lastFailedPrompt;
    setLastFailedPrompt(null);
    void sendMessage(prompt, attachments);
  }, [lastFailedPrompt, sendMessage]);

  return {
    threads,
    activeThreadId,
    messages,
    setMessages,
    resetTurnUi,
    status,
    error,
    canRetry: Boolean(lastFailedPrompt),
    logs,
    suggestions,
    selectedModelId,
    setSelectedModelId,
    sendMessage,
    retryLastMessage,
    dismissError,
    stopGeneration,
    resolveConfirmation,
    retryStep,
    reconnectRun,
    createThread,
    selectThread,
    deleteThread,
  };
}
