import { Sparkles } from "lucide-react";
import { Suggestion, SuggestionList } from "@yuva-devlab/ui";
import type { AgentChatCopy } from "../constants";
import type { AgentChatRenderers, AgentStarterPrompt } from "../types";

interface AgentChatEmptyStateProps {
  starterPrompts: AgentStarterPrompt[];
  copy: AgentChatCopy;
  className?: string;
  emptyStateClassName?: string;
  renderers?: AgentChatRenderers;
  onSelectPrompt: (prompt: string) => void;
}

/** Renders the default empty chat state and its starter prompts. */
export function AgentChatEmptyState({
  starterPrompts,
  copy,
  className,
  emptyStateClassName,
  renderers,
  onSelectPrompt,
}: AgentChatEmptyStateProps) {
  if (renderers?.renderEmptyState) {
    return (
      <div className={`dl-agent-chat__viewport ${className ?? ""}`.trim()}>
        {renderers.renderEmptyState(onSelectPrompt)}
      </div>
    );
  }

  return (
    <div className={`dl-agent-chat__viewport ${className ?? ""}`.trim()}>
      <div
        className={`dl-agent-chat__empty ${emptyStateClassName ?? ""}`.trim()}
      >
        <div className="dl-agent-chat__empty-badge">
          <Sparkles size={20} />
        </div>
        <h3>{copy.emptyTitle}</h3>
        <p>{copy.emptyDescription}</p>
        {starterPrompts.length > 0 && (
          <SuggestionList className="dl-agent-chat__starters">
            {starterPrompts.map((item, idx) => {
              const label = typeof item === "string" ? item : item.label;
              const prompt = typeof item === "string" ? item : item.prompt;
              return (
                <Suggestion
                  key={`${label}-${idx}`}
                  onClick={() => onSelectPrompt(prompt)}
                >
                  {label}
                </Suggestion>
              );
            })}
          </SuggestionList>
        )}
      </div>
    </div>
  );
}
