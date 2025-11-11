import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { FilaVirtual, FilaVirtualDocument } from './schemas/fila-virtual.schema';

export interface CheckinData {
  horarioId: string;
  bilheteId: string;
  usuarioId: string;
  rota: string;
  data: Date;
  estimativaEmbarque: Date;
}

@Injectable()
export class FilaVirtualService {
  constructor(
    @InjectModel(FilaVirtual.name)
    private readonly filaVirtualModel: Model<FilaVirtualDocument>,
  ) {}

  /**
   * Adiciona um bilhete à fila virtual
   * Calcula a posição baseada na ordem de check-in
   */
  async addToQueue(checkinData: CheckinData): Promise<FilaVirtualDocument> {
    // Calcula a próxima posição: máximo atual + 1
    const ultimaPosicao = await this.filaVirtualModel
      .findOne({ horarioId: checkinData.horarioId })
      .sort({ posicao: -1 })
      .select('posicao')
      .exec();

    const proximaPosicao = ultimaPosicao ? ultimaPosicao.posicao + 1 : 1;

    // Cria o registro na fila
    const filaEntry = new this.filaVirtualModel({
      horarioId: checkinData.horarioId,
      bilheteId: checkinData.bilheteId,
      usuarioId: checkinData.usuarioId,
      rota: checkinData.rota,
      data: checkinData.data,
      posicao: proximaPosicao,
      estimativaEmbarque: checkinData.estimativaEmbarque,
      status: 'aguardando',
    });

    return await filaEntry.save();
  }

  /**
   * Busca a fila de um horário específico
   */
  async getQueueByHorario(horarioId: string): Promise<FilaVirtualDocument[]> {
    return await this.filaVirtualModel
      .find({ horarioId, status: 'aguardando' })
      .sort({ posicao: 1 })
      .populate('bilheteId')
      .populate('usuarioId')
      .exec();
  }

  /**
   * Busca a posição de um bilhete na fila
   */
  async getPositionByBilhete(
    bilheteId: string,
  ): Promise<FilaVirtualDocument | null> {
    return await this.filaVirtualModel
      .findOne({ bilheteId })
      .populate('horarioId')
      .exec();
  }

  /**
   * Atualiza o status de um item da fila
   */
  async updateStatus(
    bilheteId: string,
    status: 'aguardando' | 'chamado' | 'embarcado',
  ): Promise<FilaVirtualDocument | null> {
    return await this.filaVirtualModel
      .findOneAndUpdate({ bilheteId }, { status }, { new: true })
      .exec();
  }
}

