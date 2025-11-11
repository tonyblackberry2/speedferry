import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PagamentoDocument = Pagamento & Document;

@Schema({ timestamps: true, collection: 'pagamentos' })
export class Pagamento {
  @Prop({ type: Types.ObjectId, ref: 'Bilhete', required: true })
  bilheteId: Types.ObjectId;

  @Prop({ required: true, min: 0 })
  valor: number; // em centavos

  @Prop({ required: true })
  metodo: string; // Ex: "pix", "cartao", "dinheiro"

  @Prop({
    enum: ['pendente', 'pago', 'cancelado'],
    default: 'pendente',
    required: true,
  })
  status: string;

  @Prop({ required: false })
  pixCode?: string; // Código PIX gerado

  @Prop({ required: false })
  transacaoId?: string; // ID da transação do gateway de pagamento
}

export const PagamentoSchema = SchemaFactory.createForClass(Pagamento);

