#!/usr/bin/env node
// PostToolUse (Write|Edit): format the edited file with the repo's own formatter, if installed.
// Never fails the tool call: always exits 0.
import { existsSync, readFileSync } from "node:fs";
import { join, extname } from "node:path";
import { spawnSync } from "node:child_process";

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const file = input?.tool_input?.file_path;
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  if (!file || !existsSync(file)) process.exit(0);
  if (![".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".md", ".css", ".scss", ".yaml", ".yml"].includes(extname(file))) process.exit(0);

  const bin = (name) => join(root, "node_modules", ".bin", name);
  if (existsSync(bin("biome")) && (existsSync(join(root, "biome.json")) || existsSync(join(root, "biome.jsonc")))) {
    spawnSync(bin("biome"), ["format", "--write", file], { stdio: "ignore", timeout: 20000 });
  } else if (existsSync(bin("prettier"))) {
    spawnSync(bin("prettier"), ["--write", "--log-level", "silent", file], { stdio: "ignore", timeout: 20000 });
  }
} catch { /* ignore */ }
process.exit(0);
