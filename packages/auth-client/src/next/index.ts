/**
 * @file packages/auth-client/src/next/index.ts
 * @description Next.js Edge and SSR utilities for `@yuva-devlab/auth-client/next`.
 * Intentionally excludes `"use client"` so Edge middleware can import it safely.
 * @module @yuva-devlab/auth-client/next
 */

export * from "./middleware";
