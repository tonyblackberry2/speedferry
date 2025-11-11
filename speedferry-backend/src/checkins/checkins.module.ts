import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Checkin, CheckinSchema } from './schemas/checkin.schema';
import { CheckinsService } from './checkins.service';
import { CheckinsController } from './checkins.controller';
import { BilhetesModule } from '../bilhetes/bilhetes.module';
import { FilaVirtualModule } from '../fila-virtual/fila-virtual.module';
import { HorariosModule } from '../horarios/horarios.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Checkin.name, schema: CheckinSchema }]),
    BilhetesModule, // Para usar BilhetesService
    FilaVirtualModule, // Para usar FilaVirtualService
    HorariosModule, // Para usar HorariosService
  ],
  controllers: [CheckinsController],
  providers: [CheckinsService],
  exports: [CheckinsService],
})
export class CheckinsModule {}

