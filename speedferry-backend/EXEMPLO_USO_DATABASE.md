# 📖 Exemplo de Uso do Arquivo database.ts

## Opção 1: Usar no main.ts (antes de iniciar o servidor NestJS)

```typescript
// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { connectDB } from './database';

async function bootstrap() {
  // Conecta ao MongoDB primeiro
  try {
    await connectDB();
    console.log('MongoDB conectado com sucesso!');
  } catch (error) {
    console.error('Erro ao conectar MongoDB:', error);
    process.exit(1);
  }

  // Depois inicia o servidor NestJS
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: true,
    credentials: true,
  });
  await app.listen(process.env.PORT ?? 3000);
  console.log(`🚀 Servidor rodando na porta ${process.env.PORT ?? 3000}`);
}
bootstrap();
```

## Opção 2: Usar em um serviço específico

```typescript
// src/meu-servico.service.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { connectDB, client } from './database';

@Injectable()
export class MeuServico implements OnModuleInit {
  async onModuleInit() {
    await connectDB();
  }

  async buscarDados() {
    const db = client.db('speedferry');
    const collection = db.collection('minhaColecao');
    return await collection.find({}).toArray();
  }
}
```

## Opção 3: Usar diretamente em um controller

```typescript
// src/meu-controller.controller.ts
import { Controller, Get } from '@nestjs/common';
import { client } from './database';

@Controller('api/dados')
export class MeuController {
  @Get()
  async buscarDados() {
    const db = client.db('speedferry');
    const collection = db.collection('minhaColecao');
    const dados = await collection.find({}).toArray();
    return dados;
  }
}
```

## ⚠️ Nota Importante

O projeto SpeedFerry já usa **Mongoose** através do `MongooseModule` no `app.module.ts`. 

O arquivo `database.ts` que você criou usa o **driver nativo do MongoDB**, que é uma alternativa. Você pode:

1. **Usar ambos**: Mongoose para a maioria das operações e o driver nativo para operações específicas
2. **Substituir**: Remover MongooseModule e usar apenas o driver nativo
3. **Manter separado**: Usar o driver nativo apenas para funcionalidades específicas que requerem acesso direto

## 🔧 Variáveis de Ambiente

Certifique-se de que seu arquivo `.env` contém:

```env
MONGO_URI=mongodb+srv://speedferry_user:SUA_SENHA@cluster0.lnugotk.mongodb.net/?appName=Cluster0
```

Ou use `MONGODB_URI` (o código suporta ambos).

