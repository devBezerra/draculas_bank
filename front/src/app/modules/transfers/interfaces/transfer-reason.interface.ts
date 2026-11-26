import { TransactionDescription } from '../../../shared/enums/transaction.enum';

export interface TransferReason {
  value: TransactionDescription;
  label: string;
  defaultAmount?: number;
  allowedRecipients: ('bank' | 'player')[];
  allowedSenders?: ('bank' | 'player')[];
}
