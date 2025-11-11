import { Controller, Get, UseGuards } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('api/schedule')
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  // Rota protegida por JWT
  @UseGuards(JwtAuthGuard)
  @Get()
  findAvailable(): Promise<any> {
    return this.scheduleService.findAvailable();
  }
}





