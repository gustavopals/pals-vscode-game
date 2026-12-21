#!/usr/bin/env bash
# Implanta a API, o app e a página de apresentação pelo Coolify, nesta ordem, e confere cada um.
# Chamado pelo job de deploy da CI, que traz os endereços e o token no ambiente.
set -euo pipefail
coolify() { curl --silent --show-error --fail --max-time 30 -H "Authorization: Bearer $COOLIFY_TOKEN" "$@"; }

deploy() {
  local name=$1 uuid=$2 id status
  id=$(coolify -X POST "$COOLIFY_API/deploy?uuid=$uuid" | jq -r '.deployments[0].deployment_uuid')
  echo "$name: deploy $id na fila"
  for _ in $(seq 1 90); do
    status=$(coolify "$COOLIFY_API/deployments/$id" | jq -r '.status')
    case "$status" in
      finished) echo "$name: implantado"; return 0 ;;
      failed | cancelled*) echo "::error::$name: o deploy terminou como $status"; return 1 ;;
    esac
    sleep 10
  done
  echo "::error::$name: o deploy não terminou em 15 minutos"
  return 1
}

healthy() {
  for _ in $(seq 1 30); do
    if [ "$(curl --silent --max-time 10 "$PUBLIC_URL/v1/health" | jq -r '.status + "/" + .db' 2>/dev/null)" = "ok/ok" ]; then
      return 0
    fi
    sleep 5
  done
  echo "::error::/v1/health não respondeu ok depois do deploy"
  return 1
}

deploy API "$API_UUID"
healthy
deploy app "$WEB_UUID"
healthy
pagina=$(curl --silent --show-error --fail --max-time 10 "$PUBLIC_URL/")
grep --quiet '<title>Lords of the Guild</title>' <<< "$pagina"
echo "No ar: $(curl --silent --max-time 10 "$PUBLIC_URL/v1/version")"

deploy "página de apresentação" "$LANDING_UUID"
scripts/landing-smoke.sh "$LANDING_URL"
