import { IsEnum, IsInt, IsPositive } from 'class-validator';
import { PropertyType } from '../enums/property-type.enum';

export class BuyPropertyDto {
  @IsEnum(PropertyType)
  type!: PropertyType;

  @IsInt()
  @IsPositive()
  propertyId!: number;
}
