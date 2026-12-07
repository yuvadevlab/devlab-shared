/**
 * @file packages/auth-client/src/provider/session-storage.ts
 * @description Cookie-prioritized JWT hydration helpers for DevLabAuthProvider.
 * @module @yuva-devlab/auth-client
 */

import type { AuthUser } from "@/types";
import { AuthStorageKey } from "@/constants";

/**
 * Decodes base64url JWT payload safely in the browser.
 */
export function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1]!.replace(/-/g, "+").replace(/_/g, "/");
    const jsonStr = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonStr) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/**
 * Extracts a typed {@link AuthUser} from a raw JWT string if valid.
 */
export function buildAuthUserFromJwt(token: string): AuthUser | null {
  const payload = parseJwtPayload(token);
  if (!payload || !payload.sub) return null;
  return {
    id: String(payload.sub),
    email: typeof payload.email === "string" ? payload.email : undefined,
    name: typeof payload.name === "string" ? payload.name : undefined,
    roles: Array.isArray(payload.roles)
      ? (payload.roles as string[])
      : typeof payload.role === "string"
        ? [payload.role]
        : [],
    apps: Array.isArray(payload.apps) ? (payload.apps as string[]) : undefined,
    tenantId:
      typeof payload.tenant_id === "string"
        ? payload.tenant_id
        : typeof payload.tenantId === "string"
          ? payload.tenantId
          : undefined,
    tenantSlug:
      typeof payload.tenant_slug === "string" ? payload.tenant_slug : undefined,
    tenantName:
      typeof payload.tenant_name === "string" ? payload.tenant_name : undefined,
  };
}

/**
 * Reads the SSO JWT token from browser cookies if available.
 */
export function readCookieToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(
      `(?:^|;\\s*)(?:${AuthStorageKey.TOKEN}|${AuthStorageKey.ACCESS_TOKEN_LEGACY})=([^;]+)`,
    ),
  );
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

/**
 * Reads persisted token and user, prioritizing fresh middleware-set cookies over `localStorage`.
 */
export function readStoredSession(
  onSync: (token: string, user: AuthUser) => void,
): { token: string; user: AuthUser } | null {
  const cookieToken = readCookieToken();
  const storageToken =
    localStorage.getItem(AuthStorageKey.TOKEN) ||
    localStorage.getItem(AuthStorageKey.ACCESS_TOKEN_LEGACY);

  if (cookieToken && cookieToken !== storageToken) {
    const cookieUser = buildAuthUserFromJwt(cookieToken);
    if (cookieUser) {
      onSync(cookieToken, cookieUser);
      return { token: cookieToken, user: cookieUser };
    }
  }

  const storedToken = cookieToken || storageToken;
  const storedUser = localStorage.getItem(AuthStorageKey.USER);
  if (!storedToken) return null;

  if (!storedUser) {
    const derivedUser = buildAuthUserFromJwt(storedToken);
    return derivedUser ? { token: storedToken, user: derivedUser } : null;
  }

  const parsedUser = JSON.parse(storedUser) as AuthUser;
  const payload = parseJwtPayload(storedToken);
  const apps = Array.isArray(payload?.apps)
    ? (payload.apps as string[])
    : parsedUser.apps;
  return {
    token: storedToken,
    user: apps !== undefined ? { ...parsedUser, apps } : parsedUser,
  };
}
