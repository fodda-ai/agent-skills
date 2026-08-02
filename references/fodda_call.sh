#!/usr/bin/env bash
# fodda_call.sh - one authenticated Fodda REST call, shared by every skill.
#
#   fodda_call.sh GET  "/v1/brand-intelligence/nike"
#   fodda_call.sh POST "/v1/research/deep-dive" '{"query":"...","tier":"comprehensive"}'
#
# Auth (via use-shared-credential), preferred first:
#   FODDA_SPT      -> Authorization: Bearer <token>   (agent pay-per-call)
#   FODDA_API_KEY  -> X-API-Key: <key>
#
# Prints the JSON response to stdout. On 402 (payment required) prints the price block to
# stderr and exits 3 so the caller can surface the cost. Never echoes the credential.
set -euo pipefail

METHOD="${1:?method}"; PATH_="${2:?path}"; BODY="${3:-}"
BASE="${FODDA_API_URL:-https://api.fodda.ai}"

auth=()
if   [[ -n "${FODDA_SPT:-}" ]];     then auth=(-H "Authorization: Bearer ${FODDA_SPT}")
elif [[ -n "${FODDA_API_KEY:-}" ]]; then auth=(-H "X-API-Key: ${FODDA_API_KEY}")
else echo "error: set FODDA_SPT or FODDA_API_KEY (use-shared-credential)" >&2; exit 2; fi

args=(-sS -w '\n%{http_code}' -X "$METHOD" "${BASE}${PATH_}" "${auth[@]}")
[[ -n "$BODY" ]] && args+=(-H "Content-Type: application/json" -d "$BODY")

resp="$(curl "${args[@]}")"
code="$(tail -n1 <<<"$resp")"; json="$(sed '$d' <<<"$resp")"

case "$code" in
  200|201|202) printf '%s\n' "$json"; exit 0 ;;
  402) echo "402 Payment Required - pay per-call with an SPT (Authorization: Bearer). Price:" >&2
       jq -r '.price // .required_tokens // .' <<<"$json" >&2; exit 3 ;;
  403) echo "403 - credits/auth. Details:" >&2; jq -r '.message // .' <<<"$json" >&2; exit 3 ;;
  *)   echo "HTTP $code:" >&2; jq -r '.message // .error // .' <<<"$json" >&2; exit 1 ;;
esac

# poll_job <status_path_prefix> <job_id>  - poll a Fodda async job to a terminal state.
# e.g. poll_job "/v1/research/deep-dive/status" "$job_id"
poll_job() {
  local prefix="$1" id="$2" i st out
  for i in $(seq 1 60); do
    sleep 10
    out="$("$0" GET "${prefix}/${id}")" || return 1
    st="$(jq -r '.status // "unknown"' <<<"$out")"
    echo "  [$i] $st" >&2
    case "$st" in completed) printf '%s\n' "$out"; return 0 ;; failed) printf '%s\n' "$out" >&2; return 1 ;; esac
  done
  echo "timed out polling ${id}" >&2; return 1
}
