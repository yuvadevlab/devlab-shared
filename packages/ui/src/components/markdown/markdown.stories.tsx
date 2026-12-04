import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Markdown } from "./markdown";

const meta: Meta<typeof Markdown> = {
  title: "AI Elements/Markdown",
  component: Markdown,
};

export default meta;
type Story = StoryObj<typeof Markdown>;

const SAMPLE_MD = `### Monthly Spending Summary

You spent **₹14,250** across 3 categories this week:

- **Groceries**: ₹4,200
- **Dining Out**: ₹6,850
- **Transport**: ₹3,200

| Category | Spent | Budget |
| :--- | :--- | :--- |
| Groceries | ₹4,200 | ₹8,000 |
| Dining Out | ₹6,850 | ₹10,000 |

> [!TIP]
> Dining Out is at \`68.5%\` of your monthly limit.

> [!WARNING]
> Upcoming recurring subscription due in 2 days.`;

export const SemanticCallouts: Story = {
  render: () => (
    <Markdown
      content={`> [!TIP]
> You can automate weekly savings transfers.

> [!NOTE]
> Synced with your latest profile settings.

> [!SUCCESS]
> All checks passed without warnings.

> [!WARNING]
> Approaching monthly threshold (85%).

> [!IMPORTANT]
> Review changes before publishing.`}
    />
  ),
};

export const Default: Story = {
  render: () => <Markdown content={SAMPLE_MD} />,
};

export const StreamingWithCursor: Story = {
  render: () => (
    <Markdown
      streaming
      content="Analyzing your **November** transactions across HDFC and SBI accounts"
    />
  ),
};

export const PreTokenTyping: Story = {
  render: () => <Markdown streaming content="" />,
};
