import { IsInt, Min } from 'class-validator';

export class BuildHotelDto {
  @IsInt()
  @Min(1)
  propertyId!: number;
}
