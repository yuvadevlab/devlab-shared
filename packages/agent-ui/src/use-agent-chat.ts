/**
 * @file packages/agent-ui/src/use-agent-chat.ts
 * @description Stateful React hook orchestrating threads, Gateway SSE streaming, stop/retry, and HITL confirmations.
 * @module @yuva-devlab/agent-ui/use-agent-chat
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { PromptInputAttachmentItem } from "@yuva-devlab/ui";
import { AgentStreamStatus } from "./enums";
import { reduceAssistantMessageEvent } from "./sse-parser";
import {
  buildGatewayRequestBody,
  postAgentConfirmation,
  reconnectAgentStream,
  resolveTransportHeaders,
  streamAgentGateway,
} from "./stream-client";
import {
  createOptimisticTurnMessages,
  dispatchAgentStreamEvent,
  markConfirmationResolved,
} from "./use-agent-chat.helpers";
import type {
  AgentChatMessageItem,
  AgentChatThread,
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
  const [threads, setThreads] = useState<AgentChatThread[]>(initialThreads);
  const [activeThreadId, setActiveThreadId] = useState<string | undefined>(
    initialThreads[0]?.id,
  );
  const [messages, setMessages] =
    useState<AgentChatMessageItem[]>(initialMessages);
  const [status, setStatus] = useState<AgentStreamStatus>(
    AgentStreamStatus.IDLE,
  );
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<AgentTraceLogItem[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string | undefined>(
    defaultModelId,
  );
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    onStatusChange?.(status);
  }, [onStatusChange, status]);

  useEffect(() => {
    if (!threadAdapter?.listThreads) return;
    void threadAdapter.listThreads().then((loaded) => {
      setThreads(loaded);
      if (loaded[0]?.id && !activeThreadId) {
        setActiveThreadId(loaded[0].id);
      }
    });
  }, [activeThreadId, threadAdapter]);

  const resolveHeaders = useCallback(
    () => resolveTransportHeaders(transport),
    [transport],
  );

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus(AgentStreamStatus.IDLE);
  }, []);

  const sendMessage = useCallback(
    async (prompt: string, attachments: PromptInputAttachmentItem[] = []) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setError(null);
      setSuggestions([]);
      setStatus(AgentStreamStatus.CONNECTING);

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
          threadId: activeThreadId,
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
        setError(err instanceof Error ? err.message : "Stream request failed");
        setStatus(AgentStreamStatus.ERROR);
      }
    },
    [
      activeThreadId,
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
        onEvent: (event) =>
          setMessages((prev) =>
            prev.map((item) =>
              item.runId === runId
                ? reduceAssistantMessageEvent(item, event).message
                : item,
            ),
          ),
      });
      setStatus(AgentStreamStatus.IDLE);
    },
    [resolveHeaders, transport],
  );

  const createThread = useCallback(() => {
    stopGeneration();
    setActiveThreadId(undefined);
    setMessages([]);
    setLogs([]);
    setSuggestions([]);
    setError(null);
  }, [stopGeneration]);

  const selectThread = useCallback(
    async (threadId: string) => {
      stopGeneration();
      setActiveThreadId(threadId);
      setError(null);
      if (threadAdapter?.loadThread)
        setMessages(await threadAdapter.loadThread(threadId));
    },
    [stopGeneration, threadAdapter],
  );

  const deleteThread = useCallback(
    async (threadId: string) => {
      await threadAdapter?.deleteThread?.(threadId);
      setThreads((prev) => prev.filter((item) => item.id !== threadId));
      if (activeThreadId === threadId) createThread();
    },
    [activeThreadId, createThread, threadAdapter],
  );

  return {
    threads,
    activeThreadId,
    messages,
    status,
    error,
    logs,
    suggestions,
    selectedModelId,
    setSelectedModelId,
    sendMessage,
    stopGeneration,
    resolveConfirmation,
    retryStep,
    reconnectRun,
    createThread,
    selectThread,
    deleteThread,
  };
}
