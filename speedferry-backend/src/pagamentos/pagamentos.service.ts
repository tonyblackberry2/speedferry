import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Pagamento, PagamentoDocument } from './schemas/pagamento.schema';

@Injectable()
export class PagamentosService {
  constructor(
    @InjectModel(Pagamento.name)
    private readonly pagamentoModel: Model<PagamentoDocument>,
  ) {}

  /**
   * Cria um novo registro de pagamento com status 'pendente'
   * @param bilheteId - ID do bilhete associado
   * @param valor - Valor em centavos
   * @param metodo - Método de pagamento
   * @param pixCode - Código PIX (opcional)
   * @returns Pagamento criado
   */
  async createPayment(
    bilheteId: string,
    valor: number,
    metodo: string = 'pix',
    pixCode?: string,
  ): Promise<PagamentoDocument> {
    const pagamento = new this.pagamentoModel({
      bilheteId,
      valor,
      metodo,
      status: 'pendente',
      pixCode,
    });

    return await pagamento.save();
  }

  /**
   * Busca um pagamento por ID
   */
  async findOne(id: string): Promise<PagamentoDocument | null> {
    return await this.pagamentoModel.findById(id).exec();
  }

  /**
   * Atualiza o status de um pagamento
   */
  async updateStatus(
    id: string,
    status: 'pendente' | 'pago' | 'cancelado',
    transacaoId?: string,
  ): Promise<PagamentoDocument | null> {
    return await this.pagamentoModel
      .findByIdAndUpdate(id, { status, transacaoId }, { new: true })
      .exec();
  }
}

