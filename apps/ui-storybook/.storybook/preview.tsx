import React, { useEffect } from "react";
import { ALL_BRANDS } from "@yuva-devlab/tokens";
import type { Preview } from "@storybook/react";

// Import design tokens and scoped component styles
import "@yuva-devlab/tokens/styles.css";
import "@yuva-devlab/tokens/themes/portfolio.css";
import "@yuva-devlab/tokens/themes/ai-studio.css";
import "@yuva-devlab/tokens/themes/fin-ai.css";
// import "@yuva-devlab/tokens/themes/logs.css";
// import "@yuva-devlab/tokens/themes/orchestr-ai.css";
import "@yuva-devlab/tokens/themes/portal.css";
import "@yuva-devlab/tokens/themes/quant-ai.css";
// import "@yuva-devlab/tokens/themes/vital-ai.css";
import "@yuva-devlab/ui/styles.css";
import "@yuva-devlab/agent-ui/styles.css";
import "./preview.css";
import { transformStorySource } from "./source-transform";

const DEPLOYED_BRAND_NAMES = new Set([
  "portfolio",
  "portal",
  "ai-studio",
  "fin-ai",
  "quant-ai",
]);

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      source: {
        language: "tsx",
        transform: transformStorySource,
      },
    },
    backgrounds: {
      disable: true, // Controlled by our global theme toolbar
    },
    layout: "centered",
  },
  globalTypes: {
    brand: {
      name: "Brand",
      description: "Global brand theme for components",
      defaultValue: "portfolio",
      toolbar: {
        icon: "paintbrush",
        items: ALL_BRANDS.filter((b) => DEPLOYED_BRAND_NAMES.has(b.name)).map(
          (b) => ({
            value: b.name,
            title: b.label,
          }),
        ),
        dynamicTitle: true,
      },
    },

    themeMode: {
      name: "Theme Mode",
      description: "Light or Dark mode appearance",
      defaultValue: "light",
      toolbar: {
        icon: "mirror",
        items: [
          { value: "light", title: "Light Mode", icon: "sun" },
          { value: "dark", title: "Dark Mode", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (Story, context) => {
      const brand = context.globals.brand || "portfolio";
      const themeMode = context.globals.themeMode || "light";

      useEffect(() => {
        const root = document.documentElement;
        root.setAttribute("data-brand", brand);
        root.setAttribute("data-theme", brand);
        if (themeMode === "dark") {
          root.classList.add("dark");
        } else {
          root.classList.remove("dark");
        }
      }, [brand, themeMode]);

      return (
        <div
          data-brand={brand}
          data-theme={brand}
          className={`dl-storybook-stage ${themeMode === "dark" ? "dark" : ""}`}
        >
          <Story />
        </div>
      );
    },
  ],
};

export default preview;
