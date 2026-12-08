# @yuva-devlab/agent-core

## 0.3.3

### Patch Changes

- Updated dependencies [e6dd312]
  - @yuva-devlab/agent-protocol@0.4.1
  - @yuva-devlab/errors@0.2.1
  - @yuva-devlab/logger@1.3.4

## 0.3.2

### Patch Changes

- Updated dependencies [2db7af4]
  - @yuva-devlab/agent-protocol@0.4.0

## 0.3.1

### Patch Changes

- Updated dependencies [521a95c]
  - @yuva-devlab/agent-protocol@0.3.0

## 0.3.0

### Minor Changes

- 443f1da: feat(agent-core): add Cloud Run-safe SSE emitter, ToolPlanStreamFilter, parallel tool batching, and AppAiPolicy schema

  - Add `createAgentSseEmitter` enforcing HTTP `200 OK` before `flushHeaders()`, unbuffered headers, and `AbortSignal` disconnect propagation.
  - Extract `ToolPlanStreamFilter` and `executeToolBatch` for parallel read-only tool execution.
  - Add `AppAiPolicySchema`, `AgentCreativityPreset`, and `resolveEffectivePolicy` for `devlab-ai-studio` profile controls.

## 0.2.4

### Patch Changes

- Updated dependencies [9d85617]
  - @yuva-devlab/logger@1.3.3

## 0.2.3

### Patch Changes

- Updated dependencies [44134e0]
  - @yuva-devlab/logger@1.3.2

## 0.2.2

### Patch Changes

- Updated dependencies [a44d7b6]
  - @yuva-devlab/logger@1.3.1

## 0.2.1

### Patch Changes

- Updated dependencies [f0788f4]
  - @yuva-devlab/logger@1.3.0

## 0.2.0

### Minor Changes

- e2e07f9: feat(core): release foundation shared packages for DevLab Platform ecosystem

### Patch Changes

- Updated dependencies [e2e07f9]
  - @yuva-devlab/errors@0.2.0
  - @yuva-devlab/logger@1.2.0
