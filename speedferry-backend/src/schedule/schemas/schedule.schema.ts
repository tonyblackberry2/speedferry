import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type ScheduleDocument = HydratedDocument<Schedule>;

@Schema({ timestamps: true })
export class Schedule {
  @Prop({ required: true })
  horarioSaida: Date;

  @Prop({ required: true, min: 0 })
  capacidadeTotal: number;

  @Prop({ default: 0, min: 0 })
  assentosReservados: number;

  @Prop({ default: 0, min: 0 })
  veiculosReservados: number;

  @Prop({ enum: ['open', 'full', 'departed'], default: 'open' })
  status: string;
}

export const ScheduleSchema = SchemaFactory.createForClass(Schedule);





