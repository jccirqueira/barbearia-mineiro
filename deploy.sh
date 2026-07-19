#!/usr/bin/env bash
set -euo pipefail

# ──────────────────────────────────────────────────────────
#  Deploy WhatsApp Webhook - Barbearia do Mineiro
#  Uso:
#    export SUPABASE_ACCESS_TOKEN="sbp_..."
#    export SUPABASE_PROJECT_REF="akoqyslbgkkyhwqsniio"
#    export WHATSAPP_TOKEN="EAAx..."
#    export WHATSAPP_PHONE_NUMBER_ID="123456..."
#    export WHATSAPP_VERIFY_TOKEN="minhaBarbearia123"
#    bash deploy.sh
# ──────────────────────────────────────────────────────────

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; CYAN='\033[0;36m'; NC='\033[0m'
ok()  { echo -e "${GREEN}✓${NC} $1"; }
warn(){ echo -e "${YELLOW}⚠ $1${NC}"; }
err() { echo -e "${RED}✗ $1${NC}"; exit 1; }
info(){ echo -e "${CYAN}→${NC} $1"; }

# ── 1. Verificar variáveis de ambiente ───────────────────

info "Verificando variáveis de ambiente..."

: "${SUPABASE_ACCESS_TOKEN:?Defina SUPABASE_ACCESS_TOKEN}"
: "${SUPABASE_PROJECT_REF:?Defina SUPABASE_PROJECT_REF}"
: "${WHATSAPP_TOKEN:?Defina WHATSAPP_TOKEN}"
: "${WHATSAPP_PHONE_NUMBER_ID:?Defina WHATSAPP_PHONE_NUMBER_ID}"
: "${WHATSAPP_VERIFY_TOKEN:?Defina WHATSAPP_VERIFY_TOKEN}"

ok "Todas as variáveis definidas"

# ── 2. Instalar Supabase CLI ────────────────────────────

if ! command -v supabase &>/dev/null; then
  info "Instalando Supabase CLI..."
  if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    curl -fsSL https://github.com/supabase/cli/releases/latest/download/supabase_linux_amd64.deb -o /tmp/supabase.deb
    sudo dpkg -i /tmp/supabase.deb
  elif [[ "$OSTYPE" == "darwin"* ]]; then
    brew install supabase/tap/supabase
  else
    npm install -g supabase
  fi
  ok "Supabase CLI instalado: $(supabase --version)"
else
  ok "Supabase CLI: $(supabase --version)"
fi

# ── 3. Login ─────────────────────────────────────────────

info "Logando no Supabase..."
echo "$SUPABASE_ACCESS_TOKEN" | supabase login --token-stdin 2>/dev/null || supabase login
ok "Login efetuado"

# ── 4. Linkar projeto ────────────────────────────────────

info "Linkando projeto $SUPABASE_PROJECT_REF..."
supabase link --project-ref "$SUPABASE_PROJECT_REF" 2>/dev/null || \
  supabase link --project-ref "$SUPABASE_PROJECT_REF"
ok "Projeto linkado"

# ── 5. Configurar secrets ────────────────────────────────

info "Configurando secrets na Edge Function..."
supabase secrets set \
  WHATSAPP_TOKEN="$WHATSAPP_TOKEN" \
  WHATSAPP_PHONE_NUMBER_ID="$WHATSAPP_PHONE_NUMBER_ID" \
  WHATSAPP_VERIFY_TOKEN="$WHATSAPP_VERIFY_TOKEN"
ok "Secrets configurados"

# ── 6. Deploy da function ────────────────────────────────

info "Deploy da edge function whatsapp-webhook..."
supabase functions deploy whatsapp-webhook
ok "Function deployada"

# ── 7. Exibir resumo ─────────────────────────────────────

FUNC_URL="https://$SUPABASE_PROJECT_REF.supabase.co/functions/v1/whatsapp-webhook"

echo ""
echo "═══════════════════════════════════════════════════"
echo -e "  ${GREEN}Deploy concluído com sucesso!${NC}"
echo "═══════════════════════════════════════════════════"
echo ""
echo -e "  ${YELLOW}Callback URL:${NC}  $FUNC_URL"
echo -e "  ${YELLOW}Verify Token:${NC}  $WHATSAPP_VERIFY_TOKEN"
echo ""
echo -e "  ${CYAN}Próximo passo:${NC} acesse o painel da Meta Developers"
echo "  e cole a URL acima em WhatsApp > Configuration > Callback URL"
echo ""
echo "═══════════════════════════════════════════════════"
echo ""
echo -e "  ${YELLOW}⚠ Lembre-se de rodar a migration SQL:${NC}"
echo "  Abra o Supabase Dashboard > SQL Editor e execute:"
echo "  database/migrations/001_conversas_whatsapp.sql"
echo ""
