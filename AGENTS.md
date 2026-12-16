# Fodda Agent Skills (`fodda-ai/agent-skills`) — Agent Contract & Rules

> **Uniform Repo Contract**
> - **Owner:** `mcp-agent`
> - **Live Surfaces:** ClawHub / OpenClaw & Hermes Skills (`agentskills.io` `SKILL.md` catalog)
> - **Map:** Read [`ARCHITECTURE.md`](./ARCHITECTURE.md) first; skip reading `CHANGELOG.md` in full.
> - **Build / Test:** Markdown/YAML skill validation (no compile step).
> - **Off-Limits / Cross-Repo:** Do NOT edit `Fodda` (API) or `fodda-mcp` code here; never put `tokens`, `via SPT`, or invented `$` prices in `SKILL.md` files (Airtable is the pricing source of truth).
> - **Handoff:** For multi-session work, leave a concise 1-page `HANDOFF.md` before clearing/compacting.

## Rules
- Every skill follows `agentskills.io` frontmatter (`name`, `description`) and points to `https://mcp.fodda.ai/mcp` or `https://api.fodda.ai`.
- Keep skill descriptions concise, outcome-oriented, and Cost-Silent where required.
- **ClawHub publishing (`--owner fodda-ai`):** Always pass `--owner fodda-ai` when publishing to ClawHub (`clawhub publish <dir> --owner fodda-ai --slug <slug> --version <ver>`). Omitting `--owner fodda-ai` only updates `@piers-fawkes`, leaving the primary `@fodda-ai/*` listings stale. Check existing latest versions with `clawhub inspect "@fodda-ai/<slug>"` before bumping.
- Update `CHANGELOG.md` on every change.
