/**
 * @file packages/auth-client/src/rbac/rbac.ts
 * @description Framework-agnostic RBAC role checks, route matching, and Portal SSO URL builder.
 * @module @yuva-devlab/auth-client/rbac
 */

import {
  AuthErrorCode,
  AuthPrompt,
  AuthQueryParamKey,
  DevLabUserRole,
} from "../constants/auth.constants";
import { PLATFORM_LOGIN_PATH } from "../constants/endpoints.constants";

/**
 * Options for building a DevLab Portal SSO login redirect URL.
 */
export interface PortalLoginUrlOptions {
  /** Base URL of the DevLab Portal web application (e.g. `https://portal.yuvadevlab.com`) */
  portalWebUrl: string;
  /** Canonical application ID registered in DevLab Portal (e.g. `fin-ai`, `ai-studio`) */
  appId: string;
  /** Target URL to return to after successful authentication */
  redirectUrl: string;
  /** Optional error code such as `AuthErrorCode.SESSION_EXPIRED` */
  error?: AuthErrorCode | string;
  /** Optional prompt directive such as `AuthPrompt.LOGIN` */
  prompt?: AuthPrompt | string;
}

/**
 * Builds a canonical DevLab Portal `/login` URL with `app`, `redirect`, and optional `error`/`prompt` params.
 *
 * @param options - Portal login URL configuration
 * @returns Fully formatted Portal SSO login URL
 */
export function buildPortalLoginUrl(options: PortalLoginUrlOptions): string {
  const base = options.portalWebUrl.replace(/\/+$/, "");
  const params = new URLSearchParams({
    [AuthQueryParamKey.APP]: options.appId,
    [AuthQueryParamKey.REDIRECT]: options.redirectUrl,
  });
  if (options.error) {
    params.set(AuthQueryParamKey.ERROR, options.error);
  }
  if (options.prompt) {
    params.set(AuthQueryParamKey.PROMPT, options.prompt);
  }
  return `${base}${PLATFORM_LOGIN_PATH}?${params.toString()}`;
}

/**
 * Determines whether a URL pathname matches a public marketing or documentation route.
 * Works identically across Next.js Edge middleware, React Router, and TanStack Router.
 *
 * @param pathname - Current request or browser `location.pathname`
 * @param exactRoutes - Exact public route paths (e.g. `["/", "/features", "/about"]`)
 * @param prefixRoutes - Optional public route prefixes (e.g. `["/blog/", "/docs/"]`)
 * @returns `true` if the route is public and must never require authentication
 */
export function isPublicRoute(
  pathname: string,
  exactRoutes: readonly string[],
  prefixRoutes: readonly string[] = [],
): boolean {
  if (exactRoutes.includes(pathname)) return true;
  return prefixRoutes.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Minimal user shape required by RBAC helper functions.
 */
export interface RoleAwareUser {
  /** Primary role string */
  role?: string;
  /** Optional array of assigned roles */
  roles?: readonly string[];
  /** Authorized application IDs (`*` for wildcard access) */
  apps?: readonly string[];
}

/**
 * Extracts normalized lowercase role identifiers from an authenticated user object.
 *
 * @param user - Authenticated user or JWT claims object
 * @returns Deduplicated array of lowercase role names
 */
export function extractUserRoles(user?: RoleAwareUser | null): string[] {
  if (!user) return [];
  const collected: string[] = [];
  if (Array.isArray(user.roles)) {
    for (const r of user.roles) {
      if (typeof r === "string" && r.trim())
        collected.push(r.trim().toLowerCase());
    }
  }
  if (typeof user.role === "string" && user.role.trim()) {
    collected.push(user.role.trim().toLowerCase());
  }
  return Array.from(new Set(collected));
}

/**
 * Checks whether the user holds at least one of the specified roles.
 *
 * @param user - Authenticated user or null
 * @param allowedRoles - Roles permitted to perform the action
 * @returns `true` if the user holds any allowed role
 */
export function hasAnyRole(
  user: RoleAwareUser | null | undefined,
  allowedRoles: readonly (DevLabUserRole | string)[],
): boolean {
  const userRoles = extractUserRoles(user);
  return allowedRoles.some((role) => userRoles.includes(role.toLowerCase()));
}

/**
 * Returns `true` if the user is an ecosystem/platform administrator (`super_admin` or `admin`).
 *
 * @param user - Authenticated user or null
 */
export function isPlatformAdmin(user?: RoleAwareUser | null): boolean {
  return hasAnyRole(user, [DevLabUserRole.SUPER_ADMIN, DevLabUserRole.ADMIN]);
}

/**
 * Returns `true` if the user can create/modify workspace resources (`super_admin`, `admin`, `developer`, or `operator`).
 *
 * @param user - Authenticated user or null
 */
export function canManageWorkspaceResources(
  user?: RoleAwareUser | null,
): boolean {
  return hasAnyRole(user, [
    DevLabUserRole.SUPER_ADMIN,
    DevLabUserRole.ADMIN,
    DevLabUserRole.DEVELOPER,
    DevLabUserRole.OPERATOR,
  ]);
}

/**
 * Returns `true` if the user is entitled to access the given application (`apps` claim or admin role).
 *
 * @param user - Authenticated user or JWT claims object
 * @param appIdOrAliases - Canonical app ID or list of accepted aliases
 */
export function hasAppAccess(
  user: RoleAwareUser | null | undefined,
  appIdOrAliases: string | readonly string[],
): boolean {
  if (!user) return false;
  if (isPlatformAdmin(user)) return true;
  if (!Array.isArray(user.apps)) return false;
  if (user.apps.includes("*")) return true;
  const candidates =
    typeof appIdOrAliases === "string" ? [appIdOrAliases] : appIdOrAliases;
  return candidates.some((id) => user.apps?.includes(id));
}
