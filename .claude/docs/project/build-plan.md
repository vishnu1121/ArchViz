# Build Plan & Open Decisions

> Part of the [ArchViz docs](../README.md). Maps the [subagent team](../workflow/subagents.md) to the
> V1→V2 roadmap in [project-vision.md](../product/vision.md), and lists the decisions that
> must be settled when we write the root `CLAUDE.md`.

## Build phases (mapped to the team)

- **Phase 0 — Foundations:** write `CLAUDE.md`; create `settings.json`; scaffold the
  monorepo; define the **graph schema** (`software-architect` + `graph-schema` skill).
- **Phase 1 — Analyzer (V1 core):** repo ingestion + parsing → graph JSON
  (`backend-engineer`, `parser-conventions`). Fixtures + tests (`qa-test-engineer`).
- **Phase 2 — Viewer (V1):** top-level interactive map, pan/zoom/select
  (`frontend-engineer` + `ui-ux-designer`, `frontend-design` skill; verify with `/run` +
  `/verify`, optionally add Playwright MCP if those fall short — see [mcp.md](../workflow/mcp.md)).
- **Phase 3 — Progressive exploration (V2):** expandable nodes system→…→function
  (`frontend-engineer` + `software-architect`, `visualization-patterns` skill).
- **Continuous:** `code-reviewer` on every diff, `/security-review` + `security-auditor`
  before milestones (see [security.md](../workflow/security.md)), `docs-writer` keeps docs living,
  `debugger` on regressions.

This plan stops at V2. Everything after V2 (the feature roadmap and the tooling we'd
revisit for it) lives in [next-version.md](../product/beyond-v2.md).

## Decisions (resolved 2026-06-28)

1. **Analyzer language** — **TypeScript** (one language across the whole repo).
2. **Parsing engine** — **tree-sitter** (`web-tree-sitter` + `tree-sitter-wasms` grammars)
   behind a `LanguageAdapter` interface; JS/TS + Python adapters first, extensible.
3. **Graph renderer** — **React Flow** (`@xyflow/react`) + dagre layout — native sub-flows
   and expand/collapse match the system→function drill-down.
4. **App shell** — **local web app**: Vite + React SPA + a local **Fastify** server.
5. **Persistence** — **none** (recompute on demand); optional on-disk graph-JSON cache. No DB.
6. **Repo host** — **GitHub**, public repo `vishnu1121/archviz` (created via the `gh` CLI).

Full build plan & tech-stack detail also live in the approved plan and in CLAUDE.md /
[structure.md](structure.md).

---

*Maintained as a living document. Update it whenever the roadmap, team roster, or these
decisions change.*
