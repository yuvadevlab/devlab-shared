/**
 * @file action-cards.stories.tsx
 * @description Storybook showcase for domain-agnostic Generative UI action cards.
 */

import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  ArrowLeftRight,
  Layers,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  ActionCardDiffBar,
  ActionCardFlow,
  ActionCardFooter,
  ActionCardLedger,
  ActionCardMetaGrid,
  ActionCardShell,
  ActionCardStatus,
  ActionCardTone,
} from "./index";

const meta: Meta<typeof ActionCardShell> = {
  title: "AI Elements / ActionCard",
  component: ActionCardShell,
  args: {
    title: "Record transaction",
    icon: <TrendingDown className="h-4 w-4" />,
    tone: ActionCardTone.DESTRUCTIVE,
    status: ActionCardStatus.PENDING,
    statusLabel: "Awaiting your approval",
    typeLabel: "EXPENSE",
    heroValue: "₹10,000",
  },
};

export default meta;
type Story = StoryObj<typeof ActionCardShell>;

export const SingleReceipt: Story = {
  render: (args) => (
    <ActionCardShell
      {...args}
      statusLabel={undefined}
      footer={
        <ActionCardFooter
          noticeText="Awaiting your approval"
          confirmLabel="Confirm"
          cancelLabel="Cancel"
          onConfirm={() => undefined}
          onCancel={() => undefined}
        />
      }
    >
      <ActionCardMetaGrid
        items={[
          { key: "date", label: "Date", value: "2027-01-01" },
          { key: "account", label: "Account", value: "HDFC" },
          { key: "category", label: "Category", value: "Rent" },
          {
            key: "notes",
            label: "Notes",
            value: "January apartment rent",
            fullWidth: true,
          },
        ]}
      />
    </ActionCardShell>
  ),
};

export const PositiveAction: Story = {
  render: () => (
    <ActionCardShell
      title="Record transaction"
      icon={<TrendingUp className="h-4 w-4" />}
      tone={ActionCardTone.POSITIVE}
      status={ActionCardStatus.PENDING}
      typeLabel="INCOME"
      heroValue="+₹1,17,437"
      footer={
        <ActionCardFooter
          noticeText="Awaiting your approval"
          confirmLabel="Confirm"
          cancelLabel="Cancel"
          onConfirm={() => undefined}
          onCancel={() => undefined}
        />
      }
    >
      <ActionCardMetaGrid
        items={[
          { key: "date", label: "Date", value: "2027-01-01" },
          { key: "account", label: "Account", value: "HDFC" },
          { key: "category", label: "Category", value: "Salary" },
          {
            key: "notes",
            label: "Notes",
            value: "Monthly payroll credit",
            fullWidth: true,
          },
        ]}
      />
    </ActionCardShell>
  ),
};

export const FlowCard: Story = {
  render: () => (
    <ActionCardShell
      title="Promote deployment"
      icon={<ArrowLeftRight className="h-4 w-4" />}
      tone={ActionCardTone.WARNING}
      status={ActionCardStatus.PENDING}
      typeLabel="ROLLBACK"
      footer={
        <ActionCardFooter
          noticeText="Awaiting your approval"
          confirmLabel="Confirm"
          cancelLabel="Cancel"
          onConfirm={() => undefined}
          onCancel={() => undefined}
        />
      }
    >
      <ActionCardFlow
        fromRoleLabel="Current"
        fromValue="rev-0041"
        toRoleLabel="Target"
        toValue="rev-0040"
      />
    </ActionCardShell>
  ),
};

export const DiffBarCard: Story = {
  render: () => (
    <ActionCardShell
      title="Update monthly limit"
      icon={<SlidersHorizontal className="h-4 w-4" />}
      tone={ActionCardTone.INFO}
      status={ActionCardStatus.PENDING}
      heroValue="₹12,000"
      footer={
        <ActionCardFooter
          noticeText="Awaiting your approval"
          confirmLabel="Apply"
          cancelLabel="Cancel"
          onConfirm={() => undefined}
          onCancel={() => undefined}
        />
      }
    >
      <ActionCardDiffBar
        label="Monthly Cap"
        beforeValue="₹8,000"
        afterValue="₹12,000"
        percentFill={67}
      />
    </ActionCardShell>
  ),
};

export const BatchLedger: Story = {
  render: function BatchPreview() {
    const [expanded, setExpanded] = useState(true);
    return (
      <ActionCardShell
        title="Record 3 transactions"
        subtitle="3 entries"
        icon={<Layers className="h-4 w-4" />}
        tone={ActionCardTone.INFO}
        status={ActionCardStatus.PENDING}
        heroValue="₹12,450"
        footer={
          <ActionCardFooter
            noticeText="Review 3 items"
            confirmLabel="Confirm All (3)"
            cancelLabel="Cancel All"
            onConfirm={() => undefined}
            onCancel={() => undefined}
          />
        }
      >
        <ActionCardLedger
          items={[
            {
              id: "1",
              title: "Rent",
              tone: ActionCardTone.DESTRUCTIVE,
              amount: "₹10,000",
              meta: ["HDFC", "2027-01-01", "January apartment rent"],
            },
            {
              id: "2",
              title: "Groceries",
              tone: ActionCardTone.DESTRUCTIVE,
              amount: "₹1,850",
              meta: ["HDFC", "2027-01-01"],
            },
          ]}
          summaryText="2 of 2 active"
          expanded={expanded}
          onToggleExpand={() => setExpanded((prev) => !prev)}
          expandLabel="Review items"
          collapseLabel="Hide items"
          listLabel="Batch items"
          canToggleItems
          onToggleItem={() => undefined}
        />
      </ActionCardShell>
    );
  },
};
