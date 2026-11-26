import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateDisabledPasswordDto {
  @IsBoolean()
  disabledPassword!: boolean;

  @IsOptional()
  @IsString()
  password?: string;
}
