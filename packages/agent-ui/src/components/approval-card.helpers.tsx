/**
 * @file packages/agent-ui/src/components/approval-card.helpers.tsx
 * @description Row parsing, semantic tone mapping, and field icon helpers for {@link ApprovalCard}.
 * @module @yuva-devlab/agent-ui/components
 */

import {
  ArrowLeftRight,
  Banknote,
  Calendar,
  CircleDot,
  Landmark,
  StickyNote,
  Tag,
} from "lucide-react";

export interface ParsedApprovalItem {
  index: number;
  type?: string;
  amount?: string;
  category?: string;
  account?: string;
  toAccount?: string;
  date?: string;
  notes?: string;
  extraRows: [string, string][];
}

export interface ParsedApprovalPayload {
  isBulk: boolean;
  count: number;
  total?: string;
  items: ParsedApprovalItem[];
}

export type ApprovalTypeTone =
  "expense" | "income" | "transfer" | "investment" | "neutral";

/** Returns a semantic color tone for transaction/action types. */
export function getApprovalTypeTone(rawType?: string): ApprovalTypeTone {
  const t = rawType?.trim().toUpperCase();
  if (t === "EXPENSE" || t === "DEBIT") return "expense";
  if (t === "INCOME" || t === "CREDIT") return "income";
  if (t === "TRANSFER") return "transfer";
  if (t === "INVESTMENT") return "investment";
  return "neutral";
}

/** Returns a domain-meaningful Lucide icon for a confirmation payload field label. */
export function resolveApprovalFieldIcon(label: string) {
  const key = label.toLowerCase();
  if (
    key.includes("amount") ||
    key.includes("price") ||
    key.includes("limit")
  ) {
    return <Banknote size={14} className="dl-agent-approval__row-icon" />;
  }
  if (key.includes("type")) {
    return <ArrowLeftRight size={14} className="dl-agent-approval__row-icon" />;
  }
  if (key.includes("date") || key.includes("time")) {
    return <Calendar size={14} className="dl-agent-approval__row-icon" />;
  }
  if (
    key.includes("account") ||
    key.includes("bank") ||
    key.includes("wallet")
  ) {
    return <Landmark size={14} className="dl-agent-approval__row-icon" />;
  }
  if (key.includes("category") || key.includes("tag")) {
    return <Tag size={14} className="dl-agent-approval__row-icon" />;
  }
  if (key.includes("note") || key.includes("memo") || key.includes("desc")) {
    return <StickyNote size={14} className="dl-agent-approval__row-icon" />;
  }
  return <CircleDot size={14} className="dl-agent-approval__row-icon" />;
}

function assignRowToItem(
  item: ParsedApprovalItem,
  rawKey: string,
  value: string,
): void {
  const lower = rawKey.trim().toLowerCase();
  if (lower === "type") item.type = value;
  else if (lower === "amount") item.amount = value;
  else if (lower === "category") item.category = value;
  else if (lower === "account") item.account = value;
  else if (lower === "to account" || lower === "toaccount")
    item.toAccount = value;
  else if (lower === "date") item.date = value;
  else if (lower === "notes" || lower === "note") item.notes = value;
  else item.extraRows.push([rawKey, value]);
}

/** Parses single or sentinel-delimited bulk confirmation rows into structured items. */
export function parseApprovalRows(
  rows: [string, string][] = [],
): ParsedApprovalPayload {
  const isBulk = rows.some(
    ([key]) =>
      key === "__bulk_count__" ||
      key === "__bulk_total__" ||
      key.startsWith("__item_"),
  );

  if (!isBulk) {
    const single: ParsedApprovalItem = { index: 0, extraRows: [] };
    for (const [k, v] of rows) {
      if (k.startsWith("__")) continue;
      assignRowToItem(single, k, v);
    }
    return {
      isBulk: false,
      count: rows.length > 0 ? 1 : 0,
      total: single.amount,
      items: rows.length > 0 ? [single] : [],
    };
  }

  let count = 0;
  let total: string | undefined;
  const items: ParsedApprovalItem[] = [];
  let current: ParsedApprovalItem | null = null;

  for (const [key, value] of rows) {
    if (key === "__bulk_count__") {
      count = Number.parseInt(value, 10) || 0;
      continue;
    }
    if (key === "__bulk_total__") {
      total = value;
      continue;
    }
    if (key.startsWith("__item_")) {
      if (current) items.push(current);
      current = { index: items.length, extraRows: [] };
      continue;
    }
    if (key.startsWith("__")) continue;
    if (!current) current = { index: items.length, extraRows: [] };
    assignRowToItem(current, key, value);
  }
  if (current) items.push(current);

  return {
    isBulk: items.length > 1 || count > 1,
    count: count || items.length,
    total,
    items,
  };
}
