import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Show } from "./show";

const meta: Meta<typeof Show> = {
  title: "Components/Show",
  component: Show,
};

export default meta;
type Story = StoryObj<typeof Show>;

export const Truthy: Story = {
  render: () => (
    <div className="dl-card dl-p-6 dl-story-w-md">
      <Show when={true} fallback={<span>Hidden fallback</span>}>
        <span>Visible content rendered via Show</span>
      </Show>
    </div>
  ),
};

export const WithFallback: Story = {
  render: () => (
    <div className="dl-card dl-p-6 dl-story-w-md">
      <Show when={false} fallback={<span>Read-only fallback shown</span>}>
        <span>Write controls</span>
      </Show>
    </div>
  ),
};
