/**
 * @file apps/ui-docs/src/app/apple-icon.tsx
 * @description Dynamic Apple Touch Icon for DevLab UI documentation.
 * Generates a 180x180 icon using Next.js ImageResponse showing the BookOpenText icon on a dark slate container.
 * @module @yuva-devlab/ui-docs/app
 */

import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

/**
 * Generates the Apple Touch Icon for DevLab UI documentation.
 */
export default function Icon(): ImageResponse {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#090d16",
        borderRadius: "36px",
        border: "2px solid rgba(56, 196, 212, 0.4)",
      }}
    >
      <svg
        width="108"
        height="108"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#38c4d4"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"
          fill="rgba(56, 196, 212, 0.16)"
        />
        <path d="M12 5v16" />
        <path d="M16 9h2" />
        <path d="M16 13h2" />
        <path d="M6 9h2" />
        <path d="M6 13h2" />
      </svg>
    </div>,
    {
      ...size,
    },
  );
}
