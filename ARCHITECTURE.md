# ARCHITECTURE — `fodda-ai/agent-skills`

> Fast codebase map (~25 lines).

## Purpose & Layout
- Publishes `agentskills.io`-compliant `SKILL.md` packs for **OpenClaw / ClawHub** and **Hermes Agent**, backed by Fodda's Streamable HTTP MCP (`https://mcp.fodda.ai/mcp`) and REST API (`https://api.fodda.ai`).
- Each skill lives in its own top-level folder (`<skill-name>/SKILL.md`) with setup guides and usage patterns (`fodda-market-signal-monitor`, `fodda-brand-intelligence`, `fodda-expert-consultation`, etc.).
- **CI:** `.github/workflows/eng-brief-{reader,planner,builder}.yml` (thin callers to `piers-fawkes/fodda-mcp` reusable workflows).
