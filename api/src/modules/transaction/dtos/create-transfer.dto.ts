import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { TransactionDescription } from '../enums/transaction.enum';

export class CreateTransferDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  receiverId?: number | null;

  @IsInt()
  @Min(1)
  @Max(2147483647)
  amount!: number;

  @IsEnum(TransactionDescription)
  description!: TransactionDescription;
}
