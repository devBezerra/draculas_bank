import { IsEnum, IsInt, IsNotEmpty, IsString } from 'class-validator';
import { PawnType } from '@draculas-bank/shared';

export class CreatePlayerDto {
  @IsString({ message: 'O nome do player precisa ser um texto' })
  @IsNotEmpty({ message: 'O nome do player precisa não pode estar vazio' })
  name!: string;

  @IsString({ message: 'A senha do player precisa ser um texto' })
  @IsNotEmpty({ message: 'A senha do player precisa não pode estar vazio' })
  password!: string;

  @IsInt({ message: 'O Id da sala deve ser um inteiro' })
  @IsNotEmpty({ message: 'O Id da sala não pode estar vazio' })
  roomId!: number;

  @IsEnum(PawnType)
  pawn!: PawnType;
}
