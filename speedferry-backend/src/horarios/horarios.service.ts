import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Horario, HorarioDocument } from './schemas/horario.schema';
import { GetHorariosDto } from './dto/get-horarios.dto';

@Injectable()
export class HorariosService {
  constructor(
    @InjectModel(Horario.name) private horarioModel: Model<HorarioDocument>,
  ) {}

  // Implementa a lógica de busca do PRD: rota e data
  async findAll({ rota, data }: GetHorariosDto): Promise<Horario[]> {
    // 1. Converter a string data (YYYY-MM-DD) para um objeto Date
    const targetDate = new Date(data);

    // 2. Definir o intervalo de busca: 00:00:00 do dia e 23:59:59 do mesmo dia
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    // 3. Executar a consulta no MongoDB
    return this.horarioModel
      .find({
        rota,
        dataHora: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
        status: { $ne: 'cancelado' }, // Não mostra horários cancelados
      })
      .exec();
  }

  // Busca um horário pelo ID
  async findOne(id: string): Promise<Horario> {
    const horario = await this.horarioModel.findById(id).exec();
    if (!horario) {
      throw new NotFoundException(`Horário com ID ${id} não encontrado.`);
    }
    return horario;
  }

  /**
   * Decrementa a capacidade disponível de um horário de forma atômica
   * Usado quando uma reserva é criada
   * Garante que a capacidade só seja decrementada se houver disponibilidade
   */
  async decrementCapacity(
    id: string,
    passageiros: number = 1,
    veiculos: number = 0,
  ): Promise<boolean> {
    // Usa findOneAndUpdate com condições para garantir atomicidade
    const result = await this.horarioModel.findOneAndUpdate(
      {
        _id: id,
        'disponivel.passageiros': { $gte: passageiros },
        ...(veiculos > 0 && { 'disponivel.veiculos': { $gte: veiculos } }),
      },
      {
        $inc: {
          'disponivel.passageiros': -passageiros,
          'disponivel.veiculos': -veiculos,
        },
      },
      { new: true },
    );

    // Retorna true se a atualização foi bem-sucedida, false caso contrário
    return result !== null;
  }

  /**
   * Incrementa a capacidade disponível de um horário
   * Usado quando uma reserva é cancelada
   */
  async incrementCapacity(
    id: string,
    passageiros: number = 1,
    veiculos: number = 0,
  ): Promise<void> {
    await this.horarioModel.findByIdAndUpdate(id, {
      $inc: {
        'disponivel.passageiros': passageiros,
        'disponivel.veiculos': veiculos,
      },
    });
  }
}

