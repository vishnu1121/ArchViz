# Skills Strategy

> Part of the [ArchViz docs](../README.md). See [concepts.md](../workflow/concepts.md) for skill vs.
> subagent vs. MCP, and [security.md](../workflow/security.md) for how we vet skills before trusting
> them.

A skill is the right tool when we keep repeating a checklist/procedure, or when a chunk
of `CLAUDE.md` has grown from a *fact* into a *procedure*. Skills load on demand, so they
cost (almost) nothing until used.

## 1. Bundled skills (already available — just use them)

These ship with Claude Code; no setup. Most relevant to ArchViz:

- **`/code-review`** — diff review for bugs + cleanups (also `ultra` cloud mode).
- **`/simplify`** — reuse/efficiency cleanups on changed code.
- **`/run`, `/verify`, `/run-skill-generator`** — launch the real app and confirm a
  change works in-browser (critical for a *visual* tool — tests alone won't prove the
  graph renders correctly).
- **`/security-review`** — security pass on pending changes (pairs with
  [security.md](../workflow/security.md)).
- **`frontend-design`** — distinctive, non-templated UI direction. Pairs with the
  `ui-ux-designer` agent and directly serves the "Google-Maps-not-a-diagram" vision.
- **`/loop`, `/claude-api`, `/init`** — recurring tasks, Claude API reference, scaffolding.

## 2. Installed third-party skills (vetted, from the agent-skills ecosystem)

Discovered with the `find-skills` skill and installed via the `npx skills` CLI into
`.claude/skills/` (copied, project-scoped, tracked in `skills-lock.json`). Only reputable
sources were used (Vercel Engineering, Matt Pocock). Each was **security-reviewed**: none
pre-approve tools (`allowed-tools`), none use dynamic shell injection; the lone bundled
script (`diagnosing-bugs/scripts/hitl-loop.template.sh`) is a benign human-in-the-loop
terminal prompt, run only as a last resort. Update **deliberately** (then re-review the
diff) with `npx skills update`.

| Skill | Source | What it's for in ArchViz | Pairs with |
|---|---|---|---|
| `find-skills` | vercel-labs/skills | Discover/install more skills from the ecosystem (`npx skills`) | (meta) |
| `vercel-react-best-practices` | vercel-labs/agent-skills | React/Next.js performance — keeps the `web` viewer fast on large graphs | `frontend-engineer` |
| `vercel-composition-patterns` | vercel-labs/agent-skills | Scalable React composition for reusable viewer components (nodes, panels, controls) | `frontend-engineer` |
| `vercel-react-view-transitions` | vercel-labs/agent-skills | Smooth animated UI-state transitions — the progressive-exploration / "Google Maps" feel | `frontend-engineer`, `ui-ux-designer` |
| `web-design-guidelines` | vercel-labs/agent-skills | UI / accessibility / UX review against Web Interface Guidelines | `ui-ux-designer` |
| `tdd` | mattpocock/skills | Test-first (red-green-refactor) for the logic-heavy `analyzer` / `core` | `qa-test-engineer`, `backend-engineer` |
| `domain-modeling` | mattpocock/skills | Sharpen the architecture-graph domain model + record ADRs — supports the `graph-schema` skill | `software-architect` |
| `diagnosing-bugs` | mattpocock/skills | Structured diagnosis loop for hard bugs / perf regressions | `debugger` |

**Skipped deliberately** (redundant or out of scope): `frontend-design` & `claude-api`
(already bundled in Claude Code), `improve-codebase-architecture` / `grill-*` (overlap our
`software-architect` + `/code-review`), `deploy-to-vercel` / `vercel-cli` / `vercel-optimize`
(no Vercel deploy decided), `react-native` (no mobile), `shadcn` (revisit once the `web`
renderer/stack is chosen — see [build-plan.md](../project/build-plan.md#open-decisions)).

> These React skills assume the `web` package is React (as the structure docs anticipate).
> If the renderer / app-shell decision changes that, re-evaluate them.

## 3. Custom project skills to author (in `.claude/skills/`)

Authored as we need them — *evaluation-driven* (write the skill when we've felt the pain
twice), kept **under ~500 lines** with reference files one level deep.

| Skill | Type | Invocation | Why |
|---|---|---|---|
| `graph-schema` | Reference | auto (`user-invocable: false`) | The architecture-graph data model is the contract between analyzer, core, and web. Single source of truth. |
| `parser-conventions` | Reference | auto | How we extract nodes/edges (tree-sitter queries, language adapters, what counts as a "module"/"dependency"). |
| `frontend-conventions` | Reference | auto (`paths: packages/web/**`) | Component, state, and graph-rendering patterns. Preloaded into `frontend-engineer`. |
| `visualization-patterns` | Reference | auto | Progressive-disclosure interaction rules (zoom levels, expand/collapse, level-of-detail) — encodes the product philosophy as engineering guidance. |
| `adr` | Task | `/adr` | Generate an Architecture Decision Record from a template. |
| `commit` | Task | `/commit` (`disable-model-invocation: true`) | Conventional commit messages from the diff. Manual-only — Claude shouldn't decide to commit. |
| `create-pr` | Task | `/create-pr` (`disable-model-invocation: true`) | Standardized PR with summary + test notes. |
| `run-archviz` | Task | generated by `/run-skill-generator` | Records exactly how to build/launch ArchViz so `/run` & `/verify` are reliable. |

### Authoring rules (from official best practices)

- `description` in **third person**, specific, "what it does + when to use it" (this is
  how Claude decides to load it). Avoid vague names like `helper`/`utils`.
- **Concise body** — assume Claude is already smart; only add what it can't infer.
- **Progressive disclosure** — overview in `SKILL.md`, details in sibling files
  referenced *one level deep*; TOC at top of any reference file > 100 lines.
- **Match freedom to fragility** — high freedom for design tasks; exact scripts for
  fragile/deterministic ops (e.g. a build step).
- **Forward slashes only** in paths (cross-platform; we're on Windows but skills should
  be portable).
- **Validate-then-execute** for anything destructive or batch.

## 4. Skill ↔ subagent composition

Two complementary wirings we'll use (see [subagents.md](../workflow/subagents.md)):

- **Preload skills into a subagent** (`skills:` frontmatter) → inject conventions at
  startup (e.g. `frontend-conventions` into `frontend-engineer`).
- **Run a skill in a fork** (`context: fork`, `agent: Explore`) → run a research/codegen
  procedure in an isolated window and get back only the summary.

## 5. External skill resources — adoption & vetting

The project owner shared two community resources. **Treat both as untrusted sources** —
useful for ideas and starting points, but every imported skill is reviewed before it runs
(see [security.md](../workflow/security.md#skill-security)).

### `github.com/alirezarezvani/claude-skills`

A large open-source library (~345+ skills across ~17 domains: Engineering, Product,
Project Management, Research, Finance, etc.), distributed via `/plugin install` and
conversion scripts.

**Engineering items worth evaluating for ArchViz** (adopt selectively, don't bulk-install):
- *Architecture / system-design* skills → seed ideas for our `software-architect` agent.
- *Database designer* → relevant if we persist analysis results (see [mcp.md](../workflow/mcp.md) +
  [build-plan.md](../project/build-plan.md#open-decisions)).
- *CI/CD pipeline builder* → for the `qa-test-engineer` / release workflow.
- *Security auditing* → cross-check against our `security-auditor` and `/security-review`.
- *Code-quality / testing / git-workflow* skills → compare with our custom ones; borrow
  only the genuinely better pieces.

### `skillsmp.com/skills`

A very large marketplace indexed by occupation/category (Development, Testing & Security,
DevOps, Debugging, Code Quality, Git Workflows, Architecture Patterns, Project Management,
etc.). Use it as a **search index for prior art** when designing one of our own skills —
not as a place to mass-import.

### Adoption rule

> Prefer **authoring our own small, reviewed project skills** over importing large
> third-party bundles. Import an external skill only when it clearly beats what we'd
> write, and only after the [security review](../workflow/security.md#skill-security). Pin it (copy
> into `.claude/skills/`, don't auto-update from a marketplace).
