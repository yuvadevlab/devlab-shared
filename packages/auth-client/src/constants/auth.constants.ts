/**
 * @file packages/auth-client/src/constants/auth.constants.ts
 * @description Centralized enums for URL query parameter keys and storage identifiers.
 * @module @yuva-devlab/auth-client
 */

/**
 * Standard query parameter keys used for authentication flows, redirects, and handoffs.
 */
export enum AuthQueryParamKey {
  /** Redirect target URL parameter */
  REDIRECT = "redirect",
  /** Client or application ID parameter */
  APP = "app",
  /** Primary Bearer JWT token parameter */
  TOKEN = "token",
  /** Alternative OAuth access token parameter */
  ACCESS_TOKEN = "access_token",
  /** Auth error code query parameter */
  ERROR = "error",
  /** Auth prompt behavior query parameter */
  PROMPT = "prompt",
}

/**
 * Standard authentication error codes exchanged during SSO redirects.
 */
export enum AuthErrorCode {
  /** Session or JWT has expired and requires re-authentication */
  SESSION_EXPIRED = "session_expired",
  /** Authenticated user lacks entitlement for the requested application */
  ACCESS_DENIED = "access_denied",
}

/**
 * Standard authentication prompt directives for the Portal login screen.
 */
export enum AuthPrompt {
  /** Force interactive login prompt */
  LOGIN = "login",
}

/**
 * Canonical DevLab ecosystem RBAC roles matching DevLab Portal's UserRole enum.
 */
export enum DevLabUserRole {
  /** Ecosystem-wide super administrator */
  SUPER_ADMIN = "super_admin",
  /** Organization/platform administrator */
  ADMIN = "admin",
  /** Application builder / developer */
  DEVELOPER = "developer",
  /** Operations / runtime operator */
  OPERATOR = "operator",
  /** Read-only auditor / viewer */
  READ_ONLY = "read_only",
  /** Standard workspace member */
  MEMBER = "member",
}

/**
 * Browser storage keys used for token persistence and cross-tab synchronization.
 */
export enum AuthStorageKey {
  /** Primary JWT authentication token key */
  TOKEN = "devlab_auth_token",
  /** Serialized authenticated user profile key */
  USER = "devlab_auth_user",
  /** Cross-tab session synchronization event key */
  SYNC = "devlab_auth_sync",
  /** Legacy access token fallback key */
  ACCESS_TOKEN_LEGACY = "devlab_access_token",
}
