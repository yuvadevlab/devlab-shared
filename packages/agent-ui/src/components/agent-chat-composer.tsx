/**
 * @file packages/agent-ui/src/components/agent-chat-composer.tsx
 * @description Responsive prompt composer with model selector, follow-up suggestion chips, and error banner.
 * @module @yuva-devlab/agent-ui/components
 */

import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { AlertCircle, RotateCw, X } from "lucide-react";
import {
  Alert,
  Button,
  PromptInput,
  Suggestion,
  SuggestionList,
  type PromptInputAttachmentItem,
} from "@yuva-devlab/ui";
import { detectComposerTrigger } from "../composer-commands";
import { AGENT_CHAT_DEFAULTS, type AgentChatCopy } from "../constants";
import { AgentStreamStatus } from "../enums";
import type {
  AgentMentionItem,
  AgentModelOption,
  AgentSlashCommand,
} from "../types";
import {
  ComposerCommandMenu,
  type ComposerMenuItem,
} from "./composer-command-menu";

export interface AgentChatComposerProps {
  status: AgentStreamStatus;
  error: string | null;
  suggestions: string[];
  models: AgentModelOption[];
  selectedModelId?: string;
  slashCommands?: AgentSlashCommand[];
  mentions?: AgentMentionItem[];
  copy: AgentChatCopy;
  className?: string;
  footerSlot?: ReactNode;
  onModelChange: (modelId: string) => void;
  onSubmit: (prompt: string, attachments: PromptInputAttachmentItem[]) => void;
  onStop: () => void;
  onRetry?: () => void;
  onDismissError?: () => void;
}

/** Bottom composer wrapping PromptInput, model switcher, follow-up suggestions, and error banner. */
export function AgentChatComposer({
  status,
  error,
  suggestions,
  models,
  selectedModelId,
  slashCommands = [],
  mentions = [],
  copy,
  className,
  footerSlot,
  onModelChange,
  onSubmit,
  onStop,
  onRetry,
  onDismissError,
}: AgentChatComposerProps) {
  const [inputValue, setInputValue] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuDismissed, setMenuDismissed] = useState(false);

  const isGenerating =
    status === AgentStreamStatus.CONNECTING ||
    status === AgentStreamStatus.STREAMING;

  const trigger = useMemo(
    () => (menuDismissed ? null : detectComposerTrigger(inputValue)),
    [inputValue, menuDismissed],
  );

  const menuItems: ComposerMenuItem[] = useMemo(() => {
    if (!trigger) return [];
    if (trigger.type === "slash") {
      return slashCommands
        .filter((c) => c.name.toLowerCase().startsWith(trigger.query))
        .map((command) => ({ kind: "slash" as const, command }));
    }
    return mentions
      .filter((m) => m.label.toLowerCase().includes(trigger.query))
      .map((mention) => ({ kind: "mention" as const, mention }));
  }, [mentions, slashCommands, trigger]);

  const applyMenuItem = (item: ComposerMenuItem) => {
    if (item.kind === "slash") {
      setInputValue("");
      setActiveIndex(0);
      if (item.command.onExecute) {
        void item.command.onExecute();
      } else {
        onSubmit(`/${item.command.name}`, []);
      }
      return;
    }
    if (!trigger) return;
    const prefix = inputValue.slice(0, trigger.startIndex);
    const insertion = item.mention.insertText ?? `@${item.mention.label} `;
    setInputValue(`${prefix}${insertion}`);
    setActiveIndex(0);
  };

  const handleShellKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (menuItems.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % menuItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(
        (prev) => (prev - 1 + menuItems.length) % menuItems.length,
      );
    } else if (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey)) {
      e.preventDefault();
      e.stopPropagation();
      const selected = menuItems[Math.min(activeIndex, menuItems.length - 1)];
      if (selected) applyMenuItem(selected);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setMenuDismissed(true);
    }
  };

  const handleSubmit = (
    prompt: string,
    attachments: PromptInputAttachmentItem[],
  ) => {
    const trimmed = prompt.trim();
    if (trimmed.startsWith("/")) {
      const cmdName = trimmed.slice(1).split(/\s+/)[0]?.toLowerCase();
      const matched = slashCommands.find(
        (c) => c.name.toLowerCase() === cmdName,
      );
      if (matched?.onExecute) {
        setInputValue("");
        void matched.onExecute();
        return;
      }
    }
    setInputValue("");
    onSubmit(prompt, attachments);
  };

  return (
    <div className={`dl-agent-chat__composer ${className ?? ""}`.trim()}>
      <div className="dl-agent-chat__composer-inner">
        {error && (
          <Alert variant="destructive" className="dl-agent-chat__error-banner">
            <div className="dl-agent-chat__error-body">
              <AlertCircle size={15} className="dl-agent-chat__error-icon" />
              <span className="dl-agent-chat__error-text">
                {error || copy.streamErrorFallback}
              </span>
              <div className="dl-agent-chat__error-actions">
                {onRetry && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onRetry}
                  >
                    <RotateCw size={12} /> {copy.retryLabel}
                  </Button>
                )}
                {onDismissError && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={onDismissError}
                    aria-label="Dismiss error"
                  >
                    <X size={13} />
                  </Button>
                )}
              </div>
            </div>
          </Alert>
        )}

        {suggestions.length > 0 && !isGenerating && (
          <SuggestionList>
            {suggestions.map((item) => (
              <Suggestion key={item} onClick={() => onSubmit(item, [])}>
                {item}
              </Suggestion>
            ))}
          </SuggestionList>
        )}

        <div
          className="dl-agent-chat__composer-shell"
          onKeyDownCapture={handleShellKeyDown}
        >
          {trigger && (
            <ComposerCommandMenu
              items={menuItems}
              activeIndex={Math.min(
                activeIndex,
                Math.max(0, menuItems.length - 1),
              )}
              mode={trigger.type}
              onSelect={applyMenuItem}
              onHover={setActiveIndex}
            />
          )}
          <PromptInput
            value={inputValue}
            onValueChange={(next) => {
              setInputValue(next);
              setActiveIndex(0);
              setMenuDismissed(false);
            }}
            placeholder={copy.composerPlaceholder}
            isGenerating={isGenerating}
            maxAttachments={AGENT_CHAT_DEFAULTS.MAX_ATTACHMENTS}
            onSubmit={handleSubmit}
            onStop={onStop}
            modelSelector={
              models.length > 0 ? (
                <select
                  className="dl-agent-chat__model-select"
                  value={selectedModelId ?? models[0]?.id ?? ""}
                  onChange={(e) => onModelChange(e.target.value)}
                  aria-label="Select model"
                >
                  {models.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
              ) : undefined
            }
          />
        </div>
        {footerSlot}
        {footerSlot}
      </div>
    </div>
  );
}
