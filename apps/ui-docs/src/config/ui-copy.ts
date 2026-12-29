/**
 * @file apps/ui-docs/src/config/ui-copy.ts
 * @description Centralized UI copy catalog for DevLab UI documentation shell and views.
 */

export const UI_DOCS_COPY = {
  HEADER: {
    BRAND_NAME: "DevLab UI",
    BRAND_LABEL: "Brand:",
    SELECT_BRAND_PLACEHOLDER: "Select Brand",
    FULL_THEME_TOOLTIP:
      "When enabled, adopts the selected brand's complete typography, sizing, spacing and corner radii across the entire documentation app.",
    FULL_THEME_LABEL: "Preview Full Theme",
    FULL_THEME_SHORT_LABEL: "Full Theme",
    STORYBOOK: "Storybook",
    TOGGLE_THEME_ARIA: "Toggle dark/light mode",
  },
  SIDEBAR: {
    GETTING_STARTED: "Getting Started",
    LINKS: [
      { name: "Overview", href: "/" },
      { name: "Installation", href: "/docs/installation" },
      { name: "Design Tokens", href: "/docs/tokens" },
    ],
  },
  HOME: {
    HERO: {
      BADGE_PREFIX: "Complete",
      BADGE_SUFFIX: "Components Showcase",
      BADGE_OUTLINE: "Pure Platform CSS • Cascade Layers",
      TITLE: "DevLab UI Design System",
      DESC_PREFIX: "Enterprise React UI primitives engineered with scoped ",
      DESC_CODE: "dl-*",
      DESC_SUFFIX:
        " CSS classes, multi-brand OKLCH theme tokens, and rich JSDoc documentation for flawless developer ergonomics.",
      CTA_PRIMARY_PREFIX: "Explore All",
      CTA_PRIMARY_SUFFIX: "Components",
      CTA_TOKENS: "Design Tokens",
    },
    PILLARS: [
      {
        icon: "ShieldCheck" as const,
        title: "Zero Style Collisions",
        descriptionPrefix:
          "Every component uses isolated, pure CSS classes mapped inside ",
        code: "@layer dl-components",
        descriptionSuffix:
          " so consuming apps never experience outline or flex collapses.",
      },
      {
        icon: "Palette" as const,
        title: "Multi-Brand & OKLCH",
        descriptionPrefix:
          "Switch seamlessly across DevLab AI Studio, FinAI, DevLab Logs, OrchestrAI, DevLab Portal, QuantAI, and VitalAI themes, with perceptual OKLCH color palettes and dark mode support.",
      },
      {
        icon: "Terminal" as const,
        title: "Rich IntelliSense",
        descriptionPrefix:
          "Every prop, variant, and component has comprehensive JSDoc annotations and copyable code examples directly in VS Code hover dialogs.",
      },
    ],
    CATALOG: {
      TITLE: "Component Directory",
      DESC_PREFIX: "Explore all",
      DESC_SUFFIX: "primitives grouped by functional domain.",
      BADGE_SUFFIX: "Components",
    },
  },
  SEARCH: {
    TRIGGER_ARIA: "Search components (⌘K)",
    TRIGGER_PLACEHOLDER: "Search components...",
    TRIGGER_KBD: "⌘K",
    DIALOG_ARIA: "Component search",
    INPUT_PLACEHOLDER:
      "Search components or keywords (e.g. date picker, table)...",
    CLEAR_ARIA: "Clear query",
    CLOSE_ARIA: "Close search",
    CLOSE_TITLE: "Close (Esc)",
    ALL_CATEGORY: "All",
    EMPTY_PREFIX: "No components found matching",
    JUMP_TO_DOC: "Jump to doc",
    FOOTER_NAV_KBD: "↑↓",
    FOOTER_NAV_LABEL: "navigate",
    FOOTER_SELECT_KBD: "↵",
    FOOTER_SELECT_LABEL: "select",
    FOOTER_CLOSE_KBD: "ESC",
    FOOTER_CLOSE_LABEL: "close",
    FOOTER_BRAND: "DevLab Design System",
  },
  DEMO_CARD: {
    VIEW_SOURCE: "View Source",
    ARROW_GLYPH: "▼",
  },
  COPY_BUTTON: {
    TITLE: "Copy code to clipboard",
    COPIED: "Copied",
    COPY: "Copy",
  },
  COMPONENT_VIEW: {
    BASIC_USAGE: "Basic Usage",
    BASIC_DESC_PREFIX: "Standard default implementation of the ",
    BASIC_DESC_SUFFIX: " component.",
    BADGE_CSS: "Pure CSS Scoped",
    BADGE_VARIANTS_SUFFIX: "Variants",
    EXAMPLES_TITLE: "Examples & Variants",
    EXAMPLES_DESC: "Explore interactive use cases and component variants.",
    FILTER_ALL: "All",
  },
  QUICKSTART: {
    TITLE: "Quick Installation",
    STEP_1_TITLE: "1. Install Packages",
    TERMINAL_FILENAME: "Terminal",
    INSTALL_COMMAND: "pnpm add @yuva-devlab/ui @yuva-devlab/tokens",
    STEP_2_TITLE: "2. Import CSS in globals.css",
    CSS_FILENAME: "globals.css",
  },
  INSTALLATION: {
    BADGE_PREFIX: "Guide ·",
    TITLE: "Installation & Setup",
    DESC_PREFIX:
      "Complete guide to integrating DevLab UI and design tokens using the active ",
    DESC_SUFFIX: " theme preset.",
  },
  API_TABLE: {
    API_REFERENCE: "API Reference",
    PROPERTY: "Property",
    TYPE: "Type",
    DEFAULT: "Default",
    DESCRIPTION: "Description",
    CSS_CLASSES: "Scoped CSS Classes",
    CSS_SELECTOR: "CSS Selector",
    EMPTY_VALUE: "—",
  },
  TOKENS: {
    BADGES: {
      VERSION: "Design Tokens v2.0",
      ENGINE: "Pure TypeScript Engine",
      COLOR_SPACE: "OKLCH Space",
    },
    TITLE: "Design Tokens & Architecture",
    DESCRIPTION_PREFIX:
      "DevLab design tokens are authored in pure TypeScript and compiled into zero-runtime W3C Cascade Layer stylesheets in ",
    DESCRIPTION_PACKAGE: "@yuva-devlab/tokens",
    DESCRIPTION_SUFFIX:
      ". Common tokens are shared across all brands, while domain extensions are isolated per brand.",
    SECTIONS: {
      SEMANTIC_COLORS: "Semantic Color Palette",
      CORNER_RADII: "Corner Radii Scale",
      TYPOGRAPHY_STACKS: "Typography Stacks",
      TYPO_SCALE_TITLE: "Standardized Typography Scale",
      TYPO_SCALE_DESC_PREFIX: "Universal typography classes compiled into ",
      TYPO_SCALE_DESC_LAYER: "@layer dl-components",
      TYPO_SCALE_DESC_MID: ". Used directly via ",
      TYPO_SCALE_DESC_CLASS: 'className="dl-*"',
      TYPO_SCALE_DESC_OR: " or consumed by ",
      TYPO_SCALE_DESC_HEADING: "<Heading>",
      TYPO_SCALE_DESC_AND: " and ",
      TYPO_SCALE_DESC_TEXT: "<Text>",
      TYPO_SCALE_DESC_SUFFIX: " primitives.",
      TYPO_SCALE_HEADERS: {
        SELECTOR: "Class Selector",
        SIZE: "Font Size",
        WEIGHT: "Weight",
        LINE_HEIGHT: "Line Height",
        DESC: "Description",
      },
      SPACING_TITLE: "Unified Spacing Grid",
      SPACING_DESC:
        "Standard spacing scale applied identically across all brands for padding, margins, and layout gaps.",
      EXTENSIONS_TITLE: "Isolated Brand Extensions",
      EXTENSIONS_BADGE: "Zero-Waste Bundling",
      EXTENSIONS_DESC:
        "Domain-specific tokens (e.g. financial equity states vs telemetry severity) are compiled strictly into that brand's theme stylesheet. Consumer apps download only their own brand extensions.",
    },
  },
} as const;
