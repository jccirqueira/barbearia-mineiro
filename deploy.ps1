# ─────────────────────────────────────────────────────
#  Deploy WhatsApp Webhook - Barbearia do Mineiro
#  Uso no PowerShell:
#    $env:SUPABASE_ACCESS_TOKEN = "..."
#    $env:SUPABASE_PROJECT_REF  = "..."
#    ... (definir todas as envs abaixo)
#    .\deploy.ps1
# ─────────────────────────────────────────────────────

$ErrorActionPreference = "Stop"

# ── 1. Verificar variáveis ──────────────────────────
$required = @(
    "SUPABASE_ACCESS_TOKEN",
    "SUPABASE_PROJECT_REF",
    "WHATSAPP_TOKEN",
    "WHATSAPP_PHONE_NUMBER_ID",
    "WHATSAPP_VERIFY_TOKEN",
    "SUPABASE_URL",
    "SUPABASE_SERVICE_ROLE_KEY"
)

foreach ($var in $required) {
    if (-not (Get-Item "env:$var" -ErrorAction SilentlyContinue)) {
        Write-Host "[ERRO] Defina a variável $var" -ForegroundColor Red
        exit 1
    }
}

Write-Host "[INFO] Todas as variáveis OK" -ForegroundColor Green

# ── 2. Instalar Supabase CLI ───────────────────────
if (-not (Get-Command supabase -ErrorAction SilentlyContinue)) {
    Write-Host "[INFO] Instalando Supabase CLI..." -ForegroundColor Green
    npm install -g supabase
}

Write-Host "[INFO] Supabase CLI: $(supabase --version)" -ForegroundColor Green

# ── 3. Login ───────────────────────────────────────
Write-Host "[INFO] Logando no Supabase..." -ForegroundColor Green
"$env:SUPABASE_ACCESS_TOKEN" | supabase login --token-stdin 2>$null
if ($LASTEXITCODE -ne 0) {
    supabase login
}

# ── 4. Linkar projeto ──────────────────────────────
Write-Host "[INFO] Linkando projeto $($env:SUPABASE_PROJECT_REF)..." -ForegroundColor Green
supabase link --project-ref $env:SUPABASE_PROJECT_REF 2>$null

# ── 5. Configurar secrets ──────────────────────────
Write-Host "[INFO] Configurando secrets..." -ForegroundColor Green
supabase secrets set `
    WHATSAPP_TOKEN="$($env:WHATSAPP_TOKEN)" `
    WHATSAPP_PHONE_NUMBER_ID="$($env:WHATSAPP_PHONE_NUMBER_ID)" `
    WHATSAPP_VERIFY_TOKEN="$($env:WHATSAPP_VERIFY_TOKEN)"

# ── 6. Deploy function ─────────────────────────────
Write-Host "[INFO] Deploy da edge function..." -ForegroundColor Green
supabase functions deploy whatsapp-webhook

# ── 7. URL final ───────────────────────────────────
$url = "https://$($env:SUPABASE_PROJECT_REF).supabase.co/functions/v1/whatsapp-webhook"
Write-Host ""
Write-Host "[OK] Deploy concluído!" -ForegroundColor Green
Write-Host "URL do webhook: $url" -ForegroundColor Yellow
Write-Host "Verify Token:   $($env:WHATSAPP_VERIFY_TOKEN)" -ForegroundColor Yellow
Write-Host ""
Write-Host "Cole a URL no painel da Meta > WhatsApp > Configuration" -ForegroundColor Cyan
