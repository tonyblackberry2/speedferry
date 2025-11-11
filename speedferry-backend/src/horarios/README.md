# 📅 Módulo Horários (Horarios)

Módulo completo para gerenciamento de horários de ferry boats.

## 📁 Estrutura de Arquivos

```
horarios/
├── schemas/
│   └── horario.schema.ts    # Schema Mongoose com sub-documentos
├── dto/
│   └── get-horarios.dto.ts  # DTO para validação de query params
├── horarios.service.ts      # Lógica de negócio
├── horarios.controller.ts   # Endpoints REST
└── horarios.module.ts       # Módulo NestJS
```

## 🗄️ Schema (Horario)

### Campos Principais:
- `rota` (String, obrigatório): Ex: "SLZ-ALC"
- `dataHora` (Date, obrigatório): Data e hora do horário
- `ferryBoat` (String, obrigatório): Nome do ferry (Ex: "Ferry Alcântara I")
- `capacidade` (Sub-documento, obrigatório):
  - `passageiros` (Number)
  - `veiculos` (Number)
- `disponivel` (Sub-documento, obrigatório):
  - `passageiros` (Number) - Inicialmente igual à capacidade
  - `veiculos` (Number) - Inicialmente igual à capacidade
- `preco` (Sub-documento, obrigatório):
  - `passageiro` (Number, em centavos)
  - `veiculo` (Number, em centavos)
- `status` (String, enum): "agendado" | "embarcando" | "partido" | "cancelado" (padrão: "agendado")
- `portao` (String, opcional): Ex: "Portão A1"
- `criadoEm` (Date, automático): Timestamp de criação
- `atualizadoEm` (Date, automático): Timestamp de atualização

## 🔌 Endpoints REST

### 1. Buscar Horários Disponíveis
**GET** `/api/horarios`

**Query Parameters:**
- `rota` (opcional): Filtro por rota (ex: "SLZ-ALC")
- `data` (opcional): Filtro por data no formato YYYY-MM-DD

**Exemplo de Requisição:**
```bash
# Buscar todos os horários
GET http://localhost:3000/api/horarios

# Buscar por rota
GET http://localhost:3000/api/horarios?rota=SLZ-ALC

# Buscar por data
GET http://localhost:3000/api/horarios?data=2024-12-25

# Buscar por rota e data
GET http://localhost:3000/api/horarios?rota=SLZ-ALC&data=2024-12-25
```

**Resposta:**
```json
[
  {
    "_id": "...",
    "rota": "SLZ-ALC",
    "dataHora": "2024-12-25T10:00:00.000Z",
    "ferryBoat": "Ferry Alcântara I",
    "capacidade": {
      "passageiros": 200,
      "veiculos": 50
    },
    "disponivel": {
      "passageiros": 150,
      "veiculos": 30
    },
    "preco": {
      "passageiro": 5000,
      "veiculo": 25000
    },
    "status": "agendado",
    "portao": "Portão A1",
    "criadoEm": "2024-12-20T10:00:00.000Z",
    "atualizadoEm": "2024-12-20T10:00:00.000Z"
  }
]
```

### 2. Buscar Detalhes do Horário
**GET** `/api/horarios/:id`

**Parâmetros:**
- `id` (MongoDB ObjectId): ID do horário

**Exemplo de Requisição:**
```bash
GET http://localhost:3000/api/horarios/507f1f77bcf86cd799439011
```

**Resposta:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "rota": "SLZ-ALC",
  "dataHora": "2024-12-25T10:00:00.000Z",
  "ferryBoat": "Ferry Alcântara I",
  "capacidade": {
    "passageiros": 200,
    "veiculos": 50
  },
  "disponivel": {
    "passageiros": 150,
    "veiculos": 30
  },
  "preco": {
    "passageiro": 5000,
    "veiculo": 25000
  },
  "status": "agendado",
  "portao": "Portão A1",
  "criadoEm": "2024-12-20T10:00:00.000Z",
  "atualizadoEm": "2024-12-20T10:00:00.000Z"
}
```

**Erro 404:**
```json
{
  "statusCode": 404,
  "message": "Horário com ID 507f1f77bcf86cd799439011 não encontrado"
}
```

## 🧪 Testando com PowerShell

### Buscar todos os horários:
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/horarios" -Method GET
```

### Buscar por rota:
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/horarios?rota=SLZ-ALC" -Method GET
```

### Buscar por data:
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/horarios?data=2024-12-25" -Method GET
```

### Buscar detalhes de um horário:
```powershell
$id = "507f1f77bcf86cd799439011"
Invoke-RestMethod -Uri "http://localhost:3000/api/horarios/$id" -Method GET
```

## 📝 Notas Importantes

1. **Sem Autenticação**: Os endpoints não exigem autenticação (sem Guards)
2. **Filtro de Status**: Horários com status "cancelado" são automaticamente excluídos da busca
3. **Ordenação**: Os resultados são ordenados por `dataHora` (crescente)
4. **Validação de Data**: O formato da data deve ser YYYY-MM-DD (validado pelo DTO)
5. **Sub-documentos**: Os campos `capacidade`, `disponivel` e `preco` são sub-documentos aninhados

## 🔄 Integração

O módulo está integrado no `app.module.ts` e está pronto para uso!

