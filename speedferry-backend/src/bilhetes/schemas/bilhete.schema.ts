import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BilheteDocument = Bilhete & Document;

@Schema({ timestamps: true, collection: 'bilhetes' })
export class Bilhete {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  usuarioId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Horario', required: true })
  horarioId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Pagamento', required: false })
  pagamentoId?: Types.ObjectId;

  @Prop({ required: true })
  rota: string; // Ex: "SLZ-ALC"

  @Prop({ required: true })
  data: string; // Formato: YYYY-MM-DD

  @Prop({ required: true })
  horario: string; // Horário da viagem

  @Prop({ required: true, default: false })
  veiculo: boolean; // Se está levando veículo

  @Prop({ required: false })
  placa?: string; // Se veiculo = true

  @Prop({ required: false })
  modelo?: string;

  @Prop({ required: false })
  cor?: string;

  @Prop({ required: true, min: 0 })
  preco: number; // em centavos

  @Prop({
    enum: ['reservado', 'pago', 'checkin', 'embarcado', 'cancelado'],
    default: 'reservado',
    required: true,
  })
  status: string;

  @Prop({ required: true, unique: true })
  qrCodeData: string; // Payload criptografado para QR Code

  @Prop({ required: true })
  expiraEm: Date; // Expiração em 15 minutos
}

export const BilheteSchema = SchemaFactory.createForClass(Bilhete);

