import { Player } from 'src/modules/player/entities/player.entity';
import { BaseEntity } from 'src/shared/entities/base-entity.entity';
import { Column, Entity, OneToMany } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Entity({ name: 'room' })
export class Room extends BaseEntity {
  @Column()
  name!: string;

  @Column({ select: false })
  password!: string;

  @OneToMany(() => Player, (player) => player.room, {
    cascade: true,
  })
  players?: Player[];

  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }
}
