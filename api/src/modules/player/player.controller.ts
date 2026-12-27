import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreatePlayerDto } from './dtos/create-player.dto';
import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { PlayerService } from './player.service';
import { RoomIdExistPipe } from '../room/pipes/room-id-exists.pipe';
import { EnterRoomResponse } from './interfaces/enter-room.interface';
import { Roles } from 'src/auth/decorators/roles.decorator';
import type { AuthenticatedRequestInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { Player } from './entities/player.entity';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RoleGuard } from 'src/auth/guards/roles.guard';
import { ValidatePasswordDto } from './dtos/validate-password.dto';
import { UpdateDisabledPasswordDto } from './dtos/update-disabled-password.dto';

@Controller('player')
export class PlayerController {
  constructor(private readonly service: PlayerService) {}

  @Post()
  async enterRoom(
    @Body(RoomIdExistPipe) dto: CreatePlayerDto,
  ): Promise<BaseResponse<EnterRoomResponse>> {
    return await this.service.enterRoom(dto);
  }

  @Patch('change-password')
  @Roles('HOST')
  async changePassword(
    @Body() dto: { id: number; newPassword: string },
  ): Promise<BaseResponse<EnterRoomResponse>> {
    return await this.service.changePassword(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RoleGuard)
  @Roles('PLAYER')
  async getMe(@Req() req: AuthenticatedRequestInterface): Promise<Player> {
    return await this.service.getMe(req.user);
  }

  @Get('room-players')
  @UseGuards(JwtAuthGuard)
  async findRoomPlayers(
    @Req() req: AuthenticatedRequestInterface,
  ): Promise<Player[]> {
    return await this.service.findRoomPlayers(req.user);
  }

  @Patch('validate-password')
  @UseGuards(JwtAuthGuard)
  async validatePassword(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: ValidatePasswordDto,
  ): Promise<void> {
    return await this.service.validatePassword(req.user, dto.password);
  }

  @Patch('disabled-password')
  @UseGuards(JwtAuthGuard)
  async updateDisabledPassword(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: UpdateDisabledPasswordDto,
  ): Promise<void> {
    return await this.service.updateDisabledPassword(req.user, dto);
  }
}
