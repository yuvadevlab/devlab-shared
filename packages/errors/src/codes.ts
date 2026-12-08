/**
 * @file packages/errors/src/codes.ts
 * @description Canonical catalog of machine-readable error codes across the DevLab platform ecosystem.
 *
 * Uses standardized UPPERCASE error code values matching enterprise system signals (e.g. ECONNRESET),
 * gRPC status codes, and existing OrchestraI/FinAI domain standards.
 *
 * @module @yuva-devlab/errors
 */

/**
 * Canonical enum-like constant defining all standardized error codes across the DevLab platform.
 * All runtime string values are standardized to UPPERCASE SCREAMING_SNAKE_CASE.
 */
export const ErrorCode = {
  // Standard HTTP / API errors
  INTERNAL_SERVER_ERROR: "INTERNAL_SERVER_ERROR",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  NOT_FOUND: "NOT_FOUND",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  CONFLICT: "CONFLICT",
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
  BAD_REQUEST: "BAD_REQUEST",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  GATEWAY_TIMEOUT: "GATEWAY_TIMEOUT",
  REQUEST_TIMEOUT: "REQUEST_TIMEOUT",

  // AI & Model execution errors
  MODEL_TIMEOUT: "MODEL_TIMEOUT",
  MODEL_RATE_LIMIT: "MODEL_RATE_LIMIT",
  MODEL_CONTEXT_LENGTH_EXCEEDED: "MODEL_CONTEXT_LENGTH_EXCEEDED",
  MODEL_PROVIDER_ERROR: "MODEL_PROVIDER_ERROR",
  MODEL_OUTPUT_INVALID: "MODEL_OUTPUT_INVALID",

  // Agent, Tool & Swarm errors
  TOOL_EXECUTION_FAILED: "TOOL_EXECUTION_FAILED",
  TOOL_NOT_FOUND: "TOOL_NOT_FOUND",
  TOOL_PERMISSION_DENIED: "TOOL_PERMISSION_DENIED",
  POLICY_VIOLATION: "POLICY_VIOLATION",
  APPROVAL_TIMEOUT: "APPROVAL_TIMEOUT",
  CHECKPOINT_ERROR: "CHECKPOINT_ERROR",
  EXECUTION_ERROR: "EXECUTION_ERROR",

  // Pipeline, Queue & Worker errors
  QUEUE_ERROR: "QUEUE_ERROR",
  QUEUE_BACKPRESSURE: "QUEUE_BACKPRESSURE",
  WORKER_ERROR: "WORKER_ERROR",
  RAG_ERROR: "RAG_ERROR",
  BILLING_QUOTA_EXCEEDED: "BILLING_QUOTA_EXCEEDED",
  SEMANTIC_CACHE_ERROR: "SEMANTIC_CACHE_ERROR",

  // Resilience & Circuit Breaker errors
  CIRCUIT_BREAKER_OPEN: "CIRCUIT_BREAKER_OPEN",
  BULKHEAD_SATURATED: "BULKHEAD_SATURATED",
  DEADLINE_EXCEEDED: "DEADLINE_EXCEEDED",

  // Auth & Platform errors
  APP_DEACTIVATED: "APP_DEACTIVATED",
  TOKEN_EXPIRED: "TOKEN_EXPIRED",
  INVALID_TOKEN: "INVALID_TOKEN",
} as const;

/** Canonical uppercase error code type derived from ErrorCode constant values */
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

/** Standard HTTP status codes used across DevLab error definitions and clients */
export enum HttpStatus {
  OK = 200,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  PAYMENT_REQUIRED = 402,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  METHOD_NOT_ALLOWED = 405,
  REQUEST_TIMEOUT = 408,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504,
}

/**
 * Mapping of canonical ErrorCode literals to their respective default HTTP status codes.
 */
export const ERROR_CODE_HTTP_STATUS_MAP: Readonly<Record<ErrorCode, number>> =
  Object.freeze({
    INTERNAL_SERVER_ERROR: HttpStatus.INTERNAL_SERVER_ERROR,
    VALIDATION_ERROR: HttpStatus.BAD_REQUEST,
    NOT_FOUND: HttpStatus.NOT_FOUND,
    UNAUTHORIZED: HttpStatus.UNAUTHORIZED,
    FORBIDDEN: HttpStatus.FORBIDDEN,
    CONFLICT: HttpStatus.CONFLICT,
    RATE_LIMIT_EXCEEDED: HttpStatus.TOO_MANY_REQUESTS,
    BAD_REQUEST: HttpStatus.BAD_REQUEST,
    SERVICE_UNAVAILABLE: HttpStatus.SERVICE_UNAVAILABLE,
    GATEWAY_TIMEOUT: HttpStatus.GATEWAY_TIMEOUT,
    REQUEST_TIMEOUT: HttpStatus.REQUEST_TIMEOUT,

    MODEL_TIMEOUT: HttpStatus.GATEWAY_TIMEOUT,
    MODEL_RATE_LIMIT: HttpStatus.TOO_MANY_REQUESTS,
    MODEL_CONTEXT_LENGTH_EXCEEDED: HttpStatus.BAD_REQUEST,
    MODEL_PROVIDER_ERROR: HttpStatus.BAD_GATEWAY,
    MODEL_OUTPUT_INVALID: HttpStatus.UNPROCESSABLE_ENTITY,

    TOOL_EXECUTION_FAILED: HttpStatus.BAD_GATEWAY,
    TOOL_NOT_FOUND: HttpStatus.NOT_FOUND,
    TOOL_PERMISSION_DENIED: HttpStatus.FORBIDDEN,
    POLICY_VIOLATION: HttpStatus.FORBIDDEN,
    APPROVAL_TIMEOUT: HttpStatus.REQUEST_TIMEOUT,
    CHECKPOINT_ERROR: HttpStatus.INTERNAL_SERVER_ERROR,
    EXECUTION_ERROR: HttpStatus.INTERNAL_SERVER_ERROR,

    QUEUE_ERROR: HttpStatus.INTERNAL_SERVER_ERROR,
    QUEUE_BACKPRESSURE: HttpStatus.SERVICE_UNAVAILABLE,
    WORKER_ERROR: HttpStatus.INTERNAL_SERVER_ERROR,
    RAG_ERROR: HttpStatus.INTERNAL_SERVER_ERROR,
    BILLING_QUOTA_EXCEEDED: HttpStatus.PAYMENT_REQUIRED,
    SEMANTIC_CACHE_ERROR: HttpStatus.INTERNAL_SERVER_ERROR,

    CIRCUIT_BREAKER_OPEN: HttpStatus.SERVICE_UNAVAILABLE,
    BULKHEAD_SATURATED: HttpStatus.SERVICE_UNAVAILABLE,
    DEADLINE_EXCEEDED: HttpStatus.GATEWAY_TIMEOUT,

    APP_DEACTIVATED: HttpStatus.SERVICE_UNAVAILABLE,
    TOKEN_EXPIRED: HttpStatus.UNAUTHORIZED,
    INVALID_TOKEN: HttpStatus.UNAUTHORIZED,
  });

/**
 * Normalizes an error code string into its canonical UPPERCASE format.
 *
 * @param code - Raw error code string.
 * @returns Canonical uppercase error code.
 */
export function normalizeErrorCode(code: string): ErrorCode {
  const upper = code.toUpperCase() as ErrorCode;
  // If mapped directly, return uppercase variant
  if (upper in ERROR_CODE_HTTP_STATUS_MAP) {
    return upper;
  }
  // Default fallback if unmapped
  return ErrorCode.INTERNAL_SERVER_ERROR;
}

/**
 * Retrieves the canonical HTTP status code for a given ErrorCode.
 * Defaults to 500 Internal Server Error when unknown.
 *
 * @param code - The machine-readable error code.
 * @returns The associated HTTP status code.
 */
export function getHttpStatusForErrorCode(code: string): number {
  const normalized = normalizeErrorCode(code);
  return ERROR_CODE_HTTP_STATUS_MAP[normalized] ?? 500;
}
