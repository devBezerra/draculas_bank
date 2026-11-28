import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { PropertyService } from './property.service';
import { BoardItemInterface } from './interface/board-item.interface';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequestInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { BuildHouseDto } from './dto/build-house.dto';
import { BuildHotelDto } from './dto/build-hotel.dto';

@Controller('property')
export class PropertyController {
  constructor(private readonly service: PropertyService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(
    @Req() req: AuthenticatedRequestInterface,
  ): Promise<BoardItemInterface[]> {
    return this.service.findAll(req.user.roomId, req.user.playerId!);
  }

  @Get('my-properties')
  @UseGuards(JwtAuthGuard)
  async findMyProperties(
    @Req() req: AuthenticatedRequestInterface,
  ): Promise<BoardItemInterface[]> {
    return this.service.findMyProperties(req.user.roomId!, req.user.playerId!);
  }

  @Post('build-house')
  @UseGuards(JwtAuthGuard)
  @Roles('PLAYER')
  buildHouse(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: BuildHouseDto,
  ) {
    return this.service.buildHouse(req.user, dto);
  }

  @Post('build-hotel')
  @UseGuards(JwtAuthGuard)
  @Roles('PLAYER')
  async buildHotel(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: BuildHotelDto,
  ) {
    return this.service.buildHotel(req.user, dto);
  }
}
