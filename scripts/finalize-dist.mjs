// Prepend the Next.js App Router client directive to the component entry
// only. tsup/esbuild strip module-level directives, so this runs after tsup.
// The utils entry must stay directive-free (server-safe pure functions).
import { readFileSync, writeFileSync } from "node:fs";

const DIRECTIVE = '"use client";\n';
for (const file of ["dist/index.js", "dist/index.cjs"]) {
  const code = readFileSync(file, "utf8");
  if (!code.startsWith(DIRECTIVE)) writeFileSync(file, DIRECTIVE + code);
}
for (const file of ["dist/utils.js", "dist/utils.cjs"]) {
  const code = readFileSync(file, "utf8");
  if (code.includes('"use client"') || code.includes("'use client'")) {
    throw new Error(`${file} must not contain a use-client directive`);
  }
}
