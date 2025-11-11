import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

// Tipos aninhados para Capacidade e Preço
class Capacidade {
  @Prop({ required: true, min: 0 })
  passageiros: number;

  @Prop({ required: true, min: 0 })
  veiculos: number;
}

class Preco {
  @Prop({ required: true, min: 0 })
  passageiro: number; // em centavos

  @Prop({ required: true, min: 0 })
  veiculo: number; // em centavos
}

export type HorarioDocument = Horario & Document;

@Schema({ timestamps: true, collection: 'horarios' })
export class Horario {
  @Prop({ required: true })
  rota: string; // Ex: "SLZ-ALC" ou "ALC-SLZ"

  @Prop({ required: true, index: true })
  dataHora: Date; // Usado para agendamento e busca

  @Prop({ required: true })
  ferryBoat: string; // Ex: "Ferry Alcântara I"

  @Prop({ required: true, type: Capacidade })
  capacidade: Capacidade;

  // Disponível é o que resta. Inicialmente é igual à capacidade.
  @Prop({ required: true, type: Capacidade })
  disponivel: Capacidade;

  @Prop({ required: true, type: Preco })
  preco: Preco;

  @Prop({
    enum: ['agendado', 'embarcando', 'partido', 'cancelado'],
    default: 'agendado',
    required: true,
  })
  status: string;

  @Prop({ required: false })
  portao: string; // Ex: "Portão A1"
}

export const HorarioSchema = SchemaFactory.createForClass(Horario);

