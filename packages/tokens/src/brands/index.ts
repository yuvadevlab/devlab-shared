/**
 * @file src/brands/index.ts
 * @description Central export index for all DevLab brand specifications.
 */

import { AI_STUDIO_BRAND } from "./ai-studio.tokens";
import { FINAI_BRAND } from "./fin-ai.tokens";
import { LOGS_BRAND } from "./logs.tokens";
import { ORCHESTRAI_BRAND } from "./orchestr-ai.tokens";
import { PORTAL_BRAND } from "./portal.tokens";
import { PORTFOLIO_BRAND } from "./portfolio.tokens";
import { QUANTAI_BRAND } from "./quant-ai.tokens";
import { VITALAI_BRAND } from "./vital-ai.tokens";

export { AI_STUDIO_BRAND } from "./ai-studio.tokens";
export { FINAI_BRAND } from "./fin-ai.tokens";
export { LOGS_BRAND } from "./logs.tokens";
export { ORCHESTRAI_BRAND } from "./orchestr-ai.tokens";
export { PORTAL_BRAND } from "./portal.tokens";
export { PORTFOLIO_BRAND } from "./portfolio.tokens";
export { QUANTAI_BRAND } from "./quant-ai.tokens";
export { VITALAI_BRAND } from "./vital-ai.tokens";

export const ALL_BRANDS = [
  PORTFOLIO_BRAND,
  AI_STUDIO_BRAND,
  FINAI_BRAND,
  LOGS_BRAND,
  ORCHESTRAI_BRAND,
  PORTAL_BRAND,
  QUANTAI_BRAND,
  VITALAI_BRAND,
] as const;

export const BRAND_MAP = {
  portfolio: PORTFOLIO_BRAND,
  "ai-studio": AI_STUDIO_BRAND,
  "fin-ai": FINAI_BRAND,
  logs: LOGS_BRAND,
  "orchestr-ai": ORCHESTRAI_BRAND,
  portal: PORTAL_BRAND,
  "quant-ai": QUANTAI_BRAND,
  "vital-ai": VITALAI_BRAND,
} as const;
