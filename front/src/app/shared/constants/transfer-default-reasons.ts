import { TransferReason } from '../../modules/transfers/interfaces/transfer-reason.interface';
import { TransactionDescription } from '@draculas-bank/shared';

export const reasons: TransferReason[] = [
  {
    value: TransactionDescription.BUY,
    label: 'Compra de propriedade',
    allowedRecipients: ['bank'],
  },
  {
    value: TransactionDescription.HENT,
    label: 'Aluguel',
    allowedRecipients: ['player'],
    allowedSenders: ['player'],
  },
  {
    value: TransactionDescription.HYPOTHEC,
    label: 'Hipotecar casa',
    allowedRecipients: ['player'],
    allowedSenders: ['bank'],
  },
  {
    value: TransactionDescription.PAYHYPOTHEC,
    label: 'Pagamento de hipoteca',
    allowedRecipients: ['bank'],
  },
  {
    value: TransactionDescription.LUCK,
    label: 'Sorte',
    allowedRecipients: ['bank', 'player'],
    allowedSenders: ['bank', 'player'],
  },
  {
    value: TransactionDescription.SAFE,
    label: 'Cofre',
    allowedRecipients: ['bank', 'player'],
    allowedSenders: ['bank', 'player'],
  },
  {
    value: TransactionDescription.INCOMETAX,
    label: 'Imposto de renda',
    defaultAmount: 200,
    allowedRecipients: ['bank'],
  },
  {
    value: TransactionDescription.WEALTHTAX,
    label: 'Taxa de riqueza',
    defaultAmount: 100,
    allowedRecipients: ['bank'],
  },
  {
    value: TransactionDescription.EXITPRISON,
    label: 'Saída da prisão',
    defaultAmount: 50,
    allowedRecipients: ['bank'],
  },
  {
    value: TransactionDescription.BUILDHOUSE,
    label: 'Construção de casa',
    allowedRecipients: ['bank'],
  },
  {
    value: TransactionDescription.BUILDHOTEL,
    label: 'Construção de hotel',
    allowedRecipients: ['bank'],
  },
  {
    value: TransactionDescription.SELLHOUSE,
    label: 'Venda de casa',
    allowedRecipients: ['bank'],
  },
  {
    value: TransactionDescription.SELLHOTEL,
    label: 'Venda de hotel',
    allowedRecipients: ['bank'],
  },
];
