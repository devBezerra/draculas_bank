import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BoardItemInterface } from './interface/board-item.interface';

@Injectable()
export class PropertyService {
  constructor(private readonly dataSource: DataSource) {}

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
        COALESCE(p.player_id = ?, FALSE) AS is_mine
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
        COALESCE(p.player_id = ?, FALSE) AS is_mine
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
        COALESCE(p.player_id = ?, FALSE) AS is_mine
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
}
