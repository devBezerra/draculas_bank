import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { BackArrowComponent } from '../../../../shared/components/back-arrow/back-arrow.component';
import {
  BuyPropertyDto,
  CreateTransferDto,
  TransfersService,
} from '../../transfers.service';
import { SuccessModalComponent } from '../../../../shared/components/success-modal-check-modal/success-modal-check-modal.component';
import { PlayersService } from '../../../player/player.service';
import { TransactionDescription } from '@draculas-bank/shared';
import { PropertyPurchaseData } from '../../../property/interfaces/property-purchase-data.interface';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';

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
  imports: [
    BackArrowComponent,
    SuccessModalComponent,
    FormsModule,
    DecimalPipe,
  ],
  templateUrl: './transfer-confirmation.component.html',
})
export class TransferConfirmationComponent implements OnInit {
  protected roomId!: number;
  protected transfer: TransferConfirmationData | null = null;
  protected showSuccessModal = false;
  protected player = this.playerService.player();
  protected purchase: PropertyPurchaseData | null = null;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly transfersService: TransfersService,
    private readonly playerService: PlayersService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
  }

  ngOnInit(): void {
    const state =
      this.router.getCurrentNavigation()?.extras.state ?? history.state;

    this.purchase = state?.['purchase'] ?? null;

    if (this.purchase) {
      this.transfer = {
        receiverId: null,
        description: TransactionDescription.BUY,
        descriptionLabel: this.purchase.isAuction
          ? `Leilão: ${this.purchase.title}`
          : `Compra de propriedade: ${this.purchase.title}`,
        amount: this.purchase.buyValue,
        receiverName: 'Banco',
      };
    } else {
      this.transfer = state?.['transfer'] ?? null;
    }

    if (!this.transfer) {
      this.cancel();
      return;
    }

    if (state?.['passwordConfirmed']) {
      if (this.purchase) {
        this.createPurchase();
      } else {
        this.createTransfer();
      }
    }
  }

  confirm(): void {
    if (!this.transfer || !this.player) return;

    if (this.purchase) {
      this.confirmPurchase();
      return;
    }

    const dto: CreateTransferDto = {
      receiverId: this.transfer.receiverId,
      description: this.transfer.description,
      amount: this.transfer.amount,
    };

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

  private confirmPurchase(): void {
    if (!this.purchase) return;

    if (this.player && this.player.disabledPassword) {
      this.createPurchase();
      return;
    }

    this.router.navigate(['/game', this.roomId, 'confirmation-password'], {
      state: {
        purpose: 'BUY_PROPERTY',
        purchase: this.purchase,
      },
    });
  }

private createPurchase(): void {
  if (!this.purchase || !this.transfer) return;

  const dto: BuyPropertyDto = {
    propertyId: this.purchase.propertyId,
    type: this.purchase.type,
  };

  this.transfersService.buyProperty(dto).subscribe({
    next: () => {
      this.showSuccessModal = true;
    },
    error: (error) => {
      console.error('Erro ao comprar propriedade:', error);
    },
  });
}
}
