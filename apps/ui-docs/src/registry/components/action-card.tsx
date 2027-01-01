/**
 * @file action-card.tsx
 * @description Interactive UI Docs showcase for Generative UI ActionCard primitives.
 */

"use client";

import {
  ComponentView,
  type CssClassDefinition,
  type PropDefinition,
} from "@/components/component-view";
import { ACTION_CARD_VARIANTS } from "./action-card.variants";

const PROPS_LIST: PropDefinition[] = [
  {
    name: "title",
    type: "string",
    default: "—",
    description: "Primary card heading.",
  },
  {
    name: "icon",
    type: "ReactNode",
    default: "—",
    description: "Header icon inside rounded square badge.",
  },
  {
    name: "tone",
    type: "ActionCardTone",
    default: '"neutral"',
    description: "Semantic accent tone.",
  },
  {
    name: "status",
    type: "ActionCardStatus",
    default: "—",
    description: "Lifecycle state.",
  },
  {
    name: "heroValue",
    type: "string",
    default: "—",
    description: "Tabular-nums primary figure.",
  },
  {
    name: "typeLabel",
    type: "string",
    default: "—",
    description: "Compact uppercase type badge.",
  },
];

const CSS_CLASSES: CssClassDefinition[] = [
  {
    name: ".dl-action-card",
    description: "Container-queried card root shell.",
  },
  {
    name: ".dl-ac-meta-grid",
    description: "Responsive 3 -> 2 column inset metadata tray.",
  },
  {
    name: ".dl-ac-flow",
    description: "Directional source-to-target flow strip.",
  },
  { name: ".dl-ac-ledger", description: "Collapsible batch ledger list." },
];

/** UI Docs view for ActionCard primitives. */
export default function ActionCardDocs() {
  return (
    <ComponentView
      title="ActionCard"
      description="Container-queried Generative UI card primitives (Shell, MetaGrid, Flow, DiffBar, Ledger, Footer) for AI agent confirmations and batch reviews."
      variants={ACTION_CARD_VARIANTS}
      propsList={PROPS_LIST}
      cssClasses={CSS_CLASSES}
    />
  );
}
