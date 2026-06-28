# Core Concepts — How the Pieces Fit

> Part of the [ArchViz docs](../README.md). Read this first; it explains *which* mechanism
> to reach for, and the rest of the docs go deep on each.

Claude Code gives us four extension mechanisms, each with a distinct job. Picking the
right one for each need is what keeps the project fast, cheap, and high-quality.

| Mechanism | What it is | Runs in | Best for | Detail doc |
|---|---|---|---|---|
| **`CLAUDE.md` (memory)** | Always-loaded facts/rules | Main context (always) | Short, durable facts: stack, conventions, "never do X" | (root `CLAUDE.md`) |
| **Skill** | A `SKILL.md` procedure/reference loaded on demand | Main context (when invoked) or a fork | Repeatable checklists, conventions, `/commands` | [skills.md](../workflow/skills.md) |
| **Subagent** | A specialist with its own context window, prompt, tools, model | Isolated context | Verbose/self-contained work; role specialization | [subagents.md](../workflow/subagents.md) |
| **MCP server** | A connector to an external tool/data source | Tool calls | Reaching systems outside the repo (browser, GitHub, DB) — *ArchViz dev currently uses none* | [mcp.md](../workflow/mcp.md) |

## The governing principle

Straight from the docs: **the context window is a public good.** Every always-loaded
token competes with the actual work. So:

- Put **facts** in `CLAUDE.md` (kept tiny).
- Put **procedures & reference material** in **skills** (loaded only when needed —
  progressive disclosure).
- Push **high-volume or specialized work** into **subagents** (their output stays in
  their own window; only a summary returns).
- Reach **external systems** through **MCP** (with tool-search deferral on, so tool
  schemas don't bloat context).

How we apply this principle in practice is the
[context-efficiency playbook](../workflow/context-efficiency.md).

## Quick decision guide

- Is it a **durable fact** Claude must always know? → `CLAUDE.md`.
- Is it a **procedure/checklist/convention** repeated often? → a [skill](../workflow/skills.md).
- Will the work **flood the main window** (logs, test output, big searches) or need a
  **specialist with restricted tools**? → a [subagent](../workflow/subagents.md).
- Do you need to **touch a system outside the repo** that built-ins can't reach? → an
  [MCP server](../workflow/mcp.md). (For ArchViz dev the built-ins suffice, so we currently add none.)

> All four mechanisms here are **development-time** tools. The ArchViz product itself ships
> no LLM/MCP/agents — see [mcp.md](../workflow/mcp.md).

Two of these compose: skills can be **preloaded into a subagent**, and a skill can
**run inside a fork** (isolated context). See [skills.md](../workflow/skills.md#skill--subagent-composition).
