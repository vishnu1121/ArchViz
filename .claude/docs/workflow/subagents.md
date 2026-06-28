# The Team — Subagent Roster

> Part of the [ArchViz docs](../README.md). See [concepts.md](../workflow/concepts.md) for when to use a
> subagent vs. a skill, and [security.md](../workflow/security.md) for the least-privilege rules.

> **These are development-time agents only — the team that *builds* ArchViz.** The product
> itself ships **no agents, no LLM, and no MCP** at runtime (see [mcp.md](../workflow/mcp.md)). The
> project owner explicitly asked for a "team of technical heads" to build with; that is
> what this roster is. Nothing here runs inside the application.

This is the "group of technical heads" we build with. Each subagent is a specialist with
its own context window, a focused system prompt, **least-privilege tools**, and a model
chosen for cost/quality fit.

The **main session acts as the Engineering Manager / orchestrator** — it plans, delegates
to specialists, and integrates their results. (Claude Code has no separate "manager"
agent; orchestration *is* the main thread's job.)

Why this works (from the docs): subagents **preserve context** (their exploration/logs
stay out of the main thread), **enforce constraints** (tool limits), **specialize
behavior**, and **control cost** (route cheap work to Haiku).

## Roster

| Subagent | Role (human analogue) | Model | Tools (least privilege) | Memory |
|---|---|---|---|---|
| **software-architect** | Principal architect | `opus` | Read-only + Write(docs) | `project` |
| **backend-engineer** | Analyzer/parser engineer | `sonnet` | Read, Edit, Write, Bash, Grep, Glob | `project` |
| **frontend-engineer** | Visualization/UI engineer | `sonnet` | Read, Edit, Write, Bash, Grep, Glob | `project` |
| **ui-ux-designer** | Product/visual designer | `sonnet` | Read, Write, Glob (+ `frontend-design` skill) | `project` |
| **code-reviewer** | Senior reviewer | `inherit`/`opus` | Read, Grep, Glob, Bash (**no Edit/Write**) | `project` |
| **qa-test-engineer** | QA / test automation | `sonnet` | Read, Edit, Write, Bash, Grep, Glob | `project` |
| **debugger** | Debugging specialist | `sonnet` | Read, Edit, Bash, Grep, Glob | `project` |
| **security-auditor** | AppSec reviewer | `opus` | Read, Grep, Glob, Bash (**no Edit/Write**) | `project` |
| **docs-writer** | Technical writer | `haiku`/`sonnet` | Read, Write, Glob, Grep | `project` |

Built-ins we get for free and will lean on: **Explore** (Haiku, read-only codebase
search — our "research intern"), **Plan** (read-only planning), **general-purpose**.

## Design rules (per docs best practices)

- **One job each.** Focused agents delegate reliably.
- **Detailed `description`.** Claude routes work by matching the description; include
  "use proactively after X" to encourage delegation.
- **Least-privilege tools.** Reviewers and auditors get **no Write/Edit** — both safety
  and focus. See [security.md](../workflow/security.md).
- **Model tiering.** `opus` for architecture/review/security (judgment-heavy), `sonnet`
  for implementation, `haiku` for high-volume cheap tasks (exploration, docs drafts).
- **Persistent memory (`project` scope).** Each agent accumulates patterns/decisions in
  `.claude/agent-memory/<name>/` — shareable via git, so the team gets smarter over time.
  Instruct each agent to consult memory before work and update it after.
- **`isolation: worktree`** for risky/parallel implementation agents so their edits land
  in a throwaway git worktree until reviewed.
- **`skills` preload** to inject conventions (e.g. preload `frontend-conventions` into
  `frontend-engineer`). See [skills.md](../workflow/skills.md#skill--subagent-composition).
- **No MCP by default.** Agents use Claude Code's built-in tools (`/run` + `/verify` to
  exercise the app). Playwright MCP is the only optional add for the frontend/design
  agents in Phase 2, if needed — see [mcp.md](../workflow/mcp.md).

## Orchestration patterns we'll use

- **Isolate high-volume output:** "Use a subagent to run the test suite and report only
  failures." Verbose logs never touch the main window.
- **Parallel research:** spin up Explore agents on analyzer / core / web simultaneously.
- **Chaining:** `code-reviewer` finds issues → `debugger`/`backend-engineer` fixes them.
- **Plan mode first** for anything non-trivial, then implement.

> For V1/V2 we use the single-session subagent model above — simpler and sufficient.
> Sustained multi-session parallelism (Claude Code's "agent teams") is a post-V2
> consideration parked in [next-version.md](../product/beyond-v2.md).
