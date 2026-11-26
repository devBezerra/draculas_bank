import { TransferReason } from '../../modules/transfers/interfaces/transfer-reason.interface';
import { TransferConfirmDto } from '../../modules/transfers/transfers.service';
import { TransactionDescription } from '../enums/transaction.enum';
import { reasons } from './transfer-default-reasons';

export const getDefaultTransferState = (
  transaction: TransactionDescription,
): TransferConfirmDto => {
  const selectedReason: TransferReason = reasons.find(
    (item) => item.value === transaction,
  )!;

  const state: TransferConfirmDto = {
    amount: selectedReason.defaultAmount!,
    receiverId: null,
    description: selectedReason.value,
    descriptionLabel: selectedReason.label,
    receiverName: 'Banco',
  };

  return state;
};
