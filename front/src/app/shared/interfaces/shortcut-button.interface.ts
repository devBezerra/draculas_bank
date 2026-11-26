import { TransferConfirmDto } from "../../modules/transfers/transfers.service";

export interface ShortcutInterface {
  description: string;
  icon: string;
  path: string;
  state?: TransferConfirmDto
}
