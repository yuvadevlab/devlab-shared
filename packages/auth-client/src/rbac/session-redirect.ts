/**
 * @file packages/auth-client/src/rbac/session-redirect.ts
 * @description Browser session token hydration, cleanup, 401 redirect guard,
 * and TanStack Router / React Router route-guard helpers.
 * @module @yuva-devlab/auth-client/rbac
 */

import {
  AuthErrorCode,
  AuthPrompt,
  AuthStorageKey,
} from "../constants/auth.constants";
import { isJwtExpired, parseJwtClaims } from "../jwt/jwt";
import type { AuthUser } from "../types/auth-client.types";
import {
  buildPortalLoginUrl,
  extractUserRoles,
  isPublicRoute,
  type RoleAwareUser,
} from "./rbac";

/**
 * Options for handling HTTP `401 Unauthorized` responses or protected route guards on the client.
 */
export interface UnauthorizedHandlerOptions {
  /** Base URL of DevLab Portal web app */
  portalWebUrl: string;
  /** Canonical application ID registered in DevLab Portal */
  appId: string;
  /** Public exact routes where unauthenticated/401 requests must NOT redirect to login */
  publicRoutes?: readonly string[];
  /** Public route prefixes where unauthenticated/401 requests must NOT redirect to login */
  publicRoutePrefixes?: readonly string[];
}

/**
 * Hydrates an `AuthUser` profile object from a raw JWT string without network calls.
 *
 * @param token - Raw RS256/JWT string
 * @returns Parsed `AuthUser` if structurally valid and unexpired, otherwise `null`
 */
export function buildAuthUserFromToken(token: string): AuthUser | null {
  if (!token || isJwtExpired(token)) return null;
  const claims = parseJwtClaims(token);
  if (!claims || typeof claims.sub !== "string") return null;

  const roles = extractUserRoles(claims as RoleAwareUser);
  const tenantId =
    typeof claims.tenant_id === "string"
      ? claims.tenant_id
      : typeof claims["tenantId"] === "string"
        ? (claims["tenantId"] as string)
        : undefined;

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
    name:
      typeof claims["name"] === "string"
        ? (claims["name"] as string)
        : undefined,
    roles,
    tenantId,
    avatarUrl:
      typeof claims["avatarUrl"] === "string"
        ? (claims["avatarUrl"] as string)
        : undefined,
  };
}

/**
 * Reads a valid, unexpired Portal JWT token from browser cookies or `localStorage`.
 *
 * @returns Raw JWT string if present and unexpired, otherwise `null`
 */
export function readValidBrowserToken(): string | null {
  if (typeof window === "undefined") return null;
  const cookieMatch = document.cookie
    .split("; ")
    .find(
      (row) =>
        row.startsWith(`${AuthStorageKey.TOKEN}=`) ||
        row.startsWith(`${AuthStorageKey.ACCESS_TOKEN_LEGACY}=`),
    );
  const cookieToken = cookieMatch
    ? decodeURIComponent(cookieMatch.split("=")[1] ?? "")
    : null;
  const localToken =
    window.localStorage.getItem(AuthStorageKey.TOKEN) ??
    window.localStorage.getItem(AuthStorageKey.ACCESS_TOKEN_LEGACY);
  const candidate = cookieToken || localToken;
  if (!candidate || isJwtExpired(candidate)) return null;
  return candidate;
}

/**
 * Clears Portal session tokens from `localStorage` and browser cookies.
 */
export function clearBrowserPortalSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AuthStorageKey.TOKEN);
  window.localStorage.removeItem(AuthStorageKey.USER);
  window.localStorage.removeItem(AuthStorageKey.ACCESS_TOKEN_LEGACY);
  document.cookie = `${AuthStorageKey.TOKEN}=; path=/; max-age=0`;
  document.cookie = `${AuthStorageKey.ACCESS_TOKEN_LEGACY}=; path=/; max-age=0`;
}

let isRedirectingUnauthorized = false;

/**
 * Handles an HTTP `401` response by clearing stale tokens and redirecting to Portal SSO login,
 * unless the user is currently on a public marketing/SEO route.
 *
 * @param options - Public route and Portal URL configuration
 */
export function handleUnauthorizedRedirect(
  options: UnauthorizedHandlerOptions,
): void {
  if (typeof window === "undefined" || isRedirectingUnauthorized) return;
  const onPublicRoute = isPublicRoute(
    window.location.pathname,
    options.publicRoutes ?? [],
    options.publicRoutePrefixes ?? [],
  );
  if (onPublicRoute) return;

  isRedirectingUnauthorized = true;
  clearBrowserPortalSession();
  window.location.href = buildPortalLoginUrl({
    portalWebUrl: options.portalWebUrl,
    appId: options.appId,
    redirectUrl: window.location.href,
    error: AuthErrorCode.SESSION_EXPIRED,
    prompt: AuthPrompt.LOGIN,
  });
}

/**
 * Universal route-guard helper for TanStack Router `beforeLoad` or React Router `loader` hooks.
 * Checks for a valid token in browser storage/cookies and redirects to DevLab Portal SSO
 * only when the route is protected and unauthenticated.
 *
 * @param options - Portal SSO and public route configuration
 * @returns Authenticated `AuthUser` + `token` on protected routes, or `null` on public routes
 */
export function ensureRouteAuthenticated(
  options: UnauthorizedHandlerOptions,
): { token: string; user: AuthUser } | null {
  if (typeof window === "undefined") return null;
  if (
    isPublicRoute(
      window.location.pathname,
      options.publicRoutes ?? [],
      options.publicRoutePrefixes ?? [],
    )
  ) {
    return null;
  }

  const token = readValidBrowserToken();
  const user = token ? buildAuthUserFromToken(token) : null;
  if (token && user) {
    return { token, user };
  }

  clearBrowserPortalSession();
  window.location.href = buildPortalLoginUrl({
    portalWebUrl: options.portalWebUrl,
    appId: options.appId,
    redirectUrl: window.location.href,
  });
  return null;
}
