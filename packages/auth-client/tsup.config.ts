import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: ["src/index.ts"],
    format: ["esm", "cjs"],
    dts: {
      compilerOptions: {
        ignoreDeprecations: "6.0",
      },
    },
    clean: true,
    sourcemap: true,
    treeshake: true,
    splitting: false,
    minify: false,
    target: "es2022",
    outDir: "dist",
    external: ["react", "react-dom"],
    esbuildOptions(options) {
      options.banner = {
        js: '"use client";',
      };
    },
  },
  {
    entry: { "next/index": "src/next/index.ts" },
    format: ["esm", "cjs"],
    dts: {
      compilerOptions: {
        ignoreDeprecations: "6.0",
      },
    },
    clean: false,
    sourcemap: true,
    treeshake: true,
    splitting: false,
    minify: false,
    target: "es2022",
    outDir: "dist",
  },
]);
