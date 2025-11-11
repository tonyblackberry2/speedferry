import {
  IsString,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  ValidateIf,
} from 'class-validator';

export class CreateBilheteDto {
  @IsNotEmpty()
  @IsString()
  horarioId: string; // MongoDB ObjectId como string

  @IsNotEmpty()
  @IsBoolean()
  veiculo: boolean;

  @ValidateIf((o) => o.veiculo === true)
  @IsNotEmpty()
  @IsString()
  placa?: string; // Obrigatório se veiculo = true

  @IsOptional()
  @IsString()
  modelo?: string;

  @IsOptional()
  @IsString()
  cor?: string;
}

