import { PipeTransform, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from '../entities/player.entity';

@Injectable()
export class PlayerIdExistPipe implements PipeTransform<any> {
  constructor(
    @InjectRepository(Player)
    private readonly repository: Repository<Player>,
  ) {}

  async transform(body: { id: number }): Promise<unknown> {
    const id = body.id;
    const room = await this.repository.findOne({ where: { id } });

    if (!room) {
      throw new NotFoundException(
        'Jogador não encontrado',
        `Não foi possível encontrar um jogador com esse ID: ${id}`,
      );
    }

    return body;
  }
}
