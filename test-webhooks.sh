#!/usr/bin/env bash
# Simula webhooks do Cartpanda contra o endpoint local.
# Uso:
#   1. npm run dev   (em outro terminal)
#   2. ./test-webhooks.sh                     -> só produto principal
#   3. ./test-webhooks.sh consistencia        -> + orderbump aula 3
#   4. ./test-webhooks.sh voz                 -> + orderbump aula 6
#   5. ./test-webhooks.sh all                 -> tudo
# Depois entra em http://localhost:3000/login com o EMAIL impresso abaixo.

set -e

URL="${WEBHOOK_URL:-http://localhost:3000/api/webhooks/cartpanda}"
EMAIL="${EMAIL:-teste@gustagoat.com}"

send() {
  local product_id="$1"
  local variant_id="$2"
  local order_id="$3"
  local title="$4"
  echo
  echo "▸ Enviando webhook: $title (product_id=$product_id, order_id=$order_id)"
  curl -sS -X POST "$URL" \
    -H "Content-Type: application/json" \
    -d "{
      \"event\": \"order.paid\",
      \"order\": {
        \"id\": $order_id,
        \"email\": \"$EMAIL\",
        \"customer_id\": 96518176,
        \"customer\": { \"id\": 96518176, \"email\": \"$EMAIL\" },
        \"line_items\": [
          { \"product_id\": $product_id, \"variant_id\": $variant_id }
        ]
      }
    }" | head -c 800
  echo
}

action="${1:-main}"

case "$action" in
  main)
    send 29554348 210052826 49243992 "Produto principal"
    ;;
  consistencia)
    send 29554348 210052826 49243992 "Produto principal"
    send 29554843 0 49243993 "Orderbump · Guía consistencia facial (desbloqueia aula 3)"
    ;;
  voz)
    send 29554348 210052826 49243992 "Produto principal"
    send 29554987 0 49243994 "Orderbump · Voces naturales (desbloqueia aula 6)"
    ;;
  all)
    send 29554348 210052826 49243992 "Produto principal"
    send 29554843 0 49243993 "Orderbump · Guía consistencia facial"
    send 29554987 0 49243994 "Orderbump · Voces naturales"
    ;;
  *)
    echo "Uso: $0 [main|consistencia|voz|all]"
    exit 1
    ;;
esac

echo
echo "✓ Pronto. Acessa http://localhost:3000/login com: $EMAIL"
