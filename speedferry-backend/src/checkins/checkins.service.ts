import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Checkin, CheckinDocument } from './schemas/checkin.schema';
import { CreateCheckinDto } from './dto/create-checkin.dto';
import { BilhetesService } from '../bilhetes/bilhetes.service';
import { FilaVirtualService } from '../fila-virtual/fila-virtual.service';
import { HorariosService } from '../horarios/horarios.service';

@Injectable()
export class CheckinsService {
  constructor(
    @InjectModel(Checkin.name)
    private readonly checkinModel: Model<CheckinDocument>,
    private readonly bilhetesService: BilhetesService,
    private readonly filaVirtualService: FilaVirtualService,
    private readonly horariosService: HorariosService,
  ) {}

  /**
   * Processa o check-in de um bilhete
   * Lógica crítica conforme especificado
   */
  async processCheckin(
    dto: CreateCheckinDto,
    operadorId: string,
  ): Promise<{
    validado: boolean;
    posicaoFila: number;
    estimativaEmbarque: Date;
    bilheteId: string;
  }> {
    // 1. Busca e Validação de Bilhete
    const bilhete = await this.bilhetesService.findOne(dto.bilheteId);

    if (!bilhete) {
      throw new NotFoundException('Bilhete não encontrado');
    }

    // Verificar status do bilhete - deve ser 'pago'
    if (bilhete.status !== 'pago') {
      if (bilhete.status === 'reservado') {
        throw new BadRequestException(
          'Bilhete ainda não foi pago. O pagamento deve ser confirmado antes do check-in.',
        );
      }
      throw new BadRequestException(
        `Não é possível fazer check-in de um bilhete com status '${bilhete.status}'`,
      );
    }

    // Verificar se já foi feito check-in
    if (bilhete.status === 'checkin') {
      throw new BadRequestException('Check-in já foi realizado para este bilhete');
    }

    // Buscar horário para validar tempo
    const horario = await this.horariosService.findOne(
      bilhete.horarioId.toString(),
    );

    // Verificar se o check-in está dentro do prazo (até 30 minutos antes da partida)
    const agora = new Date();
    const horarioPartida = new Date(horario.dataHora);
    const tempoRestante = horarioPartida.getTime() - agora.getTime();
    const minutosRestantes = tempoRestante / (1000 * 60);

    // Verificar se o horário de partida já passou
    if (minutosRestantes < 0) {
      throw new BadRequestException('O horário de partida já passou');
    }

    // Verificar se está dentro do prazo mínimo (30 minutos antes)
    // Check-in permitido até 30 minutos antes da partida (pode ser feito antes disso)
    if (minutosRestantes < 30) {
      throw new BadRequestException(
        `Check-in não permitido. Faltam apenas ${Math.round(minutosRestantes)} minutos para a partida. O check-in deve ser feito até 30 minutos antes.`,
      );
    }

    // Validação de QR Code
    if (bilhete.qrCodeData !== dto.qrCodeData) {
      throw new UnauthorizedException('QR Code inválido ou não corresponde ao bilhete');
    }

    // 2. Adicionar à Fila Virtual (calcula a posição automaticamente)
    // A estimativa será calculada baseada na posição retornada
    const filaEntry = await this.filaVirtualService.addToQueue({
      horarioId: bilhete.horarioId.toString(),
      bilheteId: bilhete._id.toString(),
      usuarioId: bilhete.usuarioId.toString(),
      rota: bilhete.rota,
      data: horarioPartida, // Usa a data/hora do horário
      // Estimativa inicial (será recalculada abaixo com a posição real)
      estimativaEmbarque: new Date(
        horarioPartida.getTime() - 30 * 60 * 1000,
      ),
    });

    // 3. Recalcular estimativa baseada na posição real na fila
    // Estimativa: tempo base (30 min antes) + tempo por pessoa na frente (2 min cada)
    const tempoBaseAntesPartida = 30; // minutos antes da partida
    const tempoPorPessoa = 2; // minutos por pessoa na frente
    const tempoEstimadoTotal =
      tempoBaseAntesPartida + (filaEntry.posicao - 1) * tempoPorPessoa;

    const estimativaEmbarqueFinal = new Date(
      horarioPartida.getTime() - tempoEstimadoTotal * 60 * 1000,
    );

    // Atualizar a estimativa na fila
    filaEntry.estimativaEmbarque = estimativaEmbarqueFinal;
    await filaEntry.save();

    // 4. Atualização de Status do Bilhete
    // Atualizar status para 'checkin'
    await this.bilhetesService.updateStatus(dto.bilheteId, 'checkin');

    // 5. Criar Registro de Check-in
    const checkin = new this.checkinModel({
      bilheteId: bilhete._id,
      usuarioId: bilhete.usuarioId,
      horarioId: bilhete.horarioId,
      terminal: dto.terminal,
      qrCodeData: dto.qrCodeData,
      validado: true,
      validadoEm: new Date(),
      validadoPor: operadorId,
      posicaoFila: filaEntry.posicao,
      estimativaEmbarque: estimativaEmbarqueFinal,
    });

    await checkin.save();

    // 6. Retorno
    return {
      validado: true,
      posicaoFila: filaEntry.posicao,
      estimativaEmbarque: estimativaEmbarqueFinal,
      bilheteId: bilhete._id.toString(),
    };
  }

  /**
   * Busca histórico de check-ins
   */
  async findCheckinsByBilhete(
    bilheteId: string,
  ): Promise<CheckinDocument | null> {
    return await this.checkinModel
      .findOne({ bilheteId })
      .populate('bilheteId')
      .populate('usuarioId')
      .populate('horarioId')
      .exec();
  }
}

