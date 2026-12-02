# Changelog

All notable changes to `fodda-ai/agent-skills` are documented in this file.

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
