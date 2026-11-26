import { BaseEntity } from 'src/shared/entities/base-entity.entity';
import { Column, Entity } from 'typeorm';

@Entity({ name: 'company' })
export class Company extends BaseEntity {
  @Column({ name: 'order_number' })
  orderNumber!: number;

  @Column()
  title!: string;

  @Column({ name: 'buy_value' })
  buyValue!: number;
}
