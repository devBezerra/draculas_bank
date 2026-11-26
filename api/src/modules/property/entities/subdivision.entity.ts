import { BaseEntity } from 'src/shared/entities/base-entity.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import { Lot } from './lot.entity';
import { SubwayStation } from './subway-station.entity';

@Entity({ name: 'subdivision' })
export class Subdivision extends BaseEntity {
  @Column()
  orderNumber!: number;

  @OneToMany(() => Lot, (lot) => lot.subdivision, {
    cascade: true,
  })
  lots?: Lot[];

  @OneToMany(
    () => SubwayStation,
    (subwayStation) => subwayStation.subdivision,
    {
      cascade: true,
    },
  )
  subwayStations?: SubwayStation[];
}
