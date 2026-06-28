# Context-Efficiency & Productivity Playbook

> Part of the [ArchViz docs](../README.md). This is how we honor the owner's goals — **save
> context, build productively/efficiently, keep quality** — and how we apply the
> "context window is a public good" principle from [concepts.md](../workflow/concepts.md).

Concrete tactics, ranked by impact:

1. **Delegate verbose work to subagents.** Test runs, log parsing, dependency-tree dumps,
   doc fetches → run in a [subagent](../workflow/subagents.md); only the summary returns. This is the
   #1 context saver.
2. **Keep `CLAUDE.md` tiny — facts only.** Procedures go in [skills](../workflow/skills.md) (loaded
   on demand); reference material goes in skill sibling files (zero cost until read).
3. **Tier models to the task.** `haiku` for exploration/cheap bulk, `sonnet` for
   implementation, `opus` for architecture/review/security. Set per-subagent.
4. **Plan before editing.** Use plan mode / the Plan agent for non-trivial work to avoid
   expensive wrong turns.
5. **Progressive disclosure in skills.** `SKILL.md` overview + one-level-deep references;
   Claude reads only the slice it needs.
6. **No MCP in V1 = zero MCP context cost.** We connect no MCP servers (built-ins cover
   the dev workflow — see [mcp.md](../workflow/mcp.md)). If we ever add one (Playwright, Phase 2),
   tool-search deferral keeps its schemas out of context until used, and we scope it to
   the agent that needs it.
7. **`/compact` and persistent agent memory.** Compact long sessions; let subagents carry
   institutional knowledge across sessions via `project`-scoped memory.
8. **`context: fork` for self-contained procedures.** Research/codegen skills run in an
   isolated window and report back a summary.
9. **Parallelize independent research**, then synthesize — instead of one long serial
   crawl.
10. **`/verify` and `/run` over re-reading code.** For a visual app, confirming behavior
    in the browser is cheaper and more truthful than re-deriving it from source.
11. **Track work with the todo list** so multi-step tasks don't get re-planned from
    scratch.
