# Beyond V2 — Future Direction & Long-Term Vision

> Part of the [ArchViz docs](../README.md). This is the **parking lot for everything after
> V2.** The other docs intentionally cover only V1 and V2; anything here is out of scope
> until V1/V2 ship. Keep post-V2 product detail and deferred tooling notes here, not in the
> V1/V2 docs.

## Product roadmap (post-V2 capabilities)

Future versions build on the *same* visualization rather than adding unrelated tools — each
capability should deepen exploration, not replace it:

- Visualizing API request flows
- Displaying database relationships
- Tracing function call paths
- Detecting circular dependencies
- Identifying highly coupled modules
- Highlighting architectural bottlenecks
- Finding dead or unused code
- Comparing architecture across Git commits
- Displaying architectural evolution over time
- Measuring repository health and complexity

## Long-term vision

The long-term ambition of ArchViz is to become the standard way developers understand
software architecture.

Just as mapping software lets users explore cities from a global overview down to individual
streets, ArchViz should let developers explore software from the entire system down to the
smallest implementation details. The visualization should become the primary way developers
understand, navigate, and reason about complex software systems.

Every feature added to the project should reinforce this central idea:

**Software should be explored, not searched.**

## Dev tooling we'd revisit for these features (not now)

Deferred from the V1/V2 docs because they only matter once we build post-V2 features.
Reassess each then — not before:

- **Agent teams (multi-session).** The V1/V2 build uses the single-session subagent model
  (see [subagents.md](../workflow/subagents.md)). If post-V2 work needs many long-running workers in
  parallel, revisit Claude Code's agent-teams feature.
- **Chrome DevTools MCP.** Performance profiling for very large graphs — relevant when we
  add health / complexity / bottleneck features and need the viewer to stay smooth at scale.
- **Database MCP.** Only if architectural-evolution / Git-comparison features need to persist
  and query historical graphs.

> Reminder: the product still ships **no LLM/MCP/agents at runtime** — these are
> *development* tools only. See [mcp.md](../workflow/mcp.md).
