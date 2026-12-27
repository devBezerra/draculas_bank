import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from './db/db.module';
import { RoomModule } from './modules/room/room.module';
import { PlayerModule } from './modules/player/player.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { PropertyModule } from './modules/property/property.module';
import { TransferModule } from './modules/transfer/transfer.module';
import { ChargeModule } from './modules/charge/charge.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DbModule,
    RoomModule,
    PlayerModule,
    TransferModule,
    AuthModule,
    PropertyModule,
    ChargeModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
