import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Bilhete, BilheteSchema } from './schemas/bilhete.schema';
import { BilhetesService } from './bilhetes.service';
import { BilhetesController } from './bilhetes.controller';
import { HorariosModule } from '../horarios/horarios.module';
import { PagamentosModule } from '../pagamentos/pagamentos.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Bilhete.name, schema: BilheteSchema }]),
    HorariosModule, // Importa para usar HorariosService
    PagamentosModule, // Importa para usar PagamentosService
  ],
  controllers: [BilhetesController],
  providers: [BilhetesService],
  exports: [BilhetesService],
})
export class BilhetesModule {}

