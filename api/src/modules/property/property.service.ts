import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BoardItemInterface } from './interface/board-item.interface';

@Injectable()
export class PropertyService {
  constructor(private readonly dataSource: DataSource) {}

  async findAll(): Promise<BoardItemInterface[]> {
    return this.dataSource.query(`
            SELECT
                id,
                order_number,
                title,
                buy_value,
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
                'COMPANY' AS type
            FROM company

            UNION ALL

            SELECT
                id,
                order_number,
                title,
                buy_value,
                hent_value,
                hent_one_house_value,
                hent_two_house_value,
                hent_three_house_value,
                hent_four_house_value,
                hent_hotel_value,
                build_house_value,
                build_hotel_value,
                hypothec_value,
                pay_hypothec_value,
                subdivision_id,
                'LOT' AS type
                FROM lot

            UNION ALL

                SELECT
                id,
                order_number,
                title,
                buy_value,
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
                subdivision_id,
                'SUBWAY_STATION' AS type
                FROM subway_station

            ORDER BY order_number ASC;
    `);
  }
}
