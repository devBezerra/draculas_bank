import { Component, DestroyRef, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { BackArrowComponent } from '../../../../shared/components/back-arrow/back-arrow.component';
import { PlayersService } from '../../../player/player.service';
import { PlayerInterface } from '../../../player/interfaces/player.interface';
import { reasons } from '../../../../shared/constants/transfer-default-reasons';
import { TransferRecipient } from '../../../transfers/interfaces/transfer-recipient.interface';
import { TransactionDescription } from '@draculas-bank/shared';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'new-charger',
  standalone: true,
  imports: [BackArrowComponent, ReactiveFormsModule],
  templateUrl: './new-charger.component.html',
})
export class NewChargerComponent {
  protected roomId!: number;
  protected chargeReasons = reasons.filter((reason) => reason.allowedSenders);

  protected recipients: TransferRecipient[] = [
    {
      id: null,
      name: 'Banco',
      type: 'bank',
    },
  ];

  protected filteredRecipients = [...this.recipients];

  protected form = this.formBuilder.group({
    senderId: ['', Validators.required],
    description: ['', Validators.required],
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
  });

  private destroyRef = inject(DestroyRef);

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
          this.loadRecipients(response);
        },
        error: (error) => {
          console.error('Erro ao procurar os players:', error);
        },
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
    const selectedReason = this.chargeReasons.find(
      (item) => item.value === reason,
    );

    if (!selectedReason) {
      this.filteredRecipients = [];
      return;
    }

    this.form.controls.amount.setValue(selectedReason.defaultAmount ?? null);

    this.filteredRecipients = this.recipients.filter((recipient) =>
      selectedReason.allowedSenders!.includes(recipient.type),
    );

    const currentReceiver = this.form.controls.senderId.value;

    if (
      !this.filteredRecipients.some(
        (recipient) => String(recipient.id) === currentReceiver,
      )
    ) {
      this.form.controls.senderId.setValue('');
    }
  }

  continue(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.getRawValue();

    const recipient = this.recipients.find(
      (item) => String(item.id ?? 'bank') === formValue.senderId,
    );

    const reason = this.chargeReasons.find(
      (item) => item.value === formValue.description,
    );

    const charger = {
      senderId:
        formValue.senderId === 'bank' ? null : Number(formValue.senderId),
      description: formValue.description as TransactionDescription,
      descriptionLabel: reason?.label ?? '',
      amount: Number(formValue.amount),
      receiverName: recipient?.name ?? '',
    };

    this.router.navigate(['/game', this.roomId, 'chargers', 'confirm'], {
      state: { charger },
    });
  }

  back(): void {
    this.router.navigate(['/game', this.roomId, 'chargers']);
  }
}
