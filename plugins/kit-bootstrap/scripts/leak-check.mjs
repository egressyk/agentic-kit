#!/usr/bin/env node
// Check that the agentic files in a project contain no reference back to the framework
// and no unfilled template markers. Usage: node leak-check.mjs [projectRoot]
// Exit 0 = clean, 1 = findings.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.argv[2] ?? process.cwd();
const targets = ["AGENTS.md", "CLAUDE.md", ".claude", "specs/README.md", ".gitignore"];

const patterns = [
  [/agentic-kit/i, "framework name"],
  [/kit-bootstrap/i, "bootstrap plugin name"],
  [/CLAUDE_PLUGIN_ROOT|CLAUDE_PLUGIN_DATA/, "plugin path variable"],
  [/\.claude\/plugins\//, "plugin cache path"],
  [/extraKnownMarketplaces|enabledPlugins/, "marketplace or plugin reference in settings"],
  [/<!--\s*fill\b/, "unfilled template marker"],
  [/\/(home|Users)\/[^/\s]+\//, "absolute home path"],
];

const files = [];
const walk = (p) => {
  if (!existsSync(p)) return;
  const s = statSync(p);
  if (s.isDirectory()) for (const f of readdirSync(p)) walk(join(p, f));
  else if (s.size < 512 * 1024) files.push(p);
};
for (const t of targets) walk(join(root, t));

const findings = [];
for (const f of files) {
  const lines = readFileSync(f, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const [re, why] of patterns) {
      if (re.test(line)) findings.push(`${relative(root, f)}:${i + 1}: ${why}: ${line.trim().slice(0, 120)}`);
    }
  });
}

if (findings.length) {
  console.log(`leak-check: ${findings.length} finding(s)`);
  for (const f of findings) console.log("  " + f);
  process.exit(1);
}
console.log(`leak-check: clean (${files.length} files checked)`);
