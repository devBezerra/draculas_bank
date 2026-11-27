import { IsInt, Min } from 'class-validator';

export class BuildHouseDto {
  @IsInt()
  @Min(1)
  propertyId!: number;
}
