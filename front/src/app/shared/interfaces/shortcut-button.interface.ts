import { PropertyPurchaseData } from '../../modules/property/interfaces/property-purchase-data.interface';
import { TransferConfirmDto } from '../../modules/transfers/transfers.service';

export interface ShortcutState {
  transfer?: TransferConfirmDto;
  purchase?: PropertyPurchaseData;
}

export interface ShortcutInterface {
  description: string;
  icon: string;
  path: string;
  state?: ShortcutState;
  disabled?: boolean;
}
