# @yuva-devlab/agent-ui

## 8.0.0

### Patch Changes

- Updated dependencies [47bb411]
  - @yuva-devlab/ui@9.1.0

## 7.0.0

### Patch Changes

- @yuva-devlab/ui@9.0.0

## 6.0.1

### Patch Changes

- ac86b7c: Align responsive breakpoints in `agent-chat-composer.css` (`max-width: 767px`) and `agent-chat-shell.css` (`min-width: 1024px` / `max-width: 1023px`) to the canonical tablet/desktop scale.

## 6.0.0

### Patch Changes

- Updated dependencies [a51ac53]
  - @yuva-devlab/ui@8.0.0

## 5.0.0

### Patch Changes

- @yuva-devlab/ui@7.0.0

## 4.0.0

### Patch Changes

- @yuva-devlab/ui@6.0.0

## 3.0.2

### Patch Changes

- 24c89b0: Smooth streamed chat updates, stabilize auto-follow, and keep tool status details visible on mobile.
- Updated dependencies [24c89b0]
  - @yuva-devlab/ui@5.2.2

## 3.0.1

### Patch Changes

- e6dd312: Harden PKCE S256 SSO handoff, JWKS edge verification, fail-closed RBAC, native Anthropic Messages SSE streaming, ReadOnlyBoundary interaction blocking, AgentUI confirmation/turn summaries, and standardized constants across packages.
- Updated dependencies [e6dd312]
  - @yuva-devlab/agent-protocol@0.4.1
  - @yuva-devlab/ui@5.2.1

## 3.0.0

### Patch Changes

- Updated dependencies [b85744d]
  - @yuva-devlab/ui@5.2.0

## 2.0.2

### Patch Changes

- a5a6a3c: Eliminate duplicate streaming shimmer in compact mode and elevate AgentChat UI to Claude/Gemini editorial styling with structured Markdown tables and starter cards.

## 2.0.1

### Patch Changes

- e19d4e2: Use "AI Studio Gateway" instead of generic "AI Gateway" / "gateway service" in connection error copy.

## 2.0.0

### Minor Changes

- 668df9e: Add shared Markdown component with semantic callouts and streaming cursors, slash commands, @ mentions, persisted message usage metadata, and smart viewport auto-scroll.

### Patch Changes

- 15c528a: Keep user message bubbles compact and add like/dislike `onFeedback` support on completed assistant messages.
- Updated dependencies [668df9e]
  - @yuva-devlab/ui@5.1.0

## 1.0.0

### Minor Changes

- 2db7af4: Add transparent execution timeline, HITL approval cards, configurable display modes, collapsible history sidebar, and fullscreen focus mode.

### Patch Changes

- b9ea6c1: Add GFM markdown rendering, `AgentApprovalState` enum, `onConfirmAction` HITL hook, and sidebar icon shrink fix.
- Updated dependencies [2db7af4]
  - @yuva-devlab/agent-protocol@0.4.0

## 0.2.0

### Minor Changes

- 521a95c: Extend `@yuva-devlab/agent-protocol` with `PLAN` and `SOURCES` SSE events plus tool/usage telemetry fields, and introduce `@yuva-devlab/agent-ui` — a reusable, customizable, theme-adaptive, and responsive Agentic Chat UI composite.

### Patch Changes

- Updated dependencies [521a95c]
  - @yuva-devlab/agent-protocol@0.3.0
