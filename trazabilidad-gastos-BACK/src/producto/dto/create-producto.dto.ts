import { IsNotEmpty, IsNumberString, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

export class CreateProductoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  descripcion?: string;

  @IsString()
  @Length(3, 3)
  moneda: string;

  @IsNumberString()
  @Matches(/^\d{1,15}(?:\.\d{1,4})?$/)
  saldoInicial: string;

  @IsNumberString()
  @Matches(/^\d{1,3}(?:\.\d{1,6})?$/)
  tasaRendimiento: string;
}
