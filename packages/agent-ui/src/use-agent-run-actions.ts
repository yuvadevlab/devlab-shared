/**
 * @file packages/agent-ui/src/use-agent-run-actions.ts
 * @description HITL confirmation, step retry, and stream reconnect callbacks for {@link useAgentChat}.
 * @module @yuva-devlab/agent-ui/use-agent-run-actions
 */

import {
  useCallback,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import { AgentStreamStatus } from "./enums";
import { postAgentConfirmation, reconnectAgentStream } from "./stream-client";
import type { AgentChatMessageItem, AgentChatTransportConfig } from "./types";
import {
  applyReconnectEvent,
  markConfirmationResolved,
} from "./use-agent-chat.helpers";

export function useAgentRunActions(params: {
  transport: AgentChatTransportConfig;
  activeThreadId?: string;
  abortRef: RefObject<AbortController | null>;
  resolveHeaders: () => Promise<Record<string, string>>;
  setMessages: Dispatch<SetStateAction<AgentChatMessageItem[]>>;
  setStatus: Dispatch<SetStateAction<AgentStreamStatus>>;
}) {
  const {
    transport,
    activeThreadId,
    abortRef,
    resolveHeaders,
    setMessages,
    setStatus,
  } = params;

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
    [activeThreadId, resolveHeaders, setMessages, setStatus, transport],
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
    [abortRef, resolveHeaders, setMessages, setStatus, transport],
  );

  return { resolveConfirmation, retryStep, reconnectRun };
}
