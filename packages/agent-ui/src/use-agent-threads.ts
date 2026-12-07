/**
 * @file packages/agent-ui/src/use-agent-threads.ts
 * @description Thread list, selection, provisional title creation, and deletion state hook.
 * @module @yuva-devlab/agent-ui/use-agent-threads
 */

import { useCallback, useEffect, useState } from "react";
import type { AgentMessageRole } from "./enums";
import type {
  AgentChatMessageItem,
  AgentChatThread,
  AgentPersistedMessageMetadata,
  AgentThreadAdapter,
} from "./types";
import {
  createProvisionalThread,
  summarizeThreadTitle,
} from "./use-agent-chat.helpers";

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
    async (prompt: string): Promise<string> => {
      if (activeThreadId) return activeThreadId;
      const title = summarizeThreadTitle(prompt);
      let created: AgentChatThread;
      if (threadAdapter?.createThread) {
        try {
          created = await threadAdapter.createThread(title);
        } catch {
          created = createProvisionalThread(prompt);
        }
      } else {
        created = createProvisionalThread(prompt);
      }
      setActiveThreadId(created.id);
      setThreads((prev) => [created, ...prev]);
      return created.id;
    },
    [activeThreadId, threadAdapter],
  );

  const saveThreadMessage = useCallback(
    async (
      threadId: string,
      role: AgentMessageRole,
      content: string,
      metadata?: AgentPersistedMessageMetadata,
    ) => {
      if ((!content.trim() && !metadata) || !threadAdapter?.saveMessage) return;
      try {
        await threadAdapter.saveMessage(threadId, { role, content, metadata });
      } catch {
        // Non-blocking persistence failure should not disrupt live streaming
      }
    },
    [threadAdapter],
  );

  return {
    threads,
    setThreads,
    activeThreadId,
    setActiveThreadId,
    ensureActiveThread,
    saveThreadMessage,
    createThread,
    selectThread,
    deleteThread,
  };
}
