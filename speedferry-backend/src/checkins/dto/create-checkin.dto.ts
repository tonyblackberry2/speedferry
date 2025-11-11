import { IsString, IsNotEmpty } from 'class-validator';

export class CreateCheckinDto {
  @IsNotEmpty()
  @IsString()
  bilheteId: string; // MongoDB ObjectId

  @IsNotEmpty()
  @IsString()
  qrCodeData: string; // Payload do QR Code

  @IsNotEmpty()
  @IsString()
  terminal: string; // Ex: "Ponta da Espera"
}

