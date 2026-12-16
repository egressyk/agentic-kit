#!/usr/bin/env node
// PostToolUse (Write|Edit): whitespace-format an edited C#/F# file by the repo's .editorconfig.
// `dotnet format whitespace --folder` does not load MSBuild, so it is fast enough per edit.
// Never fails the tool call: always exits 0.
import { existsSync, readFileSync } from "node:fs";
import { extname, relative } from "node:path";
import { spawnSync } from "node:child_process";

try {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const file = input?.tool_input?.file_path;
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  if (!file || !existsSync(file)) process.exit(0);
  if (![".cs", ".fs", ".fsx", ".vb"].includes(extname(file).toLowerCase())) process.exit(0);
  if (!existsSync(`${root}/.editorconfig`)) process.exit(0);

  spawnSync("dotnet", ["format", "whitespace", "--folder", "--include", relative(root, file)], {
    cwd: root, stdio: "ignore", timeout: 30000,
  });
} catch { /* ignore */ }
process.exit(0);
