# 📋 Módulo Fila Virtual

Módulo para gerenciar a fila virtual de embarque de bilhetes.

## 📁 Estrutura

```
fila-virtual/
├── schemas/
│   └── fila-virtual.schema.ts  # Schema Mongoose
├── fila-virtual.service.ts      # Lógica de negócio
└── fila-virtual.module.ts       # Módulo NestJS
```

## 🔑 Funcionalidades

### 1. Gerenciamento de Fila
- ✅ Adiciona bilhetes à fila
- ✅ Calcula posição automaticamente
- ✅ Busca fila por horário
- ✅ Busca posição por bilhete
- ✅ Atualiza status da fila

### 2. Cálculo de Posição
- ✅ Posição calculada automaticamente
- ✅ Baseada na ordem de check-in
- ✅ Primeiro check-in = posição 1
- ✅ Próximos = última posição + 1

## 🗄️ Schema

### Campos Principais:
- `horarioId` (ObjectId): Referência ao horário
- `bilheteId` (ObjectId): Referência ao bilhete
- `usuarioId` (ObjectId): Referência ao usuário
- `rota` (String): Rota do ferry
- `data` (Date): Data do horário
- `posicao` (Number): Posição na fila
- `estimativaEmbarque` (Date): Estimativa de embarque
- `status` (String): Status da fila ('aguardando', 'chamado', 'embarcado')

## 🔧 Métodos do Service

### addToQueue()
Adiciona um bilhete à fila e calcula a posição automaticamente.

### getQueueByHorario()
Busca a fila completa de um horário específico.

### getPositionByBilhete()
Busca a posição de um bilhete específico na fila.

### updateStatus()
Atualiza o status de um item da fila.

## 📝 Notas Importantes

1. **Índices**: O schema tem índices para buscas eficientes por horarioId e posicao
2. **Posição**: A posição é calculada automaticamente no momento da adição
3. **Status**: Status padrão é 'aguardando'
4. **Estimativa**: A estimativa de embarque é calculada no módulo Checkins

## 🔗 Dependências

- **Mongoose**: Para operações no banco de dados
- Usado por: **CheckinsModule**

