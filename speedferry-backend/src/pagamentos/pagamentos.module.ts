import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Pagamento, PagamentoSchema } from './schemas/pagamento.schema';
import { PagamentosService } from './pagamentos.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Pagamento.name, schema: PagamentoSchema },
    ]),
  ],
  providers: [PagamentosService],
  exports: [PagamentosService],
})
export class PagamentosModule {}

