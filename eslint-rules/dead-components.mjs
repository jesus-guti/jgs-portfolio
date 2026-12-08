import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const importPattern =
  /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next" || entry === ".git") continue;
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) walk(path, acc);
    else if (/\.(tsx?|jsx?|mjs|cjs)$/.test(entry)) acc.push(path);
  }
  return acc;
}

function resolveSpecifier(fromFile, specifier) {
  let base;
  if (specifier.startsWith("@/")) base = resolve(root, specifier.slice(2));
  else if (specifier.startsWith(".")) base = resolve(dirname(fromFile), specifier);
  else return null;

  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.jsx`,
    `${base}.mjs`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ];
  for (const candidate of candidates) {
    try {
      if (statSync(candidate).isFile()) return candidate;
    } catch {
      continue;
    }
  }
  return null;
}

function isEntry(file) {
  const rel = relative(root, file).split("\\").join("/");
  if (rel === "proxy.ts" || rel === "middleware.ts" || rel === "instrumentation.ts") {
    return true;
  }
  return /^app\/.*\/(?:page|layout|template|default|not-found|error|global-error|loading|route)\.(tsx|ts|jsx|js)$/.test(
    rel,
  ) || /^app\/(?:page|layout|template|default|not-found|error|global-error|loading|route)\.(tsx|ts|jsx|js)$/.test(
    rel,
  );
}

export function deadComponentFiles() {
  const files = walk(root);
  const imports = new Map();
  for (const file of files) {
    const text = readFileSync(file, "utf8");
    const deps = [];
    for (const match of text.matchAll(importPattern)) {
      const resolved = resolveSpecifier(file, match[1]);
      if (resolved) deps.push(resolved);
    }
    imports.set(file, deps);
  }

  const seen = new Set();
  const queue = files.filter(isEntry);
  for (const file of queue) seen.add(file);
  while (queue.length > 0) {
    const file = queue.pop();
    for (const dep of imports.get(file) ?? []) {
      if (seen.has(dep)) continue;
      seen.add(dep);
      queue.push(dep);
    }
  }

  return files.filter((file) => {
    const rel = relative(root, file).split("\\").join("/");
    return rel.startsWith("app/components/") && /\.tsx?$/.test(rel) && !seen.has(file);
  });
}

const dead = new Set(deadComponentFiles());

/** @type {import("eslint").Rule.RuleModule} */
export const noDeadComponent = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      dead: "Nothing reachable from a page, layout, or proxy imports this file. Delete it, or import it from the route that renders it.",
    },
  },
  create(context) {
    if (dead.has(resolve(context.filename))) {
      context.report({ loc: { line: 1, column: 0 }, messageId: "dead" });
    }
    return {};
  },
};

const neobrutalist = ["bg-blue-500", "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"];

/** @type {import("eslint").Rule.RuleModule} */
export const noNeobrutalist = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      brutal:
        "The neobrutalist Button was removed. Use theme tokens from app/globals.css (text-strong, border-general, surface-root) instead of bg-blue-500 or a hard black shadow.",
    },
  },
  create(context) {
    function check(value, node) {
      if (typeof value === "string" && neobrutalist.some((token) => value.includes(token))) {
        context.report({ node, messageId: "brutal" });
      }
    }

    return {
      Literal(node) {
        check(node.value, node);
      },
      TemplateElement(node) {
        check(node.value.cooked, node);
      },
    };
  },
};
