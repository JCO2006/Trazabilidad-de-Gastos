import { IsOptional, IsUUID, Matches } from 'class-validator';

export class QueryMontoDto {
  @IsOptional()
  @IsUUID()
  productoId?: string;

  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
  desde?: string;

  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
  hasta?: string;
}
