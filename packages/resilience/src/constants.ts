/**
 * @file packages/resilience/src/constants.ts
 * @description Centralized timeouts, cooldowns, retry delays, and circuit breaker thresholds.
 * @module @yuva-devlab/resilience
 */

/** Default resilience timings for database operations. */
export const DB_RESILIENCE_DEFAULTS = Object.freeze({
  TIMEOUT_MS: 5_000,
  INITIAL_DELAY_MS: 100,
  MAX_DELAY_MS: 2_000,
});

/** Default resilience timings and thresholds for LLM model calls. */
export const MODEL_RESILIENCE_DEFAULTS = Object.freeze({
  TIMEOUT_MS: 60_000,
  MAX_CONCURRENT: 8,
  MAX_QUEUE_SIZE: 20,
  FAILURE_THRESHOLD: 5,
  SUCCESS_THRESHOLD: 2,
  COOLDOWN_MS: 15_000,
  MAX_ATTEMPTS: 3,
  INITIAL_DELAY_MS: 500,
  MAX_DELAY_MS: 8_000,
});

/** Default resilience timings and thresholds for tool invocations. */
export const TOOL_RESILIENCE_DEFAULTS = Object.freeze({
  TIMEOUT_MS: 15_000,
  SUCCESS_THRESHOLD: 1,
  COOLDOWN_MS: 10_000,
  MAX_ATTEMPTS: 2,
  INITIAL_DELAY_MS: 300,
  MAX_DELAY_MS: 3_000,
});

/** Core circuit breaker and retry defaults. */
export const CORE_RESILIENCE_DEFAULTS = Object.freeze({
  MIN_CIRCUIT_COOLDOWN_MS: 100,
  DEFAULT_CIRCUIT_COOLDOWN_MS: 10_000,
  DEFAULT_RETRY_INITIAL_DELAY_MS: 200,
  DEFAULT_RETRY_MAX_DELAY_MS: 10_000,
});
