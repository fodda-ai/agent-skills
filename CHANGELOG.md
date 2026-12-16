# Changelog

All notable changes to `fodda-ai/agent-skills` are documented in this file.

## [Unreleased] - 2026-12-15

### Changed
- **Zero-key first call, `402 human_bridge` pass-through & OpenClaw UA tagging (`references/fodda_call.sh`):**
  - Added `-A "fodda-openclaw-skill/1.0"` to every `curl` invocation so `api.fodda.ai` (`botTelemetry.ts`) attributes OpenClaw shell traffic to `OpenClaw`.
  - Removed the local `exit 2` wall when `FODDA_API_KEY` and `FODDA_PAYMENT_SIG` are unset so free discovery endpoints (`GET /v1/capabilities`, `GET /v1/human-agents`, `GET /v1/catalog.okf`) return `HTTP 200` immediately and paid endpoints hit `api.fodda.ai`'s live `HTTP 402` challenge.
  - Updated the `402)` handler to emit both `.human_bridge` and `.payment_rails` to stderr (exiting `3`) so agents surface the 1-click signup link alongside x402 Base USDC / AP2 / credit-bundle rails without retrying.
- **Removed upfront `FODDA_API_KEY` OpenClaw gating (`use-case-skills/*/SKILL.md` + `skills/` mirror):**
  - Removed `metadata.openclaw.requires.env: [FODDA_API_KEY]` (retaining `primaryEnv: FODDA_API_KEY`) and added a **Zero-Key First Call** note across `fodda-market-intelligence` (`1.0.1`), `fodda-market-signal-monitor` (`1.0.3`), `fodda-brand-intelligence` (`1.1.1`), `fodda-expert-consultation` (`1.0.3`), and `fodda-start` (`1.0.1`).
  - Re-synced the `skills/` mirror via `node scripts/sync-skills-mirror.mjs`.

### Verified
- `env -u FODDA_API_KEY -u FODDA_PAYMENT_SIG bash references/fodda_call.sh GET /v1/capabilities` → `HTTP 200` (`ok: true`, `version: "v1.2"`, exit `0`); local HTTP echo verified `User-Agent: fodda-openclaw-skill/1.0` with no `X-API-Key`.
- `env -u FODDA_API_KEY -u FODDA_PAYMENT_SIG bash references/fodda_call.sh POST /v1/search/domain '{"query":"coffee"}'` → `HTTP 402` (exit `3`), printing both `human_bridge` (`signup_url`, `claude_connector_url`, `pricing_url`) and `payment_rails` (`x402`, `ap2_mandate`, `agent_credit_bundle`).
- `node scripts/sync-skills-mirror.mjs --check` → `OK: skills/ mirrors use-case-skills/ (15 files)`.
- `node scripts/check-tool-names.mjs "/Users/piersfawkes/Documents/Fodda MCP/tools-manifest.json" .` → `OK: every tool named in the skills exists in the manifest` (54 tools, 15 files, 143 references checked).
- YAML frontmatter validation passed for all 14 skills with zero `metadata.openclaw.requires` blocks and zero forbidden pricing/token strings.
- ClawHub republished (pending security scans) under both `@fodda-ai` (`fodda-market-intelligence@1.0.1`, `fodda-market-signal-monitor@1.0.3`, `fodda-brand-intelligence@1.1.1`, `fodda-expert-consultation@1.0.3`) and `@piers-fawkes` (all 4 plus `fodda-start@1.0.1`).

## [Unreleased] - 2026-12-13

### Added
- One-line install in the README, tested from a local copy of this branch: `npx skills add fodda-ai/agent-skills --skill '*' --agent claude-code -y` and `gh skill install fodda-ai/agent-skills --all --agent claude-code`.
- `fodda-start` router skill (`use-case-skills/fodda-start/SKILL.md`). It maps each job to one of the 13 skills, connects `https://mcp.fodda.ai/mcp` first if the Fodda tools are missing, and points to `https://www.fodda.ai/pricing`. It holds no prices.
- `scripts/check-tool-names.mjs`: fails if a backticked tool name in `use-case-skills/**/SKILL.md` or `references/*.md` is not in the MCP manifest (path or URL argument). The retired names `verify_claim` and `verify_market_claim` always fail.
- `scripts/sync-skills-mirror.mjs`: writes `skills/` from `use-case-skills/`, and `--check` mode. `gh skill install` ignores symlinks and only finds `skills/*/SKILL.md`, so `skills/` is a real generated copy. `use-case-skills/` remains the source.

### Changed
- Folder names now match the frontmatter `name` in every skill. Names are unchanged (all were already published); only folders moved: `category-trend-watch` to `fodda-category-trend-watch`, `commission-expert-deliverable` to `fodda-commission-expert-deliverable`, `competitive-landscape-brief` to `fodda-competitive-landscape-brief`, `deep-research` to `fodda-deep-research`, `earnings-divergence-read` to `fodda-earnings-divergence-read`, `pitch-prep-pressure-test` to `fodda-pitch-prep` (name `fodda-pitch-prep`), `synthetic-consultant` to `fodda-synthetic-consultant`, `topic-brief` to `fodda-topic-brief`.
- Name collision resolved. `use-case-skills/brand-intelligence/` and `use-case-skills/fodda-brand-intelligence/` both declared `fodda-brand-intelligence`. They are merged into `use-case-skills/fodda-brand-intelligence/SKILL.md` (the catalog deliverable on `brand_tracker`, now version 1.1.0). Kept from the other file: named-graph attribution, the 402/403/429 stop rule, the optional category depth step, and the `metadata.openclaw` and harness fields. The two files were one job written twice, not two products, so no second name was needed.
- Tool drift. The legacy `fodda_discover`, `fodda_search`, `fodda_brand_intel`, `fodda_consult_expert` and `fodda_verify_claim` calls in `fodda-market-intelligence`, `fodda-expert-consultation`, `fodda-market-signal-monitor` and the merged brand skill now name MCP tools: `get_capabilities`, `search_graph`, `search_statistics`, `get_supplemental_context`, `brand_tracker`, `get_earnings_intelligence`, `get_earnings_divergence`, `get_validated_trends`, `find_expert`, `consult_human_agent`, `consult_analyst`, `get_evidence`. Claim checks use `search_statistics` + `get_evidence`, the brief's fallback.
- Billing keys used as tool names fixed in calls and tool mentions (no price text changed): `topic_research` to `search_graph`, `brand_intelligence` to `brand_tracker`, `adjacent_trends` to `discover_adjacent_trends`, `deep_research` to `deep_research_topic`, `earnings_divergence` to `get_earnings_divergence`.
- Call signatures checked against the zod schemas in Fodda MCP `src/toolHandlers.ts`: `brand_tracker(brand_name)`, `get_validated_trends(search, sector)`, `find_expert(query)`, `consult_human_agent`/`consult_analyst(analyst_id, query)`, `get_supplemental_context(query, brands)`.
- `fodda-topic-brief` frontmatter: the description is now quoted. An unquoted colon made it fail strict YAML, which `gh skill install` rejects.
- `references/fodda-api.md` and the README claim-verification row: `verify_claim` and `verify_market_claim` marked retired.
- README catalog: `fodda-start` listed first; every link points to the new folder paths.

### Price audit (report only; nothing changed)
Source of truth: Airtable base `Fodda` (`appXUeeWN1uD9NdCW`), table `Offerings` (`tbl93DJ627r81zKVP`, field `published_price_usd`), and table `Plan` (`tblq2T5OUyrDFCda9`). Written figures were left as found, per the brief. Line numbers are on this branch. Values are read as USD, per the field name published_price_usd.

| File:line | Written | Airtable | Status |
|---|---|---|---|
| README.md:33; fodda-deep-research/SKILL.md:89-91; fodda-topic-brief/SKILL.md:26 | ~$10-15; fast ~$10; comprehensive ~$15 | `deep_research_topic` 100; `deep_dive_fast` 55; `deep_dive_comprehensive` 100 | Mismatch |
| README.md:34; fodda-brand-intelligence/SKILL.md:47,66 | ~$10 | `brand_tracker` 30 | Mismatch |
| README.md:35; fodda-earnings-divergence-read/SKILL.md:44 | ~$7.50 | `get_earnings_divergence` 20 | Mismatch |
| README.md:36; fodda-synthetic-consultant/SKILL.md:41 | ~$2.50 per turn | `consult_analyst` 15 | Mismatch; no `human_agent_consult` row found |
| README.md:42; fodda-topic-brief/SKILL.md:24,45 | ~$7.50 | `topic_research` (search_graph) 20 | Mismatch |
| README.md:43; fodda-competitive-landscape-brief/SKILL.md:50-51 | ~$60 (deep $15 + brand x3 $30 + earnings $7.50 + adjacent $7.50) | deep 100 + brand x3 90 + earnings 20 + adjacent 15 = 225 | Mismatch |
| README.md:44; fodda-pitch-prep/SKILL.md:43 | ~$15 (topic $7.50 + adjacent $7.50) | 20 + 15 = 35 | Mismatch |
| README.md:45; fodda-category-trend-watch/SKILL.md:44 | ~$15 per run (30 calls) | 20 + 15 = 35 per run | Mismatch |
| fodda-competitive-landscape-brief/SKILL.md:27,41 | ~$10 per brand | `brand_tracker` 30 | Mismatch |
| fodda-earnings-divergence-read/SKILL.md:46 | ~$7.50 (search_graph call) | 20 | Mismatch |
| README.md:139; references/fodda-api.md:21 | 50 cents per call | `Plan` Price Per Call 0.5 | Match |
| README.md:139; references/fodda-api.md:21 | $50 per month | `Plan` monthlyPriceUSD values 99, 100, 2500, 4600, 50000; no 50 | Not found |
| README.md:141; references/fodda-api.md:29 | 5 cents per unit (x402) | `Plan` Price Per Call 0.05 (row unnamed) | Likely match; confirm |

Also flagged: several skills derive their figures as calls x $0.50. Airtable sets a value per offering, so those figures will not match. Confirm the intended rule before any edit.

### Verified
- `node scripts/check-tool-names.mjs "/Users/piersfawkes/Documents/Fodda MCP/tools-manifest.json" .` prints `OK: every tool named in the skills exists in the manifest` (54 tools, 15 files, 133 references, 39 distinct names).
- Fake-name test: a copy of the repo with `fake_made_up_tool(query=...)` and `verify_claim` added to fodda-topic-brief exits 1 and reports both at the right line.
- `node scripts/sync-skills-mirror.mjs --check` prints `OK: skills/ mirrors use-case-skills/ (15 files)`.
- Frontmatter parsed with js-yaml: 14 of 14 valid; folder equals `name` for all 14; no duplicate names.
- `npx skills add <branch path> --skill '*' --agent claude-code -y` into a clean git folder: "Found 14 skills", 14 installed.
- `gh skill install --from-local <branch path> --all --agent claude-code` into a clean git folder: 14 installed. An earlier run failed on fodda-topic-brief; that is the YAML bug fixed above.
- Post-merge GitHub-form install (2026-12-13, `main` @ `741f5fe`, clean folders):
  - `npx skills add fodda-ai/agent-skills --skill '*' --agent claude-code -y` → `Found 14 skills`, `Installed 14 skills` (`.claude/skills` count: 14).
  - `gh skill install fodda-ai/agent-skills --all --agent claude-code` → `Using ref main (741f5fee)`, installed all 14 skills (`.claude/skills` count: 14).

### Open for Piers
- Price audit resolved (2026-12-13, per Piers): Airtable `Offerings` is the source of truth; removed all dollar estimates from the skills and README catalog (now pointing to `https://www.fodda.ai/pricing` and live `402` responses); removed `$50/month` from `README.md` and `references/fodda-api.md`; kept `5¢/unit` (x402) as confirmed; `consult_human_agent` confirmed absent from Airtable `Offerings` (84 records checked; closest rows `consult_analyst`/`expert_agent`/`expert_graph_read` at `15`) — decision: align `consult_human_agent` to `consult_analyst` (`$15`).
- ClawHub republished (2026-12-13, as `@piers-fawkes`, pending security scans): `fodda-brand-intelligence@1.0.0`, `fodda-market-intelligence@1.0.0`, `fodda-start@1.0.0`, `fodda-expert-consultation@1.0.1`, `fodda-market-signal-monitor@1.0.1`.
- Website agent hand-off: `Fodda Website/public/llms.txt` (lines 112-122) still lists the old folder slugs and "10 cited-deliverable skills"; update to the 14 normalized `use-case-skills/fodda-*` paths after merge.
- App agent hand-off: `https://app.fodda.ai/skills/deep-research.md` (referenced in `fodda-deep-research/SKILL.md`) uses the old slug; confirm redirect or update route.
- QM git import: no local `agent-skills` import script found in `Fodda/functions` or `Fodda/scripts`; confirm in QM's git-import config that it targets `use-case-skills/` only and does not ingest both `use-case-skills/` and `skills/`.
- Hermes plugin (`fodda-hermes-plugin`): confirmed `plugin.yaml`, `__init__.py`, and `catalog/fodda.yaml` still expose the 5 legacy consolidated tools (`fodda_discover`, `fodda_search`, `fodda_brand_intel`, `fodda_consult_expert`, `fodda_verify_claim`); confirm with plugin owner whether legacy names are still required or if Hermes users are fully on native MCP (`https://mcp.fodda.ai/mcp`).

## [Unreleased] - 2026-12-02

### Changed
- **GitHub Actions Engineering Brief Builder (Phase 3 — QA Critic & Slack `Merge PR` / `Close PR` Buttons) (`.github/workflows/eng-brief-builder.yml`):**
  - Synced `.github/workflows/eng-brief-builder.yml` from `piers-fawkes/Fodda` (`a5600f8`, blob SHA `e40f5723b2df9ace76cba663c0318cc067e33111`).
  - Added non-blocking `Run automated QA critic on diff` step (`gemini-2.5-flash`, structured JSON `PASS` / `WARN` / `FAIL` verdict + up to 3 bullets auditing scope discipline, correctness/intent, and Fodda House Rules).
  - Upgraded the Slack thread notification to a Block Kit card displaying `🟢 QA PASS` / `🟡 QA WARN` / `🔴 QA FAIL`, agent summary, and interactive **Merge PR** (`eng_brief_merge_pr`) and **Close PR** (`eng_brief_close_pr`) buttons.
  - Preserved all Phase 2 security invariants: `persist-credentials: false`, `approved_by` gate, `.github/workflows/` tamper guard, and strict isolation of `SLACK_BOT_TOKEN` from both the Gemini CLI and QA critic steps.

### Verified
- `ruby -ryaml` YAML parse + invariant check passed (11 steps, `persist-credentials: false`, `SLACK_BOT_TOKEN` isolated).
- Pushed to `main` (`71afe21`) and confirmed via GitHub API that `.github/workflows/eng-brief-builder.yml` remains `state=active` (workflow id `436958891`, blob SHA `e40f5723b2df9ace76cba663c0318cc067e33111`).
- Checked repo Actions workflow permissions via GitHub API: `can_approve_pull_request_reviews` is currently `false` on `fodda-ai/agent-skills` (requires org-level toggle *"Allow GitHub Actions to create and approve pull requests"* in `fodda-ai` org settings).

## [Unreleased] - 2026-12-01

### Added
- **GitHub Actions Engineering Brief Planner & PR Builder (Phase 2 — Option A) (`.github/workflows/eng-brief-planner.yml`, `.github/workflows/eng-brief-builder.yml`):**
  - Added read-only planner workflow (`repository_dispatch: types: [eng-brief-plan]`, `permissions: contents: read`, `GEMINI_CLI_TRUST_WORKSPACE: 'true'`) mirroring `piers-fawkes/Fodda` that inspects the codebase and posts an implementation plan with Slack Block Kit **Approve & Open PR / Cancel** buttons in `#fodda-dev`.
  - Added human-approved PR-only builder workflow (`repository_dispatch: types: [eng-brief-build]`, `permissions: contents: write, pull-requests: write`) requiring `client_payload.approved_by`, checking out with `persist-credentials: false`, reverting any `.github/workflows/` modifications, pushing only `brief/<slug>`, opening a PR against `main`, and posting the PR link + verification summary back to `#fodda-dev`.
- **GitHub Actions Engineering Brief Reader (Phase 1 — Read-Only) (`.github/workflows/eng-brief-reader.yml`):**
  - Added strictly read-only (`permissions: contents: read`, `timeout-minutes: 10`) `repository_dispatch` (`types: [eng-brief-read]`) workflow mirroring the canonical `piers-fawkes/Fodda` workflow.
  - Runs `@google/gemini-cli` (`gemini-2.5-pro`) on Node 22 with `GEMINI_API_KEY` and `GEMINI_CLI_TRUST_WORKSPACE: 'true'` (required for headless GitHub Actions runners); keeps `SLACK_BOT_TOKEN` strictly out of the Gemini CLI step environment.
  - Posts grounded, file/line-cited answers (or a failure notice on `if: failure()`) back to the originating `#fodda-dev` Slack thread with a link to the GitHub Actions run.
  - Configured repository Actions secrets `GEMINI_API_KEY` and `SLACK_BOT_TOKEN` on `fodda-ai/agent-skills`.

### Changed
- Upgraded ClawHub categories (`research,knowledge,integrations`) and 5 pure-intent search topics across `fodda-market-signal-monitor`, `fodda-brand-intelligence`, and `fodda-expert-consultation` to match `fodda-market-intelligence` (removing redundant `fodda` topic slot).

### Verified
- Phase 1: YAML validated cleanly; live `repository_dispatch` (`eng-brief-read`) test run against `#fodda-dev` (`C0CGNNRHBRQ`, thread `1796101405.547739`) succeeded and posted a file/line-cited answer in-thread: https://github.com/fodda-ai/agent-skills/actions/runs/46580326216.
- Phase 2: Both workflows validated cleanly and confirmed `state=active` in GitHub Actions (`eng-brief-planner.yml` id `436958892`, `eng-brief-builder.yml` id `436958891`); live `eng-brief-plan` dispatch succeeded and posted the implementation plan with **Approve & Open PR / Cancel** buttons to `#fodda-dev` (`C0CGNNRHBRQ`, thread `1796101405.547739`): https://github.com/fodda-ai/agent-skills/actions/runs/46647208095.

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

### Changed
- Upgraded ClawHub categories (`research,knowledge,integrations`) and 5 pure-intent search topics across `fodda-market-signal-monitor`, `fodda-brand-intelligence`, and `fodda-expert-consultation` to match `fodda-market-intelligence` (removing redundant `fodda` topic slot).

### Verified
- **Live x402 Base USDC `402` check (`POST https://api.fodda.ai/v1/search/domain` unauthenticated):** returned HTTP `402` with canonical `PAYMENT-REQUIRED` header (`network: eip155:8453`, `scheme: exact`, `asset: 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`, `assetTransferMethod: eip3009`, `USD Coin`) alongside `human_bridge` and `payment_rails`.
- **Hygiene audit:** 0 occurrences of `/api/query`, `"tokens"`, `"via SPT"`, or bare currency figures across all new/updated files.
- **Pending local CLI runs (not installed in build shell):** `openclaw mcp doctor fodda --probe` and `clawhub skill publish ... --dry-run`.
