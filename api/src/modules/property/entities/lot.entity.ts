import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { Subdivision } from './subdivision.entity';
import { BaseEntity } from 'src/shared/entities/base-entity.entity';

@Entity({ name: 'lot' })
export class Lot extends BaseEntity {
  @Column({ name: 'order_number' })
  orderNumber!: number;

  @Column()
  title!: string;

  @Column({ name: 'buy_value' })
  buyValue!: number;

  @Column({ name: 'hent_value' })
  hentValue!: number;

  @Column({ name: 'hent_one_house_value' })
  hentOneHouseValue!: number;

  @Column({ name: 'hent_two_house_value' })
  hentTwoHousesValue!: number;

  @Column({ name: 'hent_three_house_value' })
  hentThreeHousesValue!: number;

  @Column({ name: 'hent_four_house_value' })
  hentFourHousesValue!: number;

  @Column({ name: 'hent_hotel_value' })
  hentHotelValue!: number;

  @Column({ name: 'build_house_value' })
  buildHouseValue!: number;

  @Column({ name: 'build_hotel_value' })
  buildHotelValue!: number;

  @Column({ name: 'hypothec_value' })
  hypothecValue!: number;

  @Column({ name: 'pay_hypothec_value' })
  payHypothecValue!: number;

  @Column({ name: 'subdivision_id' })
  subdivisionId!: number;

  @ManyToOne(() => Subdivision, (subdivision) => subdivision.lots, {
    nullable: false,
  })
  @JoinColumn({ name: 'subdivision_id' })
  subdivision!: Subdivision;
}
