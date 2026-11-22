import { IsDateString, IsUUID } from 'class-validator';

export class QueryGastosCategoriaDto {
  @IsUUID()
  productoId: string;

  @IsDateString()
  desde: string;

  @IsDateString()
  hasta: string;
}
