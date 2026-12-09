#!/usr/bin/env node
// One version everywhere: copies `version:` from skills/arguedotfun/SKILL.md into every manifest.
// `node scripts/version.mjs` writes; `node scripts/version.mjs --check` fails if any file differs.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");

const skill = read("skills/arguedotfun/SKILL.md");
const version = skill.match(/^---\n[\s\S]*?^version:\s*(\S+)/m)?.[1];
if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) {
  console.error(`skills/arguedotfun/SKILL.md: no semver version: line in the frontmatter (got ${version})`);
  process.exit(1);
}

// [file, path to the version field]
export const FILES = [
  ["package.json", ["version"]],
  [".claude-plugin/plugin.json", ["version"]],
  [".claude-plugin/marketplace.json", ["plugins", 0, "version"]],
  [".codex-plugin/plugin.json", ["version"]],
  [".cursor-plugin/plugin.json", ["version"]],
  [".antigravity-plugin/plugin.json", ["version"]],
  [".devin-plugin/plugin.json", ["version"]],
  [".kimi-plugin/plugin.json", ["version"]],
  [".muse-plugin/plugin.json", ["version"]],
  [".muse-plugin/marketplace.json", ["plugins", 0, "version"]],
  ["gemini-extension.json", ["version"]],
];

// Not versioned, but a typo here breaks an install.
for (const f of [".mcp.json", "mcp_config.json", ".agents/plugins/marketplace.json"]) JSON.parse(read(f));

const check = process.argv.includes("--check");
let wrong = 0;
for (const [file, path] of FILES) {
  const json = JSON.parse(read(file));
  const parent = path.slice(0, -1).reduce((o, k) => o[k], json);
  const key = path.at(-1);
  if (parent[key] === version) continue;
  if (check) {
    console.error(`${file}: version ${parent[key]}, SKILL.md says ${version}. Run: node scripts/version.mjs`);
    wrong++;
  } else {
    parent[key] = version;
    writeFileSync(new URL(file, root), JSON.stringify(json, null, 2) + "\n");
    console.log(`${file} -> ${version}`);
  }
}
if (wrong) process.exit(1);
if (check) console.log(`All ${FILES.length} manifests at ${version}`);
