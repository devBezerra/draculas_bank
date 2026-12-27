import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import { DataSource, FindOptionsWhere, Repository } from 'typeorm';

import { Player } from '../player/entities/player.entity';

import { CreateTransferDto } from './dtos/create-transfer.dto';

import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { Transaction } from './entities/transaction.entity';
import { TransactionStatus, TransactionType } from '@draculas-bank/shared';
import { AuthenticatedUserInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { IBaseReturnPaginatedRoute } from 'src/shared/interfaces/base-paginated-response.interface';
import { executeMovement } from 'src/shared/helpers/execute-moviment.helper';
import { PlayerService } from '../player/player.service';

@Injectable()
export class TransferService {
  constructor(
    @InjectRepository(Transaction)
    protected readonly repository: Repository<Transaction>,

    @InjectRepository(Player)
    protected readonly playerRepository: Repository<Player>,

    private readonly dataSource: DataSource,
    private readonly playerService: PlayerService,
  ) {}

  async createTransfer(
    user: AuthenticatedUserInterface,
    dto: CreateTransferDto,
  ): Promise<BaseResponse<Transaction>> {
    return this.dataSource.transaction(async (manager) => {
      const { playerId, roomId, role } = user;
      const receiverId = dto.receiverId ?? null;

      if (role === 'HOST' && receiverId === null) {
        throw new BadRequestException(
          'O banco precisa informar um jogador destinatário',
        );
      }

      if (role === 'PLAYER' && receiverId === playerId) {
        throw new BadRequestException(
          'Não é possível transferir dinheiro para si mesmo',
        );
      }

      const senderId = role === 'PLAYER' ? playerId : null;

      const players = await this.playerService.lockPlayers(
        manager,
        [senderId, receiverId],
        roomId,
      );

      const sender = senderId !== null ? (players.get(senderId) ?? null) : null;

      const receiver =
        receiverId !== null ? (players.get(receiverId) ?? null) : null;

      if (senderId !== null && !sender) {
        throw new NotFoundException('Jogador remetente não encontrado');
      }

      if (receiverId !== null && !receiver) {
        throw new NotFoundException('Jogador destinatário não encontrado');
      }

      const transactionRepository = manager.getRepository(Transaction);

      const transaction = transactionRepository.create({
        type: TransactionType.TRANSFER,
        status: TransactionStatus.PENDING,
        amount: dto.amount,
        description: dto.description,
        sender,
        receiver,
        createdBy: role === 'PLAYER' ? sender : null,
        room: { id: roomId },
      });

      await transactionRepository.save(transaction);

      await executeMovement(manager, dto.amount, sender, receiver);

      transaction.status = TransactionStatus.COMPLETED;
      transaction.completedAt = new Date();

      await transactionRepository.save(transaction);

      return {
        message: 'Transferência realizada com sucesso!',
        data: transaction,
      };
    });
  }

  async findPlayerHistory(
    user: AuthenticatedUserInterface,
    page = 1,
    limit = 10,
    filter: 'TRANSFER' | 'CHARGE' | null,
  ): Promise<BaseResponse<Transaction[]> & IBaseReturnPaginatedRoute> {
    const playerId = user.playerId!;

    const player = await this.playerRepository.findOne({
      where: {
        id: playerId,
        room: { id: user.roomId },
      },
    });

    if (!player) {
      throw new ForbiddenException('Você não pertence a esta sala');
    }

    let where: FindOptionsWhere<Transaction>[] = [
      {
        room: { id: user.roomId },
        sender: { id: playerId },
      },
      {
        room: { id: user.roomId },
        receiver: { id: playerId },
      },
    ];

    if (filter === 'TRANSFER') {
      where = [
        {
          room: { id: user.roomId },
          createdById: playerId,
          type: TransactionType.TRANSFER,
        },
      ];
    }

    if (filter === 'CHARGE') {
      where = [
        {
          room: { id: user.roomId },
          createdById: playerId,
          type: TransactionType.CHARGE,
        },
      ];
    }

    const [data, totalItems] = await this.repository.findAndCount({
      where,
      relations: {
        sender: true,
        receiver: true,
        createdBy: true,
        approvedBy: true,
      },
      order: {
        completedAt: 'DESC',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      message: '',
      data,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
    };
  }

  async findRoomHistory(
    user: AuthenticatedUserInterface,
    page = 1,
    limit = 10,
  ): Promise<BaseResponse<Transaction[]> & IBaseReturnPaginatedRoute> {
    const player = await this.playerRepository.findOne({
      where: {
        id: user.playerId!,
        room: { id: user.roomId },
      },
    });

    if (!player) {
      throw new ForbiddenException('Você não pertence a esta sala');
    }

    const [data, totalItems] = await this.repository.findAndCount({
      where: {
        room: { id: user.roomId },
      },
      relations: {
        sender: true,
        receiver: true,
        createdBy: true,
        approvedBy: true,
      },
      order: {
        createdAt: 'DESC',
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      message: '',
      data,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
    };
  }
}
