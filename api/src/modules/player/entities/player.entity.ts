import { Room } from 'src/modules/room/entities/room.entity';
import { BaseEntity } from 'src/shared/entities/base-entity.entity';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { PawnType } from '@draculas-bank/shared';

@Entity({ name: 'player' })
export class Player extends BaseEntity {
  @Column()
  name!: string;

  @Column({ default: 1500 })
  cash!: number;

  @Column({ name: 'room_id' })
  roomId!: number;

  @Column({ select: false })
  password!: string;

  @Column({ default: false })
  isConnected!: boolean;

  @Column({ default: true })
  isActive!: boolean;

  @Column({ default: false })
  disabledPassword!: boolean;

  @Column({
    type: 'enum',
    enum: PawnType,
  })
  pawn!: PawnType;

  @ManyToOne(() => Room, (room) => room.players, {
    nullable: false,
  })
  @JoinColumn({ name: 'room_id' })
  room!: Room;

  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }
}
