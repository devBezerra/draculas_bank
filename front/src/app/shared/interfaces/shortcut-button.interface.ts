import { BoardItemInterface } from '../../modules/property/interfaces/board-item.interface';
import { TransferConfirmDto } from '../../modules/transfers/transfers.service';

export interface PropertyPurchaseData {
  propertyId: number;
  type: BoardItemInterface;
  title: string;
  buyValue: number;
}

export interface ShortcutState {
  transfer?: TransferConfirmDto;
  purchase?: PropertyPurchaseData;
}

export interface ShortcutInterface {
  description: string;
  icon: string;
  path: string;
  state?: ShortcutState;
}