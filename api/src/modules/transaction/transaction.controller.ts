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

@Controller('transactions')
@UseGuards(JwtAuthGuard, RoleGuard)
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Post('transfers')
  createTransfer(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: CreateTransferDto,
  ) {
    return this.transactionService.createTransfer(req.user, dto);
  }

  @Post('charges')
  createCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: CreateChargeDto,
  ) {
    return this.transactionService.createCharge(req.user, dto);
  }

  @Patch(':id/approve')
  approveCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.transactionService.approveCharge(id, req.user);
  }

  @Patch(':id/reject')
  rejectCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.transactionService.rejectCharge(id, req.user);
  }

  @Patch(':id/cancel')
  cancelCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.transactionService.cancelCharge(id, req.user);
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
    return this.transactionService.findPlayerHistory(
      req.user,
      page,
      limit,
      filter,
    );
  }

  @Get('history')
  findRoomHistory(
    @Req() req: AuthenticatedRequestInterface,

    @Query('page', new DefaultValuePipe(1), ParseIntPipe)
    page: number,

    @Query('limit', new DefaultValuePipe(10), ParseIntPipe)
    limit: number,
  ) {
    return this.transactionService.findRoomHistory(req.user, page, limit);
  }

  @Get('myPendingChargers')
  findPlayerChargerPendent(@Req() req: AuthenticatedRequestInterface) {
    return this.transactionService.findPlayerChargerPendent(req.user);
  }
}
