import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Player } from './entities/player.entity';
import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { CreatePlayerDto } from './dtos/create-player.dto';
import * as bcrypt from 'bcrypt';
import { EnterRoomResponse } from './interfaces/enter-room.interface';
import { AuthService } from 'src/auth/auth.service';
import { AuthenticatedUserInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { UpdateDisabledPasswordDto } from './dtos/update-disabled-password.dto';

@Injectable()
export class PlayerService {
  constructor(
    @InjectRepository(Player)
    protected readonly repository: Repository<Player>,
    protected readonly authService: AuthService,
  ) {}

  async enterRoom(
    dto: CreatePlayerDto,
  ): Promise<BaseResponse<EnterRoomResponse>> {
    const { player, message } = await this.validateCreatePlayer(dto);
    const { access_token } = await this.authService.generateToken(player);

    const playerData = this.removePasswordData(player);

    return {
      message,
      data: {
        player: playerData as Player,
        access_token,
      },
    };
  }

  async changePassword(dto: {
    id: number;
    newPassword: string;
  }): Promise<BaseResponse<EnterRoomResponse>> {
    const { id, newPassword } = dto;

    const player = await this.repository.findOne({
      where: {
        id,
      },
    });

    if (!player) {
      throw new NotFoundException('Jogador não encontrado');
    }

    player.password = await bcrypt.hash(newPassword, 10);

    const updatedPlayer = await this.repository.save(player);

    const playerData = this.removePasswordData(updatedPlayer);

    const { access_token } = await this.authService.generateToken(player);

    return {
      message: 'Senha alterada com sucesso!',
      data: { player: playerData as Player, access_token },
    };
  }

  async getMe(user: AuthenticatedUserInterface): Promise<Player> {
    const { playerId, roomId } = user;
    const player = await this.repository.findOneOrFail({
      where: { id: playerId!, roomId },
    });

    return player;
  }

  async findRoomPlayers(user: AuthenticatedUserInterface): Promise<Player[]> {
    const { roomId } = user;
    const query = this.repository
      .createQueryBuilder('player')
      .where('player.roomId = :roomId', { roomId });

    return await query.getMany();
  }

  async validatePassword(
    user: AuthenticatedUserInterface,
    password: string,
  ): Promise<void> {
    const { playerId } = user;
    const player = await this.repository
      .createQueryBuilder('player')
      .addSelect('player.password')
      .where('player.id = :playerId', { playerId })
      .getOne();

    const valid = await player?.validatePassword(password);
    if (!valid) {
      throw new BadRequestException('Senha incorreta');
    }
  }

  async updateDisabledPassword(
    user: AuthenticatedUserInterface,
    dto: UpdateDisabledPasswordDto,
  ): Promise<void> {
    if (!user.playerId || user.role !== 'PLAYER') {
      throw new ForbiddenException(
        'Apenas jogadores podem alterar essa configuração',
      );
    }

    const player = await this.repository
      .createQueryBuilder('player')
      .addSelect('player.password')
      .where('player.id = :playerId', { playerId: user.playerId })
      .andWhere('player.roomId = :roomId', { roomId: user.roomId })
      .getOne();

    if (!player) {
      throw new NotFoundException('Jogador não encontrado');
    }

    if (dto.disabledPassword) {
      if (!dto.password) {
        throw new BadRequestException('Informe sua senha');
      }

      const isPasswordValid = await bcrypt.compare(
        dto.password,
        player.password,
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Senha incorreta');
      }
    }

    player.disabledPassword = dto.disabledPassword;

    await this.repository.save(player);
  }

  async validateCreatePlayer(dto: CreatePlayerDto): Promise<{
    player: Player;
    message: string;
  }> {
    const { name, roomId, password, pawn } = dto;
    let player: Player;
    let message: string;

    const existingPlayer = await this.repository
      .createQueryBuilder('player')
      .addSelect('player.password')
      .where('player.name = :name', { name })
      .andWhere('player.roomId = :roomId', { roomId })
      .getOne();

    if (existingPlayer) {
      const isValid = await existingPlayer.validatePassword(password);

      if (!isValid) {
        throw new UnauthorizedException('Nome ou senha inválidos');
      }

      player = existingPlayer;
      message = 'Bem-vindo de volta!';
    } else {
      const otherPlayers = await this.repository.find({
        where: { roomId, pawn },
      });

      if (otherPlayers.length) {
        throw new UnauthorizedException('Já existe outro player com esse peão');
      }

      player = this.repository.create({
        name,
        roomId,
        password: await bcrypt.hash(password, 10),
        pawn,
      });

      player = await this.repository.save(player);
      message = 'Jogador criado com sucesso!';
    }

    return { player, message };
  }

  private removePasswordData(player: Player): Partial<Player> {
    const { password: _, ...playerData } = player;
    return playerData;
  }

  async lockPlayers(
    manager: EntityManager,
    playerIds: Array<number | null>,
    roomId: number,
  ): Promise<Map<number, Player>> {
    const ids = [
      ...new Set(playerIds.filter((id): id is number => id !== null)),
    ].sort((a, b) => a - b);

    const players = new Map<number, Player>();
    for (const id of ids) {
      const player = await manager
        .getRepository(Player)
        .createQueryBuilder('player')
        .innerJoin('player.room', 'room')
        .where('player.id = :id', { id })
        .andWhere('room.id = :roomId', { roomId })
        .setLock('pessimistic_write')
        .getOne();

      if (player) {
        players.set(player.id, player);
      }
    }
    return players;
  }
}
