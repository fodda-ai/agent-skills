# Changelog

All notable changes to `fodda-ai/agent-skills` are documented in this file.

## [Unreleased] - 2026-11-28

### Added
- **Hermes Agent & OpenClaw / ClawHub shared skills (`use-case-skills/`):**
  - `use-case-skills/fodda-market-intelligence/SKILL.md` — canonical broad market, consumer, and competitive intelligence skill optimized for ClawHub lexical/semantic search (`research,knowledge,integrations`) and Hermes Skills Hub propagation.
  - `use-case-skills/fodda-market-signal-monitor/SKILL.md` — recurring daily/weekly watchlist monitoring skill with persistent memory diffing (**What Changed / Why It Matters / Next Move**), `metadata.openclaw` frontmatter (`requires.env: [FODDA_API_KEY]`, `primaryEnv: FODDA_API_KEY`), and non-retryable `402` guardrails.
  - `use-case-skills/fodda-brand-intelligence/SKILL.md` — on-demand evidence-backed brand, competitor, and earnings dossier with `metadata.openclaw` frontmatter and named-graph attribution.
  - `use-case-skills/fodda-expert-consultation/SKILL.md` — living Human Agents vs. Classic/Synthetic Analysts routing with `metadata.openclaw` frontmatter and mandatory third-person attribution rules.
- **README setup guides (`README.md`):**
  - Added **Hermes Agent Setup** (`~/.hermes/config.yaml` Streamable HTTP MCP snippet for `https://mcp.fodda.ai/mcp` + `fodda-ai/hermes-plugin` reference).
  - Added **OpenClaw & ClawHub Setup** (`openclaw mcp add fodda`, `~/.openclaw/openclaw.json` Streamable HTTP MCP snippet, and x402 Base USDC note).

### Verified
- **Live x402 Base USDC `402` check (`POST https://api.fodda.ai/v1/search/domain` unauthenticated):** returned HTTP `402` with canonical `PAYMENT-REQUIRED` header (`network: eip155:8453`, `scheme: exact`, `asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`, `assetTransferMethod: eip3009`, `USD Coin`) alongside `human_bridge` and `payment_rails`.
- **Hygiene audit:** 0 occurrences of `/api/query`, `"tokens"`, `"via SPT"`, or bare currency figures across all new/updated files.
- **Pending local CLI runs (not installed in build shell):** `openclaw mcp doctor fodda --probe` and `clawhub skill publish ... --dry-run`.
