import { PipeTransform, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from '../entities/room.entity';
import { CreatePlayerDto } from 'src/modules/player/dtos/create-player.dto';

@Injectable()
export class RoomIdExistPipe implements PipeTransform<any> {
  constructor(
    @InjectRepository(Room)
    private readonly repository: Repository<Room>,
  ) {}

  async transform(body: CreatePlayerDto): Promise<CreatePlayerDto> {
    const id = body.roomId;
    const room = await this.repository.findOne({ where: { id } });

    if (!room) {
      throw new NotFoundException(
        'Sala não encontrada',
        `Não foi possível encontrar uma sala com esse ID: ${id}`,
      );
    }

    return body;
  }
}
