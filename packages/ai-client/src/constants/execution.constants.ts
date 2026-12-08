/**
 * @file packages/ai-client/src/constants/execution.constants.ts
 * @description Centralized execution parameters, default timeouts, and sampling parameters.
 * @module @yuva-devlab/ai-client
 */

/**
 * Standard execution limits and operational defaults for AI model queries.
 */
export const AI_EXECUTION_DEFAULTS = Object.freeze({
  /** Default sampling temperature for balanced determinism and coherence */
  DEFAULT_TEMPERATURE: 0.7,
  /** Default per-request completion timeout in milliseconds (60 seconds) */
  DEFAULT_TIMEOUT_MS: 60000,
  /** Default upper bound for output token generation */
  DEFAULT_MAX_OUTPUT_TOKENS: 4096,
  /** Default retry limit for self-healing structured JSON output extraction */
  DEFAULT_MAX_REPAIR_RETRIES: 2,
  /** Stream connection timeout in milliseconds for Google Gemini SSE requests */
  GEMINI_STREAM_CONNECT_TIMEOUT_MS: 6_000,
});

/** Canonical AI structured response format identifiers */
export enum AiResponseFormat {
  JSON_OBJECT = "json_object",
}

/** Standard DOM AbortError name */
export const DOM_ABORT_ERROR_NAME = "AbortError";

/** Standard OpenAI-compatible finish reason values */
export enum OpenAiFinishReason {
  LENGTH = "length",
  TOOL_CALLS = "tool_calls",
}

/** Google Gemini finish reason values */
export enum GeminiFinishReason {
  MAX_TOKENS = "MAX_TOKENS",
}

/** Anthropic stop reason values */
export enum AnthropicStopReason {
  MAX_TOKENS = "max_tokens",
}

/** Anthropic content block types */
export enum AnthropicContentBlockType {
  TEXT = "text",
}

/** Ollama done reason values */
export enum OllamaDoneReason {
  LENGTH = "length",
}
