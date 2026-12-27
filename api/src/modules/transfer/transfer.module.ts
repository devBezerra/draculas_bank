import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Transaction } from './entities/transaction.entity';
import { Player } from '../player/entities/player.entity';
import { TransferController } from './transfer.controller';
import { TransferService } from './transfer.service';
import { PlayerModule } from '../player/player.module';

@Module({
  imports: [PlayerModule, TypeOrmModule.forFeature([Transaction, Player])],
  controllers: [TransferController],
  providers: [TransferService],
})
export class TransferModule {}
