import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import path from "node:path";

const srcRoot = path.resolve(import.meta.dirname, "../src");

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const mapped = path.join(srcRoot, specifier.slice(2));
    const candidates = [mapped, `${mapped}.ts`, `${mapped}.tsx`, `${mapped}.json`, path.join(mapped, "index.ts")];
    for (const candidate of candidates) {
      try {
        return await nextResolve(pathToFileURL(candidate).href, context);
      } catch {
        // Try the next extension.
      }
    }
  }

  if (specifier.endsWith(".json") && context.parentURL) {
    const parentPath = new URL(context.parentURL).pathname;
    const resolved = path.resolve(path.dirname(parentPath), specifier);
    return {
      url: pathToFileURL(resolved).href,
      shortCircuit: true,
      importAttributes: { type: "json" },
    };
  }

  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.endsWith(".json")) {
    const source = await readFile(new URL(url), "utf8");
    return {
      format: "json",
      shortCircuit: true,
      source,
    };
  }
  return nextLoad(url, context);
}
