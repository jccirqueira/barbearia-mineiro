# Script de Inicializacao - Barbearia do Mineiro
Write-Host "Iniciando Sistema da Barbearia do Mineiro..." -ForegroundColor Yellow

# 1. Verificar Dependencias
if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependencias..." -ForegroundColor Cyan
    npm install
}

# 2. Instrucoes sobre Supabase
Write-Host "Nota: Para que o Backend funcione 100% (Login, Realtime):" -ForegroundColor Yellow
Write-Host "   Certifique-se de ter configurado as variaveis em .env.local"
Write-Host "   e que as Edge Functions estejam rodando (se local)."

# 3. Iniciar Frontend
Write-Host "Iniciando Servidor de Desenvolvimento..." -ForegroundColor Green
npm run dev
