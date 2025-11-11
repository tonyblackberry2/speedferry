# 🧪 Guia de Testes - SpeedFerry Backend

## 📋 Pré-requisitos

1. Servidor rodando: `npm run start:dev`
2. MongoDB Atlas conectado
3. Ferramenta para testar APIs (curl, Postman, ou Insomnia)

---

## 🚀 Teste 1: Verificar se o servidor está rodando

### No navegador:
Abra: `http://localhost:3000`

**Resposta esperada:** Uma mensagem simples (ex: "Hello World")

### Via PowerShell:
```powershell
Invoke-WebRequest -Uri http://localhost:3000 -Method GET
```

---

## 👤 Teste 2: Criar um usuário

### Via PowerShell:
```powershell
$body = @{
    email = "teste@example.com"
    senha = "senha123"
    nome = "Usuário Teste"
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:3000/api/users -Method POST -Body $body -ContentType "application/json"
```

### Via curl (se tiver instalado):
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"teste@example.com\",\"senha\":\"senha123\",\"nome\":\"Usuário Teste\"}"
```

**Resposta esperada:**
```json
{
  "email": "teste@example.com",
  "nome": "Usuário Teste",
  "role": "user",
  "_id": "..."
}
```

---

## 🔐 Teste 3: Fazer Login

### Via PowerShell:
```powershell
$body = @{
    email = "teste@example.com"
    senha = "senha123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri http://localhost:3000/api/auth/login -Method POST -Body $body -ContentType "application/json"
$token = $response.access_token
Write-Host "Token: $token"
```

### Via curl:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"teste@example.com\",\"senha\":\"senha123\"}"
```

**Resposta esperada:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "email": "teste@example.com",
    "role": "user",
    "nome": "Usuário Teste"
  }
}
```

**⚠️ IMPORTANTE:** Salve o `access_token` para usar nos próximos testes!

---

## 📅 Teste 4: Listar Horários Disponíveis (Requer Autenticação)

### Via PowerShell:
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri http://localhost:3000/api/schedule -Method GET -Headers $headers
```

### Via curl:
```bash
curl -X GET http://localhost:3000/api/schedule \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

**Resposta esperada:** Lista de horários disponíveis

---

## 🎫 Teste 5: Criar um Bilhete/Reserva (Requer Autenticação)

### Via PowerShell:
```powershell
$body = @{
    scheduleId = "ID_DO_HORARIO"
    tipoVeiculo = "carro"
    numPassageiros = 2
} | ConvertTo-Json

$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri http://localhost:3000/api/tickets -Method POST -Body $body -ContentType "application/json" -Headers $headers
```

### Via curl:
```bash
curl -X POST http://localhost:3000/api/tickets \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -H "Content-Type: application/json" \
  -d "{\"scheduleId\":\"ID_DO_HORARIO\",\"tipoVeiculo\":\"carro\",\"numPassageiros\":2}"
```

---

## 🎫 Teste 6: Ver Meus Bilhetes (Requer Autenticação)

### Via PowerShell:
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri http://localhost:3000/api/tickets/me -Method GET -Headers $headers
```

### Via curl:
```bash
curl -X GET http://localhost:3000/api/tickets/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## 💳 Teste 7: Confirmar Pagamento (Requer Autenticação)

### Via PowerShell:
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri http://localhost:3000/api/tickets/TICKET_ID/confirm-payment -Method PUT -Headers $headers
```

### Via curl:
```bash
curl -X PUT http://localhost:3000/api/tickets/TICKET_ID/confirm-payment \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## ✅ Teste 8: Check-in (Requer Autenticação)

### Via PowerShell:
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri http://localhost:3000/api/tickets/TICKET_ID/check-in -Method POST -Headers $headers
```

### Via curl:
```bash
curl -X POST http://localhost:3000/api/tickets/TICKET_ID/check-in \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

---

## 🔍 Sequência Completa de Testes

Execute na ordem:

1. ✅ Verificar servidor: `http://localhost:3000`
2. ✅ Criar usuário: `POST /api/users`
3. ✅ Fazer login: `POST /api/auth/login` (salvar token)
4. ✅ Listar horários: `GET /api/schedule` (com token)
5. ✅ Criar bilhete: `POST /api/tickets` (com token)
6. ✅ Ver meus bilhetes: `GET /api/tickets/me` (com token)
7. ✅ Confirmar pagamento: `PUT /api/tickets/:id/confirm-payment` (com token)
8. ✅ Fazer check-in: `POST /api/tickets/:id/check-in` (com token)

---

## 🐛 Testando Erros

### Teste de Login com Credenciais Inválidas:
```powershell
$body = @{
    email = "teste@example.com"
    senha = "senha_errada"
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:3000/api/auth/login -Method POST -Body $body -ContentType "application/json"
```

**Resposta esperada:** Erro 401 Unauthorized

### Teste de Rota Protegida sem Token:
```powershell
Invoke-RestMethod -Uri http://localhost:3000/api/schedule -Method GET
```

**Resposta esperada:** Erro 401 Unauthorized

---

## 📝 Resumo das Rotas

| Método | Rota | Autenticação | Descrição |
|--------|------|--------------|-----------|
| GET | `/` | ❌ | Verificar servidor |
| POST | `/api/users` | ❌ | Criar usuário |
| POST | `/api/auth/login` | ❌ | Fazer login |
| GET | `/api/schedule` | ✅ | Listar horários |
| POST | `/api/tickets` | ✅ | Criar bilhete |
| GET | `/api/tickets/me` | ✅ | Meus bilhetes |
| PUT | `/api/tickets/:id/confirm-payment` | ✅ | Confirmar pagamento |
| POST | `/api/tickets/:id/check-in` | ✅ | Fazer check-in |

---

## 💡 Dica: Usar Postman ou Insomnia

Para facilitar os testes, você pode:
1. Importar as rotas no Postman/Insomnia
2. Configurar variáveis (ex: `{{baseUrl}}`, `{{token}}`)
3. Criar uma collection com todos os testes

---

## 🎯 Próximo Passo

Após testar o backend, você pode:
1. Iniciar o frontend: `cd ../speedferry-frontend && npm start`
2. Testar a integração completa entre frontend e backend

