# ✅ Módulo Checkins

Módulo para processar check-ins de bilhetes e gerenciar a fila virtual de embarque.

## 📁 Estrutura

```
checkins/
├── schemas/
│   └── checkin.schema.ts      # Schema Mongoose
├── dto/
│   └── create-checkin.dto.ts  # DTO para check-in
├── checkins.service.ts         # Lógica de negócio
├── checkins.controller.ts      # Endpoints REST
└── checkins.module.ts          # Módulo NestJS
```

## 🔑 Funcionalidades

### 1. Validação de Bilhete
- ✅ Verifica se o bilhete existe
- ✅ Valida status do bilhete (deve ser 'pago')
- ✅ Verifica se já foi feito check-in
- ✅ Valida QR Code criptografado
- ✅ Verifica horário (30 minutos antes da partida)

### 2. Gerenciamento de Fila
- ✅ Adiciona bilhete à fila virtual
- ✅ Calcula posição automaticamente
- ✅ Calcula estimativa de embarque
- ✅ Atualiza status do bilhete para 'checkin'

### 3. Segurança
- ✅ Autenticação JWT obrigatória
- ✅ Validação de QR Code
- ✅ Validação de horário
- ✅ Validação de status do bilhete

## 🔌 Endpoints

### POST /api/checkin
**Processar check-in de um bilhete**

**Headers:**
```
Authorization: Bearer <token>
```

**Body:**
```json
{
  "bilheteId": "507f1f77bcf86cd799439011",
  "qrCodeData": "hash:timestamp:random",
  "terminal": "Ponta da Espera"
}
```

**Resposta:**
```json
{
  "success": true,
  "message": "Check-in realizado com sucesso",
  "data": {
    "bilheteId": "507f1f77bcf86cd799439011",
    "validado": true,
    "posicaoFila": 1,
    "estimativaEmbarque": "2024-12-25T09:30:00.000Z"
  }
}
```

## 🔄 Fluxo de Check-in

1. **Validação de Bilhete**: Busca e valida o bilhete
2. **Validação de Status**: Verifica se status é 'pago'
3. **Validação de Horário**: Verifica se está dentro do prazo (30 min antes)
4. **Validação de QR Code**: Compara QR code recebido com o salvo
5. **Adição à Fila**: Adiciona à fila virtual e calcula posição
6. **Cálculo de Estimativa**: Calcula estimativa de embarque baseada na posição
7. **Atualização de Status**: Atualiza status do bilhete para 'checkin'
8. **Registro de Check-in**: Cria registro de check-in

## ⚠️ Regras de Negócio

### Validações
- **Status do Bilhete**: Deve ser 'pago' (não 'reservado')
- **Check-in Duplicado**: Não permite check-in se já foi realizado
- **Horário**: Check-in permitido até 30 minutos antes da partida
- **QR Code**: Deve corresponder ao QR code do bilhete

### Cálculo de Posição
- Posição é calculada automaticamente baseada na ordem de check-in
- Primeiro check-in = posição 1
- Próximos check-ins = última posição + 1

### Estimativa de Embarque
- Tempo base: 30 minutos antes da partida
- Tempo por pessoa: 2 minutos
- Fórmula: `30 min + (posição - 1) * 2 min`

## 🔗 Dependências

- **BilhetesModule**: Para buscar e atualizar bilhetes
- **FilaVirtualModule**: Para gerenciar a fila
- **HorariosModule**: Para validar horários
- **AuthModule**: Para autenticação JWT

## 📝 Notas Importantes

1. **Operadores**: O endpoint requer autenticação JWT (operadores/administradores)
2. **QR Code**: O QR code é validado comparando strings (em produção, usar criptografia adequada)
3. **Estimativa**: A estimativa é recalculada após adicionar à fila para garantir precisão
4. **Status**: O status do bilhete é atualizado para 'checkin' após validação bem-sucedida

