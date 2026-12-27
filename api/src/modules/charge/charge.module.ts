import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChargeController } from './charge.controller';
import { ChargeService } from './charge.service';
import { Transaction } from '../transfer/entities/transaction.entity';
import { Player } from '../player/entities/player.entity';
import { PlayerModule } from '../player/player.module';
import { PropertyModule } from '../property/property.module';

@Module({
  imports: [
    PlayerModule,
    PropertyModule,
    TypeOrmModule.forFeature([Transaction, Player]),
  ],
  controllers: [ChargeController],
  providers: [ChargeService],
})
export class ChargeModule {}
