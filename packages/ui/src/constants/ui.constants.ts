/**
 * @file packages/ui/src/constants/ui.constants.ts
 * @description Centralized UI interaction timings, pagination defaults, and keyboard/theme enums.
 * @module @yuva-devlab/ui/constants
 */

/** Default duration in milliseconds before copy-to-clipboard confirmation resets. */
export const COPY_FEEDBACK_RESET_MS = 2_000;

/** Default delay in milliseconds before reasoning panels auto-collapse after completion. */
export const REASONING_AUTO_COLLAPSE_DELAY_MS = 650;

/** Default page size for DataTable pagination. */
export const DEFAULT_TABLE_PAGE_SIZE = 10;

/** Canonical keyboard key identifiers used in UI event handlers. */
export enum KeyboardKey {
  ENTER = "Enter",
  ESCAPE = "Escape",
  TAB = "Tab",
  SPACE = " ",
  ARROW_UP = "ArrowUp",
  ARROW_DOWN = "ArrowDown",
  ARROW_LEFT = "ArrowLeft",
  ARROW_RIGHT = "ArrowRight",
}
