import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Props for `<ReadOnlyBoundary>`, which disables all nested form controls when `readOnly` is active.
 */
export interface ReadOnlyBoundaryProps {
  /** When `true`, disables all nested inputs, selects, textareas, and buttons via a native `<fieldset>` */
  readOnly?: boolean;
  /** Optional notice banner rendered above the form controls when `readOnly` is `true` */
  banner?: React.ReactNode;
  /** Optional class name applied to the outer wrapper */
  className?: string;
  /** Form controls and layout content */
  children: React.ReactNode;
}

/**
 * Declarative write-mode boundary for forms and policy editors.
 * Uses a native `<fieldset disabled>` with `display: contents` so layout rules are preserved.
 *
 * @example
 * ```tsx
 * <ReadOnlyBoundary readOnly={!canWrite} banner="View-only access">
 *   <ProfileFields />
 * </ReadOnlyBoundary>
 * ```
 */
export function ReadOnlyBoundary({
  readOnly = false,
  banner,
  className,
  children,
}: ReadOnlyBoundaryProps) {
  return (
    <div className={cn("dl-readonly-boundary", className)}>
      {readOnly && banner ? (
        <div className="dl-readonly-banner" role="status">
          {banner}
        </div>
      ) : null}
      <fieldset
        disabled={readOnly}
        inert={readOnly || undefined}
        aria-disabled={readOnly || undefined}
        className="dl-readonly-fieldset"
      >
        {children}
      </fieldset>
    </div>
  );
}
