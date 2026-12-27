import { IsEnum, IsInt, Min } from 'class-validator';
import { PropertyType } from '@draculas-bank/shared';

export class CreateAuctionChargeDto {
  @IsInt()
  @Min(1)
  playerId!: number;

  @IsInt()
  @Min(1)
  propertyId!: number;

  @IsEnum(PropertyType)
  type!: PropertyType;

  @IsInt()
  @Min(1)
  amount!: number;
}
