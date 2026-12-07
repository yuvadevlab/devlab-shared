"use client";

import React from "react";
import { Badge, Show } from "@yuva-devlab/ui";
import {
  ComponentView,
  type ComponentVariant,
  type PropDefinition,
} from "@/components/component-view";

const VARIANTS: ComponentVariant[] = [
  {
    id: "truthy",
    title: "Truthy Condition",
    description: "Renders children cleanly without JSX ternary boilerplate.",
    codeSnippet: `<Show when={canEdit} fallback={<Badge variant="secondary">Read Only</Badge>}>
  <Badge>Editable</Badge>
</Show>`,
    preview: (
      <Show when={true} fallback={<Badge variant="secondary">Read Only</Badge>}>
        <Badge>Editable</Badge>
      </Show>
    ),
  },
  {
    id: "fallback",
    title: "Fallback State",
    description: "Renders the fallback node when `when` is falsy or nullish.",
    codeSnippet: `<Show when={false} fallback={<Badge variant="secondary">Read Only</Badge>}>
  <Badge>Editable</Badge>
</Show>`,
    preview: (
      <Show
        when={false}
        fallback={<Badge variant="secondary">Read Only</Badge>}
      >
        <Badge>Editable</Badge>
      </Show>
    ),
  },
];

const PROPS: PropDefinition[] = [
  {
    name: "when",
    type: "T | undefined | null | false",
    description:
      "Condition or nullable value gating whether children are rendered.",
  },
  {
    name: "fallback",
    type: "React.ReactNode",
    description: "Optional fallback rendered when `when` is falsy.",
  },
  {
    name: "children",
    type: "React.ReactNode | ((value: NonNullable<T>) => React.ReactNode)",
    description:
      "Content or render callback receiving the narrowed truthy value.",
  },
];

export default function ShowDoc() {
  return (
    <ComponentView
      title="Show"
      description="Declarative conditional rendering primitive from @yuva-devlab/ui that replaces JSX ternaries."
      category="Layout"
      variants={VARIANTS}
      propsList={PROPS}
    />
  );
}
