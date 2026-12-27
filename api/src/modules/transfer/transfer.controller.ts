import {
  Controller,
  Post,
  Body,
  Req,
  ParseIntPipe,
  UseGuards,
  Get,
  Query,
  DefaultValuePipe,
} from '@nestjs/common';

import { CreateTransferDto } from './dtos/create-transfer.dto';
import type { AuthenticatedRequestInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { RoleGuard } from 'src/auth/guards/roles.guard';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { TransferService } from './transfer.service';

@Controller('transfers')
@UseGuards(JwtAuthGuard, RoleGuard)
export class TransferController {
  constructor(private readonly service: TransferService) {}

  @Post()
  createTransfer(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: CreateTransferDto,
  ) {
    return this.service.createTransfer(req.user, dto);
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
}
