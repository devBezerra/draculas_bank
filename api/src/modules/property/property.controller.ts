import { Controller, Get } from '@nestjs/common';
import { PropertyService } from './property.service';
import { BoardItemInterface } from './interface/board-item.interface';

@Controller('property')
export class PropertyController {
  constructor(private readonly service: PropertyService) {}

  @Get()
  async findAll(): Promise<BoardItemInterface[]> {
    return this.service.findAll();
  }
}
