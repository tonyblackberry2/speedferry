import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  // Email do usuário
  @IsEmail()
  email: string;

  // Senha em texto plano recebida, será hasheada no service
  @IsString()
  @MinLength(6)
  senha: string;

  // Nome completo
  @IsString()
  @IsNotEmpty()
  nome: string;

  // Role opcional (default: 'user')
  @IsOptional()
  @IsString()
  role?: string;
}





