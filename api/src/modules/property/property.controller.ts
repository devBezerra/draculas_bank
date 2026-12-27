import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { PropertyService } from './property.service';
import { BoardItemInterface } from './interface/board-item.interface';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequestInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { PropertyConstructionOperationDto } from './dto/property-construction-operation.dto';
import { BuyPropertyDto } from './dto/buy-property.dto';
import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { Transaction } from '../transfer/entities/transaction.entity';

@Controller('property')
@UseGuards(JwtAuthGuard)
export class PropertyController {
  constructor(private readonly service: PropertyService) {}

  @Get()
  async findAll(
    @Req() req: AuthenticatedRequestInterface,
  ): Promise<BoardItemInterface[]> {
    return this.service.findAll(req.user.roomId, req.user.playerId!);
  }

  @Get('my-properties')
  async findMyProperties(
    @Req() req: AuthenticatedRequestInterface,
  ): Promise<BoardItemInterface[]> {
    return this.service.findMyProperties(req.user.roomId, req.user.playerId!);
  }

  @Post('build-house')
  @Roles('PLAYER')
  buildHouse(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: PropertyConstructionOperationDto,
  ) {
    return this.service.buildHouse(req.user, dto);
  }

  @Post('build-hotel')
  @UseGuards(JwtAuthGuard)
  @Roles('PLAYER')
  async buildHotel(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: PropertyConstructionOperationDto,
  ) {
    return this.service.buildHotel(req.user, dto);
  }

  @Post('sell-house')
  @Roles('PLAYER')
  sellHouse(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: PropertyConstructionOperationDto,
  ) {
    return this.service.sellHouse(req.user, dto);
  }

  @Post('sell-hotel')
  @Roles('PLAYER')
  sellHotel(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: PropertyConstructionOperationDto,
  ) {
    return this.service.sellHotel(req.user, dto);
  }

  @Post('buy-property')
  @Roles('PLAYER')
  async buyProperty(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: BuyPropertyDto,
  ): Promise<BaseResponse<Transaction>> {
    return await this.service.buyProperty(req.user, dto);
  }
}
