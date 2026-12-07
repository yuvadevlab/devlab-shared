"use client";

import React from "react";
import { DevLabUserRole, PermissionGate } from "@yuva-devlab/auth-client";
import { Badge, Button } from "@yuva-devlab/ui";
import {
  ComponentView,
  type ComponentVariant,
  type PropDefinition,
} from "@/components/component-view";

const VARIANTS: ComponentVariant[] = [
  {
    id: "granted",
    title: "Access Granted (Admin / Developer)",
    description:
      "Renders protected write actions when the caller holds an allowed role.",
    codeSnippet: `<PermissionGate
  roles={[DevLabUserRole.SUPER_ADMIN, DevLabUserRole.ADMIN, DevLabUserRole.DEVELOPER]}
  fallback={<Badge variant="secondary">View Only</Badge>}
>
  <Button>Save & Publish</Button>
</PermissionGate>`,
    preview: (
      <PermissionGate
        user={{ role: DevLabUserRole.ADMIN, apps: ["*"] }}
        roles={[
          DevLabUserRole.SUPER_ADMIN,
          DevLabUserRole.ADMIN,
          DevLabUserRole.DEVELOPER,
        ]}
        fallback={<Badge variant="secondary">View Only</Badge>}
      >
        <Button type="button">Save & Publish</Button>
      </PermissionGate>
    ),
  },
  {
    id: "denied",
    title: "Access Denied (Member)",
    description:
      "Renders the fallback node when the caller lacks required roles.",
    codeSnippet: `<PermissionGate
  user={{ role: DevLabUserRole.MEMBER }}
  roles={[DevLabUserRole.ADMIN]}
  fallback={<Badge variant="secondary">View Only</Badge>}
>
  <Button>Save & Publish</Button>
</PermissionGate>`,
    preview: (
      <PermissionGate
        user={{ role: DevLabUserRole.MEMBER, apps: ["ai-studio"] }}
        roles={[DevLabUserRole.ADMIN]}
        fallback={<Badge variant="secondary">View Only</Badge>}
      >
        <Button type="button">Save & Publish</Button>
      </PermissionGate>
    ),
  },
];

const PROPS: PropDefinition[] = [
  {
    name: "roles",
    type: "readonly (DevLabUserRole | string)[]",
    description: "Permitted roles evaluated against the caller's role claims.",
  },
  {
    name: "match",
    type: "PermissionMatchMode",
    description: "Match any role (ANY, default) or require all roles (ALL).",
  },
  {
    name: "appId",
    type: "string | readonly string[]",
    description: "Optional application entitlement checked via hasAppAccess.",
  },
  {
    name: "allow",
    type: "boolean",
    description: "Explicit boolean override combined with role and app checks.",
  },
  {
    name: "fallback",
    type: "React.ReactNode",
    description:
      "Content rendered when permission is denied (defaults to null).",
  },
];

export default function PermissionGateDoc() {
  return (
    <ComponentView
      title="PermissionGate"
      description="Declarative RBAC boundary component and usePermissionCheck hook from @yuva-devlab/auth-client."
      category="Auth Client"
      variants={VARIANTS}
      propsList={PROPS}
    />
  );
}
