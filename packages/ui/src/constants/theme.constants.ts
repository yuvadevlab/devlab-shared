/**
 * @file packages/ui/src/constants/theme.constants.ts
 * @description Centralized theme & brand storage keys, DOM attributes, and defaults.
 * @module @yuva-devlab/ui/constants
 */

/** Canonical localStorage keys for persisting theme and brand preferences. */
export enum ThemeStorageKey {
  THEME = "yd-theme",
  BRAND = "yd-brand",
}

/** Canonical HTML root attributes updated by ThemeProvider. */
export enum ThemeAttribute {
  DATA_THEME = "data-theme",
  DATA_BRAND = "data-brand",
}

/** Default values for ThemeProvider props. */
export const THEME_DEFAULTS = Object.freeze({
  BRAND: "portal" as const,
  THEME: "system" as const,
  STORAGE_KEY: ThemeStorageKey.THEME,
  BRAND_STORAGE_KEY: ThemeStorageKey.BRAND,
  ATTRIBUTE: ThemeAttribute.DATA_THEME,
  BRAND_ATTRIBUTE: ThemeAttribute.DATA_BRAND,
});
