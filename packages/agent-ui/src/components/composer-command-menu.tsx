/**
 * @file packages/agent-ui/src/components/composer-command-menu.tsx
 * @description Floating `/` slash command and `@` mention autocomplete menu for AgentChatComposer.
 * @module @yuva-devlab/agent-ui/components
 */

import type { AgentMentionItem, AgentSlashCommand } from "../types";

export type ComposerMenuItem =
  | { kind: "slash"; command: AgentSlashCommand }
  | { kind: "mention"; mention: AgentMentionItem };

export interface ComposerCommandMenuProps {
  items: ComposerMenuItem[];
  activeIndex: number;
  mode: "slash" | "mention";
  onSelect: (item: ComposerMenuItem) => void;
  onHover: (index: number) => void;
}

/** Floating autocomplete popover rendered above PromptInput for `/` commands and `@` mentions. */
export function ComposerCommandMenu({
  items,
  activeIndex,
  mode,
  onSelect,
  onHover,
}: ComposerCommandMenuProps) {
  if (items.length === 0) return null;

  return (
    <div
      className="dl-agent-command-menu"
      role="listbox"
      aria-label={mode === "slash" ? "Slash commands" : "Context mentions"}
    >
      <div className="dl-agent-command-menu__header">
        {mode === "slash" ? "Commands" : "Context mentions"}
      </div>
      <div className="dl-agent-command-menu__list">
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          const key =
            item.kind === "slash"
              ? `cmd-${item.command.name}`
              : `at-${item.mention.id}`;
          const title =
            item.kind === "slash"
              ? `/${item.command.name}`
              : `@${item.mention.label}`;
          const desc =
            item.kind === "slash"
              ? item.command.description
              : item.mention.description;
          const badge =
            item.kind === "mention"
              ? item.mention.category
              : item.command.shortcut;

          return (
            <button
              key={key}
              type="button"
              role="option"
              aria-selected={isActive}
              className={`dl-agent-command-menu__item${isActive ? " is-active" : ""}`}
              onMouseEnter={() => onHover(idx)}
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect(item);
              }}
            >
              <span className="dl-agent-command-menu__name">{title}</span>
              {desc && (
                <span className="dl-agent-command-menu__desc">{desc}</span>
              )}
              {badge && (
                <span className="dl-agent-command-menu__badge">{badge}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
