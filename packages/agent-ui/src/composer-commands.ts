/**
 * @file packages/agent-ui/src/composer-commands.ts
 * @description Built-in slash command (/compact, /new, /clear, /export, /help) and @ mention helpers.
 * @module @yuva-devlab/agent-ui/composer-commands
 */

import { AgentMessageRole } from "./enums";
import type { AgentChatMessageItem } from "./types";

/** Slash command definition for the chat composer (`/`). */
export interface AgentSlashCommand {
  name: string;
  description: string;
  shortcut?: string;
  onExecute?: () => void | Promise<void>;
}

/** Context mention item for the chat composer (`@`). */
export interface AgentMentionItem {
  id: string;
  label: string;
  description?: string;
  category?: string;
  insertText?: string;
}

export interface ComposerTriggerMatch {
  type: "slash" | "mention";
  query: string;
  startIndex: number;
}

/** Detects whether the composer input ends with an active `/` command or `@` mention trigger. */
export function detectComposerTrigger(
  text: string,
): ComposerTriggerMatch | null {
  if (text.startsWith("/") && !/\s/.test(text)) {
    return { type: "slash", query: text.slice(1).toLowerCase(), startIndex: 0 };
  }
  const mentionMatch = /(^|\s)@([^\s]*)$/.exec(text);
  if (mentionMatch) {
    const startIndex =
      mentionMatch.index + (mentionMatch[1] ? mentionMatch[1].length : 0);
    return {
      type: "mention",
      query: (mentionMatch[2] ?? "").toLowerCase(),
      startIndex,
    };
  }
  return null;
}

function estimateTokens(messages: AgentChatMessageItem[]): number {
  const chars = messages.reduce((sum, m) => sum + m.content.length + 24, 0);
  return Math.max(1, Math.ceil(chars / 4));
}

/** Condenses older turns into a compact summary while preserving the latest 2 turns verbatim. */
export function compactConversationMessages(messages: AgentChatMessageItem[]): {
  messages: AgentChatMessageItem[];
  beforeTokens: number;
  afterTokens: number;
} | null {
  if (messages.length <= 2) return null;
  const older = messages.slice(0, -2);
  const recent = messages.slice(-2);
  const beforeTokens = estimateTokens(messages);

  const summaryLines = older.map((m) => {
    const speaker = m.role === AgentMessageRole.USER ? "User" : "Assistant";
    const snippet = m.content.replace(/\s+/g, " ").trim().slice(0, 140);
    return `- **${speaker}**: ${snippet}${m.content.length > 140 ? "…" : ""}`;
  });

  const summaryMsg: AgentChatMessageItem = {
    id: `compacted-${Date.now()}`,
    role: AgentMessageRole.ASSISTANT,
    content: `> [!NOTE]\n> **Compacted Context Summary** (${older.length} earlier messages condensed)\n\n${summaryLines.join("\n")}`,
    createdAt: new Date().toISOString(),
  };

  const nextMessages = [summaryMsg, ...recent];
  const afterTokens = estimateTokens(nextMessages);
  summaryMsg.compactions = [
    {
      beforeTokens,
      afterTokens,
      strategy: "extractive",
      timestamp: new Date().toISOString(),
    },
  ];

  return { messages: nextMessages, beforeTokens, afterTokens };
}

/** Downloads the current conversation as a Markdown transcript. */
export function exportConversationMarkdown(
  title: string,
  messages: AgentChatMessageItem[],
): void {
  if (typeof document === "undefined" || messages.length === 0) return;
  const lines = [`# ${title}`, ""];
  for (const m of messages) {
    const role = m.role === AgentMessageRole.USER ? "You" : "Assistant";
    lines.push(`### ${role}`, "", m.content, "");
  }
  const blob = new Blob([lines.join("\n")], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "chat"}.md`;
  link.click();
  URL.revokeObjectURL(url);
}

/** Default `@` context mentions available in every AgentChat instance. */
export const DEFAULT_MENTION_ITEMS: AgentMentionItem[] = [
  {
    id: "last",
    label: "last",
    category: "Context",
    description: "Reference the previous assistant response",
    insertText: "@last ",
  },
  {
    id: "usage",
    label: "usage",
    category: "Session",
    description: "Reference current token & context window usage",
    insertText: "@usage ",
  },
  {
    id: "tools",
    label: "tools",
    category: "Capabilities",
    description: "Ask using available connected tools",
    insertText: "@tools ",
  },
];

export const COMPOSER_HELP_MESSAGE =
  "> [!TIP]\n> **Composer Shortcuts**\n> - `/compact` — Condense older turns to free context window space\n> - `/new` — Start a fresh conversation\n> - `/clear` — Clear current messages\n> - `/export` — Download conversation as Markdown\n> - Type `@` to reference `@last`, `@usage`, `@tools`, or app context";

/** Builds the default slash commands wired to AgentChat actions. */
export function buildDefaultSlashCommands(actions: {
  onCompact: () => void;
  onNewThread: () => void;
  onClear: () => void;
  onExport: () => void;
  onHelp: () => void;
}): AgentSlashCommand[] {
  return [
    {
      name: "compact",
      description: "Summarize earlier turns to free context window space",
      onExecute: actions.onCompact,
    },
    {
      name: "new",
      description: "Start a fresh conversation thread",
      onExecute: actions.onNewThread,
    },
    {
      name: "clear",
      description: "Clear messages in the current view",
      onExecute: actions.onClear,
    },
    {
      name: "export",
      description: "Download this conversation as Markdown (.md)",
      onExecute: actions.onExport,
    },
    {
      name: "help",
      description: "Show available slash commands and @ mentions",
      onExecute: actions.onHelp,
    },
  ];
}
