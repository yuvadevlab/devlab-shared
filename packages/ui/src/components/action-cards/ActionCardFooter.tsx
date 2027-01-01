/**
 * @file ActionCardFooter.tsx
 * @description Responsive footer with notice text and confirm/cancel actions.
 */

import { Check, Loader2, X } from "lucide-react";
import { Button } from "../button";
import { cn } from "@/lib/utils";

/** Props for `ActionCardFooter`. */
export interface ActionCardFooterProps {
  noticeText: string;
  isErrorNotice?: boolean;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmDisabled?: boolean;
  cancelDisabled?: boolean;
  isExecuting?: boolean;
  className?: string;
}

/**
 * Responsive action card footer (50/50 stacked buttons on sm, right-aligned on md/lg).
 */
export function ActionCardFooter({
  noticeText,
  isErrorNotice = false,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  confirmDisabled = false,
  cancelDisabled = false,
  isExecuting = false,
  className,
}: ActionCardFooterProps) {
  return (
    <footer className={cn("dl-ac-footer", className)}>
      <p
        className="dl-ac-footer-notice"
        data-error={isErrorNotice ? "true" : "false"}
      >
        {noticeText}
      </p>
      <div className="dl-ac-footer-actions">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={cancelDisabled || isExecuting}
          onClick={onCancel}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          {cancelLabel}
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={confirmDisabled || isExecuting}
          onClick={onConfirm}
        >
          {isExecuting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {confirmLabel}
        </Button>
      </div>
    </footer>
  );
}
