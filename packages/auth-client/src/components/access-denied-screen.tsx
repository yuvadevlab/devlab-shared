/**
 * @file packages/auth-client/src/components/access-denied-screen.tsx
 * @description Universal theme-inheriting full-screen error view when a signed-in user lacks app access.
 * @module @yuva-devlab/auth-client
 */

import React from "react";
import { ShieldAlert, LogOut, ArrowUpRight } from "lucide-react";
import { ACCESS_DENIED_COPY } from "@/constants";

/**
 * Properties for {@link AccessDeniedScreen}.
 */
export interface AccessDeniedScreenProps {
  /** Optional application display name shown in the description */
  readonly appName?: string;
  /** Signed-in user's email address so they know which account is active */
  readonly userEmail?: string;
  /** Optional Portal base URL for the "Go to DevLab Portal" action */
  readonly portalUrl?: string;
  /** Optional callback to sign out and switch accounts */
  readonly onSwitchAccount?: () => void;
}

/**
 * Renders a full-screen, theme-inheriting 403 access-denied view using consumer CSS tokens.
 */
export const AccessDeniedScreen: React.FC<AccessDeniedScreenProps> = ({
  appName,
  userEmail,
  portalUrl,
  onSwitchAccount,
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "var(--background, #09090b)",
        color: "var(--foreground, #f4f4f5)",
        fontFamily: "var(--font-sans, system-ui, -apple-system, sans-serif)",
        padding: "24px",
        boxSizing: "border-box",
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          backgroundColor: "rgba(239, 68, 68, 0.14)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "24px",
        }}
      >
        <ShieldAlert size={32} color="#ef4444" />
      </div>

      <h1
        style={{
          fontSize: "24px",
          fontWeight: 600,
          margin: "0 0 12px 0",
          letterSpacing: "-0.025em",
        }}
      >
        {ACCESS_DENIED_COPY.TITLE}
      </h1>

      {userEmail && (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "4px 12px",
            borderRadius: "9999px",
            backgroundColor: "var(--secondary, #27272a)",
            color: "var(--secondary-foreground, #fafafa)",
            border: "1px solid var(--border, #3f3f46)",
            fontSize: "13px",
            marginBottom: "16px",
          }}
        >
          Signed in as {userEmail}
        </div>
      )}

      <p
        style={{
          fontSize: "15px",
          color: "var(--muted-foreground, #a1a1aa)",
          maxWidth: "480px",
          lineHeight: 1.6,
          margin: "0 0 32px 0",
        }}
      >
        {appName
          ? `Your account does not have permission to access ${appName}. Ask your organization administrator to grant access in DevLab Portal.`
          : ACCESS_DENIED_COPY.DESC}
      </p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          justifyContent: "center",
        }}
      >
        {onSwitchAccount && (
          <button
            type="button"
            onClick={onSwitchAccount}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "var(--primary, #fafafa)",
              color: "var(--primary-foreground, #09090b)",
              border: "1px solid transparent",
              borderRadius: "calc(var(--radius, 12px) * 0.5)",
              padding: "10px 20px",
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <LogOut size={16} />
            <span>{ACCESS_DENIED_COPY.SWITCH_ACCOUNT_BTN}</span>
          </button>
        )}

        {portalUrl && (
          <a
            href={portalUrl}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "var(--secondary, #27272a)",
              color: "var(--secondary-foreground, #fafafa)",
              border: "1px solid var(--border, #3f3f46)",
              borderRadius: "calc(var(--radius, 12px) * 0.5)",
              padding: "10px 20px",
              fontSize: "14px",
              fontWeight: 500,
              textDecoration: "none",
            }}
          >
            <span>{ACCESS_DENIED_COPY.BACK_TO_PORTAL_BTN}</span>
            <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    </div>
  );
};
