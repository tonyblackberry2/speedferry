import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FilaVirtualDocument = FilaVirtual & Document;

@Schema({ timestamps: true, collection: 'fila_virtual' })
export class FilaVirtual {
  @Prop({ type: Types.ObjectId, ref: 'Horario', required: true })
  horarioId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Bilhete', required: true })
  bilheteId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  usuarioId: Types.ObjectId;

  @Prop({ required: true })
  rota: string; // Ex: "SLZ-ALC"

  @Prop({ required: true })
  data: Date;

  @Prop({ required: true, min: 1 })
  posicao: number; // Posição atual na fila

  @Prop({ required: true })
  estimativaEmbarque: Date;

  @Prop({
    enum: ['aguardando', 'chamado', 'embarcado'],
    default: 'aguardando',
    required: true,
  })
  status: string;
}

export const FilaVirtualSchema = SchemaFactory.createForClass(FilaVirtual);

// Índice para buscas eficientes por horarioId
FilaVirtualSchema.index({ horarioId: 1, posicao: 1 });

