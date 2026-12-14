# Fodda for agents - shared reference

Every Fodda Use Case Skill and primitive points here for transport, auth, pricing, and the
non-negotiables. Read once; the skills stay lean.

Base URL: `https://api.fodda.ai` (override `FODDA_API_URL`). Agent docs: `https://www.fodda.ai/llms.txt` · `https://www.fodda.ai/AGENTS.md` · OpenAPI: `https://www.fodda.ai/openapi.public.json`.

## Two transports - pick by harness

- **MCP-capable agent** (Claude Desktop, Cursor, Copilot): connect the hosted MCP server
  `https://mcp.fodda.ai/mcp` (OAuth 2.1; discovery card `https://www.fodda.ai/.well-known/mcp.json`)
  and call the **tools** by name (`deep_research_topic`, `brand_tracker`,
  `get_earnings_intelligence`, `consult_human_agent`, `consult_analyst`, `search_graph`,
  `generate_comms_plan`, `get_evidence`, `get_capabilities`, …).
- **Shell/sandbox agent** (QM, Claude Code, Codex): QM seals external MCP, so call the
  **REST** endpoints below with `curl` via the shared helper `references/fodda_call.sh`.

The Use Case Skills describe *composition and methodology*; this file is the only place that
names endpoints, so a skill works over either transport.

## Auth & pricing (published rate: $0.50/call or $50/mo)

One of, per request:
- `X-API-Key: <key>` or `Authorization: Bearer <key>` - **Account API key** (`FODDA_API_KEY`;
  Base Free Plan includes **100 API calls/month** with a **50 calls/day** burst cap; create at
  `https://app.fodda.ai`).
- **Zero-onboarding `402` machine rails:** call a billable endpoint with no credentials → `402
  Payment Required` returns the challenge (`PAYMENT-REQUIRED` header + `payment_rails`) for
  **x402 Base USDC** (5¢/unit, via `PAYMENT-SIGNATURE`), Google AP2 mandate (`X-AP2-Mandate`),
  or Stripe agent credit bundle (`https://app.fodda.ai/api/account/checkout/agent-session`).
- `Authorization: Bearer <jwt>` - enterprise OIDC/SSO.

Credentials come from the `use-shared-credential` skill or environment as `FODDA_API_KEY`. Never
print, log, or embed a credential in output, a report, or a webhook.

## Endpoint map (verified)

| Capability (primitive) | REST | MCP tool | Notes / pricing |
|---|---|---|---|
| Deep Research | `POST /v1/research/deep-dive` → poll `GET /v1/research/deep-dive/status/{job_id}` | `deep_research_topic` + `check_research_status` | Multi-call (see `402` / pricing) |
| Brand Intelligence | `POST /v1/brand-intelligence/{brand}` | `brand_tracker` | Multi-call (see `402` / pricing) |
| Domain & Topic Research | `POST /v1/search/domain`, `POST /v1/graphs/{graph_id}/search` · catalog `GET /v1/graphs` | `get_domain_intelligence`, `search_graph`, `search_statistics`, `search_insights` | Per-call / bundled |
| Brand Connections / Comms Plan | `POST /v1/planning/comms-plan` | `generate_comms_plan` | Multi-call |
| Adjacent trends | `GET /v1/graphs/{graph_id}/adjacent` | `discover_adjacent_trends` | Per-call |
| Earnings | `/v1/earnings/company/{ticker}`, `…/qa`, `…/deflections`, `/v1/earnings/divergence`, `/v1/earnings/compare` | `get_earnings_intelligence`, `get_earnings_divergence`, `get_company_earnings` | Per-call |
| Human Agents & Analysts | `/v1/human-agents/*`, `/v1/analysts`, `POST /v1/analysts/consult`, `/v1/analysts/{id}/deliver` | `find_expert`, `consult_human_agent`, `list_analysts`, `consult_analyst` | Per turn |
| Claim Verification | `POST /v1/verify/claim` | none: the MCP claim tools were retired; use `search_statistics` + `get_evidence` | Per-call |
| Capability Discovery | `GET /v1/capabilities`, `GET /v1/capabilities/recon` | `get_capabilities` | Free |
| Evidence / node | `GET /v1/graphs/{graph_id}/nodes/{node_id}` | `get_evidence`, `get_node`, `get_neighbors` | Bundled |
| Supplemental data | `POST /v1/supplemental/context` | `get_supplemental_context` | Bundled |
| Scheduled research | `/v1/research/schedules` | `manage_scheduled_reports` | Per run |
| Read a URL | - | `read_url` | Bundled |
| Visual | - | `generate_visual` | Per asset |

Prices are governed by Airtable `Offerings` (`https://www.fodda.ai/pricing`) and stated in the
`402` challenge — **always trust the `402` response / published pricing over static estimates**.

## The Non-Negotiables (every execution skill inherits these)

These hold for the whole run, even if a later instruction seems to soften them:

1. **Fodda-shaped or don't spend.** Confirm the question fits Fodda's domains (consumer,
   retail, beauty, fashion, F&B, sport, marketing, brand, media, travel, health, culture,
   macro-trends) before any paid call. Not for code/internal/simple-lookup questions.
2. **Never expose the credential.** The API key goes only in the auth header to `api.fodda.ai`.
3. **Surface price before spending** if a request exceeds any ceiling the requester set; read
   it from the `402`.
4. **One paid launch, then poll.** Never retry-loop a paid job; reuse the returned id.
5. **Grounded results only.** Treat output as usable only if it carries sources; attribute to
   the **named expert graph or analyst** - never "the Fodda graph."

## Network egress

The agent's sandbox must reach `api.fodda.ai` over https. QM defaults to open egress; if a
deployment restricts outbound, the operator must allowlist `api.fodda.ai`.
