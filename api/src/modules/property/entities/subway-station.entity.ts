import { BaseEntity } from 'src/shared/entities/base-entity.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Subdivision } from './subdivision.entity';

@Entity({ name: 'subway_station' })
export class SubwayStation extends BaseEntity {
  @Column({ name: 'order_number' })
  orderNumber!: number;

  @Column({ name: 'buy_value' })
  buyValue!: number;

  @Column({ name: 'subdivision_id' })
  subdivisionId!: number;

  @Column()
  title!: string;

  @ManyToOne(() => Subdivision, (subdivision) => subdivision.subwayStations, {
    nullable: false,
  })
  @JoinColumn({ name: 'subdivision_id' })
  subdivision!: Subdivision;
}
