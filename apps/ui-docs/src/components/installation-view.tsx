"use client";

import React from "react";
import { THEME_CONFIGS, type ThemeName } from "@yuva-devlab/tokens";
import { Badge, CodeBlock, Heading, Stack, Text } from "@yuva-devlab/ui";
import { useTheme } from "@/components/theme-provider";
import type { InstallationStep } from "@/services/docs-service";

export interface InstallationViewProps {
  stepsByBrand: Record<ThemeName, InstallationStep[]>;
}

/**
 * Client view selecting the pre-highlighted installation guide for the active brand.
 */
export function InstallationView({
  stepsByBrand,
}: InstallationViewProps): React.JSX.Element {
  const { brand } = useTheme();
  const steps = stepsByBrand[brand] ?? stepsByBrand.portfolio;
  const brandLabel = THEME_CONFIGS[brand]?.label ?? brand;

  return (
    <Stack gap={10} className="dl-guide-view">
      <Stack as="header" gap={2} className="dl-guide-header">
        <Badge variant="secondary" className="dl-guide-header__badge">
          Guide · {brandLabel}
        </Badge>
        <Heading as="h1" size="h1" className="dl-guide-header__title">
          Installation & Setup
        </Heading>
        <Text className="dl-guide-header__desc">
          Complete guide to integrating DevLab UI and design tokens using the
          active {brandLabel} theme preset.
        </Text>
      </Stack>

      <Stack gap={8}>
        {steps.map((step) => (
          <Stack as="section" key={step.id} gap={3}>
            <Heading as="h2" size="h2" className="dl-guide-step__title">
              {step.title}
            </Heading>
            {step.description && (
              <Text className="dl-guide-step__desc">{step.description}</Text>
            )}
            <CodeBlock language={step.language} code={step.codeSnippet} />
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
