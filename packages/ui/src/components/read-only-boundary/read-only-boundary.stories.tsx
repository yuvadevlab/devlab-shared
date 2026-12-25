import React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../button";
import { Input } from "../input";
import { ReadOnlyBoundary } from "./read-only-boundary";

const meta: Meta<typeof ReadOnlyBoundary> = {
  title: "Components/ReadOnlyBoundary",
  component: ReadOnlyBoundary,
};

export default meta;
type Story = StoryObj<typeof ReadOnlyBoundary>;

export const ReadOnly: Story = {
  render: () => (
    <div className="dl-card dl-p-6 dl-story-w-md">
      <ReadOnlyBoundary
        readOnly
        banner="View-only mode: contact an admin to edit."
      >
        <div
          style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
        >
          <Input defaultValue="fin-ai-advisor" />
          <Button type="button">Save Changes</Button>
        </div>
      </ReadOnlyBoundary>
    </div>
  ),
};
