#!/usr/bin/env bash
# Corre NA VPS (copiado pelo workflow). Deploy de uma tag com rollback automático.
#   ./deploy.sh deploy sha-abc1234
#   ./deploy.sh rollback
set -euo pipefail

cd "$(dirname "$0")"
COMPOSE=(docker compose -f compose.test.yaml)
CURRENT_FILE=.current-tag
PREVIOUS_FILE=.previous-tag

docker network inspect cinema-net >/dev/null 2>&1 || docker network create cinema-net

up() {
  UI_IMAGE_TAG="$1" "${COMPOSE[@]}" pull --quiet ui
  UI_IMAGE_TAG="$1" "${COMPOSE[@]}" up -d --remove-orphans --wait --wait-timeout 120
}

case "${1:-}" in
  deploy)
    NEW_TAG="${2:?uso: deploy.sh deploy <tag>}"
    OLD_TAG="$(cat "$CURRENT_FILE" 2>/dev/null || true)"
    echo "==> Deploy da UI: ${OLD_TAG:-<nenhuma>} -> $NEW_TAG"
    if up "$NEW_TAG"; then
      [ -n "$OLD_TAG" ] && [ "$OLD_TAG" != "$NEW_TAG" ] && echo "$OLD_TAG" > "$PREVIOUS_FILE"
      echo "$NEW_TAG" > "$CURRENT_FILE"
      docker image prune -f >/dev/null
      echo "==> OK: $NEW_TAG saudável"
    else
      echo "!! $NEW_TAG não ficou saudável"
      UI_IMAGE_TAG="$NEW_TAG" "${COMPOSE[@]}" logs --tail 100 ui || true
      if [ -n "$OLD_TAG" ]; then
        echo "==> Rollback para $OLD_TAG"
        up "$OLD_TAG"
      fi
      exit 1
    fi
    ;;
  rollback)
    PREV="$(cat "$PREVIOUS_FILE" 2>/dev/null || true)"
    [ -z "$PREV" ] && { echo "Sem versão anterior para rollback"; exit 1; }
    echo "==> Rollback para $PREV"
    up "$PREV"
    echo "$PREV" > "$CURRENT_FILE"
    ;;
  *)
    echo "uso: $0 deploy <tag> | rollback"; exit 2 ;;
esac
