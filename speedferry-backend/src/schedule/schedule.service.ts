import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Schedule, ScheduleDocument } from './schemas/schedule.schema';

@Injectable()
export class ScheduleService {
  constructor(
    @InjectModel(Schedule.name)
    private readonly scheduleModel: Model<ScheduleDocument>,
  ) {}

  // Busca horários disponíveis, calculando capacidade restante
  async findAvailable(): Promise<any[]> {
    const now = new Date();
    const results = await this.scheduleModel
      .find({ horarioSaida: { $gte: now } })
      .sort({ horarioSaida: 1 })
      .lean();
    return results.map((s) => ({
      ...s,
      capacidadeRestante: Math.max(0, s.capacidadeTotal - s.veiculosReservados),
      status: s.status,
    }));
  }
}





