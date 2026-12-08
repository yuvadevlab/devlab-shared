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
  formatFriendlyStreamError,
  applyReconnectEvent,
} from "./use-agent-chat.helpers";
import { markConfirmationResolved } from "./use-agent-confirmation.helpers";

export function useAgentRunActions(params: {
  transport: AgentChatTransportConfig;
  activeThreadId?: string;
  messages: AgentChatMessageItem[];
  abortRef: RefObject<AbortController | null>;
  resolveHeaders: () => Promise<Record<string, string>>;
  setMessages: Dispatch<SetStateAction<AgentChatMessageItem[]>>;
  setStatus: Dispatch<SetStateAction<AgentStreamStatus>>;
  setError: Dispatch<SetStateAction<string | null>>;
}) {
  const {
    transport,
    activeThreadId,
    messages,
    abortRef,
    resolveHeaders,
    setMessages,
    setStatus,
    setError,
  } = params;

  const resolveConfirmation = useCallback(
    async (
      actionId: string,
      approved: boolean,
      editedParams?: Record<string, string | number | boolean>,
    ) => {
      setError(null);
      const sourceMessage = messages.find((message) =>
        message.confirmations?.some(
          (confirmation) => confirmation.actionId === actionId,
        ),
      );
      const confirmation = sourceMessage?.confirmations?.find(
        (item) => item.actionId === actionId,
      );
      const runId = sourceMessage?.runId;
      try {
        if (transport.onConfirmAction) {
          await transport.onConfirmAction(
            actionId,
            approved,
            editedParams,
            runId,
            confirmation?.version,
          );
        } else if (transport.confirmUrl) {
          await postAgentConfirmation({
            url: transport.confirmUrl,
            headers: await resolveHeaders(),
            actionId,
            approved,
            threadId: activeThreadId,
            editedParams,
          });
        } else {
          throw new Error("No agent confirmation endpoint is configured.");
        }
      } catch (error) {
        setError(formatFriendlyStreamError(error));
        setStatus(
          runId ? AgentStreamStatus.AWAITING_APPROVAL : AgentStreamStatus.ERROR,
        );
        return;
      }
      setMessages((prev) =>
        markConfirmationResolved(prev, actionId, approved, !runId),
      );
      setStatus(runId ? AgentStreamStatus.STREAMING : AgentStreamStatus.IDLE);
    },
    [
      activeThreadId,
      messages,
      resolveHeaders,
      setMessages,
      setStatus,
      setError,
      transport,
    ],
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
