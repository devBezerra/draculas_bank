import { BaseEntity } from 'src/shared/entities/base-entity.entity';
import { Column, Entity } from 'typeorm';

@Entity({ name: 'property' })
export class Property extends BaseEntity {
  @Column({ name: 'room_id' })
  roomId!: number;

  @Column({ name: 'player_id' })
  playerId!: number;

  @Column({ name: 'company_id', nullable: true })
  companyId?: number;

  @Column({ name: 'lot_id', nullable: true })
  lotId?: number;

  @Column({ name: 'subway_station_id', nullable: true })
  subwayStationId?: number;

  @Column({ name: 'is_mortgaged' })
  isMortgaged!: boolean;
}
