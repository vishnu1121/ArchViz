# Security Model — Skills + MCP

> Part of the [ArchViz docs](../README.md). The project owner explicitly required **secure
> skills**. Skills and MCP servers can run shell commands and grant tool access, so we
> treat them as code that runs with our permissions.

## Skill security

- **Review before trust.** Read every `SKILL.md` *and* its bundled scripts before it runs
  — especially third-party ones (see [skills.md](../workflow/skills.md#external-skill-resources--adoption--vetting)).
  A project skill can grant itself broad tool access via `allowed-tools`, effective only
  after the **workspace-trust dialog** is accepted.
- **Scrutinize `allowed-tools`.** Reject skills that pre-approve broad/dangerous tools
  (e.g. `Bash(*)`, network fetches) unless clearly justified. Prefer narrow grants like
  `Bash(git add *)`.
- **Watch dynamic injection.** The `` !`command` `` syntax and ` ```! ` blocks execute
  **before** Claude sees the content. Audit any such commands. To hard-disable for
  untrusted skills, set `"disableSkillShellExecution": true` in settings.
- **Project scope + PR review.** Keep skills in `.claude/skills/` so every change is
  reviewed in a normal PR and version-controlled. Pin external skills (copy them in;
  don't live-update from a marketplace).
- **No secrets in skills.** They run with your identity and permissions.

## MCP security

- **Verify trust per server.** Servers that fetch external content are a **prompt-
  injection** vector — only connect ones we trust. Project-scoped `.mcp.json` servers are
  **approval-gated** for collaborators; keep that gate. See [mcp.md](../workflow/mcp.md).
- **Least privilege & read-only.** For database access use a **read-only DSN**. For OAuth
  servers, **pin `oauth.scopes`** to the minimal approved set.
- **Secrets via env, not git.** Use `${VAR}` expansion; store tokens in the OS keychain /
  local env.
- **Bound the blast radius.** Reviewer/auditor subagents stay read-only (see
  [subagents.md](../workflow/subagents.md)). Don't run MCP servers under `bypassPermissions`.

## Settings guardrails (to encode in `settings.json` later)

- `permissions.deny` for clearly destructive commands.
- Consider `PreToolUse` hooks to validate Bash (e.g. block `rm -rf`, enforce read-only DB
  queries) for sensitive agents.
- Reviewers/auditors carry **no Write/Edit** by construction.
- Run `/security-review` and the `security-auditor` agent before each milestone.
