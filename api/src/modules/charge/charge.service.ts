import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AuthenticatedUserInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { CreateChargeDto } from './dtos/create-charge.dto';
import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { Transaction } from '../transfer/entities/transaction.entity';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { PlayerService } from '../player/player.service';
import {
  PropertyType,
  TransactionDescription,
  TransactionStatus,
  TransactionType,
} from '@draculas-bank/shared';
import { executeMovement } from 'src/shared/helpers/execute-moviment.helper';
import { validateBalance } from 'src/shared/helpers/validate-balance.helper';
import { PropertyService } from '../property/property.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Player } from '../player/entities/player.entity';
import { CreateAuctionChargeDto } from './dtos/create-auction-charge.dto';
import { Lot } from '../property/entities/lot.entity';
import { Company } from '../property/entities/company.entity';
import { SubwayStation } from '../property/entities/subway-station.entity';
import { Property } from '../property/entities/property.entity';

@Injectable()
export class ChargeService {
  constructor(
    @InjectRepository(Transaction)
    protected readonly repository: Repository<Transaction>,

    @InjectRepository(Player)
    protected readonly playerRepository: Repository<Player>,

    private readonly dataSource: DataSource,
    private readonly playerService: PlayerService,
    private readonly propertyService: PropertyService,
  ) {}

  async createCharge(
    user: AuthenticatedUserInterface,
    dto: CreateChargeDto,
  ): Promise<BaseResponse<Transaction>> {
    return this.dataSource.transaction(async (manager) => {
      const senderId = dto.senderId ?? null;
      const receiverId = user.playerId;

      if (senderId === receiverId) {
        throw new BadRequestException('Não é possível cobrar a si mesmo');
      }

      const players = await this.playerService.lockPlayers(
        manager,
        [senderId, receiverId],
        user.roomId,
      );

      const sender = senderId ? players.get(senderId) : null;

      const receiver =
        receiverId !== null ? (players.get(receiverId) ?? null) : null;

      if (senderId && !sender) {
        throw new NotFoundException('Pagador não encontrado nesta sala');
      }

      if (!receiver) {
        throw new NotFoundException('Jogador não encontrado nesta sala');
      }

      const transactionRepository = manager.getRepository(Transaction);

      const transaction = transactionRepository.create({
        type: TransactionType.CHARGE,
        status: TransactionStatus.PENDING,
        amount: dto.amount,
        description: dto.description,
        sender,
        receiver,
        createdBy: receiver,
        room: { id: user.roomId },
      });

      await transactionRepository.save(transaction);

      if (!sender) {
        await executeMovement(manager, dto.amount, null, receiver);

        transaction.status = TransactionStatus.COMPLETED;
        transaction.completedAt = new Date();

        await transactionRepository.save(transaction);

        return {
          message: 'Valor recebido do banco com sucesso!',
          data: transaction,
        };
      }

      return {
        message: 'Cobrança criada e aguardando aprovação!',
        data: transaction,
      };
    });
  }

  async approveCharge(
    transactionId: number,
    user: AuthenticatedUserInterface,
  ): Promise<BaseResponse<Transaction>> {
    return this.dataSource.transaction(async (manager) => {
      const transaction = await this.lockTransaction(manager, transactionId);

      this.validatePendingCharge(transaction);

      if (!transaction.sender) {
        throw new BadRequestException('Cobrança inválida para aprovação');
      }

      if (transaction.sender.id !== user.playerId) {
        throw new ForbiddenException('Você não pode aprovar esta cobrança');
      }

      const isAuction =
        transaction.auctionPropertyType != null &&
        transaction.auctionPropertyId != null;

      const playerIds = [
        transaction.sender.id,
        ...(transaction.receiver ? [transaction.receiver.id] : []),
      ];

      const players = await this.playerService.lockPlayers(
        manager,
        playerIds,
        transaction.room.id,
      );

      const sender = players.get(transaction.sender.id);
      const receiver = transaction.receiver
        ? players.get(transaction.receiver.id)
        : null;

      if (!sender) {
        throw new NotFoundException('Jogador não encontrado na sala');
      }

      validateBalance(sender, transaction.amount);

      if (isAuction) {
        await executeMovement(manager, transaction.amount, sender, null);

        await this.propertyService.assignAuctionProperty(
          manager,
          transaction,
          sender,
        );
      } else {
        if (!receiver) {
          throw new BadRequestException('Cobrança inválida para aprovação');
        }

        await executeMovement(manager, transaction.amount, sender, receiver);
      }

      transaction.status = TransactionStatus.COMPLETED;
      transaction.approvedBy = sender;
      transaction.completedAt = new Date();

      await manager.getRepository(Transaction).save(transaction);

      return {
        message: isAuction
          ? 'Leilão pago e propriedade adquirida com sucesso!'
          : 'Cobrança aprovada e paga com sucesso!',
        data: transaction,
      };
    });
  }

  async rejectCharge(
    transactionId: number,
    user: AuthenticatedUserInterface,
  ): Promise<BaseResponse<Transaction>> {
    return this.dataSource.transaction(async (manager) => {
      const transaction = await this.lockTransaction(manager, transactionId);

      this.validatePendingCharge(transaction);

      if (!transaction.sender || transaction.sender.id !== user.playerId) {
        throw new ForbiddenException('Você não pode rejeitar esta cobrança');
      }

      transaction.status = TransactionStatus.REJECTED;
      transaction.approvedBy = transaction.sender;

      await manager.getRepository(Transaction).save(transaction);

      return {
        message: 'Cobrança rejeitada com sucesso!',
        data: transaction,
      };
    });
  }

  async cancelCharge(
    transactionId: number,
    user: AuthenticatedUserInterface,
  ): Promise<BaseResponse<Transaction>> {
    return this.dataSource.transaction(async (manager) => {
      const transaction = await this.lockTransaction(manager, transactionId);

      this.validatePendingCharge(transaction);

      if (transaction.createdBy && transaction.createdBy.id !== user.playerId) {
        throw new ForbiddenException('Você não pode cancelar esta cobrança');
      }

      transaction.status = TransactionStatus.CANCELLED;

      await manager.getRepository(Transaction).save(transaction);

      return {
        message: 'Cobrança cancelada com sucesso!',
        data: transaction,
      };
    });
  }

  async findPlayerChargerPendent(
    user: AuthenticatedUserInterface,
  ): Promise<Transaction[]> {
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
    const data = await this.repository.find({
      where: [
        {
          room: { id: user.roomId },
          sender: { id: user.playerId! },
          status: TransactionStatus.PENDING,
        },
      ],
      relations: {
        receiver: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });

    return data;
  }

  async createAuctionCharge(
    user: AuthenticatedUserInterface,
    dto: CreateAuctionChargeDto,
  ): Promise<BaseResponse<Transaction>> {
    return this.dataSource.transaction(async (manager) => {
      if (user.role !== 'HOST') {
        throw new ForbiddenException(
          'Apenas o host pode criar cobranças de leilão',
        );
      }

      const { roomId } = user;

      const players = await this.playerService.lockPlayers(
        manager,
        [dto.playerId],
        roomId,
      );

      const player = players.get(dto.playerId);

      if (!player) {
        throw new NotFoundException('Jogador não encontrado nesta sala');
      }

      let ownershipColumn: string;

      switch (dto.type) {
        case PropertyType.LOT: {
          const lot = await manager
            .getRepository(Lot)
            .createQueryBuilder('lot')
            .setLock('pessimistic_write')
            .where('lot.id = :id', { id: dto.propertyId })
            .getOne();

          if (!lot) {
            throw new NotFoundException('Terreno não encontrado');
          }

          ownershipColumn = 'lotId';
          break;
        }

        case PropertyType.COMPANY: {
          const company = await manager
            .getRepository(Company)
            .createQueryBuilder('company')
            .setLock('pessimistic_write')
            .where('company.id = :id', { id: dto.propertyId })
            .getOne();

          if (!company) {
            throw new NotFoundException('Companhia não encontrada');
          }

          ownershipColumn = 'companyId';
          break;
        }

        case PropertyType.SUBWAY_STATION: {
          const station = await manager
            .getRepository(SubwayStation)
            .createQueryBuilder('station')
            .setLock('pessimistic_write')
            .where('station.id = :id', { id: dto.propertyId })
            .getOne();

          if (!station) {
            throw new NotFoundException('Estação não encontrada');
          }

          ownershipColumn = 'subwayStationId';
          break;
        }

        default:
          throw new BadRequestException('Tipo de propriedade inválido');
      }

      // Verifica se já existe proprietário nesta sala.
      const existingProperty = await manager
        .getRepository(Property)
        .createQueryBuilder('property')
        .where('property.roomId = :roomId', { roomId })
        .andWhere(`property.${ownershipColumn} = :propertyId`, {
          propertyId: dto.propertyId,
        })
        .getOne();

      if (existingProperty) {
        throw new BadRequestException(
          'Esta propriedade já possui um proprietário',
        );
      }

      // Verifica se já existe outro leilão pendente.
      const pendingAuction = await manager
        .getRepository(Transaction)
        .createQueryBuilder('transaction')
        .where('transaction.room_id = :roomId', { roomId })
        .andWhere('transaction.auctionPropertyType = :type', {
          type: dto.type,
        })
        .andWhere('transaction.auctionPropertyId = :propertyId', {
          propertyId: dto.propertyId,
        })
        .andWhere('transaction.status = :status', {
          status: TransactionStatus.PENDING,
        })
        .getOne();

      if (pendingAuction) {
        throw new BadRequestException(
          'Esta propriedade já possui um leilão aguardando pagamento',
        );
      }

      // Cria a cobrança.
      const transactionRepository = manager.getRepository(Transaction);

      const transaction = transactionRepository.create({
        type: TransactionType.CHARGE,
        status: TransactionStatus.PENDING,
        amount: dto.amount,
        description: TransactionDescription.BUY,
        sender: player,
        receiver: null,
        createdBy: null,
        room: { id: roomId },
        auctionPropertyType: dto.type,
        auctionPropertyId: dto.propertyId,
      });

      await transactionRepository.save(transaction);

      return {
        message: 'Cobrança do leilão criada com sucesso!',
        data: transaction,
      };
    });
  }

  private async lockTransaction(
    manager: EntityManager,
    transactionId: number,
  ): Promise<Transaction> {
    const transaction = await manager
      .getRepository(Transaction)
      .createQueryBuilder('transaction')
      .innerJoinAndSelect('transaction.room', 'room')
      .leftJoinAndSelect('transaction.createdBy', 'createdBy')
      .leftJoinAndSelect('transaction.sender', 'sender')
      .leftJoinAndSelect('transaction.receiver', 'receiver')
      .where('transaction.id = :transactionId', { transactionId })
      .setLock('pessimistic_write')
      .getOne();

    if (!transaction) {
      throw new NotFoundException('Transação não encontrada');
    }

    return transaction;
  }

  private validatePendingCharge(transaction: Transaction): void {
    if (transaction.type !== TransactionType.CHARGE) {
      throw new BadRequestException('Esta operação não é uma cobrança');
    }

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new ConflictException('Esta cobrança não está mais pendente');
    }
  }
}
