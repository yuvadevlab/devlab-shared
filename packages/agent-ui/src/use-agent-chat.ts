/**
 * @file packages/agent-ui/src/use-agent-chat.ts
 * @description Stateful React hook orchestrating threads, Gateway SSE streaming, stop/retry, and HITL confirmations.
 * @module @yuva-devlab/agent-ui/use-agent-chat
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { PromptInputAttachmentItem } from "@yuva-devlab/ui";
import { AgentStreamStatus } from "./enums";
import {
  buildGatewayRequestBody,
  postAgentConfirmation,
  reconnectAgentStream,
  resolveTransportHeaders,
  streamAgentGateway,
} from "./stream-client";
import {
  applyReconnectEvent,
  createOptimisticTurnMessages,
  dispatchAgentStreamEvent,
  formatFriendlyStreamError,
  markConfirmationResolved,
  removeEmptyAssistantSeed,
} from "./use-agent-chat.helpers";
import { useAgentThreads } from "./use-agent-threads";
import type {
  AgentChatMessageItem,
  AgentTraceLogItem,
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

      const targetThreadId = ensureActiveThread(trimmed);

      const { userMsg, assistantSeed } = createOptimisticTurnMessages(
        trimmed,
        attachments,
      );
      const assistantId = assistantSeed.id;

      const historyPayload = [...messages, userMsg].map((item) => ({
        role: item.role,
        content: item.content,
      }));
      setMessages((prev) => [...prev, userMsg, assistantSeed]);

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
          onEvent: (event) =>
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
            }),
        });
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
      selectedModelId,
      transport,
    ],
  );

  const resolveConfirmation = useCallback(
    async (
      actionId: string,
      approved: boolean,
      editedParams?: Record<string, string | number | boolean>,
    ) => {
      setMessages((prev) => markConfirmationResolved(prev, actionId, approved));
      if (transport.onConfirmAction) {
        await transport.onConfirmAction(actionId, approved, editedParams);
      } else if (transport.confirmUrl) {
        await postAgentConfirmation({
          url: transport.confirmUrl,
          headers: await resolveHeaders(),
          actionId,
          approved,
          threadId: activeThreadId,
          editedParams,
        });
      }
      setStatus(AgentStreamStatus.IDLE);
    },
    [activeThreadId, resolveHeaders, transport],
  );

  const retryStep = useCallback(
    async (runId: string, stepId: string) => {
      if (!transport.retryStepUrl) return;
      await fetch(transport.retryStepUrl(runId, stepId), {
        method: "POST",
        headers: await resolveHeaders(),
      });
    },
    [resolveHeaders, transport],
  );

  const reconnectRun = useCallback(
    async (runId: string, afterSeq = 0) => {
      if (!transport.reconnectUrl) return;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setStatus(AgentStreamStatus.STREAMING);
      await reconnectAgentStream({
        url: transport.reconnectUrl(runId, afterSeq),
        headers: await resolveHeaders(),
        signal: controller.signal,
        onEvent: (event) => applyReconnectEvent(runId, event, setMessages),
      });
      setStatus(AgentStreamStatus.IDLE);
    },
    [resolveHeaders, transport],
  );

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
