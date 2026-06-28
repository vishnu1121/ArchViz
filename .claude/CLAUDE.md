# ArchViz — Project Memory

ArchViz analyzes a local source repository and turns it into an interactive,
auto-generated, explorable architecture map ("Google Maps for a codebase"). Guiding
principle: **software should be explored, not searched** — reveal detail progressively as
the user drills in.
→ Vision: [`docs/product/vision.md`](docs/product/vision.md) · Docs index: [`docs/README.md`](docs/README.md)

## Cardinal rules
- **The product ships NO LLM / AI / MCP / agents at runtime.** V1 and V2 are pure static
  analysis + visualization. IMPORTANT: never add an LLM API call, MCP, or agent to the
  application. (Subagents and MCP, if any, are **development-time tooling only** — they
  never ship in the product.)
- **Architecture is generated from the repo, never hand-maintained.** Output must reflect
  the actual current code, not stale diagrams.
- **Keep this file tiny — facts only.** Procedures go in skills; design rationale lives in
  [`docs/`](docs/README.md).
→ Mechanism model (memory vs skill vs subagent vs MCP): [`docs/workflow/concepts.md`](docs/workflow/concepts.md) · runtime-vs-dev & the no-MCP decision: [`docs/workflow/mcp.md`](docs/workflow/mcp.md)

## Project shape
- pnpm-workspace monorepo, **TypeScript everywhere**. Data flows one direction: **analyzer → core → web**.
  - `packages/core/` — shared architecture-graph data model & types (zod-validated contract).
  - `packages/analyzer/` — ingests a repo, parses it (tree-sitter), emits the graph as JSON. CLI: `archviz`.
  - `packages/server/` — local Fastify API that runs the analyzer and serves the viewer.
  - `apps/web/` — interactive viewer (Vite + React + React Flow); pan / zoom / select / expand.
  - `fixtures/` — sample repos used by analyzer tests.
- **Stack (decided):** TS · pnpm + Vitest + Biome · `web-tree-sitter` (+ `tree-sitter-wasms` grammars,
  language-adapter architecture; JS/TS + Python first) · `@xyflow/react` + dagre + Zustand + Tailwind ·
  Fastify. No DB (recompute; optional on-disk graph cache). Host: GitHub `vishnu1121/archviz` (public).
- **Build/test:** `corepack pnpm install` then `corepack pnpm -r build` / `-r test`
  (`corepack enable` needs admin here, so prefix pnpm with `corepack`).
→ Full repo + `.claude/` layout: [`docs/project/structure.md`](docs/project/structure.md) · phases & decisions: [`docs/project/build-plan.md`](docs/project/build-plan.md)

## How we work
- **Explore → plan → implement → verify.** Use plan mode for multi-file or unfamiliar
  changes; skip it for trivial ones.
- **Always give a change a check it can run.** Tests for `analyzer` / `core`; `/verify` or
  `/run` for `web` (confirm the graph actually renders — tests alone don't prove a visual
  works).
- **Delegate verbose or specialized work to subagents** (the dev "team") to protect context.
- Run `/code-review` on the diff before treating work as done.
- **No MCP servers in development** — built-ins cover it (`gh` CLI, WebFetch/WebSearch,
  `/run` + `/verify`).
→ Subagent roster: [`docs/workflow/subagents.md`](docs/workflow/subagents.md) · MCP decision: [`docs/workflow/mcp.md`](docs/workflow/mcp.md) · saving context: [`docs/workflow/context-efficiency.md`](docs/workflow/context-efficiency.md)

## Conventions
- Repeatable procedures/checklists → skills in [`skills/`](skills/) (not this file).
  Area-specific rules → `.claude/rules/` (path-scoped) or a nested `CLAUDE.md`.
- Branch off the default branch before committing; never commit directly to it. Use
  Conventional Commit messages. Commit or push only when asked.
→ Skills strategy + installed skills: [`docs/workflow/skills.md`](docs/workflow/skills.md) · which mechanism to use: [`docs/workflow/concepts.md`](docs/workflow/concepts.md)

## Security
- Treat external skills/MCP as untrusted: review the `SKILL.md`, its scripts, and
  `allowed-tools` before use; prefer authoring small project skills. Never put secrets in
  skills or config.
→ Details: [`docs/workflow/security.md`](docs/workflow/security.md)

## Beyond V2 (the gist)
- **Same map, deeper insight:** layer flow/relationship analysis onto the visualization —
  API request flows, database relationships, function call paths.
- **Health & evolution:** circular-dependency / coupling / bottleneck / dead-code detection,
  plus comparing architecture across Git commits and over time, with repo health metrics.
- **End state:** ArchViz becomes the default way to understand any codebase, whole-system
  down to a single function — every future feature reinforces "explore, not search."
→ Full detail: [`docs/product/beyond-v2.md`](docs/product/beyond-v2.md)

## Where things live (referenced, not auto-loaded — open as needed)
- [`docs/README.md`](docs/README.md) — documentation index (start here)
  - **product/** — [`vision.md`](docs/product/vision.md) · [`beyond-v2.md`](docs/product/beyond-v2.md)
  - **project/** — [`structure.md`](docs/project/structure.md) · [`build-plan.md`](docs/project/build-plan.md)
  - **workflow/** — [`concepts.md`](docs/workflow/concepts.md) · [`subagents.md`](docs/workflow/subagents.md) · [`skills.md`](docs/workflow/skills.md) · [`mcp.md`](docs/workflow/mcp.md) · [`security.md`](docs/workflow/security.md) · [`context-efficiency.md`](docs/workflow/context-efficiency.md)
- [`skills/`](skills/) — installed + custom skills (each a `SKILL.md`); inventory in [`docs/workflow/skills.md`](docs/workflow/skills.md)
- [`../skills-lock.json`](../skills-lock.json) — pinned versions of installed third-party skills
- `settings.json` · `.claude/agents/` — Claude Code config & subagent definitions (created in Phase 0)
