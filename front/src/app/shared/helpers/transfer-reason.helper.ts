import { reasons } from '../constants/transfer-default-reasons';
import { TransactionDescription } from '../enums/transaction.enum';

export function getTransferReasonLabel(
  description: TransactionDescription,
): string {
  return (
    reasons.find((reason) => reason.value === description)?.label ?? description
  );
}
