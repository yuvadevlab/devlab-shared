/**
 * @file src/core/root.ts
 * @description Universal baseline palette, surface defaults, and interactive resets.
 */

import type { BrandPalette } from "../schema/tokens.schema";
import { PORTFOLIO_BRAND } from "../brands/portfolio.tokens";

/**
 * Universal root fallback palette for light mode (defaults to Portfolio theme).
 */
export const ROOT_LIGHT_PALETTE: BrandPalette = PORTFOLIO_BRAND.light;

/**
 * Universal root fallback palette for dark mode (defaults to Portfolio theme).
 */
export const ROOT_DARK_PALETTE: BrandPalette = PORTFOLIO_BRAND.dark;

/**
 * Universal root chart fallback palette (defaults to Portfolio theme).
 */
export const ROOT_CHARTS = {
  "chart-1": "oklch(0.62 0.125 182)",
  "chart-2": "oklch(0.65 0.13 245)",
  "chart-3": "oklch(0.74 0.14 75)",
  "chart-4": "oklch(0.68 0.15 160)",
  "chart-5": "oklch(0.66 0.16 20)",
} as const;

/**
 * Baseline interactive reset styles governed by Cascade Layer @layer dl-base.
 */
export const BASE_RESETS_CSS = `
@layer dl-base {
  /* Mobile touch & tap response */
  html {
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
  }

  button,
  a,
  select,
  summary,
  [role="button"],
  [role="tab"],
  [type="button"],
  [type="submit"],
  [type="reset"] {
    cursor: pointer;
  }

  button:disabled,
  a[aria-disabled="true"],
  [aria-disabled="true"],
  [type="button"]:disabled,
  [type="submit"]:disabled {
    cursor: not-allowed;
  }

  :focus:not(:focus-visible) {
    outline: none;
  }

  ::selection {
    background: color-mix(in oklab, var(--primary) 28%, transparent);
  }

  * {
    scrollbar-width: thin;
    scrollbar-color: var(--border) transparent;
  }
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  ::-webkit-scrollbar-thumb {
    background: var(--border);
    border-radius: 9999px;
  }

  button,
  input,
  select,
  textarea {
    letter-spacing: 0;
    font-family: inherit;
  }

  [role="option"] {
    position: relative;
  }

  [data-slot="breadcrumb-separator"] svg {
    width: 0.875rem;
    height: 0.875rem;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      scroll-behavior: auto !important;
    }
  }
}
`;
