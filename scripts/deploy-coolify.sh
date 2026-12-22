#!/usr/bin/env bash
# Implanta a API, o app e a página de apresentação pelo Coolify, nesta ordem, e confere cada um.
# Chamado pelo job de deploy da CI, que traz os endereços e o token no ambiente.
set -euo pipefail
coolify() { curl --silent --show-error --fail --max-time 30 -H "Authorization: Bearer $COOLIFY_TOKEN" "$@"; }

deploy() {
  local name=$1 uuid=$2 id status falhas=0
  id=$(coolify -X POST "$COOLIFY_API/deploy?uuid=$uuid" | jq -r '.deployments[0].deployment_uuid')
  echo "$name: deploy $id na fila"
  for _ in $(seq 1 90); do
    # O deploy já corre no servidor: uma queda curta da rede daqui não o interrompe.
    if ! status=$(coolify "$COOLIFY_API/deployments/$id" | jq -r '.status'); then
      falhas=$((falhas + 1))
      if [ "$falhas" -ge 6 ]; then
        echo "::error::$name: seis consultas seguidas sem resposta; confira o Coolify e rode este job de novo"
        return 1
      fi
      sleep 10
      continue
    fi
    falhas=0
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
versao=$(curl --silent --show-error --fail --max-time 10 "$PUBLIC_URL/v1/version")
echo "No ar: $versao"
# Só aviso: um commit de documentação reaproveita a imagem, e a data antiga é legítima.
montada=$(date -d "$(jq -r '.builtAt' <<< "$versao")" +%s)
if [ "$montada" -lt "$(git log -1 --format=%ct)" ]; then
  echo "::warning::A API no ar foi montada antes deste commit. Se ele muda o servidor, confira o Coolify."
fi

deploy "página de apresentação" "$LANDING_UUID"
scripts/landing-smoke.sh "$LANDING_URL"
