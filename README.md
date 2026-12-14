# Fodda Agent Skills

## Install in one line

```bash
npx skills add fodda-ai/agent-skills --skill '*' --agent claude-code -y
```

```bash
gh skill install fodda-ai/agent-skills --all --agent claude-code
```

Change `--agent claude-code` to your harness (see `npx skills add --help` or `gh skill install --help`).
Then run `/fodda-start`, the router that picks the right skill for your job. Manual install and the
MCP connection are described under [Install](#install).

Installable skills that let any agent use Fodda's expert intelligence. Works with any MCP or
shell agent - Claude Code, Cursor, Codex, and **QM (YC's open-source harness)**. Import the
folder (git) or fetch a skill's `.md` by URL.

Two tiers. **Use Case Skills** are the product - opinionated, cited *deliverables* organized by
job. **Primitives** are the thin building blocks they compose. Start with the shared reference:
[`references/fodda-api.md`](references/fodda-api.md) (transport, auth, pricing, non-negotiables).

## Use Case Skills (the catalog)

**Start here:** [Fodda Start](use-case-skills/fodda-start/SKILL.md) (`/fodda-start`) is the router. It maps your job to one of the skills below.

**Single-capability deliverables** - one Fodda call already returns a finished product; the skill fires it, pays, and presents it:

| Skill | Deliverable | Call | ~Cost |
|---|---|---|---|
| [Deep Research Brief](use-case-skills/fodda-deep-research/SKILL.md) | Cited editorial narrative report | `deep_research_topic` *(also composable)* | ~$10-15 |
| [Brand Intelligence](use-case-skills/fodda-brand-intelligence/SKILL.md) | One-brand complete profile (footprint, ranked co-occurring brands, lifecycle) | `brand_tracker` | ~$10 |
| [Earnings Divergence Read](use-case-skills/fodda-earnings-divergence-read/SKILL.md) | Where management deflects vs analyst pressure | `get_earnings_divergence` | ~$7.50 |
| [Synthetic & Human Consultant](use-case-skills/fodda-synthetic-consultant/SKILL.md) | A named expert's attributed opinion (+ routing/referral) | `consult_human_agent` / `consult_analyst` | ~$2.50/turn |

**Synthesis & composed deliverables** - Fodda returns components; the skill assembles them:

| Skill | Deliverable | Composes | ~Cost |
|---|---|---|---|
| [Topic Brief](use-case-skills/fodda-topic-brief/SKILL.md) | Quick cited answer (graph-only, no web) | topic + stats + insights + evidence | ~$7.50 |
| [Competitive Landscape Brief](use-case-skills/fodda-competitive-landscape-brief/SKILL.md) | Category/field landscape (several players) | deep research + brand + earnings + adjacent | ~$60 |
| [Pitch Prep & Pressure-Test](use-case-skills/fodda-pitch-prep/SKILL.md) | Red-team a brief before it ships | read_url + topic + evidence + visual | ~$15 |
| [Category / Trend Watch](use-case-skills/fodda-category-trend-watch/SKILL.md) | Recurring category radar → Slack/email | scheduled + topic + adjacent | ~$15/run |

**Discovery** (offline, no calls): [Fodda Fit Discovery](use-case-skills/fodda-fit-discovery/SKILL.md) - where Fodda fits a codebase. Free.

**Expert deliverables (bridge):** [Commission Expert Deliverable](use-case-skills/fodda-commission-expert-deliverable/SKILL.md) - commission a named Digital Twin expert's packaged offering via `request_deliverable`. **Account + credits only** (a different rail from the per-call platform skills). Price = the chosen offering's `published_price_usd`.

## Capabilities (primitives the skills compose)

The building blocks. Documented in [`references/fodda-api.md`](references/fodda-api.md), not
shipped as separate skill folders - **except Deep Research**, which is itself a finished
deliverable, so it ships as a Use Case Skill (above) *and* is composable by others.

| Capability | REST · MCP |
|---|---|
| Deep Research | `/v1/research/deep-dive` · `deep_research_topic` |
| Brand Intelligence | `/v1/brand-intelligence/{brand}` · `brand_tracker` |
| Domain & Topic Research | `/v1/search/domain`, `/v1/graphs/{id}/search` · `search_graph` |
| Brand Connections / Comms Plan | `/v1/planning/comms-plan` · `generate_comms_plan` |
| Earnings Intelligence | `/v1/earnings/*` · `get_earnings_intelligence` |
| Human Agents & Analysts | `/v1/human-agents/*`, `/v1/analysts/consult` · `consult_human_agent`, `find_expert`, `consult_analyst` |
| Claim Verification | `/v1/verify/claim` · no MCP claim tool (retired); use `search_statistics` + `get_evidence` |
| Capability Discovery | `/v1/capabilities` · `get_capabilities` |

Any of these can be promoted to its own single-capability Use Case Skill (as Deep Research is)
if there's demand - e.g. a standalone **Topic Brief**.

## Hermes Agent Setup

Fodda works with [Hermes Agent](https://hermes-agent.nousresearch.com) in two ways:

1. **Native Streamable HTTP MCP (works today, zero code):** add this block to `~/.hermes/config.yaml`:

```yaml
# ~/.hermes/config.yaml
mcp_servers:
  fodda:
    url: "https://mcp.fodda.ai/mcp"
    transport: "streamable"
    headers:
      Authorization: "Bearer YOUR_FODDA_API_KEY"
```

2. **Hermes Plugin + `agentskills.io` Packs:** install [`fodda-ai/hermes-plugin`](https://github.com/fodda-ai/hermes-plugin) (6 consolidated tools backed by `FODDA_API_KEY` for headless and scheduled runs) alongside these Hermes- and OpenClaw-ready skills in `use-case-skills/`:
   - [`fodda-market-intelligence`](use-case-skills/fodda-market-intelligence/SKILL.md) — canonical broad market, consumer, and competitive intelligence entry point with cited evidence
   - [`fodda-market-signal-monitor`](use-case-skills/fodda-market-signal-monitor/SKILL.md) — recurring daily/weekly brand, competitor, and category signal monitor built for scheduled runs
   - [`fodda-brand-intelligence`](use-case-skills/fodda-brand-intelligence/SKILL.md) — on-demand evidence-backed brand and competitor dossier
   - [`fodda-expert-consultation`](use-case-skills/fodda-expert-consultation/SKILL.md) — discover and consult living Human Agents, Classic Agents, and Synthetic Analysts

## OpenClaw & ClawHub Setup

OpenClaw connects directly to Fodda's hosted Streamable HTTP MCP server (`https://mcp.fodda.ai/mcp`) and consumes the exact same `use-case-skills/` bundles (with `metadata.openclaw` frontmatter) published to [ClawHub](https://clawhub.ai).

### CLI Setup

```bash
openclaw mcp add fodda \
  --url https://mcp.fodda.ai/mcp \
  --transport streamable-http

# Verify connectivity
openclaw mcp doctor fodda --probe
```

### Config File (`~/.openclaw/openclaw.json`)

```json
{
  "mcp": {
    "servers": {
      "fodda": {
        "url": "https://mcp.fodda.ai/mcp",
        "transport": "streamable-http",
        "headers": {
          "Authorization": "Bearer YOUR_FODDA_API_KEY"
        }
      }
    }
  }
}
```

> **Autonomous x402 Base USDC support:** For wallet-equipped OpenClaw agents (e.g., via an x402 payer extension), unauthenticated billable calls to `https://api.fodda.ai/v1/*` return HTTP `402` with a canonical `PAYMENT-REQUIRED` header (`eip155:8453`, Base USDC, EIP-3009) alongside `human_bridge` signup/pricing details. See [www.fodda.ai/pricing](https://www.fodda.ai/pricing).

## Install

- **MCP-capable agent (recommended):** connect `https://mcp.fodda.ai/mcp` (OAuth 2.1; discovery
  card at `https://www.fodda.ai/.well-known/mcp.json`).
- **QM / git-import harness:** add this repo as a skill pack, or drop a skill folder into a
  scope's `skills/`. Provide `FODDA_API_KEY` via the `use-shared-credential` skill.
- **Any MCP or shell agent:** clone the folder and point your agent at the skill you want. Fodda
  is discoverable via `https://www.fodda.ai/llms.txt`, `https://www.fodda.ai/AGENTS.md`,
  `https://www.fodda.ai/openapi.public.json`, and the A2A card (`https://api.fodda.ai/.well-known/agent.json`).

**Payment:** use a Fodda account API key (`FODDA_API_KEY` — Base Free Plan includes 100 API
calls/month with a 50 calls/day burst cap; standard rate 50¢/call or \$50/month at
`https://www.fodda.ai/pricing`), or pay per-call on cold `402` challenges via **x402 Base USDC**
(5¢/unit), Google AP2 mandates, or Stripe agent credit bundles
(`https://app.fodda.ai/api/account/checkout/agent-session`). The **Commission Expert
Deliverable** bridge is the exception - it requires an account + credits. See
[`references/fodda-api.md`](references/fodda-api.md).
