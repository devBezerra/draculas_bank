import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, DeepPartial, EntityManager, Repository } from 'typeorm';
import { BoardItemInterface } from './interface/board-item.interface';
import { InjectRepository } from '@nestjs/typeorm';
import { Property } from './entities/property.entity';
import { AuthenticatedUserInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { Player } from '../player/entities/player.entity';
import { Lot } from './entities/lot.entity';
import { PropertyConstructionOperationDto } from './dto/property-construction-operation.dto';
import { Transaction } from '../transfer/entities/transaction.entity';
import {
  PropertyType,
  TransactionDescription,
  TransactionStatus,
  TransactionType,
} from '@draculas-bank/shared';
import { Room } from '../room/entities/room.entity';
import { validateBalance } from 'src/shared/helpers/validate-balance.helper';
import { executeMovement } from 'src/shared/helpers/execute-moviment.helper';
import { PlayerService } from '../player/player.service';
import { Company } from './entities/company.entity';
import { SubwayStation } from './entities/subway-station.entity';
import { BuyPropertyDto } from './dto/buy-property.dto';

@Injectable()
export class PropertyService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(Property)
    protected readonly repository: Repository<Property>,

    private readonly playerService: PlayerService,
  ) {}

  async findAll(
    roomId: number,
    playerId: number,
  ): Promise<BoardItemInterface[]> {
    return this.dataSource.query(
      `
    SELECT
      c.id,
      c.order_number,
      c.title,
      c.buy_value,
      NULL AS hent_value,
      NULL AS hent_one_house_value,
      NULL AS hent_two_house_value,
      NULL AS hent_three_house_value,
      NULL AS hent_four_house_value,
      NULL AS hent_hotel_value,
      NULL AS build_house_value,
      NULL AS build_hotel_value,
      NULL AS hypothec_value,
      NULL AS pay_hypothec_value,
      NULL AS subdivision_id,
      'COMPANY' AS type,
      p.player_id AS owner_id,
      pl.name AS owner_name,
      pl.pawn AS owner_pawn,
      COALESCE(p.player_id = ?, FALSE) AS is_mine,
      p.id AS property_id,
      p.is_mortgaged,
      NULL AS house_count,
      NULL AS has_hotel
    FROM company c
    LEFT JOIN property p
      ON p.company_id = c.id
      AND p.room_id = ?
    LEFT JOIN player pl
      ON pl.id = p.player_id

    UNION ALL

    SELECT
      l.id,
      l.order_number,
      l.title,
      l.buy_value,
      l.hent_value,
      l.hent_one_house_value,
      l.hent_two_house_value,
      l.hent_three_house_value,
      l.hent_four_house_value,
      l.hent_hotel_value,
      l.build_house_value,
      l.build_hotel_value,
      l.hypothec_value,
      l.pay_hypothec_value,
      l.subdivision_id,
      'LOT' AS type,
      p.player_id AS owner_id,
      pl.name AS owner_name,
      pl.pawn AS owner_pawn,
      COALESCE(p.player_id = ?, FALSE) AS is_mine,
      p.id AS property_id,
      p.is_mortgaged,
      p.house_count,
      p.has_hotel
    FROM lot l
    LEFT JOIN property p
      ON p.lot_id = l.id
      AND p.room_id = ?
    LEFT JOIN player pl
      ON pl.id = p.player_id

    UNION ALL

    SELECT
      s.id,
      s.order_number,
      s.title,
      s.buy_value,
      NULL AS hent_value,
      NULL AS hent_one_house_value,
      NULL AS hent_two_house_value,
      NULL AS hent_three_house_value,
      NULL AS hent_four_house_value,
      NULL AS hent_hotel_value,
      NULL AS build_house_value,
      NULL AS build_hotel_value,
      NULL AS hypothec_value,
      NULL AS pay_hypothec_value,
      s.subdivision_id,
      'SUBWAY_STATION' AS type,
      p.player_id AS owner_id,
      pl.name AS owner_name,
      pl.pawn AS owner_pawn,
      COALESCE(p.player_id = ?, FALSE) AS is_mine,
      p.id AS property_id,
      p.is_mortgaged,
      NULL AS house_count,
      NULL AS has_hotel
    FROM subway_station s
    LEFT JOIN property p
      ON p.subway_station_id = s.id
      AND p.room_id = ?
    LEFT JOIN player pl
      ON pl.id = p.player_id

    ORDER BY order_number ASC;
    `,
      [playerId, roomId, playerId, roomId, playerId, roomId],
    );
  }

  async findMyProperties(
    roomId: number,
    playerId: number,
  ): Promise<BoardItemInterface[]> {
    return this.dataSource.query(
      `
    SELECT
      c.id,
      c.order_number,
      c.title,
      c.buy_value,
      NULL AS hent_value,
      NULL AS hent_one_house_value,
      NULL AS hent_two_house_value,
      NULL AS hent_three_house_value,
      NULL AS hent_four_house_value,
      NULL AS hent_hotel_value,
      NULL AS build_house_value,
      NULL AS build_hotel_value,
      NULL AS hypothec_value,
      NULL AS pay_hypothec_value,
      NULL AS subdivision_id,
      'COMPANY' AS type,
      p.player_id AS owner_id,
      pl.name AS owner_name,
      pl.pawn AS owner_pawn,
      TRUE AS is_mine,
      p.id AS property_id,
      p.is_mortgaged,
      NULL AS house_count,
      NULL AS has_hotel
    FROM company c
    INNER JOIN property p
      ON p.company_id = c.id
      AND p.room_id = ?
      AND p.player_id = ?
    LEFT JOIN player pl
      ON pl.id = p.player_id

    UNION ALL

    SELECT
      l.id,
      l.order_number,
      l.title,
      l.buy_value,
      l.hent_value,
      l.hent_one_house_value,
      l.hent_two_house_value,
      l.hent_three_house_value,
      l.hent_four_house_value,
      l.hent_hotel_value,
      l.build_house_value,
      l.build_hotel_value,
      l.hypothec_value,
      l.pay_hypothec_value,
      l.subdivision_id,
      'LOT' AS type,
      p.player_id AS owner_id,
      pl.name AS owner_name,
      pl.pawn AS owner_pawn,
      TRUE AS is_mine,
      p.id AS property_id,
      p.is_mortgaged,
      p.house_count,
      p.has_hotel
    FROM lot l
    INNER JOIN property p
      ON p.lot_id = l.id
      AND p.room_id = ?
      AND p.player_id = ?
    LEFT JOIN player pl
      ON pl.id = p.player_id

    UNION ALL

    SELECT
      s.id,
      s.order_number,
      s.title,
      s.buy_value,
      NULL AS hent_value,
      NULL AS hent_one_house_value,
      NULL AS hent_two_house_value,
      NULL AS hent_three_house_value,
      NULL AS hent_four_house_value,
      NULL AS hent_hotel_value,
      NULL AS build_house_value,
      NULL AS build_hotel_value,
      NULL AS hypothec_value,
      NULL AS pay_hypothec_value,
      s.subdivision_id,
      'SUBWAY_STATION' AS type,
      p.player_id AS owner_id,
      pl.name AS owner_name,
      pl.pawn AS owner_pawn,
      TRUE AS is_mine,
      p.id AS property_id,
      p.is_mortgaged,
      NULL AS house_count,
      NULL AS has_hotel
    FROM subway_station s
    INNER JOIN property p
      ON p.subway_station_id = s.id
      AND p.room_id = ?
      AND p.player_id = ?
    LEFT JOIN player pl
      ON pl.id = p.player_id

    ORDER BY order_number ASC;
    `,
      [roomId, playerId, roomId, playerId, roomId, playerId],
    );
  }

  async buildHouse(
    user: AuthenticatedUserInterface,
    dto: PropertyConstructionOperationDto,
  ): Promise<BaseResponse<Property>> {
    return this.dataSource.transaction(async (manager) => {
      const { playerId, roomId, role } = user;

      if (role !== 'PLAYER' || playerId === null) {
        throw new ForbiddenException('Apenas jogadores podem construir casas');
      }

      const players = await this.playerService.lockPlayers(
        manager,
        [playerId],
        roomId,
      );
      const player = players.get(playerId);

      if (!player) {
        throw new NotFoundException('Jogador não encontrado');
      }

      const property = await manager
        .getRepository(Property)
        .createQueryBuilder('property')
        .setLock('pessimistic_write')
        .where('property.id = :propertyId', {
          propertyId: dto.propertyId,
        })
        .andWhere('property.roomId = :roomId', { roomId })
        .andWhere('property.playerId = :playerId', { playerId })
        .getOne();

      if (!property) {
        throw new NotFoundException('Propriedade não encontrada');
      }

      if (!property.lotId) {
        throw new BadRequestException('Só é possível construir em terrenos');
      }

      if (property.isMortgaged) {
        throw new BadRequestException(
          'Não é possível construir em uma propriedade hipotecada',
        );
      }

      if (property.hasHotel || property.houseCount >= 4) {
        throw new BadRequestException(
          'Este terreno já atingiu o limite de construções',
        );
      }

      const lot = await manager
        .getRepository(Lot)
        .createQueryBuilder('lot')
        .setLock('pessimistic_read')
        .where('lot.id = :lotId', { lotId: property.lotId })
        .getOne();

      if (!lot) {
        throw new NotFoundException('Terreno não encontrado');
      }

      const lots = await manager.getRepository(Lot).find({
        where: { subdivisionId: lot.subdivisionId },
      });

      const subdivisionProperties = await manager
        .getRepository(Property)
        .createQueryBuilder('property')
        .setLock('pessimistic_write')
        .where('property.roomId = :roomId', { roomId })
        .andWhere('property.playerId = :playerId', { playerId })
        .andWhere('property.lotId IN (:...lotIds)', {
          lotIds: lots.map((item) => item.id),
        })
        .getMany();

      if (subdivisionProperties.length !== lots.length) {
        throw new BadRequestException(
          'Você precisa possuir todos os terrenos desta subdivisão para construir',
        );
      }

      const minHouses = Math.min(
        ...subdivisionProperties.map((item) =>
          item.hasHotel ? 5 : item.houseCount,
        ),
      );

      if (property.houseCount > minHouses) {
        throw new BadRequestException(
          'Você precisa construir equilibradamente entre os terrenos da subdivisão',
        );
      }

      validateBalance(player, lot.buildHouseValue);

      await executeMovement(manager, lot.buildHouseValue, player, null);

      property.houseCount += 1;

      await manager.getRepository(Property).save(property);

      const transaction = manager.getRepository(Transaction).create({
        type: TransactionType.TRANSFER,
        status: TransactionStatus.COMPLETED,
        amount: lot.buildHouseValue,
        description: TransactionDescription.BUILDHOUSE,
        sender: player,
        receiver: null,
        createdBy: null,
        room: { id: roomId } as Room,
        completedAt: new Date(),
      });

      await manager.getRepository(Transaction).save(transaction);

      return {
        message: 'Casa construída com sucesso!',
        data: property,
      };
    });
  }

  async buildHotel(
    user: AuthenticatedUserInterface,
    dto: PropertyConstructionOperationDto,
  ): Promise<BaseResponse<Property>> {
    return this.dataSource.transaction(async (manager) => {
      const { playerId, roomId, role } = user;

      if (role !== 'PLAYER' || playerId === null) {
        throw new ForbiddenException('Apenas jogadores podem construir hotéis');
      }

      const players = await this.playerService.lockPlayers(
        manager,
        [playerId],
        roomId,
      );
      const player = players.get(playerId);

      if (!player) {
        throw new NotFoundException('Jogador não encontrado');
      }

      // Busca a propriedade e seu terreno
      const targetProperty = await manager
        .getRepository(Property)
        .createQueryBuilder('property')
        .innerJoinAndSelect('property.lot', 'lot')
        .where('property.id = :propertyId', {
          propertyId: dto.propertyId,
        })
        .andWhere('property.roomId = :roomId', { roomId })
        .andWhere('property.playerId = :playerId', { playerId })
        .getOne();

      if (!targetProperty) {
        throw new NotFoundException('Terreno não encontrado');
      }

      if (targetProperty.isMortgaged) {
        throw new BadRequestException(
          'Não é possível construir em um terreno hipotecado',
        );
      }

      if (targetProperty.hasHotel) {
        throw new BadRequestException('Este terreno já possui um hotel');
      }

      if (targetProperty.houseCount !== 4) {
        throw new BadRequestException(
          'É necessário possuir quatro casas neste terreno para construir um hotel',
        );
      }

      const lot = targetProperty.lot;

      // Busca todos os terrenos do mesmo grupo
      const lots = await manager.getRepository(Lot).find({
        where: {
          subdivisionId: lot!.subdivisionId,
        },
      });

      if (!lots.length) {
        throw new BadRequestException('Grupo de terrenos inválido');
      }

      const lotIds = lots.map((item) => item.id);

      // Bloqueia as propriedades do grupo para evitar construções simultâneas
      const groupProperties = await manager
        .getRepository(Property)
        .createQueryBuilder('property')
        .setLock('pessimistic_write')
        .where('property.roomId = :roomId', { roomId })
        .andWhere('property.lotId IN (:...lotIds)', { lotIds })
        .orderBy('property.id', 'ASC')
        .getMany();

      // Verifica se o jogador possui todos os terrenos
      const propertyByLot = new Map(
        groupProperties.map((property) => [property.lotId, property]),
      );

      const ownsEntireSubdivision = lots.every((item) => {
        const property = propertyByLot.get(item.id);
        return property?.playerId === playerId;
      });

      if (!ownsEntireSubdivision) {
        throw new BadRequestException(
          'Você precisa possuir todos os terrenos deste grupo para construir um hotel',
        );
      }

      const subdivisionIsReady = lots.every((item) => {
        const property = propertyByLot.get(item.id);

        return property && (property.hasHotel || property.houseCount === 4);
      });

      if (!subdivisionIsReady) {
        throw new BadRequestException(
          'Todos os terrenos do grupo precisam ter quatro casas ou um hotel',
        );
      }

      const property = propertyByLot.get(lot!.id)!;

      if (property.isMortgaged) {
        throw new BadRequestException(
          'Não é possível construir em um terreno hipotecado',
        );
      }

      // Valida o saldo e paga ao banco
      validateBalance(player, lot!.buildHotelValue);

      await executeMovement(manager, lot!.buildHotelValue, player, null);

      // Substitui as quatro casas pelo hotel
      property.houseCount = 0;
      property.hasHotel = true;

      await manager.getRepository(Property).save(property);

      const transaction = manager.getRepository(Transaction).create({
        type: TransactionType.TRANSFER,
        status: TransactionStatus.COMPLETED,
        amount: lot!.buildHotelValue,
        description: TransactionDescription.BUILDHOTEL,
        sender: player,
        receiver: null,
        createdBy: null,
        room: { id: roomId } as Room,
        completedAt: new Date(),
      });

      await manager.getRepository(Transaction).save(transaction);

      return {
        message: 'Hotel construído com sucesso!',
        data: property,
      };
    });
  }

  async sellHouse(
    user: AuthenticatedUserInterface,
    dto: PropertyConstructionOperationDto,
  ): Promise<BaseResponse<Property>> {
    return this.dataSource.transaction(async (manager) => {
      const { playerId, roomId, role } = user;

      if (role !== 'PLAYER' || playerId === null) {
        throw new ForbiddenException('Apenas jogadores podem vender casas');
      }

      const players = await this.playerService.lockPlayers(
        manager,
        [playerId],
        roomId,
      );
      const player = players.get(playerId);

      if (!player) {
        throw new NotFoundException('Jogador não encontrado');
      }

      // Busca a propriedade selecionada
      const targetProperty = await manager
        .getRepository(Property)
        .createQueryBuilder('property')
        .innerJoinAndSelect('property.lot', 'lot')
        .where('property.id = :propertyId', {
          propertyId: dto.propertyId,
        })
        .andWhere('property.roomId = :roomId', { roomId })
        .andWhere('property.playerId = :playerId', { playerId })
        .getOne();

      if (!targetProperty) {
        throw new NotFoundException('Terreno não encontrado');
      }

      if (targetProperty.isMortgaged) {
        throw new BadRequestException(
          'Não é possível vender construções de um terreno hipotecado',
        );
      }

      if (targetProperty.hasHotel) {
        throw new BadRequestException('Venda o hotel antes de vender as casas');
      }

      if (targetProperty.houseCount <= 0) {
        throw new BadRequestException(
          'Este terreno não possui casas para vender',
        );
      }

      const lot = targetProperty.lot;

      // Busca todos os terrenos do mesmo grupo de cor
      const lots = await manager.getRepository(Lot).find({
        where: { subdivisionId: lot!.subdivisionId },
      });

      if (!lots.length) {
        throw new BadRequestException('Grupo de terrenos não encontrado');
      }

      const lotIds = lots.map((item) => item.id);

      // Bloqueia as propriedades do grupo para evitar vendas simultâneas
      const groupProperties = await manager
        .getRepository(Property)
        .createQueryBuilder('property')
        .setLock('pessimistic_write')
        .where('property.roomId = :roomId', { roomId })
        .andWhere('property.lotId IN (:...lotIds)', { lotIds })
        .orderBy('property.id', 'ASC')
        .getMany();

      const propertyByLot = new Map(
        groupProperties.map((property) => [property.lotId, property]),
      );

      // Verifica se o jogador possui todo o grupo
      const ownsEntireSubdivision = lots.every((item) => {
        const property = propertyByLot.get(item.id);
        return property?.playerId === playerId;
      });

      if (!ownsEntireSubdivision) {
        throw new BadRequestException(
          'Você precisa possuir todos os terrenos do grupo para vender construções',
        );
      }

      // Verifica a regra de venda equilibrada
      const maxConstructionCount = Math.max(
        ...lots.map((item) => {
          const property = propertyByLot.get(item.id)!;

          return property.hasHotel ? 5 : property.houseCount;
        }),
      );

      if (targetProperty.houseCount < maxConstructionCount) {
        throw new BadRequestException(
          'Você precisa vender primeiro as casas dos terrenos com mais construções',
        );
      }

      // Calcula metade do valor de construção
      const refundAmount = Math.floor(lot!.buildHouseValue / 2);

      // Devolve o dinheiro ao jogador
      const transaction = manager.getRepository(Transaction).create({
        type: TransactionType.TRANSFER,
        status: TransactionStatus.COMPLETED,
        amount: refundAmount,
        description: TransactionDescription.SELLHOUSE,
        sender: null,
        receiver: player,
        createdBy: null,
        room: { id: roomId } as Room,
        completedAt: new Date(),
      });

      await manager.getRepository(Transaction).save(transaction);

      player.cash += refundAmount;
      await manager.getRepository(Player).save(player);

      // Remove uma casa
      targetProperty.houseCount -= 1;

      await manager.getRepository(Property).save(targetProperty);

      return {
        message: 'Casa vendida com sucesso!',
        data: targetProperty,
      };
    });
  }

  async sellHotel(
    user: AuthenticatedUserInterface,
    dto: PropertyConstructionOperationDto,
  ): Promise<BaseResponse<Property>> {
    return this.dataSource.transaction(async (manager) => {
      const { playerId, roomId, role } = user;

      if (role !== 'PLAYER' || playerId === null) {
        throw new ForbiddenException('Apenas jogadores podem vender hotéis');
      }

      const players = await this.playerService.lockPlayers(
        manager,
        [playerId],
        roomId,
      );
      const player = players.get(playerId);

      if (!player) {
        throw new NotFoundException('Jogador não encontrado');
      }

      // Busca a propriedade e seu terreno
      const targetProperty = await manager
        .getRepository(Property)
        .createQueryBuilder('property')
        .innerJoinAndSelect('property.lot', 'lot')
        .where('property.id = :propertyId', {
          propertyId: dto.propertyId,
        })
        .andWhere('property.roomId = :roomId', { roomId })
        .andWhere('property.playerId = :playerId', { playerId })
        .getOne();

      if (!targetProperty) {
        throw new NotFoundException('Terreno não encontrado');
      }

      const lot = targetProperty.lot;

      // Busca todos os terrenos da subdivisão
      const lots = await manager.getRepository(Lot).find({
        where: {
          subdivisionId: lot!.subdivisionId,
        },
      });

      if (!lots.length) {
        throw new BadRequestException('Grupo de terrenos inválido');
      }

      const lotIds = lots.map((item) => item.id);

      // Bloqueia as propriedades do grupo
      const groupProperties = await manager
        .getRepository(Property)
        .createQueryBuilder('property')
        .setLock('pessimistic_write')
        .where('property.roomId = :roomId', { roomId })
        .andWhere('property.lotId IN (:...lotIds)', { lotIds })
        .orderBy('property.id', 'ASC')
        .getMany();

      const propertyByLot = new Map(
        groupProperties.map((property) => [property.lotId, property]),
      );

      // Verifica se possui toda a subdivisão
      const ownsEntireSubdivision = lots.every((item) => {
        const property = propertyByLot.get(item.id);
        return property?.playerId === playerId;
      });

      if (!ownsEntireSubdivision) {
        throw new BadRequestException(
          'Você precisa possuir todos os terrenos deste grupo para vender um hotel',
        );
      }

      const property = propertyByLot.get(lot!.id)!;

      if (!property.hasHotel) {
        throw new BadRequestException(
          'Este terreno não possui um hotel para vender',
        );
      }

      if (property.isMortgaged) {
        throw new BadRequestException(
          'Não é possível vender construções de um terreno hipotecado',
        );
      }

      // Hotel conta como 5 construções para a regra de venda equilibrada
      const maxConstructionCount = Math.max(
        ...lots.map((item) => {
          const groupProperty = propertyByLot.get(item.id)!;

          return groupProperty.hasHotel ? 5 : groupProperty.houseCount;
        }),
      );

      const targetConstructionCount = property.hasHotel
        ? 5
        : property.houseCount;

      if (targetConstructionCount < maxConstructionCount) {
        throw new BadRequestException(
          'Você precisa vender primeiro as construções dos terrenos com mais construções',
        );
      }

      // Devolve 50% do valor de construção do hotel
      const refundAmount = Math.floor(lot!.buildHotelValue / 2);

      player.cash += refundAmount;

      await manager.getRepository(Player).save(player);

      // Converte o hotel novamente em quatro casas
      property.hasHotel = false;
      property.houseCount = 4;

      await manager.getRepository(Property).save(property);

      // Registra a devolução do banco para o jogador
      const transaction = manager.getRepository(Transaction).create({
        type: TransactionType.TRANSFER,
        status: TransactionStatus.COMPLETED,
        amount: refundAmount,
        description: TransactionDescription.SELLHOTEL,
        sender: null,
        receiver: player,
        createdBy: null,
        room: { id: roomId } as Room,
        completedAt: new Date(),
      });

      await manager.getRepository(Transaction).save(transaction);

      return {
        message: 'Hotel vendido com sucesso!',
        data: property,
      };
    });
  }

  async assignAuctionProperty(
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

      const players = await this.playerService.lockPlayers(
        manager,
        [playerId],
        roomId,
      );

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

      await executeMovement(manager, buyValue, player, null);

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
}
