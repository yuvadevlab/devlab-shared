/**
 * @file packages/agent-ui/src/stream-client.ts
 * @description Fetch SSE stream reader for @yuva-devlab/agent-ui.
 * @module @yuva-devlab/agent-ui/stream-client
 */

import {
  AgentStreamEventType,
  type AgentStreamEvent,
} from "@yuva-devlab/agent-protocol";
import type { PromptInputAttachmentItem } from "@yuva-devlab/ui";
import { parseAgentSseChunk } from "./sse-parser";
import type { AgentChatTransportConfig } from "./types";

/** Resolves static or async transport headers with JSON content-type. */
export async function resolveTransportHeaders(
  transport: AgentChatTransportConfig,
): Promise<Record<string, string>> {
  const custom =
    typeof transport.headers === "function"
      ? await transport.headers()
      : (transport.headers ?? {});
  return { "Content-Type": "application/json", ...custom };
}

/** Builds the POST JSON body for a Gateway run, honoring consumer `buildBody` overrides. */
export function buildGatewayRequestBody(params: {
  transport: AgentChatTransportConfig;
  prompt: string;
  messages: Array<{ role: string; content: string }>;
  threadId?: string;
  modelId?: string;
  attachments: PromptInputAttachmentItem[];
}): Record<string, unknown> {
  if (params.transport.buildBody) {
    return params.transport.buildBody({
      prompt: params.prompt,
      messages: params.messages,
      threadId: params.threadId,
      modelId: params.modelId,
      attachments: params.attachments,
    });
  }
  return {
    appSlug: params.transport.appSlug,
    profileSlug: params.transport.profileSlug,
    prompt: params.prompt,
    messages: params.messages,
    threadId: params.threadId,
    overrides: params.modelId ? { modelId: params.modelId } : undefined,
  };
}

/** Parameters for {@link streamAgentGateway}. */
export interface StreamAgentGatewayParams {
  url: string;
  headers: Record<string, string>;
  body: Record<string, unknown>;
  signal: AbortSignal;
  onEvent: (event: AgentStreamEvent) => void;
}

function createFrameEventDispatcher(
  onEvent: (event: AgentStreamEvent) => void,
) {
  type TokenEvent = Extract<
    AgentStreamEvent,
    { type: typeof AgentStreamEventType.TOKEN }
  >;
  let pendingToken: TokenEvent | null = null;
  let frameId: number | null = null;

  const flush = () => {
    if (frameId !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(frameId);
    }
    frameId = null;
    if (!pendingToken) return;
    const event = pendingToken;
    pendingToken = null;
    onEvent(event);
  };

  return {
    dispatch(event: AgentStreamEvent) {
      if (event.type !== AgentStreamEventType.TOKEN) {
        flush();
        onEvent(event);
        return;
      }

      pendingToken = pendingToken
        ? { ...event, content: pendingToken.content + event.content }
        : event;
      if (frameId !== null) return;
      if (typeof requestAnimationFrame !== "function") {
        flush();
        return;
      }
      frameId = requestAnimationFrame(() => {
        frameId = null;
        flush();
      });
    },
    flush,
  };
}

/**
 * Executes a POST SSE stream request and dispatches decoded {@link AgentStreamEvent} frames.
 */
export async function streamAgentGateway({
  url,
  headers,
  body,
  signal,
  onEvent,
}: StreamAgentGatewayParams): Promise<void> {
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok || !response.body) {
    throw new Error(`Gateway error (${response.status})`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let sseBuffer = "";
  const dispatcher = createFrameEventDispatcher(onEvent);

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      sseBuffer += decoder.decode(value, { stream: true });
      const { events, remainder } = parseAgentSseChunk(sseBuffer);
      sseBuffer = remainder;
      for (const event of events) {
        dispatcher.dispatch(event);
      }
    }
  } finally {
    dispatcher.flush();
  }
}

/** Sends a confirmation decision to a Gateway HITL endpoint. */
export async function postAgentConfirmation(params: {
  url: string;
  headers: Record<string, string>;
  actionId: string;
  approved: boolean;
  threadId?: string;
  editedParams?: Record<string, string | number | boolean>;
}): Promise<void> {
  await fetch(params.url, {
    method: "POST",
    headers: params.headers,
    body: JSON.stringify({
      actionId: params.actionId,
      approved: params.approved,
      threadId: params.threadId,
      ...(params.editedParams ? { editedParams: params.editedParams } : {}),
    }),
  });
}

/** Reconnects to an active background run SSE stream from `afterSeq`. */
export async function reconnectAgentStream(params: {
  url: string;
  headers: Record<string, string>;
  signal: AbortSignal;
  onEvent: (event: AgentStreamEvent) => void;
}): Promise<void> {
  const response = await fetch(params.url, {
    method: "GET",
    headers: params.headers,
    signal: params.signal,
  });
  if (!response.ok || !response.body) {
    throw new Error(`Reconnect failed (${response.status})`);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let sseBuffer = "";
  const dispatcher = createFrameEventDispatcher(params.onEvent);

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      sseBuffer += decoder.decode(value, { stream: true });
      const { events, remainder } = parseAgentSseChunk(sseBuffer);
      sseBuffer = remainder;
      for (const event of events) {
        dispatcher.dispatch(event);
      }
    }
  } finally {
    dispatcher.flush();
  }
}
