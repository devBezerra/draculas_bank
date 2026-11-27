import { BaseEntity } from 'src/shared/entities/base-entity.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Lot } from './lot.entity';
import { Company } from './company.entity';
import { SubwayStation } from './subway-station.entity';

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

  @ManyToOne(() => Lot, { nullable: true })
  @JoinColumn({ name: 'lot_id' })
  lot?: Lot | null;

  @ManyToOne(() => Company, { nullable: true })
  @JoinColumn({ name: 'company_id' })
  company?: Company | null;

  @ManyToOne(() => SubwayStation, { nullable: true })
  @JoinColumn({ name: 'subway_station_id' })
  subwayStation?: SubwayStation | null;

  @Column({ name: 'house_count', type: 'int', default: 0 })
  houseCount!: number;

  @Column({ name: 'has_hotel', type: 'boolean', default: false })
  hasHotel!: boolean;

  @Column({ name: 'is_mortgaged' })
  isMortgaged!: boolean;
}
