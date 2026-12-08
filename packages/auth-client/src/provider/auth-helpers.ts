/**
 * @file packages/auth-client/src/provider/auth-helpers.ts
 * @description Authentication session storage utilities and JWT redirect helpers.
 * @module @yuva-devlab/auth-client
 */

import type { AuthUser } from "@/types";
import {
  AuthPrompt,
  AuthQueryParamKey,
  AuthStorageKey,
  DEFAULT_PORTAL_WEB_URL,
  PLATFORM_FORGOT_PASSWORD_PATH,
  PLATFORM_LOGIN_PATH,
} from "@/constants";

export const STORAGE_KEY_TOKEN = AuthStorageKey.TOKEN;
export const STORAGE_KEY_USER = AuthStorageKey.USER;
export const STORAGE_SYNC_EVENT = AuthStorageKey.SYNC;

import { readStoredSession as readSessionWithSync } from "./session-storage";

export { buildAuthUserFromJwt, parseJwtPayload } from "./session-storage";

/**
 * Reads persisted token and user, prioritizing fresh middleware-set cookies over `localStorage`.
 */
export function readStoredSession(): { token: string; user: AuthUser } | null {
  return readSessionWithSync(persistSession);
}

/**
 * Triggers a browser redirect to the central identity provider SSO login.
 */
export function redirectToPortalLogin(
  clientId: string,
  authUrl?: string,
  options?: { prompt?: AuthPrompt | string },
): void {
  if (typeof window === "undefined") return;
  const baseUrl = (authUrl || DEFAULT_PORTAL_WEB_URL).replace(/\/+$/, "");

  const currentUrl = window.location.href;
  const targetUrl = new URL(PLATFORM_LOGIN_PATH, baseUrl);
  targetUrl.searchParams.set(AuthQueryParamKey.APP, clientId);
  targetUrl.searchParams.set(AuthQueryParamKey.REDIRECT, currentUrl);
  if (options?.prompt) {
    targetUrl.searchParams.set(AuthQueryParamKey.PROMPT, options.prompt);
  }
  window.location.href = targetUrl.toString();
}

/**
 * Persists session token and user profile into browser storage and cookie.
 */
export function persistSession(token: string, user: AuthUser): void {
  try {
    localStorage.setItem(AuthStorageKey.TOKEN, token);
    localStorage.setItem(AuthStorageKey.ACCESS_TOKEN_LEGACY, token);
    if (typeof document !== "undefined") {
      document.cookie = `${AuthStorageKey.ACCESS_TOKEN_LEGACY}=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
    }
    localStorage.setItem(AuthStorageKey.USER, JSON.stringify(user));
    localStorage.setItem(AuthStorageKey.SYNC, String(Date.now()));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

/**
 * Purges session token and user profile from browser storage and cookies,
 * optionally notifying a backend logout revocation endpoint.
 */
export function purgeSession(options?: { logoutUrl?: string }): void {
  try {
    if (options?.logoutUrl && typeof fetch === "function") {
      void fetch(options.logoutUrl, {
        method: "POST",
        keepalive: true,
        credentials: "include",
      }).catch(() => undefined);
    }
    localStorage.removeItem(AuthStorageKey.TOKEN);
    localStorage.removeItem(AuthStorageKey.ACCESS_TOKEN_LEGACY);
    if (typeof document !== "undefined") {
      document.cookie = `${AuthStorageKey.TOKEN}=; path=/; max-age=0; SameSite=Lax`;
      document.cookie = `${AuthStorageKey.ACCESS_TOKEN_LEGACY}=; path=/; max-age=0; SameSite=Lax`;
    }
    localStorage.removeItem(AuthStorageKey.USER);
    localStorage.setItem(AuthStorageKey.SYNC, "");
  } catch {
    // Ignore storage errors
  }
}

/**
 * Resolves the appropriate password reset URL. If a custom URL is provided, it is returned.
 * Otherwise, if central authUrl is available, creates a direct link to the central portal SSO:
 * `${authUrl}/forgot-password?redirect=${returnUrl}&app=${clientId}`
 * Falls back to "/forgot-password" if neither is configured.
 */
export function resolveForgotPasswordUrl(
  customUrl?: string,
  authUrl?: string,
  clientId?: string,
): string {
  // If consumer explicitly provided a custom recovery URL, respect it
  if (customUrl) {
    return customUrl;
  }

  const centralAuth = (authUrl || DEFAULT_PORTAL_WEB_URL).replace(/\/+$/, "");

  // If central auth provider URL is known and running in browser, build central SSO recovery link
  if (centralAuth && typeof window !== "undefined") {
    const returnUrl = window.location.href;
    const targetUrl = new URL(PLATFORM_FORGOT_PASSWORD_PATH, centralAuth);
    targetUrl.searchParams.set(AuthQueryParamKey.REDIRECT, returnUrl);
    if (clientId) {
      targetUrl.searchParams.set(AuthQueryParamKey.APP, clientId);
    }
    return targetUrl.toString();
  }

  return PLATFORM_FORGOT_PASSWORD_PATH;
}

/**
 * Normalizes an API authentication response payload into an AuthUser instance.
 */
export function toAuthUser(
  rawUser: Record<string, unknown> | undefined,
  fallbackEmail: string,
): AuthUser {
  const user = rawUser || {};
  const email =
    typeof user.email === "string" ? user.email : fallbackEmail.trim();
  const name =
    typeof user.name === "string" ? user.name : email.split("@")[0] || "User";

  const roles = Array.isArray(user.roles)
    ? (user.roles as string[])
    : typeof user.role === "string"
      ? [user.role]
      : [];

  return {
    id: typeof user.id === "string" ? user.id : "",
    email,
    name,
    roles,
    tenantId: typeof user.tenantId === "string" ? user.tenantId : undefined,
    tenantSlug:
      typeof user.tenantSlug === "string" ? user.tenantSlug : undefined,
    tenantName:
      typeof user.tenantName === "string" ? user.tenantName : undefined,
    avatarUrl: typeof user.avatarUrl === "string" ? user.avatarUrl : undefined,
  };
}

/**
 * Sends a JSON POST request to an authentication endpoint and extracts the normalized data payload.
 */
export async function executeAuthRequest(
  endpoint: string,
  payload: Record<string, unknown>,
): Promise<{ accessToken: string; user?: Record<string, unknown> }> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = (await res.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    const message =
      (errorData.message as string) ||
      `Authentication request failed with status ${res.status}`;
    throw new Error(message);
  }

  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  const raw =
    json && typeof json === "object" && "data" in json && json.data
      ? (json.data as Record<string, unknown>)
      : json;

  return raw as { accessToken: string; user?: Record<string, unknown> };
}
