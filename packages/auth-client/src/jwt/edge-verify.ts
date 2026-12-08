/**
 * @file packages/auth-client/src/jwt/edge-verify.ts
 * @description Zero-dependency Web Crypto RS256 JWKS signature verifier for Edge middleware and SSR.
 * @module @yuva-devlab/auth-client/jwt
 */

import { DEFAULT_JWKS_PATH } from "../constants/endpoints.constants";
import { decodeBase64, isJwtExpired, type JwtClaims } from "./jwt";

interface EdgeJwkRecord {
  readonly kid?: string;
  readonly kty?: string;
  readonly alg?: string;
  readonly [key: string]: unknown;
}

interface CachedJwksKeys {
  readonly keys: readonly EdgeJwkRecord[];
  readonly expiresAt: number;
}

const JWKS_EDGE_CACHE_TTL_MS = 3_600_000;
const JWKS_FETCH_TIMEOUT_MS = 5_000;
const jwksCache = new Map<string, CachedJwksKeys>();

function decodeBase64UrlBytes(input: string): Uint8Array {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLength = (4 - (base64.length % 4)) % 4;
  const padded = base64.padEnd(base64.length + padLength, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function fetchEdgeJwks(
  jwksUrl: string,
): Promise<readonly EdgeJwkRecord[]> {
  const now = Date.now();
  const cached = jwksCache.get(jwksUrl);
  if (cached && cached.expiresAt > now) {
    return cached.keys;
  }

  const res = await fetch(jwksUrl, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(JWKS_FETCH_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`JWKS fetch failed (${res.status})`);
  }

  const body = (await res.json()) as { keys?: readonly EdgeJwkRecord[] };
  const keys = body.keys ?? [];
  jwksCache.set(jwksUrl, { keys, expiresAt: now + JWKS_EDGE_CACHE_TTL_MS });
  return keys;
}

/**
 * Verifies an RS256 JWT signature against the Portal JWKS endpoint using Web Crypto (`crypto.subtle`)
 * and checks expiration. Returns decoded claims or `null` when invalid/expired.
 */
export async function verifyEdgeJwt(
  token: string,
  options: { portalApiUrl: string },
): Promise<JwtClaims | null> {
  if (!token || isJwtExpired(token)) {
    return null;
  }

  const parts = token.trim().split(".");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return null;
  }

  try {
    const header = JSON.parse(decodeBase64(parts[0])) as {
      alg?: string;
      kid?: string;
    };
    if (header.alg !== "RS256") {
      return null;
    }

    const jwksUrl = `${options.portalApiUrl.replace(/\/+$/, "")}${DEFAULT_JWKS_PATH}`;
    const keys = await fetchEdgeJwks(jwksUrl);
    const matchingKey = header.kid
      ? keys.find((k) => k.kid === header.kid)
      : keys[0];
    if (!matchingKey) {
      return null;
    }

    const cryptoKey = await crypto.subtle.importKey(
      "jwk",
      matchingKey as JsonWebKey,
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"],
    );

    const signingInput = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const signature = decodeBase64UrlBytes(parts[2]);
    const valid = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      cryptoKey,
      signature as unknown as BufferSource,
      signingInput,
    );
    if (!valid) {
      return null;
    }

    return JSON.parse(decodeBase64(parts[1])) as JwtClaims;
  } catch {
    return null;
  }
}
