/**
 * @file ActionCardLedger.tsx
 * @description Collapsible multi-entry batch ledger for Generative UI action cards.
 */

import { ChevronDown, ChevronUp, RotateCcw, X } from "lucide-react";
import { Button } from "../button";
import { cn } from "@/lib/utils";
import type { ActionCardLedgerItem } from "./action-card.types";

/** Props for `ActionCardLedger`. */
export interface ActionCardLedgerProps {
  items: ActionCardLedgerItem[];
  summaryText: string;
  expanded: boolean;
  onToggleExpand: () => void;
  expandLabel: string;
  collapseLabel: string;
  listLabel?: string;
  onToggleItem?: (index: number) => void;
  canToggleItems?: boolean;
  removeItemLabel?: string;
  restoreItemLabel?: string;
  className?: string;
}

/**
 * Responsive batch ledger that renders compact rows on md/lg and stacked rows on sm.
 */
export function ActionCardLedger({
  items,
  summaryText,
  expanded,
  onToggleExpand,
  expandLabel,
  collapseLabel,
  listLabel,
  onToggleItem,
  canToggleItems = false,
  removeItemLabel = "Remove",
  restoreItemLabel = "Restore",
  className,
}: ActionCardLedgerProps) {
  return (
    <div className={cn("dl-ac-ledger", className)}>
      <div className="dl-ac-ledger-toolbar">
        <span className="dl-ac-ledger-summary">{summaryText}</span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          aria-expanded={expanded}
          onClick={onToggleExpand}
        >
          {expanded ? collapseLabel : expandLabel}
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </Button>
      </div>

      {expanded && (
        <ul className="dl-ac-ledger-rows" aria-label={listLabel}>
          {items.map((item, index) => (
            <li
              key={item.id}
              className="dl-ac-ledger-row"
              data-excluded={item.excluded ? "true" : "false"}
            >
              <div className="dl-ac-ledger-main">
                <span
                  className="dl-ac-ledger-dot"
                  data-tone={item.tone ?? "positive"}
                />
                <span className="dl-ac-ledger-title">{item.title}</span>
              </div>

              <span className="dl-ac-ledger-meta">
                {item.meta.map((entry, metaIdx) => (
                  <span key={`${item.id}-meta-${metaIdx}`}>
                    {metaIdx > 0 && <span aria-hidden="true"> · </span>}
                    <span>{entry}</span>
                  </span>
                ))}
              </span>
              <span className="dl-ac-ledger-amount">{item.amount}</span>

              {canToggleItems && onToggleItem && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label={
                    item.excluded ? restoreItemLabel : removeItemLabel
                  }
                  onClick={() => onToggleItem(index)}
                >
                  {item.excluded ? (
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
