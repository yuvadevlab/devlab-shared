/**
 * @file ActionCardShell.tsx
 * @description Container-queried root shell for Generative UI action cards across AI apps.
 */

import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ActionCardStatus, ActionCardTone } from "./action-card.types";

/** Props for `ActionCardShell`. */
export interface ActionCardShellProps {
  title: string;
  subtitle?: string;
  icon: ReactNode;
  tone?: ActionCardTone;
  status: ActionCardStatus;
  statusLabel?: string;
  typeLabel?: string;
  heroValue?: string;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/**
 * Container-queried root shell for Generative UI action cards across AI apps.
 */
export function ActionCardShell({
  title,
  subtitle,
  icon,
  tone = ActionCardTone.NEUTRAL,
  status,
  statusLabel,
  typeLabel,
  heroValue,
  children,
  footer,
  className,
}: ActionCardShellProps) {
  return (
    <section
      className={cn("dl-action-card", className)}
      data-tone={tone}
      data-status={status}
      aria-label={title}
    >
      <header className="dl-ac-header">
        <div className="dl-ac-header-left">
          <div className="dl-ac-icon-box" aria-hidden="true">
            {icon}
          </div>
          <div className="dl-ac-title-group">
            <h4 className="dl-ac-title">{title}</h4>
            {subtitle && <p className="dl-ac-subtitle">{subtitle}</p>}
          </div>
        </div>

        <div className="dl-ac-header-right">
          {heroValue && <span className="dl-ac-hero-value">{heroValue}</span>}
          {typeLabel && <span className="dl-ac-type-pill">{typeLabel}</span>}
          {statusLabel && (
            <span className="dl-ac-status-pill" data-status={status}>
              {status === ActionCardStatus.EXECUTING ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : (
                <span className="dl-ac-status-dot" aria-hidden="true" />
              )}
              {statusLabel}
            </span>
          )}
        </div>
      </header>

      {children}
      {footer}
    </section>
  );
}
