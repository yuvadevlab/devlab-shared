/**
 * @file packages/auth-client/src/provider/devlab-auth-provider.tsx
 * @description Pure client-side authentication provider managing sessions, SSO redirects, and token lifecycle.
 * @module @yuva-devlab/auth-client
 */

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AccessDeniedScreen } from "@/components/access-denied-screen";
import { AppUnavailableScreen } from "@/components/app-unavailable-screen";
import { hasAppAccess, isPublicRoute } from "@/rbac/rbac";
import {
  AuthPrompt,
  AuthQueryParamKey,
  AuthStorageKey,
  DEFAULT_PORTAL_API_URL,
  DEFAULT_PORTAL_WEB_URL,
  PLATFORM_APP_STATUS_ENDPOINT,
  APP_STATUS_POLL_INTERVAL_MS,
} from "@/constants";
import {
  AppStatus,
  type AuthUser,
  type DevLabAuthContextValue,
  type DevLabAuthProviderProps,
} from "@/types";
import { DevLabAuthContext } from "./auth-context";
import {
  buildAuthUserFromJwt,
  persistSession,
  purgeSession,
  readStoredSession,
  redirectToPortalLogin,
} from "./auth-helpers";

export { redirectToPortalLogin } from "./auth-helpers";

/**
 * Root authentication provider wrapping DevLab frontend applications.
 * Handles token persistence, SSO URL extraction, and cross-tab session synchronization.
 */
export const DevLabAuthProvider: React.FC<DevLabAuthProviderProps> = ({
  clientId,
  appId,
  appName,
  appAliases,
  enforceAppAccess = false,
  publicRoutes = [],
  publicRoutePrefixes = [],
  authUrl,
  gatewayUrl,
  portalUrl,
  children,
  customUnavailableScreen,
}) => {
  const effectiveClientId = clientId || appId || "";
  const effectiveAuthUrl = authUrl || portalUrl || DEFAULT_PORTAL_WEB_URL;
  const effectiveApiUrl = gatewayUrl || portalUrl || DEFAULT_PORTAL_API_URL;

  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [appStatus, setAppStatus] = useState<AppStatus>(AppStatus.ACTIVE);

  const refreshAppStatus = useCallback(async () => {
    if (!effectiveClientId) return;
    try {
      const apiBase = (effectiveApiUrl || "").replace(/\/+$/, "");
      if (!apiBase) return;
      const res = await fetch(
        `${apiBase}${PLATFORM_APP_STATUS_ENDPOINT}/${encodeURIComponent(effectiveClientId)}/status`,
        { headers: { Accept: "application/json" } },
      );
      if (res.ok) {
        const data = (await res.json()) as {
          status?: string;
          isActive?: boolean;
        };
        if (data.status === AppStatus.INACTIVE || data.isActive === false) {
          setAppStatus(AppStatus.INACTIVE);
          return;
        }
        if (data.status === AppStatus.MAINTENANCE) {
          setAppStatus(AppStatus.MAINTENANCE);
          return;
        }
        setAppStatus(AppStatus.ACTIVE);
      }
    } catch {
      // In offline / network glitch scenarios, fail gracefully
    }
  }, [effectiveClientId, effectiveApiUrl]);

  useEffect(() => {
    void refreshAppStatus();
    const interval = setInterval(() => {
      void refreshAppStatus();
    }, APP_STATUS_POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refreshAppStatus]);

  const login = useCallback((newToken: string, newUser: AuthUser) => {
    setToken(newToken);
    setUser(newUser);
    persistSession(newToken, newUser);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    purgeSession();
  }, []);

  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const urlToken =
          params.get(AuthQueryParamKey.TOKEN) ||
          params.get(AuthQueryParamKey.ACCESS_TOKEN);

        if (urlToken) {
          const parsedUser = buildAuthUserFromJwt(urlToken);
          if (parsedUser) {
            login(urlToken, parsedUser);

            params.delete(AuthQueryParamKey.TOKEN);
            params.delete(AuthQueryParamKey.ACCESS_TOKEN);
            const newQuery = params.toString();
            const newUrl =
              window.location.pathname +
              (newQuery ? "?" + newQuery : "") +
              window.location.hash;
            window.history.replaceState({}, document.title, newUrl);
            setIsLoading(false);
            return;
          }
        }

        const stored = readStoredSession();
        if (stored) {
          setToken(stored.token);
          setUser(stored.user);
        }
      }
    } catch {
      // Storage access disabled in restricted browser contexts
    } finally {
      setIsLoading(false);
    }
  }, [login]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === AuthStorageKey.SYNC) {
        if (!e.newValue) {
          setToken(null);
          setUser(null);
        } else {
          const stored = readStoredSession();
          if (stored) {
            setToken(stored.token);
            setUser(stored.user);
          }
        }
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const redirectToLogin = useCallback(() => {
    redirectToPortalLogin(effectiveClientId, effectiveAuthUrl);
  }, [effectiveClientId, effectiveAuthUrl]);

  const value: DevLabAuthContextValue = useMemo(
    () => ({
      isAuthenticated: Boolean(token && user),
      isLoading,
      user,
      token,
      appStatus,
      setAppStatus,
      authUrl: effectiveAuthUrl,
      clientId: effectiveClientId,
      login,
      logout,
      refreshAppStatus,
      redirectToLogin,
    }),
    [
      token,
      user,
      isLoading,
      appStatus,
      effectiveAuthUrl,
      effectiveClientId,
      login,
      logout,
      refreshAppStatus,
      redirectToLogin,
    ],
  );

  if (appStatus === AppStatus.INACTIVE || appStatus === AppStatus.MAINTENANCE) {
    if (customUnavailableScreen) return <>{customUnavailableScreen}</>;
    return (
      <AppUnavailableScreen status={appStatus} onRetry={refreshAppStatus} />
    );
  }

  const currentPath =
    typeof window !== "undefined" ? window.location.pathname : "/";
  const isProtectedRoute = !isPublicRoute(
    currentPath,
    publicRoutes,
    publicRoutePrefixes,
  );
  const acceptedApps = [effectiveClientId, ...(appAliases ?? [])].filter(
    Boolean,
  );
  if (
    enforceAppAccess &&
    !isLoading &&
    user &&
    acceptedApps.length > 0 &&
    isProtectedRoute &&
    !hasAppAccess(user, acceptedApps)
  ) {
    return (
      <AccessDeniedScreen
        appName={appName}
        userEmail={user.email}
        portalUrl={effectiveAuthUrl}
        onSwitchAccount={() => {
          logout();
          redirectToPortalLogin(effectiveClientId, effectiveAuthUrl, {
            prompt: AuthPrompt.LOGIN,
          });
        }}
      />
    );
  }

  return (
    <DevLabAuthContext.Provider value={value}>
      {children}
    </DevLabAuthContext.Provider>
  );
};
