/**
 * @file packages/agent-ui/src/components/metric-tooltip.tsx
 * @description Compact metric display wrapped in `@yuva-devlab/ui` Tooltip for exact hover inspection.
 * @module @yuva-devlab/agent-ui/components
 */

import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@yuva-devlab/ui";

export interface MetricWithTooltipProps {
  /** Compact human-readable metric string (e.g. `~23.27k tok` or `1.42s`). */
  children: ReactNode;
  /** Exact unrounded value displayed in the hover tooltip. */
  tooltip: string;
  className?: string;
}

/** Renders a compact metric with an accessible hover/focus Tooltip showing the exact value. */
export function MetricWithTooltip({
  children,
  tooltip,
  className,
}: MetricWithTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className={className}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent side="top">{tooltip}</TooltipContent>
    </Tooltip>
  );
}
