/**
 * @file packages/logger/src/constants.ts
 * @description Centralized defaults and constants for isomorphic logging and correlation tracing.
 * @module @yuva-devlab/logger
 */

import type { LogFormat, LogLevel } from "./types";

/** Default minimum logging severity level */
export const DEFAULT_LOG_LEVEL: LogLevel = "info";

/** Default log formatting output mode */
export const DEFAULT_LOG_FORMAT: LogFormat = "text";

/** Default global enabled state */
export const DEFAULT_LOG_ENABLED = true;

/** Default service identifier fallback */
export const DEFAULT_SERVICE_NAME = "devlab-service";

/** Default application identifier fallback */
export const DEFAULT_APP_NAME = "devlab-app";

/** Default remote batch log ingestion endpoint path */
export const DEFAULT_LOGS_INGEST_PATH = "/api/v1/logs/batch";

/** Default remote log flush interval in milliseconds */
export const DEFAULT_LOG_FLUSH_INTERVAL_MS = 1_000;

/** Default number of log events buffered before automatic HTTP flush */
export const DEFAULT_LOG_BATCH_SIZE = 100;

/** Default HTTP timeout in milliseconds for remote log batch ingestion */
export const DEFAULT_LOG_INGEST_TIMEOUT_MS = 3_000;

/** Maximum string length preserved before truncation during argument sanitization */
export const LOG_SANITIZE_MAX_STRING_LENGTH = 200;

/** Maximum array item count preserved during argument sanitization */
export const LOG_SANITIZE_MAX_ARRAY_ITEMS = 10;

/** Maximum correlation request ID prefix length displayed in formatted logs */
export const LOG_REQUEST_ID_DISPLAY_LENGTH = 8;

/** Maximum correlation user ID prefix length displayed in formatted logs */
export const LOG_USER_ID_DISPLAY_LENGTH = 12;

/** Sentinel user identifier omitted from formatted log context tags */
export const ANONYMOUS_USER_ID = "anonymous";

/** Standard HTTP header names and media types used by remote log transports */
export const LOGGER_HTTP = Object.freeze({
  METHOD_POST: "POST",
  HEADER_CONTENT_TYPE: "Content-Type",
  HEADER_API_KEY: "x-api-key",
  HEADER_AUTHORIZATION: "authorization",
  MEDIA_TYPE_JSON: "application/json",
});
