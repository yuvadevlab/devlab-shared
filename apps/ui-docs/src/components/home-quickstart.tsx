"use client";

import React from "react";
import { CodeBlock, Heading, Stack } from "@yuva-devlab/ui";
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
      <Heading size="h2" className="dl-quickstart-title">
        Quick Installation
      </Heading>

      <Stack gap={3} className="dl-quickstart-step">
        <Heading as="h3" size="h3" className="dl-quickstart-step__title">
          1. Install Packages
        </Heading>
        <CodeBlock
          filename="Terminal"
          language="bash"
          code="pnpm add @yuva-devlab/ui @yuva-devlab/tokens"
        />
      </Stack>

      <Stack gap={3} className="dl-quickstart-step">
        <Heading as="h3" size="h3" className="dl-quickstart-step__title">
          2. Import CSS in globals.css
        </Heading>
        <CodeBlock filename="globals.css" language="css" code={themeStyles} />
      </Stack>
    </Stack>
  );
}
