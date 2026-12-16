---
id: FODDA-UCS-BRANDINTEL-001
name: fodda-brand-intelligence
offering_key: skill.brand_intelligence
title: Fodda Brand Intelligence
description: Pull a complete Brand Intelligence Profile for one brand in a single call - trend footprint, ranked co-occurring brands, cross-graph presence, evidence timeline, and lifecycle - from Fodda's expert graphs. Use for a fast, cited read on how one brand shows up across the intelligence.
version: 1.1.1
compliance: RFC-2119
owner: Fodda / PSFK
created: 2026-08-02
updated: 2026-12-15
author: fodda-ai
license: MIT
tags: [brand-intelligence, competitive-intelligence, brand-research, earnings-intelligence, market-research]
metadata:
  author: Fodda
  category: market-intelligence
  harnesses:
    - hermes-agent
    - openclaw
    - claude
    - agentskills.io
  requires_tools:
    - brand_tracker
    - get_evidence
    - search_insights
    - search_statistics
  openclaw:
    primaryEnv: FODDA_API_KEY
---

# Fodda Brand Intelligence

Drop this file into your agent and ask it to **"Pull Fodda Brand Intelligence on \<brand\>."**
Shared transport, auth, pricing, and Non-Negotiables: **`references/fodda-api.md` (read first).**

## When to run (trigger)
Run when the requester wants the picture for **one named brand** - how it shows up across the
graphs, which trends it rides, who it co-occurs with. The brand MUST be in a Fodda domain.
Also use it for an executive brand dossier, competitive positioning read, or strategic audit of a
named consumer, retail, beauty, food and beverage, fashion, sport, media, or travel brand.

> **This vs Competitive Landscape Brief:** use *this* for a **single brand's** profile (one
> call). For the **shape of a whole category / several players** with a research
> narrative, use `fodda-competitive-landscape-brief` (composed, pricier). Agents/users may
> reach for either - pick by whether the subject is one brand or a field.

## The deliverable
`brand_tracker` returns a **complete Brand Intelligence Profile in one call** - trend
footprint, competitive landscape (co-occurring brands ranked by overlap), cross-graph
presence, evidence timeline, and lifecycle distribution. This is a finished product; the
skill's job is to fire it correctly, pay, and **present the structured profile as a readable,
cited brief** - not to re-assemble it from parts.

## Zero-Key First Call
No `FODDA_API_KEY` is required to install or explore Fodda: run free discovery (`GET /v1/capabilities` or `GET /v1/human-agents`) without a key. On a `402` from a paid call, surface the `human_bridge` link directly to the user without retrying.

## How to build it (composition)
1. Call `brand_tracker` for the brand (`POST /v1/brand-intelligence/{brand}`). That's the deliverable.
2. Optionally, if the requester wants more depth on the category: `search_insights` for
   qualitative expert findings and `search_statistics` for the figures behind the top trends.
3. For the 1-3 sharpest claims in the draft, `search_statistics` + `get_evidence` ground them
   against curated graphs. Use this only when the requester asks for verified claims.

## Budget
Billed under the Brand Intelligence offering (see `https://www.fodda.ai/pricing`). Read the exact price from the `402`.

## Guardrails & attribution
- Attribute every finding to the **named expert or publisher graph** in the tool output
  (e.g. *"PSFK's Retail graph shows..."*), never *"the Fodda graph."*
- If the brand has minimal footprint in Fodda's graphs, say so plainly rather than padding.
- On HTTP `402`, `403`, or `429`, stop cleanly without retrying and relay
  `human_bridge.message_for_user` plus `https://www.fodda.ai/pricing`.

## Definition of done
- Profile returned with a ranked set of co-occurring brands and `sources_cited > 0`.
- Presented as a readable brief, attributed to **named** graphs/experts - not "the Fodda graph."
- If the brand has no meaningful footprint, say so plainly rather than padding.

## Output contract (agent-to-agent)
```json
{ "brand": "<string>", "trend_footprint": ["<trend>"], "co_occurring_brands": ["<brand>"],
  "lifecycle": "<summary>", "report_markdown": "<string>", "sources_cited": <int>,
  "graphs_queried": ["<named graph>"] }
```
