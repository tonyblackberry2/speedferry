import {
  Controller,
  Get,
  Query,
  Param,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { HorariosService } from './horarios.service';
import { Horario } from './schemas/horario.schema';
import { GetHorariosDto } from './dto/get-horarios.dto';

@Controller('api/horarios')
// Use o ValidationPipe no nível do controller para validar os DTOs
@UsePipes(new ValidationPipe({ transform: true }))
export class HorariosController {
  constructor(private readonly horariosService: HorariosService) {}

  /**
   * GET /api/horarios?rota=SLZ-ALC&data=2025-11-15
   * Busca horários disponíveis por rota e data.
   */
  @Get()
  async getHorarios(@Query() query: GetHorariosDto): Promise<Horario[]> {
    return this.horariosService.findAll(query);
  }

  /**
   * GET /api/horarios/:id
   * Busca um horário específico pelo ID.
   */
  @Get(':id')
  async getHorarioById(@Param('id') id: string): Promise<Horario> {
    return this.horariosService.findOne(id);
  }
}

