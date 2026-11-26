import { IsEnum, IsInt, IsOptional, Min, Max } from 'class-validator';
import { TransactionDescription } from '../enums/transaction.enum';

export class CreateChargeDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  senderId?: number | null;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  amount!: number;

  @IsEnum(TransactionDescription)
  description!: TransactionDescription;
}
