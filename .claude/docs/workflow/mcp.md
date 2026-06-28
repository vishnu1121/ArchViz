# MCP Servers — Decision: None Required for Development

> Part of the [ArchViz docs](../README.md). See [concepts.md](../workflow/concepts.md) for what MCP is.

## The product ships no MCP / LLM / agents

ArchViz V1 and V2 are **pure static analysis + interactive visualization**. There is no
LLM API, no MCP, and no agents in the application at runtime. Everything in this doc (and
in [subagents.md](../workflow/subagents.md)) is strictly about *our development workflow* — building
ArchViz — never about what the product contains.

## Do we need MCP servers for development? No.

Claude Code's built-in tools already cover the entire dev workflow, so **V1 connects zero
MCP servers**:

| Need | Covered by (built-in) |
|---|---|
| Files / search / shell | Read, Write, Edit, Grep, Glob, Bash |
| Git & GitHub (issues, PRs) | `git` and `gh` CLI via Bash |
| Library docs / research | WebFetch, WebSearch |
| Launch & verify the app | bundled `/run` and `/verify` skills (handle browser-driven apps) |

## The one future candidate: Playwright (optional, Phase 2)

When the interactive viewer exists, **if** `/run` + `/verify` aren't enough to let an
agent drive and screenshot the rendered graph (click / zoom / expand nodes), add the
**Playwright** MCP server — dev-time only, scoped to the `frontend-engineer` /
`ui-ux-designer` agents. Re-evaluate at that point; don't add it preemptively.

If added later: `claude mcp add --transport stdio playwright -- npx -y @playwright/mcp@latest`,
or scope it inside the relevant subagent's `mcpServers:` frontmatter so its tool
descriptions don't load in the main thread.

## Not needed for V1/V2 (redundant with built-ins)

These were in an earlier draft and are **not** being added — each is redundant with a
built-in:

- **Context7** → covered by WebFetch / WebSearch.
- **GitHub MCP** → covered by the `gh` CLI via Bash.
- **Figma** → only if design ever moves into Figma.
- **Filesystem / Git / memory / sequential-thinking MCP** → all redundant with built-ins.

Servers tied to **post-V2 features** (Chrome DevTools for large-graph perf, a Database MCP
for historical / Git-comparison data) are parked in [next-version.md](../product/beyond-v2.md) —
don't add them during V1/V2.
