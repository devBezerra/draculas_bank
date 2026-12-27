import { Component, DestroyRef, inject } from '@angular/core';
import { BackArrowComponent } from '../../shared/components/back-arrow/back-arrow.component';
import { ActivatedRoute } from '@angular/router';
import { ShortcutInterface } from '../../shared/interfaces/shortcut-button.interface';
import { ShortcutButtonComponent } from '../game/components/shortcut-button/shortcut-button.component';
import { TransfersService } from './transfers.service';
import { TransactionInterface } from './interfaces/transaction.interface';
import { DatePipe } from '@angular/common';
import { getTransferReasonLabel } from '../../shared/helpers/transfer-reason.helper';
import { TransactionDescription } from '@draculas-bank/shared';
import { getDefaultTransferState } from '../../shared/constants/transfer-default';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'transfers',
  standalone: true,
  imports: [BackArrowComponent, ShortcutButtonComponent, DatePipe],
  templateUrl: './transfers.component.html',
})
export class TransfersComponent {
  protected roomId!: number;
  protected shortcuts: ShortcutInterface[] = [];
  protected lastTransaction: TransactionInterface | null = null;
  private destroyRef = inject(DestroyRef);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly transfersService: TransfersService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));

    this.shortcuts = [
      {
        description: 'Nova Transferência',
        icon: 'plus',
        path: `/game/${this.roomId}/transfers/new-transfer`,
      },
      {
        description: 'Histórico de Transferências',
        icon: 'history',
        path: `/game/${this.roomId}/transfers/historic`,
      },
      {
        description: 'Ler QR Code',
        icon: 'qrcode',
        path: `/game/${this.roomId}/transfers/qrcode`,
      },
      {
        description: 'Pagar Imposto de Renda',
        icon: 'tax',
        path: `/game/${this.roomId}/transfers/confirm`,
        state: {
          transfer: getDefaultTransferState(TransactionDescription.INCOMETAX),
        },
      },
      {
        description: 'Pagar Taxa de Riqueza',
        icon: 'money',
        path: `/game/${this.roomId}/transfers/confirm`,
        state: {
          transfer: getDefaultTransferState(TransactionDescription.WEALTHTAX),
        },
      },
      {
        description: 'Pagar Saída da Prisão',
        icon: 'prison',
        path: `/game/${this.roomId}/transfers/confirm`,
        state: {
          transfer: getDefaultTransferState(TransactionDescription.EXITPRISON),
        },
      },
    ];

    this.setLastTransfer();
  }

  setLastTransfer(): void {
    const limit = 1;
    this.transfersService
      .getPlayerHistory(limit, undefined, 'TRANSFER')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.lastTransaction = response.data[0];
        },
        error: (error) => {
          console.error('Erro ao procurar as salas:', error);
        },
      });
  }

  protected getReasonLabel(description: TransactionDescription): string {
    return getTransferReasonLabel(description);
  }
}
