/**
 * @file packages/auth-server/src/constants/auth.constants.ts
 * @description Centralized constants and header keys for server-side authentication.
 * @module @yuva-devlab/auth-server
 */

/** Standard Authorization HTTP header name (lowercase for case-insensitive lookup) */
export const DEFAULT_AUTH_HEADER = "authorization";

/** Standard machine-to-machine API key HTTP header name */
export const DEFAULT_API_KEY_HEADER = "x-api-key";

/** Standard Bearer token prefix */
export const DEFAULT_BEARER_PREFIX = "Bearer ";

/** Canonical RFC 7517 JSON Web Key Set (JWKS) discovery endpoint path */
export const DEFAULT_JWKS_PATH = "/.well-known/jwks.json";

/** Canonical RFC 8414 OpenID Connect configuration discovery path */
export const DEFAULT_OPENID_CONFIG_PATH = "/.well-known/openid-configuration";

/** Default cache time-to-live for fetched RS256 JWKS public keys (1 hour) */
export const DEFAULT_JWKS_CACHE_TTL_MS = 3_600_000;

/** Default cache time-to-live for validated M2M API keys (5 minutes) */
export const DEFAULT_API_KEY_CACHE_TTL_MS = 300_000;

/** Default public endpoints bypassing mandatory authentication */
export const DEFAULT_PUBLIC_PATHS = Object.freeze([
  "/health",
  "/ready",
  "/live",
  "/metrics",
]);

/** HTTP Status Code for unauthenticated requests */
export const HTTP_STATUS_UNAUTHORIZED = 401;

/** HTTP Status Code for unauthorized / forbidden role requests */
export const HTTP_STATUS_FORBIDDEN = 403;

/** HTTP Status Code returned when an application is deactivated or killed */
export const HTTP_STATUS_SERVICE_UNAVAILABLE = 503;

/** Canonical prefix for machine-to-machine API keys */
export const API_KEY_PREFIX = "dlk_";

/** Canonical wildcard scope identifier */
export const WILDCARD_SCOPE = "*";

/** Default API key validation path relative to the auth server base URL */
export const DEFAULT_API_KEY_VALIDATE_PATH = "/api/v1/api-keys/validate";

/** Standard HTTP headers used by @yuva-devlab/auth-server */
export const AuthHttpHeader = {
  ACCEPT: "Accept",
  AUTHORIZATION: "Authorization",
  CONTENT_TYPE: "Content-Type",
} as const;

/** Standard media types used by @yuva-devlab/auth-server */
export const AuthMediaType = {
  APPLICATION_JSON: "application/json",
} as const;

/** Default timeout in milliseconds when fetching remote JWKS public keys */
export const DEFAULT_JWKS_FETCH_TIMEOUT_MS = 5_000;

/** Default timeout in milliseconds when validating M2M API keys */
export const DEFAULT_M2M_VALIDATE_TIMEOUT_MS = 5_000;

/** Canonical asymmetric JWT signing algorithm enforced by DevLab auth */
export const SUPPORTED_JWT_ALGORITHM = "RS256";

/** Centralized error messages for @yuva-devlab/auth-server */
export const AUTH_SERVER_ERROR_MESSAGES = Object.freeze({
  MALFORMED_API_KEY: "Malformed API key: expected 'dlk_' prefix",
  MISSING_AUTH_URL:
    "M2mApiKeyValidator: authUrl or portalUrl must be explicitly configured for validation",
  INVALID_API_KEY: "Invalid machine API key",
  AUTH_SERVICE_UNREACHABLE:
    "Authentication service unreachable for API key verification",
  APP_MAINTENANCE: "Application is currently undergoing scheduled maintenance",
  APP_DEACTIVATED:
    "Application has been deactivated by platform administrators",
});
