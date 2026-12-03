/**
 * @file packages/agent-ui/src/use-agent-threads.ts
 * @description Thread list, selection, provisional title creation, and deletion state hook.
 * @module @yuva-devlab/agent-ui/use-agent-threads
 */

import { useCallback, useEffect, useState } from "react";
import type {
  AgentChatMessageItem,
  AgentChatThread,
  AgentThreadAdapter,
} from "./types";
import { createProvisionalThread } from "./use-agent-chat.helpers";

interface UseAgentThreadsOptions {
  threadAdapter?: AgentThreadAdapter;
  initialThreads: AgentChatThread[];
  stopGeneration: () => void;
  setMessages: (messages: AgentChatMessageItem[]) => void;
  resetTurnUi: () => void;
}

/** Manages conversation thread list, active thread selection, and CRUD lifecycle. */
export function useAgentThreads({
  threadAdapter,
  initialThreads,
  stopGeneration,
  setMessages,
  resetTurnUi,
}: UseAgentThreadsOptions) {
  const [threads, setThreads] = useState<AgentChatThread[]>(initialThreads);
  const [activeThreadId, setActiveThreadId] = useState<string | undefined>(
    initialThreads[0]?.id,
  );

  useEffect(() => {
    if (!threadAdapter?.listThreads) return;
    void threadAdapter.listThreads().then((loaded) => {
      setThreads(loaded);
    });
  }, [threadAdapter]);

  const createThread = useCallback(() => {
    stopGeneration();
    setActiveThreadId(undefined);
    setMessages([]);
    resetTurnUi();
  }, [resetTurnUi, setMessages, stopGeneration]);

  const selectThread = useCallback(
    async (threadId: string) => {
      stopGeneration();
      setActiveThreadId(threadId);
      resetTurnUi();
      if (threadAdapter?.loadThread) {
        setMessages(await threadAdapter.loadThread(threadId));
      }
    },
    [resetTurnUi, setMessages, stopGeneration, threadAdapter],
  );

  const deleteThread = useCallback(
    async (threadId: string) => {
      await threadAdapter?.deleteThread?.(threadId);
      setThreads((prev) => prev.filter((item) => item.id !== threadId));
      if (activeThreadId === threadId) createThread();
    },
    [activeThreadId, createThread, threadAdapter],
  );

  const ensureActiveThread = useCallback(
    (prompt: string): string => {
      if (activeThreadId) return activeThreadId;
      const provisional = createProvisionalThread(prompt);
      setActiveThreadId(provisional.id);
      setThreads((prev) => [provisional, ...prev]);
      return provisional.id;
    },
    [activeThreadId],
  );

  return {
    threads,
    setThreads,
    activeThreadId,
    setActiveThreadId,
    ensureActiveThread,
    createThread,
    selectThread,
    deleteThread,
  };
}
