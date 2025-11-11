import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CheckinDocument = Checkin & Document;

@Schema({ timestamps: true, collection: 'checkins' })
export class Checkin {
  @Prop({ type: Types.ObjectId, ref: 'Bilhete', required: true })
  bilheteId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  usuarioId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Horario', required: true })
  horarioId: Types.ObjectId;

  @Prop({ required: true })
  terminal: string; // Ex: "Ponta da Espera"

  @Prop({ required: true })
  qrCodeData: string; // Payload criptografado recebido

  @Prop({ default: false, required: true })
  validado: boolean;

  @Prop({ required: false })
  validadoEm?: Date;

  @Prop({ type: Types.ObjectId, ref: 'User', required: false })
  validadoPor?: Types.ObjectId; // Operador que validou

  @Prop({ required: false })
  posicaoFila?: number; // Posição na fila

  @Prop({ required: false })
  estimativaEmbarque?: Date;
}

export const CheckinSchema = SchemaFactory.createForClass(Checkin);

// Índice para buscas eficientes
CheckinSchema.index({ bilheteId: 1 });
CheckinSchema.index({ usuarioId: 1 });

