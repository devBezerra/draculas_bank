import { Component, DestroyRef, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { BackArrowComponent } from '../../../../shared/components/back-arrow/back-arrow.component';
import { PlayersService } from '../../../player/player.service';
import { PlayerInterface } from '../../../player/interfaces/player.interface';
import { TransferRecipient } from '../../interfaces/transfer-recipient.interface';
import { reasons } from '../../../../shared/constants/transfer-default-reasons';
import { TransferConfirmDto } from '../../transfers.service';
import { TransactionDescription } from '@draculas-bank/shared';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'new-transfer',
  standalone: true,
  imports: [BackArrowComponent, ReactiveFormsModule],
  templateUrl: './new-transfer.component.html',
})
export class NewTransferComponent {
  protected roomId!: number;
  protected reasons = reasons;
  private player = this.playersService.player();
  private destroyRef = inject(DestroyRef);

  protected recipients: TransferRecipient[] = [
    {
      id: null,
      name: 'Banco',
      type: 'bank',
    },
  ];

  protected filteredRecipients = [...this.recipients];

  protected form = this.formBuilder.group({
    receiverId: ['', Validators.required],
    description: ['', Validators.required],
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly formBuilder: FormBuilder,
    private readonly playersService: PlayersService,
    private readonly router: Router,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));

    this.form.controls.description.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((description) => {
        this.onReasonChange(description as TransactionDescription | null);
      });

    this.findPlayers();
  }

  private findPlayers(): void {
    this.playersService
      .findRoomPlayers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const otherPlayers = response.filter(
            (player: PlayerInterface) => player.id !== this.player!.id,
          );
          this.loadRecipients(otherPlayers);
        },
        error: (error) => {
          console.error('Erro ao procurar os players:', error);
        },
      });
  }

  onAmountInput(event: Event): void {
    const input = event.target as HTMLInputElement;

    const digits = input.value.replace(/\D/g, '');
    const amount = digits ? Number(digits) : null;

    input.value = amount !== null ? `R$ ${amount.toLocaleString('pt-BR')}` : '';

    this.form.get('amount')?.setValue(amount, {
      emitEvent: false,
    });
  }

  private loadRecipients(players: PlayerInterface[]): void {
    this.recipients = [
      {
        id: null,
        name: 'Banco',
        type: 'bank',
      },
      ...players.map((player) => ({
        id: player.id,
        name: player.name,
        type: 'player' as const,
      })),
    ];

    this.filteredRecipients = [...this.recipients];
  }

  private onReasonChange(reason: TransactionDescription | null): void {
    const selectedReason = this.reasons.find((item) => item.value === reason);

    if (!selectedReason) {
      this.filteredRecipients = [];
      return;
    }

    this.form.controls.amount.setValue(selectedReason.defaultAmount ?? null);

    this.filteredRecipients = this.recipients.filter((recipient) =>
      selectedReason.allowedRecipients.includes(recipient.type),
    );

    const currentReceiver = this.form.controls.receiverId.value;

    if (
      !this.filteredRecipients.some(
        (recipient) => String(recipient.id) === currentReceiver,
      )
    ) {
      this.form.controls.receiverId.setValue('');
    }
  }

  continue(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.getRawValue();

    const recipient = this.recipients.find(
      (item) => String(item.id ?? 'bank') === formValue.receiverId,
    );

    const reason = this.reasons.find(
      (item) => item.value === formValue.description,
    );

    const transfer: TransferConfirmDto = {
      receiverId:
        formValue.receiverId === 'bank' ? null : Number(formValue.receiverId),
      description: formValue.description as TransactionDescription,
      descriptionLabel: reason?.label ?? '',
      amount: Number(formValue.amount),
      receiverName: recipient?.name ?? '',
    };

    this.router.navigate(['/game', this.roomId, 'transfers', 'confirm'], {
      state: { transfer },
    });
  }

  back(): void {
    this.router.navigate(['/game', this.roomId, 'transfers']);
  }
}
