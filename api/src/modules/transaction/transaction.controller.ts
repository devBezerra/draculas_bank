import {
  Controller,
  Post,
  Patch,
  Body,
  Param,
  Req,
  ParseIntPipe,
  UseGuards,
  Get,
  Query,
  DefaultValuePipe,
} from '@nestjs/common';

import { TransactionService } from './transaction.service';

import { CreateTransferDto } from './dtos/create-transfer.dto';
import { CreateChargeDto } from './dtos/create-charge.dto';
import type { AuthenticatedRequestInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { RoleGuard } from 'src/auth/guards/roles.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { BuyPropertyDto } from '../property/dto/buy-property.dto';
import { BaseResponse } from 'src/shared/interfaces/base-response.interface';
import { Transaction } from './entities/transaction.entity';
import { CreateAuctionChargeDto } from './dtos/create-auction-charge.dto';

@Controller('transactions')
@UseGuards(JwtAuthGuard, RoleGuard)
export class TransactionController {
  constructor(private readonly service: TransactionService) {}

  @Post('transfers')
  createTransfer(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: CreateTransferDto,
  ) {
    return this.service.createTransfer(req.user, dto);
  }

  @Post('charges')
  createCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: CreateChargeDto,
  ) {
    return this.service.createCharge(req.user, dto);
  }

  @Post('buyProperty')
  @Roles('PLAYER')
  async buyProperty(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: BuyPropertyDto,
  ): Promise<BaseResponse<Transaction>> {
    return await this.service.buyProperty(req.user, dto);
  }

  @Post('auction')
  @Roles('HOST')
  createAuctionCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: CreateAuctionChargeDto,
  ) {
    return this.service.createAuctionCharge(req.user, dto);
  }

  @Patch(':id/approve')
  approveCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.approveCharge(id, req.user);
  }

  @Patch(':id/reject')
  rejectCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.rejectCharge(id, req.user);
  }

  @Patch(':id/cancel')
  cancelCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.cancelCharge(id, req.user);
  }

  @Get('player')
  findPlayerHistory(
    @Req() req: AuthenticatedRequestInterface,

    @Query('page', new DefaultValuePipe(1), ParseIntPipe)
    page: number,

    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,

    @Query('filter', new DefaultValuePipe(null))
    filter: 'TRANSFER' | 'CHARGE' | null,
  ) {
    return this.service.findPlayerHistory(req.user, page, limit, filter);
  }

  @Get('history')
  findRoomHistory(
    @Req() req: AuthenticatedRequestInterface,

    @Query('page', new DefaultValuePipe(1), ParseIntPipe)
    page: number,

    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,
  ) {
    return this.service.findRoomHistory(req.user, page, limit);
  }

  @Get('myPendingChargers')
  findPlayerChargerPendent(@Req() req: AuthenticatedRequestInterface) {
    return this.service.findPlayerChargerPendent(req.user);
  }
}
