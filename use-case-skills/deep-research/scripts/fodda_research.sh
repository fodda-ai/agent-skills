#!/usr/bin/env bash
# fodda_research.sh - commission a Fodda Deep Research brief and print the report.
#
#   fodda_research.sh "<research question>" [fast|comprehensive]
#
# Auth (via the use-shared-credential skill), preferred first:
#   FODDA_SPT      Shared Payment Token  -> Authorization: Bearer <token>  (agent pay-per-call)
#   FODDA_API_KEY  account key           -> X-API-Key: <key>
#
# Prints the report markdown to stdout on success. Progress + errors go to stderr.
set -euo pipefail

QUERY="${1:?usage: fodda_research.sh \"<research question>\" [fast|comprehensive]}"
TIER="${2:-comprehensive}"
BASE="${FODDA_API_URL:-https://api.fodda.ai}"

case "$TIER" in fast|comprehensive) ;; *) echo "tier must be fast|comprehensive" >&2; exit 2 ;; esac

auth=()
if   [[ -n "${FODDA_SPT:-}" ]];     then auth=(-H "Authorization: Bearer ${FODDA_SPT}")
elif [[ -n "${FODDA_API_KEY:-}" ]]; then auth=(-H "X-API-Key: ${FODDA_API_KEY}")
else echo "error: set FODDA_SPT (preferred) or FODDA_API_KEY - connect Fodda via use-shared-credential" >&2; exit 2
fi

# 1) Launch --------------------------------------------------------------------
launch="$(curl -sS -X POST "${BASE}/v1/research/deep-dive" \
  "${auth[@]}" -H "Content-Type: application/json" \
  -d "$(jq -nc --arg q "$QUERY" --arg t "$TIER" '{query:$q, tier:$t}')")"

if jq -e '.error == "INSUFFICIENT_CREDITS"' >/dev/null 2>&1 <<<"$launch"; then
  echo "Fodda requires payment for this job. Pay per-call with a Shared Payment Token" >&2
  echo "(Authorization: Bearer <spt>). Details: https://fodda.ai/llms.txt" >&2
  jq -r '{required_tokens, available_tokens, spt_info}' <<<"$launch" >&2
  exit 3
fi

job="$(jq -r '.job_id // empty' <<<"$launch")"
if [[ -z "$job" ]]; then echo "launch failed:" >&2; jq . <<<"$launch" >&2; exit 1; fi
view="$(jq -r '.view_url // empty' <<<"$launch")"
echo "launched ${job} (tier=${TIER})${view:+  view: $view}" >&2

# 2) Poll to a terminal state (~10 min cap) ------------------------------------
for i in $(seq 1 60); do
  sleep 10
  status="$(curl -sS "${BASE}/v1/research/deep-dive/status/${job}" "${auth[@]}")"
  st="$(jq -r '.status // "unknown"' <<<"$status")"
  echo "  [${i}] ${st}" >&2
  case "$st" in
    completed)
      cited="$(jq -r '.sources_cited // 0' <<<"$status")"
      if [[ "$cited" -lt 1 ]]; then
        echo "completed but 0 sources cited - Fodda found no grounded evidence; treat as unusable." >&2
        exit 1
      fi
      jq -r '.report' <<<"$status"          # <- the brief, to stdout
      exit 0 ;;
    failed)
      echo "research failed:" >&2; jq -r '.error // .' <<<"$status" >&2; exit 1 ;;
  esac
done
echo "timed out waiting for ${job} - reuse the job_id to poll again, or open view_url" >&2
exit 1
