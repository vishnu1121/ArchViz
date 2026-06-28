# ArchViz

**An interactive, auto-generated architecture map for any codebase — "Google Maps for source code."**

ArchViz analyzes a local repository with pure static analysis and turns it into an
explorable visual map. Instead of reading hundreds of files, you navigate the system
visually and drill in progressively: **system → subsystem → module → package → file →
class → function** — all without leaving the visualization.

Guiding principle: **software should be explored, not searched.**

> **No AI at runtime.** ArchViz is pure static analysis + visualization. It ships **no LLM,
> MCP, or agents** in the product. (Claude Code tooling under `.claude/` is development-time
> only.)

## Monorepo layout

```
packages/
  core/        Shared graph data model & types (the analyzer↔web contract; zod-validated)
  analyzer/    Repo ingestion + tree-sitter parsing → architecture graph JSON  (CLI: archviz)
  server/      Local Fastify API that runs the analyzer and serves the viewer
apps/
  web/         Vite + React + React Flow interactive viewer (the map)
fixtures/      Sample repos used by analyzer tests
.claude/       Development docs, skills, and config (see .claude/docs/README.md)
```

## Tech stack

TypeScript everywhere · pnpm workspaces · Vitest · Biome · `web-tree-sitter` (multi-language
parsing) · `@xyflow/react` (React Flow) + dagre + Zustand + Tailwind (viewer) · Fastify (local API).

## Quickstart

```bash
corepack enable pnpm      # one-time
pnpm install
pnpm test                 # core + analyzer unit tests
pnpm dev                  # launch the viewer
```

Analyze a repo from the CLI:

```bash
pnpm --filter @archviz/analyzer exec archviz analyze <path-to-repo> -o graph.json
```

## Status

Early build — V1 (structure map) and V2 (full drill-down explorer) are being built together
as the first release. See [`.claude/docs/project/build-plan.md`](.claude/docs/project/build-plan.md)
for phases and [`.claude/docs/product/vision.md`](.claude/docs/product/vision.md) for the vision.

## License

TBD
