import { IsNotEmpty, IsString } from 'class-validator';

export class CreateRoomDto {
  @IsString({ message: 'O nome da sala precisa ser um texto' })
  @IsNotEmpty({ message: 'O nome da sala precisa não pode estar vazio' })
  name!: string;

  @IsString({ message: 'A senha da sala precisa ser um texto' })
  @IsNotEmpty({ message: 'A senha da sala precisa não pode estar vazio' })
  password!: string;
}
