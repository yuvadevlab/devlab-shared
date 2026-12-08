/**
 * @file packages/logger/src/transports.ts
 * @description Transports for console output, disk persistence, and asynchronous HTTP batching.
 * @author yuva.devlab@gmail.com
 */

import fs from "node:fs";
import {
  DEFAULT_LOG_BATCH_SIZE,
  DEFAULT_LOG_FLUSH_INTERVAL_MS,
  DEFAULT_LOG_INGEST_TIMEOUT_MS,
  DEFAULT_LOGS_INGEST_PATH,
  LOGGER_HTTP,
} from "./constants";
import type { CanonicalLogEvent, LogLevel } from "./types";

/**
 * Creates an appending file writable stream for log persistence.
 */
export function createFileTransport(
  filePath: string,
): NodeJS.WritableStream | null {
  if (typeof window !== "undefined" || !fs || !fs.createWriteStream) {
    return null;
  }
  const dir = filePath.split("/").slice(0, -1).join("/") || ".";
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch {
    // Directory exists or not writable — best-effort
  }
  return fs.createWriteStream(filePath, { flags: "a", encoding: "utf8" });
}

/**
 * High-performance, non-blocking HTTP batch transport transmitting telemetry events to devlab-logs.
 */
export class HttpBatchTransport {
  private buffer: CanonicalLogEvent[] = [];
  private timer: NodeJS.Timeout | null = null;
  private isFlushing = false;
  private isDestroyed = false;

  constructor(
    private readonly ingestUrl: string,
    private readonly apiKey?: string,
    private readonly batchSize: number = DEFAULT_LOG_BATCH_SIZE,
    private readonly flushIntervalMs: number = DEFAULT_LOG_FLUSH_INTERVAL_MS,
  ) {
    this.timer = setInterval(() => {
      void this.flush();
    }, this.flushIntervalMs);
    if (this.timer.unref) {
      this.timer.unref();
    }
  }

  /**
   * Pushes a canonical log event to the memory buffer.
   */
  push(event: CanonicalLogEvent): void {
    if (this.isDestroyed) return;
    this.buffer.push(event);
    if (this.buffer.length >= this.batchSize) {
      void this.flush();
    }
  }

  /**
   * Flushes current buffer to devlab-logs HTTP ingestion endpoint.
   */
  async flush(): Promise<void> {
    if (this.isFlushing || this.buffer.length === 0) return;
    this.isFlushing = true;
    const batch = this.buffer.splice(0, this.batchSize);

    try {
      const endpoint = `${this.ingestUrl.replace(/\/$/, "")}${DEFAULT_LOGS_INGEST_PATH}`;
      const headers: Record<string, string> = {
        [LOGGER_HTTP.HEADER_CONTENT_TYPE]: LOGGER_HTTP.MEDIA_TYPE_JSON,
      };
      if (this.apiKey) {
        headers[LOGGER_HTTP.HEADER_API_KEY] = this.apiKey;
      }

      const res = await fetch(endpoint, {
        method: LOGGER_HTTP.METHOD_POST,
        headers,
        body: JSON.stringify(batch),
        signal: AbortSignal.timeout(DEFAULT_LOG_INGEST_TIMEOUT_MS),
      });

      if (!res.ok) {
        // If unrecoverable or rate-limited, avoid throwing to prevent application crashes
      }
    } catch {
      // Best-effort delivery; fail gracefully without interrupting business operations
    } finally {
      this.isFlushing = false;
    }
  }

  /**
   * Cleans up timers and flushes remaining buffer on process exit.
   */
  async destroy(): Promise<void> {
    this.isDestroyed = true;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    await this.flush();
  }
}

/** Rank table for log severity comparison */
export const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};
