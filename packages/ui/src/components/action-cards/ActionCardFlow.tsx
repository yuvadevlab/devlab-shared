/**
 * @file ActionCardFlow.tsx
 * @description Directional source-to-target flow strip for transfers, rollbacks, or migrations.
 */

import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Props for `ActionCardFlow`. */
export interface ActionCardFlowProps {
  fromRoleLabel: string;
  fromValue: string;
  toRoleLabel: string;
  toValue: string;
  centerLabel?: string;
  className?: string;
}

/**
 * Directional source-to-target flow strip for transfers, rollbacks, or migrations.
 */
export function ActionCardFlow({
  fromRoleLabel,
  fromValue,
  toRoleLabel,
  toValue,
  centerLabel,
  className,
}: ActionCardFlowProps) {
  return (
    <div className={cn("dl-ac-flow", className)}>
      <div className="dl-ac-flow-node">
        <span className="dl-ac-flow-role">{fromRoleLabel}</span>
        <span className="dl-ac-flow-label">{fromValue}</span>
      </div>

      <div
        className="dl-ac-flow-arrow"
        aria-label={centerLabel ?? `${fromValue} to ${toValue}`}
      >
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </div>

      <div className="dl-ac-flow-node dl-ac-flow-node--end">
        <span className="dl-ac-flow-role">{toRoleLabel}</span>
        <span className="dl-ac-flow-label">{toValue}</span>
      </div>
    </div>
  );
}
