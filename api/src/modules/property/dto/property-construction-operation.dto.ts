import { IsInt, Min } from 'class-validator';

export class PropertyConstructionOperationDto {
  @IsInt()
  @Min(1)
  propertyId!: number;
}
