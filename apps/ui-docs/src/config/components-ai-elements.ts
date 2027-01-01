import type { ComponentMeta } from "@/config/meta-types";

export const AI_ELEMENTS_COMPONENTS: ComponentMeta[] = [
  {
    name: "Agent Chat",
    slug: "agent-chat",
    href: "/components/agent-chat",
    category: "AI Elements",
    description:
      "Full-featured agentic chat workspace with collapsible history sidebar, fullscreen focus mode, execution timeline, and configurable telemetry.",
    keywords: [
      "ai",
      "chat",
      "agent",
      "streaming",
      "timeline",
      "fullscreen",
      "tokens",
    ],
  },
  {
    name: "Reasoning",
    slug: "reasoning",
    href: "/components/reasoning",
    category: "AI Elements",
    description:
      "Collapsible thinking trace panel with live shimmer trigger and auto-collapse lifecycle.",
    keywords: ["ai", "reasoning", "thinking", "thought", "llm", "stream"],
  },
  {
    name: "Shimmer",
    slug: "shimmer",
    href: "/components/shimmer",
    category: "AI Elements",
    description:
      "Animated sweeping text highlight for live AI narration and streaming status.",
    keywords: ["shimmer", "loading", "streaming", "status", "narration"],
  },
  {
    name: "Markdown",
    slug: "markdown",
    href: "/components/markdown",
    category: "AI Elements",
    description:
      "Shared GFM Markdown renderer with built-in pre-token typing dots and a blinking streaming cursor.",
    keywords: ["markdown", "gfm", "streaming", "cursor", "typing", "ai"],
  },
  {
    name: "Chain of Thought",
    slug: "chain-of-thought",
    href: "/components/chain-of-thought",
    category: "AI Elements",
    description:
      "Visual display for AI reasoning processes with duration timers and animated steps.",
    keywords: ["ai", "reasoning", "chain of thought", "thinking", "cot", "llm"],
  },
  {
    name: "Tool Call",
    slug: "tool-call",
    href: "/components/tool-call",
    category: "AI Elements",
    description:
      "Agent tool execution viewer with status badges, argument pills, and output payloads.",
    keywords: ["tool", "execution", "function calling", "agent", "tool-call"],
  },
  {
    name: "Trace",
    slug: "trace",
    href: "/components/trace",
    category: "AI Elements",
    description:
      "Hierarchical step execution spine with status icons and collapsible branches.",
    keywords: ["trace", "stepper", "steps", "timeline", "pipeline"],
  },
  {
    name: "Confirmation",
    slug: "confirmation",
    href: "/components/confirmation",
    category: "AI Elements",
    description:
      "Human-in-the-loop action approval card for sensitive or destructive agent operations.",
    keywords: [
      "confirm",
      "approval",
      "human in the loop",
      "guardrail",
      "action",
    ],
  },
  {
    name: "ActionCard",
    slug: "action-card",
    href: "/components/action-card",
    category: "AI Elements",
    description:
      "Container-queried Generative UI card primitives for receipts, flows, diff bars, and batch ledgers.",
    keywords: [
      "action-card",
      "generative ui",
      "receipt",
      "ledger",
      "flow",
      "agent",
    ],
  },
  {
    name: "Checkpoint",
    slug: "checkpoint",
    href: "/components/checkpoint",
    category: "AI Elements",
    description:
      "Divider milestone marking key conversational turns with restore capabilities.",
    keywords: ["checkpoint", "restore", "snapshot", "history", "milestone"],
  },
  {
    name: "Code Block",
    slug: "code-block",
    href: "/components/code-block",
    category: "AI Elements",
    description:
      "Syntax-highlighted code container with line numbers and one-click copy.",
    keywords: ["code", "snippet", "syntax", "pre", "terminal", "copy"],
  },
  {
    name: "Prompt Input",
    slug: "prompt-input",
    href: "/components/prompt-input",
    category: "AI Elements",
    description:
      "Conversational textarea with multi-file attachments, model badges, and stop controls.",
    keywords: ["prompt", "input", "chat", "attachments", "llm", "textarea"],
  },
  {
    name: "Message",
    slug: "message",
    href: "/components/message",
    category: "AI Elements",
    description:
      "Conversation turn component for user, assistant, and system messages with avatar and actions.",
    keywords: ["message", "chat", "bubble", "turn", "feedback", "rating"],
  },
  {
    name: "Suggestion",
    slug: "suggestion",
    href: "/components/suggestion",
    category: "AI Elements",
    description: "Clickable starter prompt pills and follow-up inquiry chips.",
    keywords: ["suggestion", "pills", "quick prompts", "chips", "follow-up"],
  },
  {
    name: "Terminal",
    slug: "terminal",
    href: "/components/terminal",
    category: "AI Elements",
    description:
      "CLI container for displaying commands, streamed logs, and process outputs.",
    keywords: ["terminal", "console", "cli", "shell", "bash", "logs"],
  },
  {
    name: "Model Selector",
    slug: "model-selector",
    href: "/components/model-selector",
    category: "AI Elements",
    description:
      "Dropdown picker for selecting LLM models with provider metadata and capability tags.",
    keywords: ["model", "selector", "llm", "claude", "gpt", "gemini", "ai"],
  },
  {
    name: "Plan",
    slug: "plan",
    href: "/components/plan",
    category: "AI Elements",
    description:
      "Hierarchical agent execution plan checklist with task progress states.",
    keywords: ["plan", "task", "todo", "steps", "agent", "workflow"],
  },
  {
    name: "Sources",
    slug: "sources",
    href: "/components/sources",
    category: "AI Elements",
    description:
      "Web citation links, domain cards, and interactive inline citation references.",
    keywords: ["sources", "citations", "references", "grounding", "links"],
  },
  {
    name: "File Tree",
    slug: "file-tree",
    href: "/components/file-tree",
    category: "AI Elements",
    description:
      "Interactive file and directory tree view for codebase exploration.",
    keywords: [
      "file tree",
      "tree",
      "folder",
      "directory",
      "files",
      "workspace",
    ],
  },
  {
    name: "Stack Trace",
    slug: "stack-trace",
    href: "/components/stack-trace",
    category: "AI Elements",
    description:
      "Formatted error exception viewer with clickable frames and code excerpts.",
    keywords: ["stack trace", "error", "exception", "frames", "traceback"],
  },
  {
    name: "Subagent",
    slug: "subagent",
    href: "/components/subagent",
    category: "AI Elements",
    description:
      "Subagent lifecycle activity card showing role, status, and execution output.",
    keywords: ["subagent", "agent", "delegation", "worker", "multi-agent"],
  },
  {
    name: "Context",
    slug: "context",
    href: "/components/context",
    category: "AI Elements",
    description:
      "Context window token gauge visualizing consumption metrics and breakdowns.",
    keywords: ["context", "tokens", "usage", "gauge", "window", "capacity"],
  },
  {
    name: "Queue",
    slug: "queue",
    href: "/components/queue",
    category: "AI Elements",
    description:
      "Agent task execution queue container tracking scheduled and running jobs.",
    keywords: ["queue", "tasks", "jobs", "priority", "execution"],
  },
  {
    name: "Test Results",
    slug: "test-results",
    href: "/components/test-results",
    category: "AI Elements",
    description:
      "Test execution dashboard displaying passed, failed, and skipped test outcomes.",
    keywords: ["test results", "vitest", "jest", "passed", "failed", "tests"],
  },
];
