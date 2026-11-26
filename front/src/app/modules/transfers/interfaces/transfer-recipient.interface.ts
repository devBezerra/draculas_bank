export interface TransferRecipient {
  id: number | null;
  name: string;
  type: 'bank' | 'player';
}