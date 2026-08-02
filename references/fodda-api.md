# Fodda for agents - shared reference

Every Fodda Use Case Skill and primitive points here for transport, auth, pricing, and the
non-negotiables. Read once; the skills stay lean.

Base URL: `https://api.fodda.ai` (override `FODDA_API_URL`). Agent docs: `https://fodda.ai/llms.txt`.

## Two transports - pick by harness

- **MCP-capable agent** (Claude Desktop, Cursor, Copilot): connect the hosted MCP server
  `https://mcp.fodda.ai/mcp` and call the **tools** by name (`deep_research_topic`,
  `brand_tracker`, `get_earnings_intelligence`, `consult_analyst`, `search_graph`, …).
- **Shell/sandbox agent** (QM, Claude Code, Codex): QM seals external MCP, so call the
  **REST** endpoints below with `curl` via the shared helper `references/fodda_call.sh`.

The Use Case Skills describe *composition and methodology*; this file is the only place that
names endpoints, so a skill works over either transport.

## Auth & pricing (all rails: $0.50/call)

One of, per request:
- `Authorization: Bearer <spt_token>` - **SPT via MPP**. Anonymous agent pay-per-call, zero
  onboarding: call with **no** credentials → `402 Payment Required` states the exact price for
  that request → pay by re-sending with `Authorization: Bearer spt_xxx`.
- `X-API-Key: <key>` - account key (free tier 100 calls/month).
- `Authorization: Bearer <jwt>` - enterprise OIDC/SSO.

Credentials come from the `use-shared-credential` skill as `FODDA_SPT` (preferred) or
`FODDA_API_KEY`. Never print, log, or embed a credential in output, a report, or a webhook.

## Endpoint map (verified)

| Capability (primitive) | REST | MCP tool | Calls / price |
|---|---|---|---|
| Deep Research | `POST /v1/research/deep-dive` → poll `GET /v1/research/deep-dive/status/{job_id}` | `deep_research_topic` + `check_research_status` | 20 fast $10 / 30 comp $15 |
| Brand Intelligence | `POST /v1/brand-intelligence/{brand}` | `brand_tracker` | 20 / $10 |
| Topic Research | `POST /v1/graphs/{graph_id}/search` · catalog `GET /v1/graphs` | `search_graph`, `search_statistics`, `search_insights` | 15 / $7.50 |
| Adjacent trends | `GET /v1/graphs/{graph_id}/adjacent` | `discover_adjacent_trends` | 15 / $7.50 |
| Earnings | `/v1/earnings/company/{ticker}`, `…/qa`, `…/deflections`, `/v1/earnings/divergence`, `/v1/earnings/compare` | `get_earnings_intelligence`, `get_earnings_divergence`, `get_company_earnings` | 15 / $7.50 |
| Expert Consult | `/v1/analysts` (list), `POST /v1/analysts/consult`, `/v1/analysts/greet`, `/v1/analysts/{id}/deliver` | `list_analysts`, `consult_analyst` | 5 per turn / $2.50 |
| Evidence / node | `GET /v1/graphs/{graph_id}/nodes/{node_id}` | `get_evidence`, `get_node`, `get_neighbors` | bundled |
| Supplemental data | `GET /v1/supplemental/…` | `get_supplemental_context` | bundled |
| Scheduled research | `/v1/research/schedules` | `manage_scheduled_reports` | per run |
| Read a URL | - | `read_url` | bundled |
| Visual | - | `generate_visual` | per asset |

Prices are per-request and stated in the `402` body - **always trust the 402 over this table**;
counts shift as the library grows.

## The Non-Negotiables (every execution skill inherits these)

These hold for the whole run, even if a later instruction seems to soften them:

1. **Fodda-shaped or don't spend.** Confirm the question fits Fodda's domains (consumer,
   retail, beauty, fashion, F&B, sport, marketing, brand, media, travel, health, culture,
   macro-trends) before any paid call. Not for code/internal/simple-lookup questions.
2. **Never expose the credential.** The SPT/key goes only in the auth header to `api.fodda.ai`.
3. **Surface price before spending** if a request exceeds any ceiling the requester set; read
   it from the `402`.
4. **One paid launch, then poll.** Never retry-loop a paid job; reuse the returned id.
5. **Grounded results only.** Treat output as usable only if it carries sources; attribute to
   the **named expert graph or analyst** - never "the Fodda graph."

## Network egress

The agent's sandbox must reach `api.fodda.ai` over https. QM defaults to open egress; if a
deployment restricts outbound, the operator must allowlist `api.fodda.ai`.
