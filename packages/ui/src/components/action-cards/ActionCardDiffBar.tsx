/**
 * @file ActionCardDiffBar.tsx
 * @description Before/after progress bar comparison for limit, budget, or allocation changes.
 */

import { cn } from "@/lib/utils";

/** Props for `ActionCardDiffBar`. */
export interface ActionCardDiffBarProps {
  label: string;
  beforeValue: string;
  afterValue: string;
  percentFill: number;
  className?: string;
}

/**
 * Visual before/after progress comparison for limit, budget, or allocation updates.
 */
export function ActionCardDiffBar({
  label,
  beforeValue,
  afterValue,
  percentFill,
  className,
}: ActionCardDiffBarProps) {
  const clamped = Math.max(0, Math.min(100, percentFill));

  return (
    <div className={cn("dl-ac-diff", className)}>
      <div className="dl-ac-diff-row">
        <span className="dl-ac-meta-label">{label}</span>
        <div className="dl-ac-diff-values">
          <span className="dl-ac-diff-before">{beforeValue}</span>
          <span aria-hidden="true">→</span>
          <span className="dl-ac-diff-after">{afterValue}</span>
        </div>
      </div>
      <div
        className="dl-ac-diff-track"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="dl-ac-diff-fill"
          style={{ inlineSize: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
