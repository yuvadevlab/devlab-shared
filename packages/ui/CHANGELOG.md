# @yuva-devlab/ui

## 9.1.0

### Minor Changes

- 47bb411: Add responsive, container-queried Generative UI action card primitives (`ActionCardShell`, `ActionCardMetaGrid`, `ActionCardFlow`, `ActionCardDiffBar`, `ActionCardLedger`, `ActionCardFooter`) and semantic CSS under `@layer dl-components`.

## 9.0.0

### Patch Changes

- Updated dependencies [fc7a0a7]
  - @yuva-devlab/tokens@3.1.0

## 8.0.0

### Major Changes

- a51ac53: Standardize registered app brand identifiers and theme entry points on canonical kebab-case names.

### Patch Changes

- Updated dependencies [a51ac53]
- Updated dependencies [719b750]
  - @yuva-devlab/tokens@3.0.0

## 7.0.0

### Patch Changes

- Updated dependencies [434b9d9]
  - @yuva-devlab/tokens@2.5.0

## 6.0.0

### Patch Changes

- Updated dependencies [b9a8cdf]
  - @yuva-devlab/tokens@2.4.0

## 5.2.2

### Patch Changes

- 24c89b0: Smooth streamed chat updates, stabilize auto-follow, and keep tool status details visible on mobile.

## 5.2.1

### Patch Changes

- e6dd312: Harden PKCE S256 SSO handoff, JWKS edge verification, fail-closed RBAC, native Anthropic Messages SSE streaming, ReadOnlyBoundary interaction blocking, AgentUI confirmation/turn summaries, and standardized constants across packages.

## 5.2.0

### Minor Changes

- b85744d: Add `<Show>` and `<ReadOnlyBoundary>` primitives to `@yuva-devlab/ui` (with Storybook and UI Docs entries) and `<PermissionGate>` + `usePermissionCheck` to `@yuva-devlab/auth-client`.

## 5.1.0

### Minor Changes

- 668df9e: Add shared Markdown component with semantic callouts and streaming cursors, slash commands, @ mentions, persisted message usage metadata, and smart viewport auto-scroll.

## 5.0.0

### Minor Changes

- e60b12a: Add `ai-studio` brand theme with compact developer typography/density tokens, wrap core component CSS (`card`, `table`, `button`, `input`, `select`, `textarea`, `label`, `search-input`) in `@layer dl-components`, and add `wrapperClassName` to `Input` / `SearchInput`.

### Patch Changes

- Updated dependencies [e60b12a]
  - @yuva-devlab/tokens@2.3.0

## 4.1.1

### Patch Changes

- 2fc0bd8: Truncate overflowing text inside `SelectTrigger` with flex ellipsis and constrain `SelectContent` viewport width to avoid horizontal clipping on narrow screens and long brand labels.

## 4.1.0

### Minor Changes

- 3f8e0e1: Add Shimmer and Reasoning AI components, upgrade InlineCitation HoverCard, Sources kind metadata, Terminal live telemetry entries, collapsible StackTrace, ToolCall timing/errors, Queue status states, and Subagent duration/summary props; add reasoningDelta and usage streaming support across @yuva-devlab/ai-client adapters plus Vercel configs for ui-docs and ui-storybook.

## 4.0.1

### Patch Changes

- 65994e6: Elevate popover, datepicker, and select z-index to `--z-popover: 70` over modals

  - Update `.dl-popover`, `.dl-date-picker-content`, `.dl-select-content`, and `.dl-dropdown-menu-content` to use `z-index: var(--z-popover, 70)`
  - Ensure popovers and floating dropdowns stack above modal dialog overlays (`--z-modal: 60`) when rendered as sibling portals

## 4.0.0

### Patch Changes

- Updated dependencies [367e677]
  - @yuva-devlab/tokens@2.2.0

## 3.0.4

### Patch Changes

- b7a003b: Resolve DatePicker navigation clickability and update default Gemini model fallback

  - Ensure DatePicker previous/next month navigation buttons have proper pointer-events and z-index positioning in calendar.css
  - Update default Google AI Studio model fallback in `@yuva-devlab/ai-client` to `gemini-2.5-flash`

## 3.0.3

### Patch Changes

- 5668aac: Fix Calendar month navigation buttons clickability and DatePicker initial month

  - Add `pointer-events: none` to `.dl-calendar__month-caption` container and `pointer-events: auto` to caption labels and buttons so the caption container cannot block clicks to the previous/next month navigation buttons.
  - Set `z-index: 10` and `position: relative` on `.dl-calendar__nav-button` and navigation container.
  - Pass `defaultMonth={date}` in `DatePicker` to ensure the calendar views the selected month when opened.

## 3.0.2

### Patch Changes

- aff10e8: fix(tokens): remove pointer:coarse font-size override causing mobile input zoom

  Remove the `@media (pointer: coarse)` rule that forced `font-size: 1rem` on
  form inputs, which caused iOS Safari to zoom on focus and inputs to render
  larger than intended in mobile DevTools emulation.

  Add `-webkit-text-size-adjust: 100%` to the root to prevent iOS Safari
  automatic text resizing on orientation change.

  Affected packages:

  - `@yuva-devlab/tokens` — root.ts, root-generator.ts cleanup
  - `@yuva-devlab/ui` — input, select, textarea, button, and all form component
    CSS updated for correct mobile sizing without the coarse-pointer override

- Updated dependencies [aff10e8]
  - @yuva-devlab/tokens@2.1.2

## 3.0.1

### Patch Changes

- d08b552: feat(cli): complete rewrite into developer operations tool with port inspection, environment doctor, service status, docker infra, and jwt token validation
  docs(tokens,ui,auth-client): update documentation for responsive tokens, table row hover, and edge jwt validation
- Updated dependencies [d08b552]
  - @yuva-devlab/tokens@2.1.1

## 3.0.0

### Minor Changes

- e1b0d6d: feat(tokens,ui,auth): responsive fluid clamp tokens, theme-aware table hover highlighting, encapsulated legal footer, and edge jwt verification

### Patch Changes

- Updated dependencies [e1b0d6d]
  - @yuva-devlab/tokens@2.1.0

## 2.2.1

### Patch Changes

- f0788f4: feat(logger): add AsyncLocalStorage correlation context, @LogMethod decorator, canonical JSON formatting, and HttpBatchTransport
  feat(supervisor): add lifecycle orchestration, on-demand build runner, prerequisite dependency readiness checks, and real-time Socket.IO streaming
  fix(ui): refine pure platform CSS cascade layers, token alignment, and component styles

## 2.2.0

### Minor Changes

- ddddb18: ### Legal Footer Component & Peer Dependency Optimization

  - **Legal Footer Component (`@yuva-devlab/ui`)**:
    - Added polymorphic `<LegalFooter />` component supporting 3 variants (`login`, `sidebar`, and `settings`).
    - Scoped styling via `.dl-legal-footer` under `@layer dl-components`, natively inheriting host application semantic tokens, typography, and dark mode palettes.
    - Added comprehensive Storybook stories (`legal-footer.stories.tsx`), documentation (`legal-footer.mdx`), and Next.js docs page (`apps/ui-docs`).

  - **Peer Dependency Optimization (`@yuva-devlab/ui`)**:
    - Moved `@yuva-devlab/tokens` to `peerDependencies` (`>=2.0.0`) to enforce a single canonical token instance and prevent duplicate stylesheets in consumer applications.
    - Preserved `@yuva-devlab/tokens: "workspace:*"` in `devDependencies` for local monorepo compilation, testing, and Storybook dev.

## 2.1.0

### Minor Changes

- a41a1a0: ### Architecture Overhaul, Style De-duplication & AI Element Suite

  - **Eliminate Monolithic CSS Duplication & Enforce 250-Line Limit (`@yuva-devlab/ui`)**:
    - Removed the 6,395-line `src/styles/components.css` build artifact from source control, cutting redundant CSS in `packages/ui/src` by nearly 50% (6,474 lines eliminated).
    - Updated `tsup.config.ts` to output `components.css` strictly into `dist/components.css` and `dist/styles/components.css`, preventing duplicate generated copies in `src/`.
    - Enforced strict 250-line maximum rule compliance across all stylesheets in `@yuva-devlab/ui/src`.
    - Added automatic purge of stale component and stylesheet artifacts in `dist/` before build copying.

  - **Component Encapsulation & Specificity Collision Fixes (`@yuva-devlab/ui`)**:
    - Removed duplicate `.dl-status-badge` rules from `badge/badge.css` in favor of standalone `StatusBadge` component styles in `status-badge/status-badge.css`.
    - Removed leaky `.dl-date-picker-content` selector override from `popover/popover.css` to respect component boundaries.
    - De-duplicated `@keyframes dl-spin` and removed redundant Sonner toast selectors from `common.css`.
    - Cleaned up redundant tokens import in `preset.css` to prevent duplicate stylesheet evaluations.

  - **AI Elements & UI Component Suite (`@yuva-devlab/ui`)**:
    - Added new AI elements: `prompt-input`, `message`, `suggestion`, `terminal`, `trace`, `code-block`, `confirmation`, `model-selector`, `plan`, `sources`, `file-tree`, `stack-trace`, `subagent`, `context`, `queue`, and `test-results`.
    - Added core primitives: `input-number`, `multi-select`, `data-table`, and floating notification badge.

## 2.0.0

### Major Changes

- 40931fb: ### Breaking Changes & Major Architecture Overhaul

  - **Pure TypeScript Token Engine & Architecture (`@yuva-devlab/tokens`)**:
    - Re-architected all design tokens to a pure TypeScript single source of truth under `src/core`, `src/brands`, and `src/schema`.
    - Zero static CSS files committed in source control; all W3C Cascade Layer stylesheets (`root.css`, `typography.css`, `utilities.css`, `styles.css`, `preset.css`, and brand themes) are compiled dynamically on build into `styles/` and `dist/`.
    - Pure canonical extensionless TypeScript imports and exports across all modules.

  - **Isolated Brand Extensions Architecture (`@yuva-devlab/tokens`)**:
    - Common tokens (spacing, typography, dimensions, control heights, radii) are shared with identical names across all brands.
    - Domain-specific extensions (FinAI charts/equity, Logs severity telemetry, VitalAI biomarkers/recovery, OrchestrAI agent states) compile strictly into that brand's theme stylesheet, guaranteeing zero-waste bundles.

  - **Native VS Code Custom Data Autocomplete (`@yuva-devlab/tokens`)**:
    - Distributes machine-readable `css-data.json` directly inside the npm package for instant native IDE IntelliSense across utility classes (`dl-display`, `dl-h1`..`dl-h6`, `dl-body`, `dl-metric`, `glass`, `execution-grid`) with zero marketplace extensions required.

  - **Type-Safe Color & Chart Constants (`@yuva-devlab/tokens`)**:
    - Auto-generated TypeScript brand extension constants (`FINAI_EXTENSIONS`, `LOGS_EXTENSIONS`, `VITALAI_EXTENSIONS`, `ORCHESTRAI_EXTENSIONS`, `PORTAL_EXTENSIONS`) for Recharts, canvas, and JavaScript consumers.

  - **Pure Platform CSS Architecture (`@yuva-devlab/ui`)**:
    - Completely eliminated Tailwind CSS runtime and utility dependencies from all components.
    - Component styles are strictly governed by W3C Cascade Layers (`@layer dl-base, dl-tokens, dl-components, dl-utilities`), eliminating style collision and specificity conflicts.

  - **First-Class Typography Primitives (`@yuva-devlab/ui`)**:
    - Added `<Heading>` primitive with decoupled semantic HTML heading levels (`as="h1"` through `as="h6"`, `span`, `div`) and visual presentation sizes (`size="display" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6"`).
    - Added `<Text>` primitive with rich semantic variants (`variant="body-lg" | "body" | "body-sm" | "caption" | "code" | "metric"`).
    - Full Storybook suites and interactive UI documentation included.

### Patch Changes

- Updated dependencies [40931fb]
  - @yuva-devlab/tokens@2.0.0

## 1.4.4

### Patch Changes

- 0726d3f: Modernize DatePicker component by replacing deprecated initialFocus with autoFocus.
- c1c8605: Fix Calendar and DatePicker right-side grid symmetry, popover width bounds, and theme border-radius token styling on selected dates.
- 2c1bec2: docs(ui, tokens): update package quick start guides, READMEs, and registry metadata for Tailwind CSS 4 and multi-brand theme imports
- Updated dependencies [2c1bec2]
- Updated dependencies [721761f]
  - @yuva-devlab/tokens@1.3.1

## 1.4.3

### Patch Changes

- 9649a8b: Standardize Select dropdown trigger to standard form control height (2.25rem / 36px) and padding (0.75rem); increase AuthCard default max-width to 450px and simplify sign-in access request footer text to prevent single-word wrapping.

## 1.4.2

### Patch Changes

- 088c5a1: Standardize Select dropdown trigger width to 100% and bind popover to Radix trigger width variable; remove legacy self-signup from auth-client in favor of centralized SSO workspace invitations.

## 1.4.1

### Patch Changes

- Updated dependencies [d36a44b]
  - @yuva-devlab/tokens@1.3.0

## 1.4.0

### Minor Changes

- c23ae13: - **tokens**: Add DevLab Portal OKLCH theme tokens (`portal.css`).
  - **ui**: Add new reusable components (`MetricCard`, `MetricsGrid`, `CopyButton`, and `SecretRevealCard`).
  - **dialog**: Dynamic content-driven height (`height: auto`) with fixed upper boundary (`max-height`) across modal variants (`lg`, `xl`, `2xl`, `full`).

### Patch Changes

- Updated dependencies [c23ae13]
  - @yuva-devlab/tokens@1.2.0

## 1.3.2

### Patch Changes

- 38c75f1: Synchronize Sonner Toaster with document dark/light theme, bind design token variables, and export shared ThemeMode type.

## 1.3.1

### Patch Changes

- Updated dependencies [c5523e6]
  - @yuva-devlab/tokens@1.1.1

## 1.3.0

### Minor Changes

- 9438a02: - **alert**: Fixed CSS grid layout so icon, title, and description align cleanly without column collapse.
  - **dialog**: Added `size="xl"` / `size="2xl"` max-height constraints (85vh) and scrollable body normalization.
  - **sonner**: Exported `Toaster` and `toast` with design token styling, stories, and showcase documentation.
  - **table**: Expanded data table with responsive breakpoints and horizontal scrolling wrapper.
  - **docs & stories**: Colocated Storybook stories (`*.stories.tsx`) and MDX documentation (`*.mdx`) across all core components.

## 1.2.0

### Minor Changes

- 4dc5bb4: - **Standalone Tokens Package (`@yuva-devlab/tokens`)**:
  - Extracted modular design tokens, baseline resets (`root.css`), Tailwind 4 preset bridge (`preset.css`), and brand themes (`themes/orchestr-ai.css`, `themes/fin-ai.css`).
  - Standalone CSS and TypeScript declaration exports.

  - **Modular Pure CSS Architecture (`@yuva-devlab/ui`)**:
    - Reorganized components into dedicated folders (`src/components/{name}/{name}.tsx` + `{name}.css` + `index.ts`).
    - Eliminated runtime Tailwind dependency in component templates in favor of scoped `dl-*` styles under `@layer dl-components`.
    - Added build-time CSS bundling with Prettier formatting in `tsup.config.ts`.

  - **Style Collision & Consumer Integration Fixes**:
    - Fixed search box icon/placeholder collision and eliminated double outline rings on focused inputs.
    - Added first-class `startIcon` and `endIcon` support to `Input`.

  - **Rich JSDoc & IntelliSense Documentation**:
    - Added comprehensive JSDoc annotations, prop type definitions, default value documentations, and copy-pasteable `@example` blocks across all 35+ UI components.

### Patch Changes

- Updated dependencies [4dc5bb4]
  - @yuva-devlab/tokens@1.1.0

## 1.1.0

### Minor Changes

- d152d4d: - Added `@yuva-devlab/logger` package with isomorphic logger and Express HTTP request logging middleware.
  - Consolidated brand themes (FinAI, OrchestrAI) and Tailwind CSS 4 preset bridge directly into `@yuva-devlab/ui`.
  - Added brand-aware `ConfigProvider` / `ThemeProvider` with `brand="fin-ai" | "orchestr-ai"`.
  - Rebranded repository to `devlab-shared`, unified package scripts, and marked internal tooling as private.

## 1.0.1

### Patch Changes

- 0bbe683: Add `cursor-pointer` and primary focus outline ring styles to interactive components (`Button`, `Tabs`, `Select`, `Checkbox`, `DropdownMenu`, `Breadcrumb`).

## 1.0.0

### Major Changes

- b622a41: Migrate to Tailwind CSS 4 and remove legacy Vanilla Extract:

  - `@yuva-devlab/ui`: Rebuilt component suite using Radix UI primitives, class-variance-authority (CVA), and Tailwind CSS 4 utilities compiled with tsup.
  - `@yuva-devlab/tokens`: Refactored into a pure CSS package providing Tailwind CSS 4 `@theme inline` preset and OKLCH application themes (FinAI, OrchestrAI).
  - `@yuva-devlab/cli`: Modernized component scaffolding templates to generate Tailwind + CVA components.
  - Removed deprecated `@yuva-devlab/primitives` and `@yuva-devlab/colors` packages.

### Minor Changes

- cb8e920: If adding the "use client"; banner is a new feature that enables compatibility with Next.js/RSC.

## 0.2.0

### Minor Changes

- 61f9888: Standardize form inputs & add semantic layout components.
  - Added new Divider component.
  - Added semantic layout components: Header, Footer, Main, Section, Nav, Aside,
    Article.
  - Standardized transitions and focus styles for Select, Checkbox, Radio,
    Switch, Input.

### Patch Changes

- Updated dependencies [61f9888]
  - @yuva-devlab/primitives@0.2.0

## 0.1.2

### Patch Changes

- 38c0267: Migrate CLI to ESM, replace StyleX with Vanilla Extract, and
  standardize documentation

  CLI now uses ES modules for better compatibility with modern tools like Chalk
  v5. Component templates have been updated to use Vanilla Extract instead of
  StyleX, matching the actual project implementation. All package READMEs now
  show consistent examples for npm, yarn, and pnpm.

  Breaking: CLI requires Node.js 18+ for ESM support

- Updated dependencies [38c0267]
  - @yuva-devlab/primitives@0.1.2
  - @yuva-devlab/colors@0.1.2
  - @yuva-devlab/tokens@0.1.2

## 0.1.1

### Patch Changes

- 2cc8dcf: Complete documentation rewrite with comprehensive examples and API
  reference
- Updated dependencies [2cc8dcf]
  - @yuva-devlab/primitives@0.1.1
  - @yuva-devlab/colors@0.1.1
  - @yuva-devlab/tokens@0.1.1

## 0.1.0

### Minor Changes

- 16c5cc8: Initial Alpha release of the complete Yuva Devlab UI Library
  ecosystem. Includes:
  - Headless Radix Primitives
  - Vanilla Extract Styling System
  - Comprehensive Design Tokens
  - Modern React Components
  - Scalable Monorepo Configuration
  - CLI tool for component scaffolding

### Patch Changes

- Updated dependencies [16c5cc8]
  - @yuva-devlab/tokens@0.1.0
  - @yuva-devlab/primitives@0.1.0
  - @yuva-devlab/colors@0.1.0
