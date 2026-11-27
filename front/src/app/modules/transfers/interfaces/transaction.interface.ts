import {
  TransactionDescription,
  TransactionStatus,
  TransactionType,
} from '@draculas-bank/shared';
import { PlayerInterface } from '../../player/interfaces/player.interface';

export interface TransactionInterface {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  type: TransactionType;
  status: TransactionStatus;
  amount: number;
  createdById: number;
  sender: PlayerInterface;
  receiver: PlayerInterface | null;
  createdBy: PlayerInterface;
  approvedBy: Date | null;
  description: TransactionDescription;
  completedAt: Date;
}
