/**
 * @file packages/agent-ui/src/formatters.ts
 * @description Human-readable compact token and duration formatters with exact tooltip strings.
 * @module @yuva-devlab/agent-ui/formatters
 */

const THOUSAND = 1_000;
const MILLION = 1_000_000;
const MS_PER_SECOND = 1_000;
const MS_PER_MINUTE = 60_000;

/** Formats a token count into a compact human-readable label (e.g. `23265` -> `23.27k`). */
export function formatCompactTokens(tokens: number): string {
  if (!Number.isFinite(tokens) || tokens < THOUSAND) {
    return `${Math.max(0, Math.round(tokens || 0))}`;
  }
  if (tokens < MILLION) {
    return `${Number((tokens / THOUSAND).toFixed(2))}k`;
  }
  return `${Number((tokens / MILLION).toFixed(2))}M`;
}

/** Formats an exact token count for hover tooltips (e.g. `23,265 tokens`). */
export function formatExactTokens(tokens: number): string {
  return `${Math.max(0, Math.round(tokens || 0)).toLocaleString()} tokens`;
}

/** Formats a duration in milliseconds into adaptive `ms`, `s`, or `m s` units. */
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "0ms";
  if (ms < MS_PER_SECOND) return `${Math.round(ms)}ms`;
  if (ms < MS_PER_MINUTE) {
    const seconds = ms / MS_PER_SECOND;
    return `${Number(seconds.toFixed(seconds >= 10 ? 1 : 2))}s`;
  }
  const minutes = Math.floor(ms / MS_PER_MINUTE);
  const remSeconds = Math.round((ms % MS_PER_MINUTE) / MS_PER_SECOND);
  return remSeconds > 0 ? `${minutes}m ${remSeconds}s` : `${minutes}m`;
}

/** Formats an exact millisecond duration for hover tooltips (e.g. `1,420 ms`). */
export function formatExactDuration(ms: number): string {
  return `${Math.max(0, Math.round(ms || 0)).toLocaleString()} ms`;
}
