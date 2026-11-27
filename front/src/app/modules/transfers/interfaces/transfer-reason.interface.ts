import { TransactionDescription } from "@draculas-bank/shared";

export interface TransferReason {
  value: TransactionDescription;
  label: string;
  defaultAmount?: number;
  allowedRecipients: ('bank' | 'player')[];
  allowedSenders?: ('bank' | 'player')[];
}
