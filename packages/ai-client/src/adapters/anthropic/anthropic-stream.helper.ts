/**
 * @file packages/ai-client/src/adapters/anthropic/anthropic-stream.helper.ts
 * @description SSE frame parser for Anthropic Messages streaming responses.
 * @module @yuva-devlab/ai-client
 */

import { FinishReason, type LLMStreamChunk } from "@/types";

interface AnthropicSseEvent {
  type?: string;
  message?: { usage?: { input_tokens?: number } };
  delta?: {
    type?: string;
    text?: string;
    thinking?: string;
    stop_reason?: string;
  };
  usage?: { output_tokens?: number };
}

/**
 * Parses an Anthropic SSE stream body into {@link LLMStreamChunk} items.
 *
 * @param body - ReadableStream from fetch response
 * @returns Async iterable yielding token, reasoning, and usage chunks
 */
export async function* parseAnthropicSseStream(
  body: ReadableStream<Uint8Array>,
): AsyncIterable<LLMStreamChunk> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let promptTokens = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const ev = JSON.parse(payload) as AnthropicSseEvent;
          if (ev.type === "message_start" && ev.message?.usage?.input_tokens) {
            promptTokens = ev.message.usage.input_tokens;
          } else if (ev.type === "content_block_delta") {
            if (ev.delta?.type === "text_delta" && ev.delta.text) {
              yield { delta: ev.delta.text };
            } else if (
              ev.delta?.type === "thinking_delta" &&
              ev.delta.thinking
            ) {
              yield { delta: "", reasoningDelta: ev.delta.thinking };
            }
          } else if (ev.type === "message_delta") {
            const out = ev.usage?.output_tokens ?? 0;
            yield {
              delta: "",
              finishReason:
                ev.delta?.stop_reason === "max_tokens"
                  ? FinishReason.LENGTH
                  : FinishReason.STOP,
              ...(out || promptTokens
                ? {
                    usage: {
                      promptTokens,
                      completionTokens: out,
                      totalTokens: promptTokens + out,
                    },
                  }
                : {}),
            };
          }
        } catch {
          // Ignore malformed SSE event line
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
