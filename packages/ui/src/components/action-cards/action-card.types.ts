/**
 * @file action-card.types.ts
 * @description Shared enums and data contracts for Generative UI action cards.
 */

/** Visual tone variants mapped to semantic design tokens. */
export const ActionCardTone = {
  NEUTRAL: "neutral",
  POSITIVE: "positive",
  DESTRUCTIVE: "destructive",
  WARNING: "warning",
  INFO: "info",
  ACCENT: "accent",
} as const;

/** Union of supported ActionCard tone values. */
export type ActionCardTone =
  (typeof ActionCardTone)[keyof typeof ActionCardTone];

/** Execution lifecycle states for an ActionCard. */
export const ActionCardStatus = {
  PENDING: "pending",
  EXECUTING: "executing",
  EXECUTED: "executed",
  REJECTED: "rejected",
} as const;

/** Union of supported ActionCard status values. */
export type ActionCardStatus =
  (typeof ActionCardStatus)[keyof typeof ActionCardStatus];

/** Single key-value entry rendered inside `ActionCardMetaGrid`. */
export interface ActionCardMetaItem {
  key: string;
  label: string;
  value: string;
  fullWidth?: boolean;
}

/** Single row entry rendered inside `ActionCardLedger`. */
export interface ActionCardLedgerItem {
  id: string;
  title: string;
  tone?: ActionCardTone;
  amount: string;
  meta: string[];
  excluded?: boolean;
}
