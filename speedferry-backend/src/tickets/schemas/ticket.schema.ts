import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TicketDocument = HydratedDocument<Ticket>;

@Schema({ timestamps: true })
export class Ticket {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Schedule', required: true })
  scheduleId: Types.ObjectId;

  @Prop({ enum: ['moto', 'carro', 'van'], required: true })
  tipoVeiculo: string;

  @Prop({ required: true, min: 0 })
  numPassageiros: number;

  @Prop({ default: 'pending' })
  statusPagamento: string;
}

export const TicketSchema = SchemaFactory.createForClass(Ticket);





