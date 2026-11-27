import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { PropertyService } from './property.service';
import { BoardItemInterface } from './interface/board-item.interface';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import type { AuthenticatedRequestInterface } from 'src/auth/interfaces/authenticated-request.interface';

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
}
