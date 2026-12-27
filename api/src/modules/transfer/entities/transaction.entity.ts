import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import {
  PropertyType,
  TransactionDescription,
  TransactionStatus,
  TransactionType,
} from '@draculas-bank/shared';
import { Player } from 'src/modules/player/entities/player.entity';
import { Room } from 'src/modules/room/entities/room.entity';
import { BaseEntity } from 'src/shared/entities/base-entity.entity';
import { Property } from 'src/modules/property/entities/property.entity';

@Entity({ name: 'transaction' })
export class Transaction extends BaseEntity {
  @Column({
    type: 'enum',
    enum: TransactionType,
  })
  type!: TransactionType;

  @Column({
    type: 'enum',
    enum: TransactionStatus,
    default: TransactionStatus.PENDING,
  })
  status!: TransactionStatus;

  @Column()
  amount!: number;

  @Column({ name: 'created_by_id', nullable: true })
  createdById?: number | null;

  @ManyToOne(() => Player, { nullable: true })
  @JoinColumn({ name: 'sender_id' })
  sender?: Player | null;

  @ManyToOne(() => Player, { nullable: true })
  @JoinColumn({ name: 'receiver_id' })
  receiver?: Player | null;

  @ManyToOne(() => Player, { nullable: true })
  @JoinColumn({ name: 'created_by_id' })
  createdBy?: Player | null;

  @ManyToOne(() => Player, { nullable: true })
  @JoinColumn({ name: 'approved_by_id' })
  approvedBy?: Player | null;

  @ManyToOne(() => Room, { nullable: false })
  @JoinColumn({ name: 'room_id' })
  room!: Room;

  @ManyToOne(() => Property, { nullable: true })
  @JoinColumn({ name: 'property_id' })
  property?: Property | null;

  @Column({ type: 'enum', enum: TransactionDescription })
  description!: TransactionDescription;

  @Column({ type: 'datetime', nullable: true })
  completedAt?: Date | null;

  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  @Column({ type: 'enum', enum: PropertyType, nullable: true })
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents
  auctionPropertyType?: PropertyType | null;

  @Column({ type: 'int', nullable: true })
  auctionPropertyId?: number | null;
}
