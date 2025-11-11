# 🎫 Módulo Bilhetes

Módulo completo para gerenciamento de reservas de bilhetes de ferry boat.

## 📁 Estrutura

```
bilhetes/
├── schemas/
│   └── bilhete.schema.ts      # Schema Mongoose
├── dto/
│   └── create-bilhete.dto.ts  # DTO para criação de bilhete
├── bilhetes.service.ts         # Lógica de negócio
├── bilhetes.controller.ts      # Endpoints REST
└── bilhetes.module.ts          # Módulo NestJS
```

## 🔑 Funcionalidades Críticas

### 1. Reserva em Tempo Real
- ✅ Verificação de disponibilidade
- ✅ Decremento atômico de capacidade (previne race conditions)
- ✅ Geração de QR Code criptografado
- ✅ Criação de pagamento pendente com PIX code
- ✅ Expiração de 15 minutos

### 2. Segurança
- ✅ Autenticação JWT obrigatória
- ✅ Validação de propriedade do bilhete
- ✅ QR Code criptografado com SHA-256
- ✅ Decorator @User() para extrair userId do JWT

### 3. Lógica Atômica
- ✅ Decremento de capacidade usa `findOneAndUpdate` com condições
- ✅ Previne overbooking em requisições simultâneas
- ✅ Valida disponibilidade antes de decrementar

## 🔌 Endpoints

### 1. POST /api/bilhetes
**Criar reserva de bilhete**

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "horarioId": "507f1f77bcf86cd799439011",
  "veiculo": true,
  "placa": "ABC-1234",
  "modelo": "Fusca",
  "cor": "Azul"
}
```

**Resposta:**
```json
{
  "id": "507f1f77bcf86cd799439012",
  "status": "reservado",
  "expiraEm": "2024-12-25T10:15:00.000Z",
  "pagamento": {
    "id": "507f1f77bcf86cd799439013",
    "valor": 30000,
    "status": "pendente",
    "pixCode": "PIX-30000-abc123"
  }
}
```

### 2. GET /api/bilhetes/meus
**Listar meus bilhetes**

**Headers:**
```
Authorization: Bearer <token>
```

**Resposta:**
```json
[
  {
    "_id": "...",
    "rota": "SLZ-ALC",
    "data": "2024-12-25",
    "horario": "10:00:00",
    "status": "reservado",
    "expiraEm": "2024-12-25T10:15:00.000Z",
    "horarioId": { ... },
    "pagamentoId": { ... }
  }
]
```

### 3. DELETE /api/bilhetes/:id
**Cancelar bilhete**

**Headers:**
```
Authorization: Bearer <token>
```

**Resposta:**
```json
{
  "_id": "...",
  "status": "cancelado",
  ...
}
```

## 🔄 Fluxo de Reserva

1. **Verificação de Horário**: Busca o horário pelo ID
2. **Verificação de Disponibilidade**: Verifica se há vagas
3. **Decremento Atômico**: Decrementa capacidade de forma atômica
4. **Cálculo de Preço**: Calcula preço total (passageiro + veículo)
5. **Criação do Bilhete**: Cria bilhete com status 'reservado'
6. **Geração de QR Code**: Gera QR code criptografado
7. **Criação de Pagamento**: Cria pagamento pendente com PIX code
8. **Associação**: Associa pagamento ao bilhete

## ⚠️ Lógica Crítica

### Decremento Atômico de Capacidade

O método `decrementCapacity()` usa `findOneAndUpdate` com condições para garantir atomicidade:

```typescript
await this.horarioModel.findOneAndUpdate(
  {
    _id: id,
    'disponivel.passageiros': { $gte: passageiros },
    'disponivel.veiculos': { $gte: veiculos },
  },
  {
    $inc: {
      'disponivel.passageiros': -passageiros,
      'disponivel.veiculos': -veiculos,
    },
  },
);
```

Isso garante que:
- ✅ Só decrementa se houver capacidade suficiente
- ✅ Previne race conditions
- ✅ Operação atômica no MongoDB

### Expiração de 15 Minutos

Cada bilhete tem um campo `expiraEm` definido como:

```typescript
expiraEm: new Date(Date.now() + 15 * 60 * 1000) // 15 minutos
```

## 🔐 Decorator @User()

O decorator `@User()` extrai o `userId` do JWT:

```typescript
@User('userId') userId: string
```

Isso substitui o uso de `@Req() req: any` e `req.user.userId`.

## 📝 Notas Importantes

1. **Transações MongoDB**: Em produção, considere usar transações MongoDB para operações mais complexas
2. **Validação de Placa**: Se `veiculo = true`, `placa` é obrigatório
3. **Status do Bilhete**: Pode ser 'reservado', 'pago', 'checkin', 'embarcado', 'cancelado'
4. **Cancelamento**: Só permite cancelar bilhetes com status 'reservado' ou 'pago'
5. **Reversão de Capacidade**: Ao cancelar, a capacidade é automaticamente revertida

## 🔗 Dependências

- **HorariosModule**: Para verificar e atualizar disponibilidade
- **PagamentosModule**: Para criar pagamentos
- **AuthModule**: Para autenticação JWT

