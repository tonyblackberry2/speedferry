import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Ticket, TicketDocument } from './schemas/ticket.schema';
import { Schedule, ScheduleDocument } from '../schedule/schemas/schedule.schema';
import { CreateTicketDto } from './dto/create-ticket.dto';

@Injectable()
export class TicketsService {
  // fila simples em memória para simulação de check-in
  private filaCheckIn: string[] = [];

  constructor(
    @InjectModel(Ticket.name) private readonly ticketModel: Model<TicketDocument>,
    @InjectModel(Schedule.name) private readonly scheduleModel: Model<ScheduleDocument>,
  ) {}

  // Criar reserva considerando a capacidade do schedule
  async create(userId: string, dto: CreateTicketDto) {
    const schedule = await this.scheduleModel.findById(dto.scheduleId);
    if (!schedule) throw new NotFoundException('Horário não encontrado');

    if (schedule.veiculosReservados >= schedule.capacidadeTotal) {
      throw new BadRequestException('Capacidade esgotada para este horário');
    }

    // Cria ticket
    const ticket = await this.ticketModel.create({
      userId: new Types.ObjectId(userId),
      scheduleId: new Types.ObjectId(dto.scheduleId),
      tipoVeiculo: dto.tipoVeiculo,
      numPassageiros: dto.numPassageiros,
    });

    // Atualiza o schedule incrementando veiculosReservados
    schedule.veiculosReservados += 1;
    if (schedule.veiculosReservados >= schedule.capacidadeTotal) {
      schedule.status = 'full';
    }
    await schedule.save();

    return ticket;
  }

  async confirmPayment(ticketId: string, userId: string) {
    const ticket = await this.ticketModel.findOne({ _id: ticketId, userId });
    if (!ticket) throw new NotFoundException('Bilhete não encontrado');
    ticket.statusPagamento = 'confirmed';
    await ticket.save();
    return ticket;
  }

  async findMyTickets(userId: string) {
    return this.ticketModel
      .find({ userId })
      .sort({ createdAt: -1 })
      .lean();
  }

  // Simula check-in adicionando o bilhete à fila
  async checkIn(ticketId: string, userId: string) {
    const ticket = await this.ticketModel.findOne({ _id: ticketId, userId });
    if (!ticket) throw new NotFoundException('Bilhete não encontrado');
    const id = (ticket._id as any).toString();
    if (!this.filaCheckIn.includes(id)) {
      this.filaCheckIn.push(id);
    }
    const posicao = this.filaCheckIn.indexOf(id) + 1;
    return { ticketId: id, posicao };
  }

  // Somente leitura da fila
  getQueuePosition(ticketId: string) {
    const pos = this.filaCheckIn.indexOf(ticketId);
    return pos >= 0 ? pos + 1 : null;
  }
}





