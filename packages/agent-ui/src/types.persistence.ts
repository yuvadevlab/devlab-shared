/**
 * @file packages/agent-ui/src/types.persistence.ts
 * @description Persistence metadata and consumer thread-adapter contracts for `@yuva-devlab/agent-ui`.
 * @module @yuva-devlab/agent-ui/types-persistence
 */

import type { AgentActivityPayload } from "@yuva-devlab/agent-protocol";
import type { AgentMessageRole } from "./enums";
import type {
  AgentChatMessageItem,
  AgentChatThread,
  AgentCompactionEvent,
  AgentToolCallState,
  AgentTurnUsage,
} from "./types";

/** Persisted telemetry/context metadata attached to a saved thread message. */
export interface AgentPersistedMessageMetadata {
  turnId?: string;
  runId?: string;
  usage?: AgentTurnUsage;
  compactions?: AgentCompactionEvent[];
  activities?: AgentActivityPayload[];
  toolCalls?: AgentToolCallState[];
  actionOutcomes?: string[];
}

/** Optional persistence adapter if the consumer stores threads externally. */
export interface AgentThreadAdapter {
  listThreads?: () => Promise<AgentChatThread[]>;
  loadThread?: (threadId: string) => Promise<AgentChatMessageItem[]>;
  createThread?: (title: string) => Promise<AgentChatThread>;
  saveMessage?: (
    threadId: string,
    message: {
      role: AgentMessageRole;
      content: string;
      metadata?: AgentPersistedMessageMetadata;
    },
  ) => Promise<void>;
  deleteThread?: (threadId: string) => Promise<void>;
}
