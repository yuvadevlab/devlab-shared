# @yuva-devlab/logger

## 1.3.4

### Patch Changes

- e6dd312: Harden PKCE S256 SSO handoff, JWKS edge verification, fail-closed RBAC, native Anthropic Messages SSE streaming, ReadOnlyBoundary interaction blocking, AgentUI confirmation/turn summaries, and standardized constants across packages.

## 1.3.3

### Patch Changes

- 9d85617: refactor: decouple packages from ambient process.env into pure consumer injection

  - `@yuva-devlab/ai-client`: removed ambient `process.env` lookups across all adapters (`google`, `groq`, `openai`, `anthropic`, `ollama`), `provider-factory`, and `env-resolver`. All adapters now require explicit consumer config or dynamic credential functions.
  - `@yuva-devlab/auth-server`: removed ambient `process.env.DEVLAB_PORTAL_API_URL` from `M2mApiKeyValidator` and `JwksValidator`; requires explicit consumer URL injection.
  - `@yuva-devlab/logger`: removed ambient `process.env` lookups (`LOG_LEVEL`, `LOG_FORMAT`, `NODE_ENV`, `LOG_ENABLED`, `SERVICE_NAME`, `DEVLAB_LOGS_*`) from `Logger`, `middleware`, and `context`; added centralized defaults in `constants.ts` and pure `resolveLoggerConfig(envMap)` helper.

## 1.3.2

### Patch Changes

- 44134e0: refactor: decouple packages from ambient process.env into pure consumer injection

  - `@yuva-devlab/ai-client`: removed ambient `process.env` lookups across all adapters (`google`, `groq`, `openai`, `anthropic`, `ollama`), `provider-factory`, and `env-resolver`. All adapters now require explicit consumer config or dynamic credential functions.
  - `@yuva-devlab/auth-server`: removed ambient `process.env.DEVLAB_PORTAL_API_URL` from `M2mApiKeyValidator` and `JwksValidator`; requires explicit consumer URL injection.
  - `@yuva-devlab/logger`: removed ambient `process.env` lookups (`LOG_LEVEL`, `LOG_FORMAT`, `NODE_ENV`, `LOG_ENABLED`, `SERVICE_NAME`, `DEVLAB_LOGS_*`) from `Logger`, `middleware`, and `context`; added centralized defaults in `constants.ts` and pure `resolveLoggerConfig(envMap)` helper.

## 1.3.1

### Patch Changes

- a44d7b6: fix(logger): guard AsyncLocalStorage and Node.js built-ins for safe isomorphic execution in browser environments

## 1.3.0

### Minor Changes

- f0788f4: feat(logger): add AsyncLocalStorage correlation context, @LogMethod decorator, canonical JSON formatting, and HttpBatchTransport
  feat(supervisor): add lifecycle orchestration, on-demand build runner, prerequisite dependency readiness checks, and real-time Socket.IO streaming
  fix(ui): refine pure platform CSS cascade layers, token alignment, and component styles

## 1.2.0

### Minor Changes

- e2e07f9: feat(core): release foundation shared packages for DevLab Platform ecosystem

## 1.1.0

### Minor Changes

- d152d4d: - Added `@yuva-devlab/logger` package with isomorphic logger and Express HTTP request logging middleware.
  - Consolidated brand themes (FinAI, OrchestrAI) and Tailwind CSS 4 preset bridge directly into `@yuva-devlab/ui`.
  - Added brand-aware `ConfigProvider` / `ThemeProvider` with `brand="fin-ai" | "orchestr-ai"`.
  - Rebranded repository to `devlab-shared`, unified package scripts, and marked internal tooling as private.
