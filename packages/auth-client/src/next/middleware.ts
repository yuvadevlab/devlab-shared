/**
 * @file packages/auth-client/src/next/middleware.ts
 * @description Next.js Edge middleware factory enforcing DevLab Portal SSO session checks,
 * `?token=` handoff into cookies, and public marketing/SEO route bypasses.
 * @module @yuva-devlab/auth-client/next
 */

import {
  AuthErrorCode,
  AuthPrompt,
  AuthQueryParamKey,
  AuthStorageKey,
} from "../constants/auth.constants";
import {
  DEFAULT_PUBLIC_ASSET_PATHS,
  ROBOTS_NOINDEX_HEADER,
  ROBOTS_NOINDEX_VALUE,
} from "../constants/endpoints.constants";
import { isJwtExpired } from "../jwt/jwt";
import { verifyEdgeJwt } from "../jwt/edge-verify";
import { buildPortalLoginUrl, isPublicRoute } from "../rbac/rbac";

/**
 * Minimal Next.js NextRequest structural interface (avoids hard Next.js version coupling).
 */
export interface NextRequestLike {
  /** Full request URL string */
  url: string;
  /** Parsed NextURL with pathname and searchParams */
  nextUrl: {
    pathname: string;
    searchParams: URLSearchParams;
  };
  /** Request cookie store */
  cookies: {
    get(name: string): { value: string } | undefined;
  };
}

/**
 * Minimal Next.js NextResponse structural interface.
 */
export interface NextResponseLike {
  /** Response headers */
  headers: Headers;
  /** Response cookies mutator */
  cookies: {
    set(
      name: string,
      value: string,
      options?: {
        path?: string;
        maxAge?: number;
        sameSite?: "lax" | "strict" | "none";
      },
    ): void;
    delete(name: string): void;
  };
}

/**
 * Factory interface matching `NextResponse` static helpers from `next/server`.
 */
export interface NextResponseFactory {
  /** Passes the request through to Next.js */
  next(): NextResponseLike;
  /** Creates an HTTP redirect response */
  redirect(url: string | URL): NextResponseLike;
}

/**
 * Configuration for `createDevLabMiddleware`.
 */
export interface DevLabMiddlewareConfig {
  /** Canonical application ID registered in DevLab Portal (e.g. `fin-ai`, `ai-studio`) */
  appId: string;
  /** Base URL of the DevLab Portal web application */
  portalWebUrl: string;
  /** Optional Portal API base URL; when set, verifies RS256 JWKS signatures on Edge requests */
  portalApiUrl?: string;
  /** `NextResponse` from `next/server` */
  nextResponse: NextResponseFactory;
  /** Exact public marketing/SEO route paths that never require authentication */
  publicRoutes?: readonly string[];
  /** Public route prefixes (e.g. `["/blog/", "/features/"]`) */
  publicRoutePrefixes?: readonly string[];
  /** Additional public metadata/asset paths */
  publicAssetPaths?: readonly string[];
  /** Cookie max-age in seconds (default: 7 days / 604800) */
  cookieMaxAgeSeconds?: number;
}

/**
 * Creates a standardized Next.js Edge `middleware(request)` handler for DevLab consumer apps.
 *
 * Handles:
 * 1. Public metadata/asset bypass (`/robots.txt`, `/sitemap.xml`, `/opengraph-image`, etc.)
 * 2. Portal SSO `?token=` / `?access_token=` handoff into `devlab_auth_token` cookies
 * 3. Public marketing/SEO route bypass (never redirects anonymous visitors or crawlers)
 * 4. Protected route enforcement with `X-Robots-Tag: noindex, nofollow, noarchive`
 *
 * @param config - Middleware configuration
 * @returns Next.js `middleware(request)` function
 */
export function createDevLabMiddleware(config: DevLabMiddlewareConfig) {
  const exactPublicRoutes = config.publicRoutes ?? ["/"];
  const prefixPublicRoutes = config.publicRoutePrefixes ?? [];
  const assetPaths = new Set([
    ...DEFAULT_PUBLIC_ASSET_PATHS,
    ...(config.publicAssetPaths ?? []),
  ]);
  const cookieMaxAge = config.cookieMaxAgeSeconds ?? 604_800;

  return async function devLabMiddleware(
    request: NextRequestLike,
  ): Promise<NextResponseLike> {
    const { pathname, searchParams } = request.nextUrl;

    if (
      assetPaths.has(pathname) ||
      pathname.startsWith("/apple-icon") ||
      pathname.startsWith("/opengraph-image")
    ) {
      return config.nextResponse.next();
    }

    const tokenParam =
      searchParams.get(AuthQueryParamKey.TOKEN) ||
      searchParams.get(AuthQueryParamKey.ACCESS_TOKEN);

    if (tokenParam && tokenParam.trim().length > 0) {
      const cleanUrl = new URL(request.url);
      cleanUrl.searchParams.delete(AuthQueryParamKey.TOKEN);
      cleanUrl.searchParams.delete(AuthQueryParamKey.ACCESS_TOKEN);

      const isTokenValid = config.portalApiUrl
        ? Boolean(
            await verifyEdgeJwt(tokenParam, {
              portalApiUrl: config.portalApiUrl,
            }),
          )
        : !isJwtExpired(tokenParam);

      if (!isTokenValid) {
        return config.nextResponse.redirect(
          buildPortalLoginUrl({
            portalWebUrl: config.portalWebUrl,
            appId: config.appId,
            redirectUrl: cleanUrl.toString(),
            error: AuthErrorCode.SESSION_EXPIRED,
            prompt: AuthPrompt.LOGIN,
          }),
        );
      }

      const response = config.nextResponse.redirect(cleanUrl);
      response.cookies.set(AuthStorageKey.TOKEN, tokenParam, {
        path: "/",
        maxAge: cookieMaxAge,
        sameSite: "lax",
      });
      response.cookies.set(AuthStorageKey.ACCESS_TOKEN_LEGACY, tokenParam, {
        path: "/",
        maxAge: cookieMaxAge,
        sameSite: "lax",
      });
      return response;
    }

    if (isPublicRoute(pathname, exactPublicRoutes, prefixPublicRoutes)) {
      return config.nextResponse.next();
    }

    const cookieToken =
      request.cookies.get(AuthStorageKey.TOKEN)?.value ||
      request.cookies.get(AuthStorageKey.ACCESS_TOKEN_LEGACY)?.value;

    const isAuthenticated = Boolean(
      cookieToken &&
      (config.portalApiUrl
        ? await verifyEdgeJwt(cookieToken, {
            portalApiUrl: config.portalApiUrl,
          })
        : !isJwtExpired(cookieToken)),
    );
    if (!isAuthenticated) {
      const response = config.nextResponse.redirect(
        buildPortalLoginUrl({
          portalWebUrl: config.portalWebUrl,
          appId: config.appId,
          redirectUrl: request.url,
          error: cookieToken ? AuthErrorCode.SESSION_EXPIRED : undefined,
          prompt: cookieToken ? AuthPrompt.LOGIN : undefined,
        }),
      );
      response.headers.set(ROBOTS_NOINDEX_HEADER, ROBOTS_NOINDEX_VALUE);
      if (cookieToken) {
        response.cookies.delete(AuthStorageKey.TOKEN);
        response.cookies.delete(AuthStorageKey.ACCESS_TOKEN_LEGACY);
      }
      return response;
    }

    const response = config.nextResponse.next();
    response.headers.set(ROBOTS_NOINDEX_HEADER, ROBOTS_NOINDEX_VALUE);
    return response;
  };
}
