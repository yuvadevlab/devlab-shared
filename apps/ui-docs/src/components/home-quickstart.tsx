"use client";

import React from "react";
import { CodeBlock, Stack } from "@yuva-devlab/ui";
import { useTheme } from "@/components/theme-provider";

/**
 * Quick installation and setup code snippet blocks synced with the active brand selector.
 */
export function HomeQuickstart() {
  const { brand } = useTheme();
  const themeStyles = `@layer dl-reset, dl-tokens, dl-components, dl-layout, dl-utilities, dl-app;

@import "@yuva-devlab/tokens/preset.css";
@import "@yuva-devlab/tokens/themes/${brand}.css";
@import "@yuva-devlab/ui/styles.css";`;

  return (
    <Stack gap={4} as="section" className="dl-quickstart">
      <h2 className="dl-quickstart-title">Quick Installation</h2>

      <div className="dl-quickstart-step">
        <h3 className="dl-quickstart-step__title">1. Install Packages</h3>
        <CodeBlock
          filename="Terminal"
          language="bash"
          code="pnpm add @yuva-devlab/ui @yuva-devlab/tokens"
        />
      </div>

      <div className="dl-quickstart-step">
        <h3 className="dl-quickstart-step__title">
          2. Import CSS in globals.css
        </h3>
        <CodeBlock filename="globals.css" language="css" code={themeStyles} />
      </div>
    </Stack>
  );
}
