import { IsEnum, IsMongoId, IsNumber, Min } from 'class-validator';

export class CreateTicketDto {
  @IsMongoId()
  scheduleId: string;

  @IsEnum(['moto', 'carro', 'van'])
  tipoVeiculo: 'moto' | 'carro' | 'van';

  @IsNumber()
  @Min(0)
  numPassageiros: number;
}





