#!/usr/bin/env node
/**
 * Verify that every evidence path/line still exists at the snapshot's source commit.
 * Requires the sibling Rust checkout; normal `pnpm build` does not.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const siteRoot = resolve(here, "..");
const repoRoot = resolve(process.env.AGENTCC_REPO || join(siteRoot, "..", "agent-claude-code-rust"));
const snapshot = JSON.parse(readFileSync(join(siteRoot, "src", "content", "snapshot.json"), "utf8"));
const evidence = JSON.parse(readFileSync(join(siteRoot, "src", "content", "evidence.json"), "utf8"));

if (!existsSync(join(repoRoot, "Cargo.toml"))) {
  console.error(`Cannot find agent-claude-code-rust at ${repoRoot}. Set AGENTCC_REPO to verify sources.`);
  process.exit(1);
}

const commit = snapshot.source.commit;
let failures = 0;
const ids = new Set();

for (const item of evidence) {
  if (ids.has(item.id)) {
    console.error(`duplicate evidence id: ${item.id}`);
    failures += 1;
  }
  ids.add(item.id);
  let text;
  try {
    text = execFileSync("git", ["-C", repoRoot, "show", `${commit}:${item.path}`], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 16 * 1024 * 1024,
    });
  } catch {
    console.error(`missing at ${commit.slice(0, 7)}: ${item.path}  (${item.id})`);
    failures += 1;
    continue;
  }
  const count = text.split(/\r?\n/).length;
  if (item.line != null && (item.line < 1 || item.line > count)) {
    console.error(`line out of range: ${item.path}:${item.line} (has ${count} lines) — ${item.id}`);
    failures += 1;
  }
}

const head = execFileSync("git", ["-C", repoRoot, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
if (head !== commit) {
  console.error(
    `source HEAD ${head.slice(0, 7)} differs from evidence baseline ${commit.slice(0, 7)}. ` +
      "Re-scan, update the baseline, and re-verify claims before publishing.",
  );
  failures += 1;
}

if (failures) {
  console.error(`\n${failures} provenance check(s) failed.`);
  process.exit(1);
}
console.log(`✓ ${evidence.length} evidence anchors verified at ${commit.slice(0, 7)}.`);
