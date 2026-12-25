#!/usr/bin/env node
/**
 * Read-only static scan of the sibling agent-claude-code-rust checkout.
 *
 *   pnpm scan:repo
 *   AGENTCC_REPO=/path/to/agent-claude-code-rust pnpm scan:repo
 *
 * The site never imports this script or the Rust checkout at build time. It
 * consumes the checked-in snapshot JSON, so the Pages build stays self-contained.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const siteRoot = resolve(here, "..");
const repoRoot = resolve(process.env.AGENTCC_REPO || join(siteRoot, "..", "agent-claude-code-rust"));
const outFile = join(siteRoot, "src", "content", "snapshot.json");

if (!existsSync(join(repoRoot, "Cargo.toml"))) {
  console.error(`Cannot find agent-claude-code-rust at ${repoRoot}. Set AGENTCC_REPO.`);
  process.exit(1);
}

const git = (...args) => execFileSync("git", ["-C", repoRoot, ...args], { encoding: "utf8" }).trim();
const commit = git("rev-parse", "HEAD");
const commitDate = git("show", "-s", "--format=%cI", "HEAD");
const scannedAt = process.env.SCAN_DATE || new Date().toISOString().slice(0, 10);

const metadata = JSON.parse(
  execFileSync("cargo", ["metadata", "--no-deps", "--format-version", "1"], {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  }),
);

const packages = metadata.packages.map((p) => ({
  name: p.name,
  version: p.version,
  manifest: relative(repoRoot, p.manifest_path),
}));
const testCrateNames = new Set(["agent-testkit"]);
const productionCrates = packages.filter((p) => !testCrateNames.has(p.name));

const crates = [];
let rustFiles = 0;
let rustLines = 0;
let testAnnotations = 0;

for (const crate of [...packages].sort((a, b) => a.name.localeCompare(b.name))) {
  const root = join(repoRoot, "crates", crate.name);
  if (!existsSync(root)) continue;
  let files = 0;
  let lines = 0;
  let tests = 0;
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const path = join(dir, entry);
      if (statSync(path).isDirectory()) {
        walk(path);
      } else if (entry.endsWith(".rs")) {
        const text = readFileSync(path, "utf8");
        files += 1;
        lines += text.split(/\r?\n/).length - (text.endsWith("\n") ? 1 : 0);
        tests += (text.match(/#\[\s*(?:tokio::)?test\b[^\]]*\]/g) || []).length;
      }
    }
  };
  walk(root);
  crates.push({ name: crate.name, files, lines, tests });
  rustFiles += files;
  rustLines += lines;
  testAnnotations += tests;
}

const tlaModels = readdirSync(join(repoRoot, "formal", "tla"))
  .filter((name) => name.endsWith(".tla"))
  .sort();

const ciText = readFileSync(join(repoRoot, ".github", "workflows", "ci.yml"), "utf8");
const ciJobsBlock = ciText.split(/\njobs:\n/)[1]?.split(/\n[a-zA-Z]/)[0] ?? "";
const ciJobNames = [...ciJobsBlock.matchAll(/^ {2}([a-zA-Z][\w-]*):\s*$/gm)]
  .map((m) => m[1])

const eventText = readFileSync(
  join(repoRoot, "crates", "agent-contracts", "src", "session", "event.rs"),
  "utf8",
);
const eventEnum = eventText.match(/pub enum EventKind \{([\s\S]*?)\n\}/)?.[1] ?? "";
const eventKinds = [...eventEnum.matchAll(/^\s{4}([A-Z][A-Za-z0-9]+),$/gm)].map((m) => m[1]);

const catalogText = readFileSync(
  join(repoRoot, "crates", "agent-tools", "src", "tools", "catalog.rs"),
  "utf8",
);
const regularTools = [...catalogText.matchAll(/ToolSpec::new\("([^"]+)"/g)].map((m) => m[1]);

const controlText = readFileSync(
  join(repoRoot, "crates", "agent-runtime", "src", "app", "step_executor", "control_plane.rs"),
  "utf8",
);
const controlBlock = controlText.match(/pub\(super\) enum ControlPlaneTool \{([\s\S]*?)\n\}/)?.[1] ?? "";
const controlPlaneTools = [...controlBlock.matchAll(/^\s{4}([A-Z][A-Za-z0-9]+),$/gm)].map((m) => m[1]);

const snapshot = {
  source: {
    repository: "https://github.com/s1line1/agent-claude-code-rust",
    commit,
    shortCommit: commit.slice(0, 7),
    commitDate,
    scannedAt,
    license: "MIT",
    workspaceVersion: productionCrates[0]?.version ?? null,
  },
  metrics: {
    productionCrates: productionCrates.length,
    testCrates: packages.length - productionCrates.length,
    workspaceMembers: packages.length,
    rustFiles,
    rustLines,
    testAnnotations,
    tlaModels: tlaModels.length,
    ciJobs: ciJobNames.length,
    eventKinds: eventKinds.length,
    regularTools: regularTools.length,
    controlPlaneTools: controlPlaneTools.length,
    excludedCrate: existsSync(join(repoRoot, "crates", "agent-sandbox-v2", "Cargo.toml"))
      ? "agent-sandbox-v2"
      : null,
  },
  crates,
  ciJobNames,
  tlaModels,
  eventKinds,
  regularTools,
  controlPlaneTools,
};

writeFileSync(outFile, `${JSON.stringify(snapshot, null, 2)}\n`);
console.log(`Wrote ${relative(siteRoot, outFile)}`);
console.log(`  ${snapshot.source.shortCommit} · ${rustFiles} Rust files · ${rustLines.toLocaleString()} lines`);
console.log(
  `  ${snapshot.metrics.productionCrates}+${snapshot.metrics.testCrates} crates · ${testAnnotations.toLocaleString()} test annotations`,
);

if (process.env.EXPECT_COMMIT && process.env.EXPECT_COMMIT !== commit) {
  console.error(`Expected commit ${process.env.EXPECT_COMMIT}, found ${commit}.`);
  process.exit(1);
}
