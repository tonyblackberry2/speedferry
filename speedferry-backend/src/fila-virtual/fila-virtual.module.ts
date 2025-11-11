import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  FilaVirtual,
  FilaVirtualSchema,
} from './schemas/fila-virtual.schema';
import { FilaVirtualService } from './fila-virtual.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: FilaVirtual.name, schema: FilaVirtualSchema },
    ]),
  ],
  providers: [FilaVirtualService],
  exports: [FilaVirtualService],
})
export class FilaVirtualModule {}

