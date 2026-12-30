# agentcc source notes

An independent, interactive source reading of
[`s1line1/agent-claude-code-rust`](https://github.com/s1line1/agent-claude-code-rust).
It explains the runtime as the code actually implements it: deterministic
control-record reduction, the AgentV2 TeamDriver, host-owned versioned role
templates, WorkScope-scoped TaskStage collaboration through `form_team`, thread-scoped context, durable tool
approval, explicit recovery, context compaction, the Plan → Review → Execute
gate, and collective protocols (teams, messages, discussions, blackboard,
write lease, model bindings, and cost controls). It also separates the
default and only writable AgentV2 profile from the read-only legacy Session
path, and records that AgentV1, its feature gates, and its old Sessions are
removed. Agent roles compile from a host-owned versioned template catalog;
models may select only authorized templates and fill closed parameters, and
children freeze the resolved instructions and policy.

Built with **React 19 + TypeScript + Vite**, Tailwind CSS 4, Radix primitives,
React Flow, and Mermaid. The site is static, bilingual (Chinese / English),
and has a light / dark theme. It has no backend, analytics, or runtime network
requests; fonts are self-hosted.

The scan is pinned to `agent-claude-code-rust@c30a49a0ce11733860ef987ae31e5c4181ddcc82`
(2026-12-30). The page is a guided reading, not official documentation and
not a substitute for the source. The source repository is private, so the
rendered site does not link to it; source paths remain as local reading clues.

## Run locally

```sh
pnpm install
pnpm dev
```

Then open the URL printed by Vite. To inspect the production bundle:

```sh
pnpm build
pnpm preview
```

The build writes the production site to `docs/` and uses relative asset
paths, so the same output works at a GitHub Pages project path such as
`/test-site/`.

## Verify

```sh
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm facts:check
```

- `pnpm test` runs Vitest + Testing Library checks for bilingual content
  parity, evidence integrity, graph endpoints, Mermaid source generation, and
  inline markup rendering.
- `pnpm test:e2e` runs Playwright against desktop and mobile projects:
  chapter walk, scenario stepper, maps, topology tabs, persistence tabs,
  locale/theme persistence, clipboard, mobile menu, overflow, console errors,
  and an axe scan. On a fresh machine, install the browser first:

  ```sh
  PLAYWRIGHT_BROWSERS_PATH=.playwright-browsers pnpm exec playwright install chromium
  ```

  The local browser cache is gitignored; the `test:e2e` script uses it
  automatically.
- `pnpm facts:check` needs a local `agent-claude-code-rust` checkout. By
  default it looks for `../agent-claude-code-rust`; override with
  `AGENTCC_REPO=/path/to/checkout`. It verifies that every evidence path and
  line exists at the pinned commit and that the checkout’s HEAD is still the
  same commit.

## Content and provenance

The site is built from a verified snapshot instead of live repository data at
build time:

- [`src/content/zh.ts`](src/content/zh.ts) and
  [`src/content/en.ts`](src/content/en.ts) are the typed bilingual content
  trees. Diagram topology lives alongside the copy and is rendered by the
  shared generators.
- [`src/content/evidence.json`](src/content/evidence.json) is the evidence
  ledger. Each record is a file path, optional line, symbol, and bilingual
  label. It is retained for maintenance and validation; the UI no longer
  renders per-claim references. The public page keeps the evidence
  methodology, scan snapshot, tests, limits, and the private-repository note.
  No repository URLs are rendered on the public page.
- [`src/content/snapshot.json`](src/content/snapshot.json) is the static scan:
  commit and date, crate sizes, test-annotation count, TLA modules, CI jobs,
  event kinds, and tool lists. The source repository is not needed to build.
- [`scripts/scan-repo.mjs`](scripts/scan-repo.mjs) produces that snapshot with
  git, `cargo metadata --no-deps`, and read-only source scans.
- [`scripts/verify-facts.mjs`](scripts/verify-facts.mjs) checks the ledger at
  the pinned commit. The test suite additionally checks that the copy does not
  expose links to the private repository, and that graph/scenario IDs line up
  across locales.

To move the baseline:

1. Check out the desired `agent-claude-code-rust` revision and run
   `pnpm scan:repo`.
2. Re-check the claims that changed, update `evidence.json` and both locale
   files, and update any baseline copy (the tests flag stale or exposed
   private-repository links).
3. Run `pnpm facts:check`, then `pnpm test`, `pnpm typecheck`, `pnpm lint`, and
   `pnpm build`.

The site deliberately labels implementation status (`implemented` / `partial`
/ `reserved`) and includes known limits and non-guarantees. Source tests are
described, not claimed to have been run by this site. Upstream evaluation
material now includes the Phase 6 real-provider record and the frozen-baseline
framework; the site reports the 2026-12-30 fixed-gate pass together with its
p90, baseline-early-exit, and unprovisioned-B0 caveats instead of turning it
into a general performance claim.

## Structure

```text
src/
  content/       zh/en copy, shared vocabularies, evidence, snapshot
  components/    chapter sections, graph views, scenario lab, dialogs
  lib/           locale/theme providers, Mermaid generators, helpers
  styles/        design tokens and the responsive visual system
scripts/         read-only source scan and provenance verification
tests/unit/      Vitest content, Mermaid, and component checks
tests/e2e/       Playwright + axe checks (desktop and mobile)
docs/            committed production build published by GitHub Pages
```

Interaction principles used by the site:

- React Flow + Dagre lays out the system map and collaboration topologies;
  Mermaid lays out sequences/state diagrams/flowcharts. No graph layout code
  is hand-written.
- Every diagram has a text version, and a full-screen dialog for small
  screens. Touch devices can scroll the inline map horizontally; the node list
  below it works without hover.
- UI labels and diagram labels are localized together. Theme changes rerender
  Mermaid with the new resolved colors.
- Reduced-motion preferences disable animation; keyboard focus and semantic
  labels are preserved.

## Deployment

The production build is committed in `docs/`. GitHub Pages publishes that
folder from the `main` branch:

**Settings → Pages → Build and deployment → Source → Deploy from a branch →
`main` / `/docs`.**

The build is relative-path and includes a `.nojekyll` file. No GitHub Actions
workflow or Actions minutes are required. After changing the site, run
`pnpm build`, then commit both the source and the regenerated `docs/` folder.

The visual reference for the long-form technical narrative is
[tensa](https://tyrchen.github.io/tensa/); the page content, diagrams, and
visual system here are specific to `agent-claude-code-rust`.
