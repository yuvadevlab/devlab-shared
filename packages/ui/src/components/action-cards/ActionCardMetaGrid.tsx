/**
 * @file ActionCardMetaGrid.tsx
 * @description Responsive 3 -> 2 column metadata tray for Generative UI action cards.
 */

import { cn } from "@/lib/utils";
import type { ActionCardMetaItem } from "./action-card.types";

/** Props for `ActionCardMetaGrid`. */
export interface ActionCardMetaGridProps {
  items: ActionCardMetaItem[];
  className?: string;
}

/**
 * Responsive 3 -> 2 column metadata grid driven by container width.
 */
export function ActionCardMetaGrid({
  items,
  className,
}: ActionCardMetaGridProps) {
  if (items.length === 0) return null;

  return (
    <dl className={cn("dl-ac-meta-grid", className)}>
      {items.map((item) => (
        <div
          key={item.key}
          className={cn(
            "dl-ac-meta-cell",
            item.fullWidth && "dl-ac-meta-cell--full",
          )}
        >
          <dt className="dl-ac-meta-label">{item.label}</dt>
          <dd className="dl-ac-meta-value">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
