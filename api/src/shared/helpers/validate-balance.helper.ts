import { BadRequestException } from '@nestjs/common';
import { Player } from 'src/modules/player/entities/player.entity';

export const validateBalance = (player: Player, amount: number): void => {
  if (player.cash < amount) {
    throw new BadRequestException(
      'Saldo insuficiente para realizar a operação',
    );
  }
};
