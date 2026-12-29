/**
 * @file apps/ui-docs/src/config/registry-copy.ts
 * @description Centralized copy catalog for registry component showcase demos.
 */

export const REGISTRY_DEMO_COPY = {
  SLIDER: {
    CONTINUOUS: {
      ID: "continuous",
      TITLE: "Continuous Range Slider",
      DESCRIPTION:
        "AntD-inspired smooth continuous draggable slider with live numeric readout.",
      LABEL: "Model Temperature:",
      MIN_LABEL: "0.00 (Strict)",
      MAX_LABEL: "1.00 (Creative)",
      CODE: `<Slider value={val} onValueChange={setVal} min={0} max={100} step={1} />`,
    },
    STEPPED: {
      ID: "stepped",
      TITLE: "Discrete Stepped Slider",
      DESCRIPTION:
        "Slider configured with step ticks (step=25) for discrete parameter selection.",
      LABEL: "Concurrency Quota:",
      UNIT: "Workers",
      TICKS: ["0", "25", "50", "75", "100"] as const,
      CODE: `<Slider value={val} onValueChange={setVal} min={0} max={100} step={25} />`,
    },
    DISABLED: {
      ID: "disabled",
      TITLE: "Disabled Slider",
      DESCRIPTION:
        "Non-interactive slider track preventing mouse dragging and keyboard controls.",
      LABEL: "Locked Setting:",
      VALUE_LABEL: "40%",
      CODE: `<Slider disabled defaultValue={[40]} />`,
    },
  },
  SEPARATOR: {
    HORIZONTAL: {
      ID: "horizontal",
      TITLE: "Horizontal Content Divider",
      DESCRIPTION:
        "Visually separates grouped sections of text or form field modules.",
      HEADING: "DevLab Microservices",
      BODY_TOP: "Foundation cloud packages and design tokens.",
      BODY_BOTTOM:
        "Core foundation system built with Radix UI and enterprise tokens.",
      CODE: `<Stack gap={3}>\n  <Heading as="h4">DevLab Microservices</Heading>\n  <Text>Foundation packages.</Text>\n  <Separator />\n  <Text>System details.</Text>\n</Stack>`,
    },
    VERTICAL: {
      ID: "vertical",
      TITLE: "Vertical Inline Separators",
      DESCRIPTION:
        "Separates inline elements such as header navigation links or toolbar buttons.",
      ITEMS: ["Packages", "Documentation", "Changelog", "GitHub"] as const,
      CODE: `<Flex align="center" gap={3}>\n  <Text as="span">Packages</Text>\n  <Separator orientation="vertical" />\n  <Text as="span">Documentation</Text>\n  <Separator orientation="vertical" />\n  <Text as="span">GitHub</Text>\n</Flex>`,
    },
  },
} as const;
