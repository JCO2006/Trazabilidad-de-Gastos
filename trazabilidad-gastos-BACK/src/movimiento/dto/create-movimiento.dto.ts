import { IsDateString, IsEnum, IsNumberString, IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';
import { TipoMovimiento } from '../repositories/entities';

export class CreateMovimientoDto {
  @IsDateString()
  fechaMovimiento: string;

  @IsNumberString()
  @Matches(/^\d{1,15}(?:\.\d{1,4})?$/)
  monto: string;

  @IsEnum(TipoMovimiento)
  tipo: TipoMovimiento;

  @IsUUID()
  productoId: string;

  @IsOptional()
  @IsUUID()
  categoriaId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  descripcion?: string;
}
