/**
 * @file packages/auth-server/src/rbac/roles.ts
 * @description Canonical DevLab ecosystem RBAC roles, metadata keys, and tenant-isolation helpers.
 * @module @yuva-devlab/auth-server/rbac
 */

import type { JwtPayload } from "../types/auth.types";

/**
 * Metadata key used by `@Public()` decorators to bypass authentication guards.
 */
export const DEVLAB_IS_PUBLIC_KEY = "isPublic";

/**
 * Metadata key used by `@Roles(...)` decorators to enforce RBAC permissions.
 */
export const DEVLAB_ROLES_KEY = "devlab_roles";

/**
 * Canonical DevLab RBAC roles aligned with DevLab Portal's UserRole enum.
 */
export enum DevLabAuthRole {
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
 * Authenticated principal attached to inbound server requests (JWT user or Portal M2M key).
 */
export type DevLabRequestUser =
  | (JwtPayload & {
      /** Indicates JWT user session rather than M2M key */
      m2m?: false;
      /** Optional role array claim */
      roles?: readonly string[];
      /** Optional camelCase tenant ID fallback */
      tenantId?: string;
    })
  | {
      /** Indicates internal Portal M2M API key (`dlk_*`) */
      m2m: true;
      /** Optional subject identifier */
      sub?: string;
      /** Optional role string */
      role?: string;
      /** Optional role array */
      roles?: readonly string[];
      /** Optional snake_case tenant ID */
      tenant_id?: string;
      /** Optional camelCase tenant ID */
      tenantId?: string;
    };

/**
 * Returns `true` when the request was authenticated via an internal Portal M2M API key (`dlk_*`).
 *
 * @param user - Authenticated request user
 */
export function isM2mCaller(user?: DevLabRequestUser | null): boolean {
  return Boolean(user && "m2m" in user && user.m2m === true);
}

/**
 * Extracts normalized lowercase role identifiers from a server request user.
 *
 * @param user - Authenticated request user
 * @returns Deduplicated array of lowercase role names
 */
export function extractAuthRoles(user?: DevLabRequestUser | null): string[] {
  if (!user) return [];
  const raw: string[] = [];
  if (Array.isArray(user.roles)) {
    for (const r of user.roles) {
      if (typeof r === "string" && r.trim()) raw.push(r.trim().toLowerCase());
    }
  }
  if (typeof user.role === "string" && user.role.trim()) {
    raw.push(user.role.trim().toLowerCase());
  }
  return Array.from(new Set(raw));
}

/**
 * Returns `true` when the caller is a platform/ecosystem admin (`super_admin` or `admin`)
 * or an internal M2M service caller.
 *
 * @param user - Authenticated request user
 */
export function isPlatformAdminUser(user?: DevLabRequestUser | null): boolean {
  if (isM2mCaller(user)) return !extractAuthTenantId(user);
  const roles = extractAuthRoles(user);
  return (
    roles.includes(DevLabAuthRole.SUPER_ADMIN) ||
    roles.includes(DevLabAuthRole.ADMIN)
  );
}

/**
 * Extracts the caller's tenant ID from JWT claims (`tenant_id` or `tenantId`).
 *
 * @param user - Authenticated request user
 * @returns Trimmed tenant UUID or `undefined`
 */
export function extractAuthTenantId(
  user?: DevLabRequestUser | null,
): string | undefined {
  if (!user) return undefined;
  if (typeof user.tenant_id === "string" && user.tenant_id.trim()) {
    return user.tenant_id.trim();
  }
  if (typeof user.tenantId === "string" && user.tenantId.trim()) {
    return user.tenantId.trim();
  }
  return undefined;
}

/**
 * Checks whether a caller is authorized to access a tenant-scoped resource.
 * Platform admins and M2M callers are always permitted; non-admins must match `resourceTenantId`.
 *
 * @param user - Authenticated request user
 * @param resourceTenantId - Tenant ID owning the target resource
 * @returns `true` if access is permitted, `false` otherwise
 */
export function hasTenantAccess(
  user: DevLabRequestUser | null | undefined,
  resourceTenantId: string | null | undefined,
): boolean {
  if (isPlatformAdminUser(user)) return true;
  const callerTenantId = extractAuthTenantId(user);
  return Boolean(callerTenantId && resourceTenantId === callerTenantId);
}

/**
 * Checks whether a caller is entitled to access a target application based on `apps` JWT claims.
 * Platform admins and M2M callers are always permitted; legacy tokens without `apps` are allowed.
 *
 * @param user - Authenticated request user
 * @param appIdOrAliases - Canonical app ID or list of accepted aliases (e.g. `["devlab-ai-studio", "ai-studio"]`)
 * @returns `true` if access is permitted, `false` otherwise
 */
export function hasAppAccess(
  user: (DevLabRequestUser & { apps?: readonly string[] }) | null | undefined,
  appIdOrAliases: string | readonly string[],
): boolean {
  if (!user) return false;
  if (isPlatformAdminUser(user)) return true;
  if (!Array.isArray(user.apps)) return false;
  if (user.apps.includes("*")) return true;
  const candidates =
    typeof appIdOrAliases === "string" ? [appIdOrAliases] : appIdOrAliases;
  return candidates.some((id) => user.apps?.includes(id));
}
