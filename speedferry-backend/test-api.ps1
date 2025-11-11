# Script de Teste para SpeedFerry Backend
# Execute: .\test-api.ps1

$baseUrl = "http://localhost:3000"
$email = "teste@example.com"
$senha = "senha123"
$nome = "Usuário Teste"

Write-Host "🧪 Iniciando testes da API SpeedFerry..." -ForegroundColor Cyan
Write-Host ""

# Teste 1: Verificar servidor
Write-Host "1️⃣ Testando se o servidor está rodando..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri $baseUrl -Method GET -UseBasicParsing
    Write-Host "✅ Servidor está rodando!" -ForegroundColor Green
    Write-Host "   Resposta: $($response.Content)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Servidor não está respondendo!" -ForegroundColor Red
    Write-Host "   Certifique-se de que o servidor está rodando: npm run start:dev" -ForegroundColor Yellow
    exit 1
}
Write-Host ""

# Teste 2: Criar usuário
Write-Host "2️⃣ Criando usuário de teste..." -ForegroundColor Yellow
$userBody = @{
    email = $email
    senha = $senha
    nome = $nome
} | ConvertTo-Json

try {
    $userResponse = Invoke-RestMethod -Uri "$baseUrl/api/users" -Method POST -Body $userBody -ContentType "application/json"
    Write-Host "✅ Usuário criado com sucesso!" -ForegroundColor Green
    Write-Host "   Email: $($userResponse.email)" -ForegroundColor Gray
    Write-Host "   Nome: $($userResponse.nome)" -ForegroundColor Gray
} catch {
    $errorMessage = $_.ErrorDetails.Message
    if ($errorMessage -like "*duplicate*" -or $errorMessage -like "*já existe*") {
        Write-Host "⚠️ Usuário já existe, continuando..." -ForegroundColor Yellow
    } else {
        Write-Host "❌ Erro ao criar usuário: $errorMessage" -ForegroundColor Red
    }
}
Write-Host ""

# Teste 3: Fazer login
Write-Host "3️⃣ Fazendo login..." -ForegroundColor Yellow
$loginBody = @{
    email = $email
    senha = $senha
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
    $token = $loginResponse.access_token
    Write-Host "✅ Login realizado com sucesso!" -ForegroundColor Green
    Write-Host "   Token obtido: $($token.Substring(0, 20))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ Erro ao fazer login: $($_.ErrorDetails.Message)" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Teste 4: Listar horários (requer autenticação)
Write-Host "4️⃣ Listando horários disponíveis..." -ForegroundColor Yellow
$headers = @{
    Authorization = "Bearer $token"
}

try {
    $scheduleResponse = Invoke-RestMethod -Uri "$baseUrl/api/schedule" -Method GET -Headers $headers
    Write-Host "✅ Horários obtidos com sucesso!" -ForegroundColor Green
    Write-Host "   Total de horários: $($scheduleResponse.Count)" -ForegroundColor Gray
    if ($scheduleResponse.Count -gt 0) {
        Write-Host "   Primeiro horário: $($scheduleResponse[0] | ConvertTo-Json -Compress)" -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ Erro ao listar horários: $($_.ErrorDetails.Message)" -ForegroundColor Red
}
Write-Host ""

# Teste 5: Ver meus bilhetes
Write-Host "5️⃣ Verificando meus bilhetes..." -ForegroundColor Yellow
try {
    $ticketsResponse = Invoke-RestMethod -Uri "$baseUrl/api/tickets/me" -Method GET -Headers $headers
    Write-Host "✅ Bilhetes obtidos com sucesso!" -ForegroundColor Green
    Write-Host "   Total de bilhetes: $($ticketsResponse.Count)" -ForegroundColor Gray
} catch {
    Write-Host "❌ Erro ao obter bilhetes: $($_.ErrorDetails.Message)" -ForegroundColor Red
}
Write-Host ""

Write-Host "✨ Testes concluídos!" -ForegroundColor Cyan
Write-Host ""
Write-Host "📝 Próximos passos:" -ForegroundColor Yellow
Write-Host "   - Teste criar um bilhete: POST /api/tickets" -ForegroundColor Gray
Write-Host "   - Teste confirmar pagamento: PUT /api/tickets/:id/confirm-payment" -ForegroundColor Gray
Write-Host "   - Teste fazer check-in: POST /api/tickets/:id/check-in" -ForegroundColor Gray

