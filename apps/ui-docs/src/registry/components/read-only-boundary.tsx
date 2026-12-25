"use client";

import React from "react";
import { Button, Input, ReadOnlyBoundary } from "@yuva-devlab/ui";
import {
  ComponentView,
  type ComponentVariant,
  type PropDefinition,
} from "@/components/component-view";

const VARIANTS: ComponentVariant[] = [
  {
    id: "readonly",
    title: "Read-Only Mode",
    description:
      "Disables all nested form controls with a native `<fieldset disabled>` and displays an optional status banner.",
    codeSnippet: `<ReadOnlyBoundary readOnly={!canWrite} banner="View-only access: contact an admin to edit.">
  <Input defaultValue="fin-ai-advisor" />
  <Button type="submit">Save Draft</Button>
</ReadOnlyBoundary>`,
    preview: (
      <div style={{ width: "100%", maxWidth: "420px" }}>
        <ReadOnlyBoundary
          readOnly
          banner="View-only access: contact an admin to edit."
        >
          <div
            style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
          >
            <Input defaultValue="fin-ai-advisor" />
            <Button type="button">Save Draft</Button>
          </div>
        </ReadOnlyBoundary>
      </div>
    ),
  },
];

const PROPS: PropDefinition[] = [
  {
    name: "readOnly",
    type: "boolean",
    description:
      "When true, disables all nested inputs, selects, textareas, and buttons.",
  },
  {
    name: "banner",
    type: "React.ReactNode",
    description:
      "Optional status banner displayed above the form when readOnly is true.",
  },
  {
    name: "className",
    type: "string",
    description: "Optional CSS class applied to the outer wrapper.",
  },
];

export default function ReadOnlyBoundaryDoc() {
  return (
    <ComponentView
      title="ReadOnlyBoundary"
      description="Declarative write-mode boundary for forms and policy editors from @yuva-devlab/ui."
      category="Layout"
      variants={VARIANTS}
      propsList={PROPS}
    />
  );
}
