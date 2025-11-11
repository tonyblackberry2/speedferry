import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Horario, HorarioSchema } from './schemas/horario.schema';
import { HorariosService } from './horarios.service';
import { HorariosController } from './horarios.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Horario.name, schema: HorarioSchema }]),
  ],
  controllers: [HorariosController],
  providers: [HorariosService],
  exports: [HorariosService],
})
export class HorariosModule {}

