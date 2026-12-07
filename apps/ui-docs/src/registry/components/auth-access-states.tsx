"use client";

import React from "react";
import {
  AccessDeniedScreen,
  AppStatus,
  AppUnavailableScreen,
} from "@yuva-devlab/auth-client";
import {
  ComponentView,
  type ComponentVariant,
  type PropDefinition,
} from "@/components/component-view";

const VARIANTS: ComponentVariant[] = [
  {
    id: "access-denied",
    title: "AccessDeniedScreen (403)",
    description:
      "Universal theme-inheriting 403 view shown when a signed-in user lacks entitlement for the target app.",
    codeSnippet: `<AccessDeniedScreen appName="DevLab AI Studio" userEmail="yuva6121@gmail.com" portalUrl="http://localhost:3000" onSwitchAccount={handleSwitchAccount} />`,
    preview: (
      <div
        style={{
          width: "100%",
          border: "1px solid var(--border)",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <AccessDeniedScreen
          appName="DevLab AI Studio"
          userEmail="yuva6121@gmail.com"
          portalUrl="http://localhost:3000"
          onSwitchAccount={() => {}}
        />
      </div>
    ),
  },
  {
    id: "app-maintenance",
    title: "AppUnavailableScreen (Maintenance)",
    description:
      "Theme-inheriting maintenance overlay triggered automatically by Portal kill-switch.",
    codeSnippet: `<AppUnavailableScreen status={AppStatus.MAINTENANCE} onRetry={refreshAppStatus} />`,
    preview: (
      <div
        style={{
          width: "100%",
          border: "1px solid var(--border)",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <AppUnavailableScreen
          status={AppStatus.MAINTENANCE}
          onRetry={() => {}}
        />
      </div>
    ),
  },
  {
    id: "app-inactive",
    title: "AppUnavailableScreen (Inactive)",
    description:
      "Theme-inheriting deactivated overlay when an app is suspended in Portal.",
    codeSnippet: `<AppUnavailableScreen status={AppStatus.INACTIVE} onRetry={refreshAppStatus} />`,
    preview: (
      <div
        style={{
          width: "100%",
          border: "1px solid var(--border)",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <AppUnavailableScreen status={AppStatus.INACTIVE} onRetry={() => {}} />
      </div>
    ),
  },
];

const PROPS: PropDefinition[] = [
  {
    name: "appName",
    type: "string",
    description:
      "Display name of the protected application shown in AccessDeniedScreen.",
  },
  {
    name: "userEmail",
    type: "string",
    description:
      "Currently signed-in user's email so they can confirm which account is active.",
  },
  {
    name: "portalUrl",
    type: "string",
    description: "DevLab Portal URL used for the 'Go to DevLab Portal' button.",
  },
  {
    name: "onSwitchAccount",
    type: "() => void",
    description: "Logs out and redirects to Portal login with prompt=login.",
  },
  {
    name: "status",
    type: "AppStatus",
    description:
      "Current non-active application status (MAINTENANCE or INACTIVE) for AppUnavailableScreen.",
  },
];

export default function AuthAccessStatesDoc() {
  return (
    <ComponentView
      title="Auth Access States"
      description="Universal, theme-inheriting AccessDeniedScreen (403) and AppUnavailableScreen (Maintenance / Kill-Switch) components from @yuva-devlab/auth-client."
      category="Auth Client"
      variants={VARIANTS}
      propsList={PROPS}
    />
  );
}
