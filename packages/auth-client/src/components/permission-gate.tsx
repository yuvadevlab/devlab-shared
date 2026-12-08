/**
 * @file packages/auth-client/src/components/permission-gate.tsx
 * @description Declarative RBAC permission gate component and hook for DevLab React applications.
 * @module @yuva-devlab/auth-client
 */

import * as React from "react";
import { useContext } from "react";
import { DevLabUserRole } from "@/constants/auth.constants";
import { DevLabAuthContext } from "@/provider/auth-context";
import {
  extractUserRoles,
  hasAnyRole,
  hasAppAccess,
  type RoleAwareUser,
} from "@/rbac/rbac";

/**
 * Matching strategy when multiple roles are supplied to `<PermissionGate>`.
 */
export enum PermissionMatchMode {
  /** Caller must hold at least one of the specified roles */
  ANY = "any",
  /** Caller must hold every specified role */
  ALL = "all",
}

/**
 * Options evaluated by `usePermissionCheck` and `<PermissionGate>`.
 */
export interface PermissionCheckOptions {
  /** Permitted roles evaluated against the caller's role claims */
  roles?: readonly (DevLabUserRole | string)[];
  /** Role matching strategy (defaults to `PermissionMatchMode.ANY`) */
  match?: PermissionMatchMode;
  /** Optional application ID or aliases checked via `hasAppAccess` */
  appId?: string | readonly string[];
  /** Explicit boolean override combined with role/app checks via logical AND */
  allow?: boolean;
  /** Optional user override (defaults to `DevLabAuthContext.user`) */
  user?: RoleAwareUser | null;
}

/**
 * Result returned by `usePermissionCheck`.
 */
export interface PermissionCheckResult {
  /** Whether the user satisfies all configured role, app, and predicate checks */
  allowed: boolean;
  /** Whether authentication state is still loading */
  isLoading: boolean;
}

/**
 * Evaluates RBAC roles, app entitlements, and custom predicates against the active DevLab user.
 *
 * @param options - Role, app entitlement, and explicit boolean checks
 * @returns `{ allowed, isLoading }`
 */
export function usePermissionCheck(
  options: PermissionCheckOptions = {},
): PermissionCheckResult {
  const auth = useContext(DevLabAuthContext);
  const resolvedUser =
    options.user !== undefined ? options.user : (auth?.user ?? null);
  const isLoading =
    options.user === undefined ? Boolean(auth?.isLoading) : false;

  if (options.allow === false) {
    return { allowed: false, isLoading };
  }

  if (options.appId && !hasAppAccess(resolvedUser, options.appId)) {
    return { allowed: false, isLoading };
  }

  if (options.roles && options.roles.length > 0) {
    const matchMode = options.match ?? PermissionMatchMode.ANY;
    if (matchMode === PermissionMatchMode.ALL) {
      const userRoles = extractUserRoles(resolvedUser);
      const hasAll = options.roles.every((role) =>
        userRoles.includes(role.toLowerCase()),
      );
      if (!hasAll) {
        return { allowed: false, isLoading };
      }
    } else if (!hasAnyRole(resolvedUser, options.roles)) {
      return { allowed: false, isLoading };
    }
  }

  return { allowed: true, isLoading };
}

/**
 * Props for `<PermissionGate>`.
 */
export interface PermissionGateProps extends PermissionCheckOptions {
  /** Fallback rendered when access is denied (defaults to `null`) */
  fallback?: React.ReactNode;
  /** Optional loading fallback rendered while auth state is initializing */
  loadingFallback?: React.ReactNode;
  /** Content rendered when access is granted */
  children: React.ReactNode;
}

/**
 * Declarative RBAC boundary component that replaces inline role ternaries across DevLab apps.
 *
 * @example
 * ```tsx
 * <PermissionGate
 *   roles={[DevLabUserRole.SUPER_ADMIN, DevLabUserRole.ADMIN]}
 *   fallback={<AccessDeniedScreen appName="DevLab AI Studio" />}
 * >
 *   <ProvidersTable />
 * </PermissionGate>
 * ```
 */
export function PermissionGate({
  roles,
  match,
  appId,
  allow,
  user,
  fallback = null,
  loadingFallback = null,
  children,
}: PermissionGateProps): React.ReactNode {
  const { allowed, isLoading } = usePermissionCheck({
    roles,
    match,
    appId,
    allow,
    user,
  });

  if (isLoading && loadingFallback !== null) {
    return loadingFallback;
  }

  return allowed ? children : fallback;
}
