import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RoleGuard } from 'src/auth/guards/roles.guard';
import { ChargeService } from './charge.service';
import { CreateChargeDto } from './dtos/create-charge.dto';
import type { AuthenticatedRequestInterface } from 'src/auth/interfaces/authenticated-request.interface';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { CreateAuctionChargeDto } from './dtos/create-auction-charge.dto';

@Controller('charges')
@UseGuards(JwtAuthGuard, RoleGuard)
export class ChargeController {
  constructor(private readonly service: ChargeService) {}

  @Post('charges')
  createCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: CreateChargeDto,
  ) {
    return this.service.createCharge(req.user, dto);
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

  @Post('auction')
  @Roles('HOST')
  createAuctionCharge(
    @Req() req: AuthenticatedRequestInterface,
    @Body() dto: CreateAuctionChargeDto,
  ) {
    return this.service.createAuctionCharge(req.user, dto);
  }

  @Get('my-pending-chargers')
  findPlayerChargerPendent(@Req() req: AuthenticatedRequestInterface) {
    return this.service.findPlayerChargerPendent(req.user);
  }
}
