import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ScheduleModule } from './schedule/schedule.module';
import { TicketsModule } from './tickets/tickets.module';
import { QueueModule } from './queue/queue.module';
import { HorariosModule } from './horarios/horarios.module';
import { PagamentosModule } from './pagamentos/pagamentos.module';
import { BilhetesModule } from './bilhetes/bilhetes.module';
import { FilaVirtualModule } from './fila-virtual/fila-virtual.module';
import { CheckinsModule } from './checkins/checkins.module';

@Module({
  imports: [
    // Config global com variáveis de ambiente
    ConfigModule.forRoot({ isGlobal: true }),
    // Conexão com MongoDB via Mongoose
    // Suporta tanto MONGO_URI quanto MONGODB_URI
    MongooseModule.forRoot(process.env.MONGO_URI ?? process.env.MONGODB_URI ?? 'SUA_URI_DO_MONGO'),
    // Módulos da aplicação
    UsersModule,
    AuthModule,
    ScheduleModule,
    TicketsModule,
    QueueModule,
    HorariosModule,
    PagamentosModule,
    BilhetesModule,
    FilaVirtualModule,
    CheckinsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
