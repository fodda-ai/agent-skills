# ARCHITECTURE — `fodda-ai/agent-skills`

> Fast codebase map (~25 lines).

## Purpose & Layout
- Publishes `agentskills.io`-compliant `SKILL.md` packs for **OpenClaw / ClawHub** and **Hermes Agent**, backed by Fodda's Streamable HTTP MCP (`https://mcp.fodda.ai/mcp`) and REST API (`https://api.fodda.ai`).
- Skills live in `use-case-skills/<name>/SKILL.md`. The folder name always equals the frontmatter `name` (`fodda-*`), which is also the slash command.
- `fodda-start` is the router: it maps a job to the right skill and holds no prices.
- `skills/` is a generated mirror of `use-case-skills/` (`scripts/sync-skills-mirror.mjs`), because `gh skill install` only finds `skills/*/SKILL.md`. Do not hand-edit `skills/`.
- Checks: `node scripts/check-tool-names.mjs <tools-manifest.json>` fails if a skill names a tool the MCP lacks; `node scripts/sync-skills-mirror.mjs --check` fails if the mirror drifted.
- **CI:** `.github/workflows/eng-brief-{reader,planner,builder}.yml` (thin callers to `piers-fawkes/fodda-mcp` reusable workflows).
