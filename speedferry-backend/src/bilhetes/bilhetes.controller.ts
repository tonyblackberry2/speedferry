import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { BilhetesService } from './bilhetes.service';
import { CreateBilheteDto } from './dto/create-bilhete.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../auth/decorators/user.decorator';

@Controller('api/bilhetes')
export class BilhetesController {
  constructor(private readonly bilhetesService: BilhetesService) {}

  /**
   * POST /api/bilhetes
   * Fazer reserva de bilhete
   * Requer autenticação JWT
   */
  @UseGuards(JwtAuthGuard)
  @Post()
  async createReservation(
    @Body() dto: CreateBilheteDto,
    @User('userId') userId: string,
  ) {
    const result = await this.bilhetesService.createReservation(dto, userId);

    return {
      id: result.bilhete._id,
      status: result.bilhete.status,
      expiraEm: result.bilhete.expiraEm,
      pagamento: result.pagamento,
    };
  }

  /**
   * GET /api/bilhetes/meus
   * Listar meus bilhetes
   * Requer autenticação JWT
   */
  @UseGuards(JwtAuthGuard)
  @Get('meus')
  async getMyBilhetes(@User('userId') userId: string) {
    return await this.bilhetesService.findMyBilhetes(userId);
  }

  /**
   * DELETE /api/bilhetes/:id
   * Cancelar bilhete
   * Requer autenticação JWT
   * Apenas permite cancelar se o bilhete pertencer ao usuário e status for 'reservado' ou 'pago'
   */
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async cancelBilhete(
    @Param('id') id: string,
    @User('userId') userId: string,
  ) {
    return await this.bilhetesService.cancelBilhete(id, userId);
  }
}

