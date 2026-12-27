import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { Room } from './entities/room.entity';
import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { CreateRoomDto } from './dtos/create-room.dto';
import { AuthService } from 'src/auth/auth.service';
import { CreateRoomResponse } from './interfaces/create-room-response.interface';

@Injectable()
export class RoomService {
  constructor(
    @InjectRepository(Room)
    protected readonly repository: Repository<Room>,
    protected readonly authService: AuthService,
  ) {}

  async findAll(message = ''): Promise<BaseResponse<Room[]>> {
    const data = await this.repository
      .createQueryBuilder('room')
      .orderBy('room.created_at', 'DESC')
      .limit(10)
      .getMany();

    return {
      message,
      data,
    };
  }

  async findOne(id: number): Promise<BaseResponse<Room>> {
    const data = await this.repository.findOneOrFail({
      where: { id },
      relations: {
        players: true,
      },
    });

    return {
      message: '',
      data,
    };
  }

  async create(dto: CreateRoomDto): Promise<BaseResponse<CreateRoomResponse>> {
    const entity = this.repository.create({
      name: dto.name,
      password: await bcrypt.hash(dto.password, 10),
    });

    const data = await this.repository.save(entity);

    const { password: _, ...roomData } = data;

    const { access_token } = await this.authService.generateHostToken(data.id);

    return {
      message: 'Sala criada com sucesso',
      data: {
        room: roomData as Room,
        access_token,
      },
    };
  }
}
