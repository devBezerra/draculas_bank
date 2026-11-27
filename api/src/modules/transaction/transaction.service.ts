import {
  Injectable,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';

import {
  DataSource,
  DeepPartial,
  EntityManager,
  FindOptionsWhere,
  Repository,
} from 'typeorm';

import { Player } from '../player/entities/player.entity';

import { CreateTransferDto } from './dtos/create-transfer.dto';

import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { Transaction } from './entities/transaction.entity';
import {
  TransactionDescription,
  TransactionStatus,
  TransactionType,
} from '@draculas-bank/shared';
import { CreateChargeDto } from './dtos/create-charge.dto';
import { AuthenticatedUserInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { IBaseReturnPaginatedRoute } from 'src/shared/interfaces/base-paginated-response.interface';
import { BuyPropertyDto } from '../property/dto/buy-property.dto';
import { PropertyType } from '@draculas-bank/shared';
import { Lot } from '../property/entities/lot.entity';
import { Company } from '../property/entities/company.entity';
import { SubwayStation } from '../property/entities/subway-station.entity';
import { Property } from '../property/entities/property.entity';
import { CreateAuctionChargeDto } from './dtos/create-auction-charge.dto';

@Injectable()
export class TransactionService {
  constructor(
    @InjectRepository(Transaction)
    protected readonly repository: Repository<Transaction>,

    @InjectRepository(Player)
    protected readonly playerRepository: Repository<Player>,

    private readonly dataSource: DataSource,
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

      const players = await this.lockPlayers(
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

      await this.executeMovement(manager, dto.amount, sender, receiver);

      transaction.status = TransactionStatus.COMPLETED;
      transaction.completedAt = new Date();

      await transactionRepository.save(transaction);

      return {
        message: 'Transferência realizada com sucesso!',
        data: transaction,
      };
    });
  }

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

      const players = await this.lockPlayers(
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
        await this.executeMovement(manager, dto.amount, null, receiver);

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

      const players = await this.lockPlayers(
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

      this.validateBalance(sender, transaction.amount);

      if (isAuction) {
        await this.executeMovement(manager, transaction.amount, sender, null);

        await this.assignAuctionProperty(manager, transaction, sender);
      } else {
        if (!receiver) {
          throw new BadRequestException('Cobrança inválida para aprovação');
        }

        await this.executeMovement(
          manager,
          transaction.amount,
          sender,
          receiver,
        );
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

  private async executeMovement(
    manager: EntityManager,
    amount: number,
    sender: Player | null,
    receiver: Player | null,
  ): Promise<void> {
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      throw new BadRequestException('Valor da operação inválido');
    }

    if (sender) {
      this.validateBalance(sender, amount);

      sender.cash -= amount;

      await manager.getRepository(Player).save(sender);
    }

    if (receiver) {
      receiver.cash += amount;

      if (!Number.isSafeInteger(receiver.cash)) {
        throw new BadRequestException('Saldo resultante inválido');
      }

      await manager.getRepository(Player).save(receiver);
    }
  }

  private validateBalance(player: Player, amount: number): void {
    if (player.cash < amount) {
      throw new BadRequestException(
        'Saldo insuficiente para realizar a operação',
      );
    }
  }

  private validatePendingCharge(transaction: Transaction): void {
    if (transaction.type !== TransactionType.CHARGE) {
      throw new BadRequestException('Esta operação não é uma cobrança');
    }

    if (transaction.status !== TransactionStatus.PENDING) {
      throw new ConflictException('Esta cobrança não está mais pendente');
    }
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

  async buyProperty(
    user: AuthenticatedUserInterface,
    dto: BuyPropertyDto,
  ): Promise<BaseResponse<Transaction>> {
    return this.dataSource.transaction(async (manager) => {
      const { playerId, roomId, role } = user;

      if (role !== 'PLAYER' || playerId === null) {
        throw new ForbiddenException(
          'Apenas jogadores podem comprar propriedades',
        );
      }

      const players = await this.lockPlayers(manager, [playerId], roomId);

      const player = players.get(playerId);

      if (!player) {
        throw new NotFoundException('Jogador não encontrado');
      }

      let buyValue: number;
      let lotId: number | null = null;
      let companyId: number | null = null;
      let subwayStationId: number | null = null;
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

          buyValue = lot.buyValue;
          lotId = lot.id;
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

          buyValue = company.buyValue;
          companyId = company.id;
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

          buyValue = station.buyValue;
          subwayStationId = station.id;
          ownershipColumn = 'subwayStationId';
          break;
        }
      }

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

      const transactionRepository = manager.getRepository(Transaction);

      const transaction = transactionRepository.create({
        type: TransactionType.TRANSFER,
        status: TransactionStatus.PENDING,
        amount: buyValue,
        description: TransactionDescription.BUY,
        sender: player,
        receiver: null,
        createdBy: player,
        room: { id: roomId },
      });

      await transactionRepository.save(transaction);

      await this.executeMovement(manager, buyValue, player, null);

      const propertyRepository = manager.getRepository(Property);

      const propertyData: DeepPartial<Property> = {
        roomId,
        playerId,
        lotId: lotId ?? undefined,
        companyId: companyId ?? undefined,
        subwayStationId: subwayStationId ?? undefined,
        isMortgaged: false,
      };

      const property = propertyRepository.create(propertyData);

      await propertyRepository.save(property);

      transaction.property = property;
      transaction.status = TransactionStatus.COMPLETED;
      transaction.completedAt = new Date();

      await transactionRepository.save(transaction);

      return {
        message: 'Propriedade comprada com sucesso!',
        data: transaction,
      };
    });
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

      const players = await this.lockPlayers(manager, [dto.playerId], roomId);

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

  private async assignAuctionProperty(
    manager: EntityManager,
    transaction: Transaction,
    player: Player,
  ): Promise<void> {
    const { auctionPropertyType, auctionPropertyId } = transaction;

    if (!auctionPropertyType || !auctionPropertyId) {
      throw new BadRequestException('Dados do leilão inválidos');
    }

    let lotId: number | null = null;
    let companyId: number | null = null;
    let subwayStationId: number | null = null;
    let ownershipColumn: string;

    switch (auctionPropertyType) {
      case PropertyType.LOT: {
        const lot = await manager
          .getRepository(Lot)
          .createQueryBuilder('lot')
          .setLock('pessimistic_write')
          .where('lot.id = :id', { id: auctionPropertyId })
          .getOne();

        if (!lot) {
          throw new NotFoundException('Terreno não encontrado');
        }

        lotId = lot.id;
        ownershipColumn = 'lotId';
        break;
      }

      case PropertyType.COMPANY: {
        const company = await manager
          .getRepository(Company)
          .createQueryBuilder('company')
          .setLock('pessimistic_write')
          .where('company.id = :id', { id: auctionPropertyId })
          .getOne();

        if (!company) {
          throw new NotFoundException('Companhia não encontrada');
        }

        companyId = company.id;
        ownershipColumn = 'companyId';
        break;
      }

      case PropertyType.SUBWAY_STATION: {
        const station = await manager
          .getRepository(SubwayStation)
          .createQueryBuilder('station')
          .setLock('pessimistic_write')
          .where('station.id = :id', { id: auctionPropertyId })
          .getOne();

        if (!station) {
          throw new NotFoundException('Estação não encontrada');
        }

        subwayStationId = station.id;
        ownershipColumn = 'subwayStationId';
        break;
      }

      default:
        throw new BadRequestException('Tipo de propriedade inválido');
    }

    const existingProperty = await manager
      .getRepository(Property)
      .createQueryBuilder('property')
      .where('property.roomId = :roomId', {
        roomId: transaction.room.id,
      })
      .andWhere(`property.${ownershipColumn} = :propertyId`, {
        propertyId: auctionPropertyId,
      })
      .getOne();

    if (existingProperty) {
      throw new BadRequestException(
        'Esta propriedade já possui um proprietário',
      );
    }

    const property = manager.getRepository(Property).create({
      roomId: transaction.room.id,
      playerId: player.id,
      lotId: lotId ?? undefined,
      companyId: companyId ?? undefined,
      subwayStationId: subwayStationId ?? undefined,
      isMortgaged: false,
    });

    await manager.getRepository(Property).save(property);

    transaction.property = property;
  }
}
