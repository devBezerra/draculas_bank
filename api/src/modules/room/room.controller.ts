import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { RoomService } from './room.service';
import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { Room } from './entities/room.entity';
import { CreateRoomDto } from './dtos/create-room.dto';
import { CreateRoomResponse } from './interfaces/create-room-response.interface';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RoleGuard } from 'src/auth/guards/roles.guard';
import type { AuthenticatedRequestInterface } from 'src/auth/interfaces/authenticated-request.interface';

@Controller('room')
export class RoomController {
  constructor(private readonly service: RoomService) {}

  @Post()
  async create(
    @Body() dto: CreateRoomDto,
  ): Promise<BaseResponse<CreateRoomResponse>> {
    return await this.service.create(dto);
  }

  @Get()
  async findAll(): Promise<BaseResponse<Room[]>> {
    return await this.service.findAll();
  }

  @UseGuards(JwtAuthGuard, RoleGuard)
  @Get('room')
  async findOne(
    @Req() req: AuthenticatedRequestInterface,
  ): Promise<BaseResponse<Room>> {
    return await this.service.findOne(req.user.roomId);
  }
}
