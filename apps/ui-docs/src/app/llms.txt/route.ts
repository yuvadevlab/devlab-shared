/**
 * @file apps/ui-docs/src/app/llms.txt/route.ts
 * @description Curated machine-readable documentation manifest for AI search engines and knowledg-ai crawling.
 */

import { NextResponse } from "next/server";
import { resolveDocsBaseUrl } from "@/config/site.constants";
import { COMPONENTS_LIST } from "@/config/components-meta";

export async function GET(): Promise<NextResponse> {
  const baseUrl = resolveDocsBaseUrl();
  const lines = [
    "# DevLab UI",
    "",
    "> Shared zero-runtime design system, accessible primitives, and OKLCH token documentation for the Yuva DevLab ecosystem.",
    "",
    "## Core Documentation",
    `- [Overview](${baseUrl}/): Design system overview and component catalog.`,
    `- [Design Tokens](${baseUrl}/tokens): OKLCH semantic color palettes, typography scale, spacing grid, radii, and brand extensions.`,
    "",
    "## Components",
    ...COMPONENTS_LIST.map(
      (comp) => `- [${comp.name}](${baseUrl}${comp.href}): ${comp.description}`,
    ),
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
