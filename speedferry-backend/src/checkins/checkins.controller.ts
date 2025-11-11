import {
  Controller,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CheckinsService } from './checkins.service';
import { CreateCheckinDto } from './dto/create-checkin.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../auth/decorators/user.decorator';

@Controller('api/checkin')
export class CheckinsController {
  constructor(private readonly checkinsService: CheckinsService) {}

  /**
   * POST /api/checkin
   * Processa o check-in de um bilhete
   * Requer autenticação JWT (para operadores/administradores)
   * 
   * Nota: Em produção, considerar criar um Guard específico para operadores
   */
  @UseGuards(JwtAuthGuard)
  @Post()
  async processCheckin(
    @Body() dto: CreateCheckinDto,
    @User('userId') operadorId: string,
  ) {
    const result = await this.checkinsService.processCheckin(dto, operadorId);

    return {
      success: true,
      message: 'Check-in realizado com sucesso',
      data: {
        bilheteId: result.bilheteId,
        validado: result.validado,
        posicaoFila: result.posicaoFila,
        estimativaEmbarque: result.estimativaEmbarque,
      },
    };
  }
}

