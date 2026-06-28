# ArchViz Documentation Index

This folder holds the **design & operating docs** for building ArchViz with Claude Code.
Each concept lives in its own file, grouped into three folders for readability:

```
.claude/docs/
├── README.md            ← you are here (the index)
├── product/             ← WHAT we're building
│   ├── vision.md
│   └── beyond-v2.md
├── project/             ← how the repo is laid out + the plan
│   ├── structure.md
│   └── build-plan.md
└── workflow/            ← HOW we build it with Claude Code
    ├── concepts.md
    ├── subagents.md
    ├── skills.md
    ├── mcp.md
    ├── security.md
    └── context-efficiency.md
```

> **Runtime vs. dev-time — important:** ArchViz V1/V2 is a **pure static-analysis +
> visualization product with no LLM API, no MCP, and no agents at runtime.** Every
> subagent ([workflow/subagents.md](workflow/subagents.md)) and any MCP discussion
> ([workflow/mcp.md](workflow/mcp.md)) is strictly about *how we build* the product, not
> what ships inside it. (Current decision: **zero MCP servers** for development — built-ins
> cover it.)

## Map of the docs

### product/ — what we're building
| Doc | What it covers |
|---|---|
| **[product/vision.md](product/vision.md)** | The product: problem, philosophy, UX, V1→V2 roadmap |
| **[product/beyond-v2.md](product/beyond-v2.md)** | Everything **after V2** — post-V2 feature roadmap + long-term vision |

### project/ — layout & plan
| Doc | What it covers |
|---|---|
| **[project/structure.md](project/structure.md)** | The `.claude/` config layout + proposed product source structure |
| **[project/build-plan.md](project/build-plan.md)** | Build phases mapped to the team + open stack decisions for `CLAUDE.md` |

### workflow/ — how we build with Claude Code
| Doc | What it covers |
|---|---|
| **[workflow/concepts.md](workflow/concepts.md)** | How the four Claude Code mechanisms fit (memory / skills / subagents / MCP) and when to use each |
| **[workflow/subagents.md](workflow/subagents.md)** | The "team" of specialist subagents (architect, engineers, designer, reviewer…) |
| **[workflow/skills.md](workflow/skills.md)** | Skills strategy: bundled, installed third-party, custom-to-author, and vetting |
| **[workflow/mcp.md](workflow/mcp.md)** | External MCP servers & tools we will (and won't) connect |
| **[workflow/security.md](workflow/security.md)** | Security model for skills + MCP (review, least-privilege, prompt-injection) |
| **[workflow/context-efficiency.md](workflow/context-efficiency.md)** | Context-saving & productivity playbook |

## Reading order

1. **[workflow/concepts.md](workflow/concepts.md)** — the mental model first.
2. **[project/structure.md](project/structure.md)** — where everything lives.
3. **[workflow/subagents.md](workflow/subagents.md)** + **[workflow/skills.md](workflow/skills.md)** + **[workflow/mcp.md](workflow/mcp.md)** — the toolkit.
4. **[workflow/security.md](workflow/security.md)** + **[workflow/context-efficiency.md](workflow/context-efficiency.md)** — the rules of engagement.
5. **[project/build-plan.md](project/build-plan.md)** — what we do, in what order.
6. **[product/beyond-v2.md](product/beyond-v2.md)** — only when planning past V2.

> Product vision lives in **[product/vision.md](product/vision.md)**.

## Status

Foundations in place: **`.claude/CLAUDE.md` written**, docs organized, and the dev skill set
installed (see [workflow/skills.md](workflow/skills.md)). **No product code yet.** The next
concrete step is resolving the open stack decisions in
[project/build-plan.md](project/build-plan.md#open-decisions), then Phase 0 scaffolding.

*Sources: official Claude Code docs (`code.claude.com/docs`), Agent Skills standard
(`agentskills.io`), skill best-practices (`platform.claude.com`), and the two community
skill resources provided (`skillsmp.com`, `github.com/alirezarezvani/claude-skills`).*
