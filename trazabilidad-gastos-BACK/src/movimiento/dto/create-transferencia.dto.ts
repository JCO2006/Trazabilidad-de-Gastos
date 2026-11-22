import { IsDateString, IsNumberString, IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';

export class CreateTransferenciaDto {
  @IsUUID()
  productoOrigenId: string;

  @IsUUID()
  productoDestinoId: string;

  @IsDateString()
  fechaMovimiento: string;

  @IsNumberString()
  @Matches(/^\d{1,15}(?:\.\d{1,4})?$/)
  monto: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string;
}
