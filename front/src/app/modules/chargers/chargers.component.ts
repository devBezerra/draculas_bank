import { Component, DestroyRef, inject } from '@angular/core';
import { BackArrowComponent } from '../../shared/components/back-arrow/back-arrow.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ShortcutInterface } from '../../shared/interfaces/shortcut-button.interface';
import { ShortcutButtonComponent } from '../game/components/shortcut-button/shortcut-button.component';
import { getTransferReasonLabel } from '../../shared/helpers/transfer-reason.helper';
import { ChargersService } from './chargers.service';
import { TransactionInterface } from '../transfers/interfaces/transaction.interface';
import { PlayersService } from '../player/player.service';
import { SuccessModalComponent } from '../../shared/components/success-modal-check-modal/success-modal-check-modal.component';
import { TransactionDescription } from '@draculas-bank/shared';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'chargers',
  standalone: true,
  imports: [BackArrowComponent, ShortcutButtonComponent, SuccessModalComponent],
  templateUrl: './chargers.component.html',
})
export class ChargersComponent {
  protected roomId!: number;
  protected shortcuts: ShortcutInterface[] = [];
  protected pendentChargers: TransactionInterface[] = [];
  protected showSuccessModal = false;
  private destroyRef = inject(DestroyRef);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly chargersService: ChargersService,
    private readonly playerService: PlayersService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));

    this.shortcuts = [
      {
        description: 'Nova Cobrança',
        icon: 'plus',
        path: `/game/${this.roomId}/chargers/new-charger`,
      },
      {
        description: 'Histórico de Cobranças',
        icon: 'history',
        path: `/game/${this.roomId}/chargers/historic`,
      },
      {
        description: 'Gerar QR code',
        icon: 'qrcode',
        path: `/game/${this.roomId}/chargers/qrcode`,
      },
    ];

    this.getPendentChargers();
  }

  protected getReasonLabel(description: TransactionDescription): string {
    return getTransferReasonLabel(description);
  }

  private getPendentChargers(): void {
    this.chargersService.findPlayerChargerPendent()
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: (response) => {
        this.pendentChargers = response;
      },
      error: (error) => {
        console.error('Erro ao procurar as cobranças pendentes:', error);
      },
    });
  }

  protected handleChargerAction(
    chargerId: number,
    action: 'APPROVE' | 'REJECT',
  ): void {
    const player = this.playerService.player();

    if (!player) return;

    if (player.disabledPassword) {
      this.executeChargerAction(chargerId, action);
      return;
    }

    this.router.navigate(['/game', this.roomId, 'confirmation-password'], {
      state: {
        purpose: 'CHARGER_ACTION',
        chargerId,
        action,
        returnUrl: this.router.url,
      },
    });
  }

  private executeChargerAction(
    chargerId: number,
    action: 'APPROVE' | 'REJECT',
  ): void {
    const request =
      action === 'APPROVE'
        ? this.chargersService.approveCharger(chargerId)
        : this.chargersService.rejectCharger(chargerId);

    request
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: () => {
        this.showSuccessModal = true;
        this.getPendentChargers();
      },
      error: (error) => {
        console.error('Erro ao processar cobrança:', error);
      },
    });
  }

  protected approveCharger(chargerId: number): void {
    this.handleChargerAction(chargerId, 'APPROVE');
  }

  protected rejectCharger(chargerId: number): void {
    this.handleChargerAction(chargerId, 'REJECT');
  }

  closeSuccessModal(): void {
    this.showSuccessModal = false;

    this.router.navigate(['/game', this.roomId]);
  }
}
