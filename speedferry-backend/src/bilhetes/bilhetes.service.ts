import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { createHash, randomBytes } from 'crypto';
import { Bilhete, BilheteDocument } from './schemas/bilhete.schema';
import { CreateBilheteDto } from './dto/create-bilhete.dto';
import { HorariosService } from '../horarios/horarios.service';
import { PagamentosService } from '../pagamentos/pagamentos.service';

@Injectable()
export class BilhetesService {
  constructor(
    @InjectModel(Bilhete.name)
    private readonly bilheteModel: Model<BilheteDocument>,
    private readonly horariosService: HorariosService,
    private readonly pagamentosService: PagamentosService,
  ) {}

  /**
   * Gera um QR Code Data criptograficamente seguro
   */
  private generateQrCodeData(bilheteId: string, userId: string): string {
    const timestamp = Date.now();
    const random = randomBytes(16).toString('hex');
    const payload = `${bilheteId}:${userId}:${timestamp}:${random}`;
    
    // Criptografa o payload usando SHA-256
    const hash = createHash('sha256').update(payload).digest('hex');
    
    // Retorna o hash + timestamp para validação
    return `${hash}:${timestamp}:${random}`;
  }

  /**
   * Gera um código PIX simples (em produção, usar biblioteca específica)
   */
  private generatePixCode(valor: number): string {
    // Em produção, usar biblioteca como 'pix-js' ou integração com gateway
    const randomCode = Math.random().toString(36).substring(2, 15);
    return `PIX-${valor}-${randomCode}`;
  }

  /**
   * Cria uma nova reserva de bilhete
   * Lógica passo a passo conforme especificado
   */
  async createReservation(
    dto: CreateBilheteDto,
    userId: string,
  ): Promise<{ bilhete: BilheteDocument; pagamento: any }> {
    // 1. Verificação de Horário
    const horario = await this.horariosService.findOne(dto.horarioId);
    if (!horario) {
      throw new NotFoundException('Horário não encontrado');
    }

    // 2. Verificação de Disponibilidade (verificação inicial)
    const temVagaPassageiro = horario.disponivel.passageiros > 0;
    const temVagaVeiculo = dto.veiculo
      ? horario.disponivel.veiculos > 0
      : true;

    if (!temVagaPassageiro) {
      throw new BadRequestException('Não há vagas disponíveis para passageiros');
    }

    if (dto.veiculo && !temVagaVeiculo) {
      throw new BadRequestException('Não há vagas disponíveis para veículos');
    }

    // 3. Ajuste de Horário (CRÍTICO) - Decrementa capacidade de forma atômica
    // Usa findOneAndUpdate com condições para garantir que só decrementa se houver vaga
    // Isso previne race conditions quando múltiplas requisições acontecem simultaneamente
    const capacidadeDecrementada = await this.horariosService.decrementCapacity(
      dto.horarioId,
      1, // passageiros
      dto.veiculo ? 1 : 0, // veiculos
    );

    // Se a capacidade não pôde ser decrementada (vaga foi tomada entre a verificação e o decremento)
    if (!capacidadeDecrementada) {
      throw new BadRequestException(
        'Vagas esgotadas. A capacidade foi atualizada por outra reserva.',
      );
    }

    // 4. Calcular preço
    const precoPassageiro = horario.preco.passageiro;
    const precoVeiculo = dto.veiculo ? horario.preco.veiculo : 0;
    const valorTotal = precoPassageiro + precoVeiculo;

    // 5. Criar Bilhete temporário para obter ID
    const bilheteData = {
      usuarioId: userId,
      horarioId: dto.horarioId,
      rota: horario.rota,
      data: new Date(horario.dataHora).toISOString().split('T')[0],
      horario: new Date(horario.dataHora).toTimeString().split(' ')[0],
      veiculo: dto.veiculo,
      placa: dto.placa,
      modelo: dto.modelo,
      cor: dto.cor,
      preco: valorTotal,
      status: 'reservado',
      qrCodeData: '', // Será preenchido após salvar
      expiraEm: new Date(Date.now() + 15 * 60 * 1000), // 15 minutos
    };

    const bilhete = new this.bilheteModel(bilheteData);
    await bilhete.save();

    // 6. Gerar QR Code Data
    bilhete.qrCodeData = this.generateQrCodeData(bilhete._id.toString(), userId);
    await bilhete.save();

    // 7. Criar Pagamento
    const pixCode = this.generatePixCode(valorTotal);
    const pagamento = await this.pagamentosService.createPayment(
      bilhete._id.toString(),
      valorTotal,
      'pix',
      pixCode,
    );

    // 8. Atualizar bilhete com pagamentoId
    bilhete.pagamentoId = pagamento._id;
    await bilhete.save();

    return {
      bilhete,
      pagamento: {
        id: pagamento._id,
        valor: pagamento.valor,
        status: pagamento.status,
        pixCode: pagamento.pixCode,
      },
    };
  }

  /**
   * Busca bilhetes de um usuário
   */
  async findMyBilhetes(userId: string): Promise<BilheteDocument[]> {
    return await this.bilheteModel
      .find({ usuarioId: userId })
      .populate('horarioId')
      .populate('pagamentoId')
      .sort({ createdAt: -1 })
      .exec();
  }

  /**
   * Busca um bilhete por ID
   */
  async findOne(id: string): Promise<BilheteDocument | null> {
    return await this.bilheteModel
      .findById(id)
      .populate('horarioId')
      .populate('pagamentoId')
      .exec();
  }

  /**
   * Atualiza o status de um bilhete
   */
  async updateStatus(
    id: string,
    status: 'reservado' | 'pago' | 'checkin' | 'embarcado' | 'cancelado',
  ): Promise<BilheteDocument | null> {
    return await this.bilheteModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .exec();
  }

  /**
   * Cancela um bilhete
   */
  async cancelBilhete(id: string, userId: string): Promise<BilheteDocument> {
    const bilhete = await this.bilheteModel.findById(id).exec();

    if (!bilhete) {
      throw new NotFoundException('Bilhete não encontrado');
    }

    // Verificar se pertence ao usuário
    if (bilhete.usuarioId.toString() !== userId) {
      throw new ForbiddenException('Você não tem permissão para cancelar este bilhete');
    }

    // Verificar se pode ser cancelado
    if (!['reservado', 'pago'].includes(bilhete.status)) {
      throw new BadRequestException(
        `Não é possível cancelar um bilhete com status '${bilhete.status}'`,
      );
    }

    // Atualizar status
    bilhete.status = 'cancelado';
    await bilhete.save();

    // Reverter capacidade no horário
    await this.horariosService.incrementCapacity(
      bilhete.horarioId.toString(),
      1, // passageiros
      bilhete.veiculo ? 1 : 0, // veiculos
    );

    // Cancelar pagamento se existir
    if (bilhete.pagamentoId) {
      await this.pagamentosService.updateStatus(
        bilhete.pagamentoId.toString(),
        'cancelado',
      );
    }

    return bilhete;
  }
}

