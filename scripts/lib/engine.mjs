// يجمّع src/engine/node-entry.ts بـ esbuild ويستورده، فتستعمل السكربتات مخططات Zod نفسها على أي إصدار Node 20+.
import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export const loadEngine = async () => {
  // داخل node_modules كي تُحل الحزم الخارجية، وباسم خاص بالعملية كي لا يتعارض تشغيلان.
  const dir = path.join(ROOT, "node_modules", ".cache", "halim-engine");
  mkdirSync(dir, { recursive: true });
  const outfile = path.join(dir, `engine-${process.pid}.mjs`);
  await build({
    entryPoints: [path.join(ROOT, "src", "engine", "node-entry.ts")],
    outfile, bundle: true, platform: "node", format: "esm", packages: "external", jsx: "automatic", logLevel: "error",
  });
  try {
    return await import(pathToFileURL(outfile).href);
  } finally {
    rmSync(outfile, { force: true });
  }
};
