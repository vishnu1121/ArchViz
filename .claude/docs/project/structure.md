# Project & `.claude/` Structure

> Part of the [ArchViz docs](../README.md). See also [concepts.md](../workflow/concepts.md) for what
> each file type is, and [subagents.md](../workflow/subagents.md) / [skills.md](../workflow/skills.md) for what
> goes inside `agents/` and `skills/`.

## 1. Claude Code configuration layout

Per the official settings docs, this is the project-scoped layout we will grow into.
**Everything here is checked into git** (so the whole team — human and agent — shares
it), except `settings.local.json` and `*-local` memory which are personal/gitignored.

> Everything under `.claude/` is **development-time tooling** — it configures how we build
> ArchViz. None of it ships in the product, which has no LLM/MCP/agents at runtime (see
> [mcp.md](../workflow/mcp.md)).

```
ArchViz/
├── .claude/
│   ├── CLAUDE.md                # Project memory — facts only, kept tiny (loaded every session)
│   ├── settings.json            # Team-shared: permissions, hooks, model, env (committed)
│   ├── settings.local.json      # Personal overrides (gitignored)
│   ├── agents/                  # The subagent "team" (see subagents.md)
│   │   ├── software-architect.md
│   │   ├── backend-engineer.md
│   │   ├── frontend-engineer.md
│   │   ├── ui-ux-designer.md
│   │   ├── code-reviewer.md
│   │   ├── qa-test-engineer.md
│   │   ├── debugger.md
│   │   ├── security-auditor.md
│   │   └── docs-writer.md
│   ├── skills/                  # Project skills (see skills.md)
│   │   ├── adr/SKILL.md
│   │   ├── graph-schema/SKILL.md
│   │   ├── frontend-conventions/SKILL.md
│   │   ├── parser-conventions/SKILL.md
│   │   ├── commit/SKILL.md
│   │   └── run-archviz/SKILL.md
│   ├── docs/                    # Living design docs (this folder)
│   │   ├── README.md
│   │   ├── project-vision.md
│   │   ├── concepts.md
│   │   ├── project-structure.md
│   │   ├── subagents.md
│   │   ├── skills.md
│   │   ├── mcp.md
│   │   ├── security.md
│   │   ├── context-efficiency.md
│   │   └── build-plan.md
│   └── agent-memory/            # Per-subagent persistent memory (project scope)
├── .mcp.json                    # OPTIONAL — only if we ever add Playwright (Phase 2). Not present in V1. See mcp.md
└── ... (product source: see §3)
```

## 2. Scope precedence

When the same setting/agent/skill exists in multiple places, the higher-precedence one
wins:

> **Managed → CLI args → Local (`settings.local.json`) → Project (`.claude/`) → User (`~/.claude/`)**

Project scope is our default so the configuration travels with the repo.

**Key file roles:**

- `settings.json` — permission allow/deny lists, `hooks`, default `model`, env vars.
- `.mcp.json` — **not used in V1** (we connect no MCP servers); would only appear if we
  add Playwright in Phase 2. Details in [mcp.md](../workflow/mcp.md).
- `agents/*.md` — markdown + YAML frontmatter; loaded at session start (restart or use
  `/agents` to hot-load). Details in [subagents.md](../workflow/subagents.md).
- `skills/<name>/SKILL.md` — directory name becomes the `/command` name. Details in
  [skills.md](../workflow/skills.md).
- `CLAUDE.md` — **facts only, kept tiny.** Procedures belong in skills.

## 3. Product source structure (decided & scaffolded)

ArchViz analyzes a *local* repository, so the shape is **analysis engine → graph model →
interactive viewer**. pnpm-workspace monorepo, TypeScript everywhere:

```
ArchViz/
├── package.json  pnpm-workspace.yaml  tsconfig.base.json  biome.json   # root tooling
├── packages/
│   ├── core/          # Architecture-graph data model & types (zod-validated contract)
│   ├── analyzer/      # Repo ingestion + tree-sitter parsing → graph JSON; CLI `archviz`
│   └── server/        # Local Fastify API: runs the analyzer, serves the viewer
├── apps/
│   └── web/           # Vite + React + React Flow interactive viewer
└── fixtures/          # Sample repos analyzed in tests
```

**Stack (resolves the former open decisions):** TS everywhere · pnpm + Vitest + Biome ·
analyzer = `web-tree-sitter` + `tree-sitter-wasms` grammars via a `LanguageAdapter`
interface (JS/TS + Python first) · viewer = `@xyflow/react` (React Flow) + dagre layout +
Zustand + Tailwind · `server` = Fastify · persistence = none (recompute; optional on-disk
graph cache) · host = GitHub `vishnu1121/archviz` (public). See
[build-plan.md](../project/build-plan.md) for phases.

> Tooling note: `corepack enable` requires admin on this machine, so run pnpm via
> `corepack pnpm <cmd>` (e.g. `corepack pnpm install`, `corepack pnpm -r build`).
