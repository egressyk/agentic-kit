#!/usr/bin/env node
// Survey the repository in the current working directory and print facts as JSON.
// Reads only the current repo. No network, no writes.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const has = (p) => existsSync(join(root, p));
const readJson = (p) => {
  try { return JSON.parse(readFileSync(join(root, p), "utf8")); } catch { return null; }
};

const pkg = readJson("package.json");

const packageManager =
  has("pnpm-lock.yaml") || has("pnpm-workspace.yaml") ? "pnpm" :
  has("yarn.lock") ? "yarn" :
  has("bun.lockb") || has("bun.lock") ? "bun" :
  has("package-lock.json") ? "npm" :
  pkg ? "npm (no lockfile)" : null;

const workspaceTools = [];
if (has("pnpm-workspace.yaml")) workspaceTools.push("pnpm-workspaces");
if (pkg && pkg.workspaces) workspaceTools.push(`${packageManager?.split(" ")[0] ?? "npm"}-workspaces`);
if (has("turbo.json")) workspaceTools.push("turborepo");
if (has("nx.json")) workspaceTools.push("nx");
if (has("lerna.json")) workspaceTools.push("lerna");

// Workspace globs
let globs = [];
if (has("pnpm-workspace.yaml")) {
  const txt = readFileSync(join(root, "pnpm-workspace.yaml"), "utf8");
  globs = [...txt.matchAll(/^\s*-\s*['"]?([^'"\n#]+)['"]?/gm)].map((m) => m[1].trim());
} else if (pkg?.workspaces) {
  globs = Array.isArray(pkg.workspaces) ? pkg.workspaces : pkg.workspaces.packages ?? [];
}

// Expand simple globs of the form "dir/*" or "dir" (no deep globbing).
const packages = [];
for (const g of globs.filter((g) => !g.startsWith("!"))) {
  const base = g.replace(/\/\*\*?$/, "");
  const dir = join(root, base);
  if (!existsSync(dir)) continue;
  const candidates = g.endsWith("*") ? readdirSync(dir).map((d) => join(dir, d)) : [dir];
  for (const c of candidates) {
    try {
      if (!statSync(c).isDirectory()) continue;
      const pj = join(c, "package.json");
      if (!existsSync(pj)) continue;
      const p = JSON.parse(readFileSync(pj, "utf8"));
      packages.push({
        path: relative(root, c),
        name: p.name ?? null,
        scripts: Object.keys(p.scripts ?? {}),
      });
    } catch { /* skip unreadable */ }
  }
}

const scriptNames = Object.keys(pkg?.scripts ?? {});
const pick = (...names) => names.find((n) => scriptNames.includes(n)) ?? null;
const run = packageManager?.startsWith("pnpm") ? "pnpm" : packageManager === "yarn" ? "yarn" : packageManager === "bun" ? "bun run" : "npm run";
const cmd = (n) => (n ? `${run} ${n}` : null);

const commands = {
  build: cmd(pick("build")),
  test: cmd(pick("test", "test:unit")),
  lint: cmd(pick("lint")),
  typecheck: cmd(pick("typecheck", "type-check", "tsc", "check-types")),
  format: cmd(pick("format", "fmt", "prettier")),
  dev: cmd(pick("dev", "start")),
};

const ci = [];
if (has(".github/workflows")) ci.push(...readdirSync(join(root, ".github/workflows")).map((f) => `.github/workflows/${f}`));
if (has(".gitlab-ci.yml")) ci.push(".gitlab-ci.yml");

const instructionFiles = ["AGENTS.md", "CLAUDE.md", ".claude/CLAUDE.md", "CLAUDE.local.md", ".claude/settings.json", ".claude/rules", ".claude/skills", ".cursorrules", ".github/copilot-instructions.md"].filter(has);

const languages = {
  typescript: has("tsconfig.json") || has("tsconfig.base.json"),
  javascript: !!pkg,
  python: has("pyproject.toml") || has("requirements.txt"),
  go: has("go.mod"),
  rust: has("Cargo.toml"),
};

const topLevel = readdirSync(root).filter((f) => !f.startsWith(".git") && f !== "node_modules");
const isEmpty = topLevel.filter((f) => ![".gitignore", "README.md", "LICENSE"].includes(f)).length === 0;

const suggestedStack = languages.typescript && workspaceTools.length ? "ts-monorepo" : null;

console.log(JSON.stringify({
  root: ".",
  isEmpty,
  packageManager,
  workspaceTools,
  workspaceGlobs: globs,
  packages,
  commands,
  rootScripts: scriptNames,
  ci,
  instructionFiles,
  languages,
  formatters: { prettier: has(".prettierrc") || has(".prettierrc.json") || has("prettier.config.js") || has("prettier.config.mjs") || !!pkg?.prettier, biome: has("biome.json") || has("biome.jsonc") },
  suggestedStack,
  topLevel,
}, null, 2));
