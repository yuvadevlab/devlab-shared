/**
 * @file action-card.variants.tsx
 * @description Preview variants for the ActionCard UI Docs showcase.
 */

"use client";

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
} from "@yuva-devlab/ui";
import type { ComponentVariant } from "@/components/component-view";

const BASIC_CODE = `<ActionCardShell title="Record transaction" tone={ActionCardTone.DESTRUCTIVE} status={ActionCardStatus.PENDING} typeLabel="EXPENSE" heroValue="₹10,000">
  <ActionCardMetaGrid items={items} />
</ActionCardShell>`;

function BatchLedgerDemo() {
  const [expanded, setExpanded] = useState(true);
  return (
    <ActionCardShell
      title="Record 2 transactions"
      subtitle="2 entries"
      icon={<Layers aria-hidden="true" />}
      tone={ActionCardTone.INFO}
      status={ActionCardStatus.PENDING}
      heroValue="₹11,850"
      footer={
        <ActionCardFooter
          noticeText="Review 2 items"
          confirmLabel="Confirm All (2)"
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
}

export const ACTION_CARD_VARIANTS: ComponentVariant[] = [
  {
    id: "single-receipt",
    title: "Single Receipt",
    description: "Compact expense confirmation card with inset metadata tray.",
    preview: (
      <ActionCardShell
        title="Record transaction"
        icon={<TrendingDown aria-hidden="true" />}
        tone={ActionCardTone.DESTRUCTIVE}
        status={ActionCardStatus.PENDING}
        typeLabel="EXPENSE"
        heroValue="₹10,000"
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
    codeSnippet: BASIC_CODE,
  },
  {
    id: "positive-income",
    title: "Positive Income Receipt",
    description: "Emerald-accented hero value for positive inflows.",
    preview: (
      <ActionCardShell
        title="Record transaction"
        icon={<TrendingUp aria-hidden="true" />}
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
    codeSnippet: BASIC_CODE,
  },
  {
    id: "flow-card",
    title: "Directional Flow Card",
    description:
      "Source-to-target strip for transfers, rollbacks, or promotions.",
    preview: (
      <ActionCardShell
        title="Promote deployment"
        icon={<ArrowLeftRight aria-hidden="true" />}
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
    codeSnippet: `<ActionCardFlow fromRoleLabel="Current" fromValue="rev-0041" toRoleLabel="Target" toValue="rev-0040" />`,
  },
  {
    id: "diff-bar",
    title: "Before / After Diff Bar",
    description:
      "Proportional progress comparison for limit or budget updates.",
    preview: (
      <ActionCardShell
        title="Update monthly limit"
        icon={<SlidersHorizontal aria-hidden="true" />}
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
    codeSnippet: `<ActionCardDiffBar label="Monthly Cap" beforeValue="₹8,000" afterValue="₹12,000" percentFill={67} />`,
  },
  {
    id: "batch-ledger",
    title: "Multi-Entry Batch Ledger",
    description:
      "Collapsible batch ledger with per-item exclude/restore controls.",
    preview: <BatchLedgerDemo />,
    codeSnippet: `<ActionCardLedger items={items} summaryText="2 of 2 active" expanded={expanded} onToggleExpand={toggle} expandLabel="Review items" collapseLabel="Hide items" />`,
  },
];
