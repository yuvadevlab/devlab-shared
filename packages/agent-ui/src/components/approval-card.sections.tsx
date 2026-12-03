/**
 * @file packages/agent-ui/src/components/approval-card.sections.tsx
 * @description Single-item receipt and multi-item bulk list subviews for {@link ApprovalCard}.
 * @module @yuva-devlab/agent-ui/components
 */

import { Layers } from "lucide-react";
import {
  getApprovalTypeTone,
  resolveApprovalFieldIcon,
  type ParsedApprovalItem,
} from "./approval-card.helpers";

export function SingleItemReceipt({ item }: { item: ParsedApprovalItem }) {
  const detailFields: [string, string][] = [
    ...(item.category
      ? ([["Category", item.category]] as [string, string][])
      : []),
    ...(item.account
      ? ([["Account", item.account]] as [string, string][])
      : []),
    ...(item.toAccount
      ? ([["To Account", item.toAccount]] as [string, string][])
      : []),
    ...(item.date ? ([["Date", item.date]] as [string, string][]) : []),
    ...(item.notes ? ([["Notes", item.notes]] as [string, string][]) : []),
    ...item.extraRows,
  ];
  const tone = getApprovalTypeTone(item.type);

  return (
    <div className="dl-agent-approval__receipt">
      {(item.amount || item.type) && (
        <div className="dl-agent-approval__hero">
          {item.amount && (
            <span className="dl-agent-approval__hero-amount">
              {item.amount}
            </span>
          )}
          {item.type && (
            <span className="dl-agent-approval__type-pill" data-tone={tone}>
              {item.type}
            </span>
          )}
        </div>
      )}
      {detailFields.length > 0 && (
        <div className="dl-agent-approval__rows">
          {detailFields.map(([label, value], idx) => (
            <div key={`${label}-${idx}`} className="dl-agent-approval__row">
              {resolveApprovalFieldIcon(label)}
              <div className="dl-agent-approval__row-text">
                <span className="dl-agent-approval__row-label">{label}</span>
                <span className="dl-agent-approval__row-value">{value}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function BulkItemsList({
  count,
  total,
  items,
}: {
  count: number;
  total?: string;
  items: ParsedApprovalItem[];
}) {
  return (
    <div className="dl-agent-approval__bulk">
      <div className="dl-agent-approval__bulk-summary">
        <span className="dl-agent-approval__bulk-count">
          <Layers size={13} /> {count} items
        </span>
        {total && (
          <span className="dl-agent-approval__bulk-total">{total}</span>
        )}
      </div>
      <div className="dl-agent-approval__bulk-table">
        {items.map((item, idx) => {
          const primary =
            item.notes ||
            item.category ||
            item.extraRows[0]?.[1] ||
            `Item ${idx + 1}`;
          const metaParts = [
            item.notes && item.category ? item.category : undefined,
            item.account,
            item.toAccount ? `→ ${item.toAccount}` : undefined,
            item.date,
          ].filter(Boolean);
          const tone = getApprovalTypeTone(item.type);

          return (
            <div key={idx} className="dl-agent-approval__bulk-row">
              <span className="dl-agent-approval__bulk-index">{idx + 1}</span>
              <span className="dl-agent-approval__bulk-title" title={primary}>
                {primary}
              </span>
              <span className="dl-agent-approval__bulk-meta">
                {metaParts.join(" · ")}
              </span>
              {item.type && (
                <span className="dl-agent-approval__type-pill" data-tone={tone}>
                  {item.type}
                </span>
              )}
              {item.amount && (
                <span className="dl-agent-approval__bulk-amount">
                  {item.amount}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
