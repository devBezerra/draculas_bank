import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { BackArrowComponent } from '../../../../shared/components/back-arrow/back-arrow.component';
import { TransactionDescription } from '../../../../shared/enums/transaction.enum';
import { CreateTransferDto, TransfersService } from '../../transfers.service';
import { SuccessModalComponent } from '../../../../shared/components/success-modal-check-modal/success-modal-check-modal.component';
import { PlayersService } from '../../../player/player.service';

interface TransferConfirmationData {
  receiverId: number | null;
  description: TransactionDescription;
  descriptionLabel: string;
  amount: number;
  receiverName: string;
}

@Component({
  selector: 'transfer-confirmation',
  standalone: true,
  imports: [BackArrowComponent, SuccessModalComponent],
  templateUrl: './transfer-confirmation.component.html',
})
export class TransferConfirmationComponent implements OnInit {
  protected roomId!: number;
  protected transfer: TransferConfirmationData | null = null;
  protected showSuccessModal = false;
  protected player = this.playerService.player();

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly transfersService: TransfersService,
    private readonly playerService: PlayersService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
  }

  ngOnInit(): void {
    const navigationState = this.router.getCurrentNavigation()?.extras.state;
    const state = navigationState ?? history.state;

    this.transfer = state?.['transfer'] ?? null;

    if (!this.transfer) {
      this.cancel();
      return;
    }

    if (state?.['passwordConfirmed']) {
      this.createTransfer();
    }
  }

  confirm(): void {
    if (!this.transfer) return;

    if (!this.player) return;

    const dto: CreateTransferDto = {
      receiverId: this.transfer.receiverId ?? null,
      description: this.transfer.description,
      amount: this.transfer.amount,
    };

    console.log(this.player);

    if (this.player.disabledPassword) {
      this.transfersService.create(dto).subscribe({
        next: () => {
          this.showSuccessModal = true;
        },
        error: (error) => {
          console.error('Erro ao criar transferência:', error);
        },
      });

      return;
    }

    this.router.navigate(['/game', this.roomId, 'confirmation-password'], {
      state: { dto },
    });
  }

  private createTransfer(): void {
    this.transfersService.create(this.transfer!).subscribe({
      next: () => {
        this.showSuccessModal = true;
      },
      error: (error) => {
        console.error('Erro ao criar jogador:', error);
      },
    });
  }

  closeSuccessModal(): void {
    this.showSuccessModal = false;

    this.router.navigate(['/game', this.roomId]);
  }

  cancel(): void {
    this.router.navigate(['/game', this.roomId, 'transfers']);
  }
}
