"use client";

import React from "react";
import { Markdown, Stack } from "@yuva-devlab/ui";
import {
  ComponentView,
  type ComponentVariant,
  type PropDefinition,
  type CssClassDefinition,
} from "@/components/component-view";

const GFM_SAMPLE = `### Spending Breakdown

You spent **₹14,250** across 3 categories:

- **Groceries**: ₹4,200
- **Dining Out**: ₹6,850

| Category | Spent | Budget |
| :--- | :--- | :--- |
| Groceries | ₹4,200 | ₹8,000 |
| Dining Out | ₹6,850 | ₹10,000 |

> [!TIP]
> Dining Out is at \`68.5%\` of your monthly limit.

> [!WARNING]
> Approaching your monthly dining budget.`;

const STREAMING_CODE = `import { Markdown, Stack } from "@yuva-devlab/ui";

export function StreamingMarkdownDemo() {
  return (
    <Stack gap={4}>
      <Markdown streaming content="" />
      <Markdown
        streaming
        content="Analyzing your **November** transactions across HDFC and SBI"
      />
      <Markdown content="### Completed\\nAll **12** transactions categorized." />
    </Stack>
  );
}`;

export default function MarkdownDocPage() {
  const variants: ComponentVariant[] = [
    {
      id: "streaming",
      title: "Streaming Cursor & Pre-Token Typing",
      description:
        "Pass streaming={true} to show a 3-dot typing pulse before the first token arrives, followed by a blinking inline caret as Markdown streams in.",
      preview: (
        <div className="dl-demo-frame dl-demo-frame--md">
          <Stack gap={4}>
            <Markdown streaming content="" />
            <Markdown
              streaming
              content="Analyzing your **November** transactions across HDFC and SBI"
            />
          </Stack>
        </div>
      ),
      codeSnippet: STREAMING_CODE,
    },
    {
      id: "gfm",
      title: "GFM Prose, Lists & Tables",
      description:
        "Renders headings, bold/italic emphasis, inline code, fenced code blocks, blockquotes, lists, and GitHub Flavored Markdown tables.",
      preview: (
        <div className="dl-demo-frame dl-demo-frame--md">
          <Markdown content={GFM_SAMPLE} />
        </div>
      ),
      codeSnippet: `import { Markdown } from "@yuva-devlab/ui";\n\n<Markdown content={markdownString} />`,
    },
  ];

  const propsList: PropDefinition[] = [
    {
      name: "content",
      type: "string",
      description: "Markdown string to render.",
    },
    {
      name: "streaming",
      type: "boolean",
      default: "false",
      description:
        "Renders typing dots when content is empty, or an inline blinking cursor on the trailing block while streaming.",
    },
    {
      name: "className",
      type: "string",
      description: "Optional extra CSS class on the root wrapper.",
    },
  ];

  const cssClasses: CssClassDefinition[] = [
    { name: ".dl-markdown", description: "Base GFM Markdown prose container." },
    {
      name: ".dl-markdown--streaming",
      description:
        "Attaches the blinking cursor pseudo-element to the last rendered block.",
    },
    {
      name: ".dl-markdown-typing",
      description:
        "Three-dot typing pulse displayed while awaiting the first token.",
    },
  ];

  return (
    <ComponentView
      title="Markdown"
      description="Shared GitHub Flavored Markdown renderer with built-in pre-token typing indicator and blinking streaming cursor."
      variants={variants}
      propsList={propsList}
      cssClasses={cssClasses}
    />
  );
}
