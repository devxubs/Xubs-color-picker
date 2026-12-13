import { defineConfig } from "tsup";

const shared = {
  format: ["esm", "cjs"] as const,
  dts: true,
  treeshake: true,
  splitting: false,
  sourcemap: false,
  external: ["react", "react-dom"],
  outExtension: ({ format }: { format: string }) => ({
    js: format === "cjs" ? ".cjs" : ".js",
  }),
};

export default defineConfig([
  {
    ...shared,
    entry: ["src/index.ts"],
    clean: true,
    // "use client" is prepended to this entry by scripts/finalize-dist.mjs
    // (tsup strips module-level directives). Utils stays server-safe.
  },
  {
    ...shared,
    entry: ["src/utils.ts"],
    clean: false,
  },
]);
