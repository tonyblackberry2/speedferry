import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class GetHorariosDto {
  @IsNotEmpty()
  @IsString()
  rota: string; // Ex: SLZ-ALC

  // Valida que a string é uma data válida (formato YYYY-MM-DD é o mais seguro)
  @IsNotEmpty()
  @IsDateString()
  data: string;
}

