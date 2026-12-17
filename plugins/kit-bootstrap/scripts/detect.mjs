#!/usr/bin/env node
// Survey the repository in the current working directory and print facts as JSON.
// Knows JS/TS (package.json, workspaces) and .NET (solutions, projects, global.json).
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

// .NET: solutions, projects and repo-wide build files.
const SKIP = new Set([".git", "node_modules", "bin", "obj", ".vs", ".idea", "TestResults", "artifacts"]);
const findFiles = (dir, test, depth = 0, out = []) => {
  if (depth > 6) return out;
  let entries = [];
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.isDirectory()) { if (!SKIP.has(e.name) && !e.name.startsWith(".")) findFiles(join(dir, e.name), test, depth + 1, out); }
    else if (test(e.name)) out.push(relative(root, join(dir, e.name)).split("\\").join("/"));
  }
  return out;
};
const readText = (p) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
const xmlValue = (txt, tag) => txt.match(new RegExp(`<${tag}>\\s*([^<]+?)\\s*</${tag}>`))?.[1] ?? null;

const solutions = findFiles(root, (n) => /\.(sln|slnx)$/i.test(n)).filter((p) => p.split("/").length <= 2);
const dotnetProjects = findFiles(root, (n) => /\.(cs|fs|vb)proj$/i.test(n)).map((p) => {
  const txt = readText(p);
  const isTest = /<IsTestProject>\s*true/i.test(txt) ||
    /Include="(Microsoft\.NET\.Test\.Sdk|xunit[\w.]*|NUnit|MSTest[\w.]*|TUnit)"/i.test(txt) ||
    /MSTest\.Sdk/i.test(txt);
  return {
    path: p,
    name: p.split("/").pop().replace(/\.(cs|fs|vb)proj$/i, ""),
    language: p.endsWith(".fsproj") ? "fsharp" : p.endsWith(".vbproj") ? "vb" : "csharp",
    sdk: txt.match(/<Project\s+Sdk="([^"]+)"/)?.[1] ?? null,
    targetFramework: xmlValue(txt, "TargetFramework") ?? xmlValue(txt, "TargetFrameworks"),
    outputType: xmlValue(txt, "OutputType"),
    isTest,
    testFramework: !isTest ? null :
      /xunit/i.test(txt) ? "xunit" : /NUnit/i.test(txt) ? "nunit" : /MSTest/i.test(txt) ? "mstest" : /TUnit/i.test(txt) ? "tunit" : "unknown",
  };
});
const globalJson = readJson("global.json");
const dotnetTarget = solutions.length === 1 ? solutions[0] : solutions.length === 0 && dotnetProjects.length === 1 ? dotnetProjects[0].path : null;
const dn = (verb, extra = "") => `dotnet ${verb}${dotnetTarget ? " " + dotnetTarget : ""}${extra}`;
const dotnet = dotnetProjects.length || solutions.length ? {
  solutions,
  projects: dotnetProjects,
  sdkVersion: globalJson?.sdk?.version ?? null,
  testRunner: globalJson?.test?.runner ?? null, // "Microsoft.Testing.Platform" changes `dotnet test` arguments
  buildFiles: ["Directory.Build.props", "Directory.Build.targets", "Directory.Packages.props", "NuGet.config", "nuget.config", ".editorconfig", ".config/dotnet-tools.json"].filter(has),
  centralPackageManagement: has("Directory.Packages.props"),
  commands: {
    restore: dn("restore"),
    build: dn("build"),
    test: dotnetProjects.some((p) => p.isTest) ? dn("test") : null,
    testOne: dotnetProjects.some((p) => p.isTest) ? 'dotnet test <test project> --filter "FullyQualifiedName~<name>"' : null,
    format: dn("format"),
    formatCheck: dn("format", " --verify-no-changes"),
    typecheck: null, // the build is the typecheck
  },
  note: solutions.length > 1 ? "several solutions: ask the user which one is the main entry" :
    !solutions.length && dotnetProjects.length > 1 ? "no solution file: commands need a project path" : null,
} : null;

const languages = {
  typescript: has("tsconfig.json") || has("tsconfig.base.json"),
  javascript: !!pkg,
  csharp: dotnetProjects.some((p) => p.language === "csharp"),
  fsharp: dotnetProjects.some((p) => p.language === "fsharp"),
  python: has("pyproject.toml") || has("requirements.txt"),
  go: has("go.mod"),
  rust: has("Cargo.toml"),
};

const topLevel = readdirSync(root).filter((f) => !f.startsWith(".git") && f !== "node_modules");
const isEmpty = topLevel.filter((f) => ![".gitignore", "README.md", "LICENSE"].includes(f)).length === 0;

// Several stacks can apply (e.g. a .NET API with a TypeScript front end).
const suggestedStacks = [];
if (languages.typescript && workspaceTools.length) suggestedStacks.push("ts-monorepo");
if (dotnet) suggestedStacks.push("dotnet");

console.log(JSON.stringify({
  root: ".",
  isEmpty,
  packageManager,
  workspaceTools,
  workspaceGlobs: globs,
  packages,
  commands,
  dotnet,
  rootScripts: scriptNames,
  ci,
  instructionFiles,
  languages,
  formatters: { prettier: has(".prettierrc") || has(".prettierrc.json") || has("prettier.config.js") || has("prettier.config.mjs") || !!pkg?.prettier, biome: has("biome.json") || has("biome.jsonc") },
  suggestedStacks,
  topLevel,
}, null, 2));
