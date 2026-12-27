import { BadRequestException } from '@nestjs/common';
import { Player } from 'src/modules/player/entities/player.entity';
import { EntityManager } from 'typeorm';
import { validateBalance } from './validate-balance.helper';

export const executeMovement = async (
  manager: EntityManager,
  amount: number,
  sender: Player | null,
  receiver: Player | null,
): Promise<void> => {
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new BadRequestException('Valor da operação inválido');
  }

  if (sender) {
    validateBalance(sender, amount);

    sender.cash -= amount;

    await manager.getRepository(Player).save(sender);
  }

  if (receiver) {
    receiver.cash += amount;

    if (!Number.isSafeInteger(receiver.cash)) {
      throw new BadRequestException('Saldo resultante inválido');
    }

    await manager.getRepository(Player).save(receiver);
  }
};
