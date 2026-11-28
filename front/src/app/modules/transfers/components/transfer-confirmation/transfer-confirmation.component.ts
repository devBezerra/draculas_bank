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
import { BuildHouseData } from '../../../property/interfaces/build-house-data.interface';
import { PropertyService } from '../../../property/property.service';
import { BuildHotelData } from '../../../property/interfaces/build-hotel-data.interface';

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
  protected buildHouse: BuildHouseData | null = null;
  protected buildHotel: BuildHotelData | null = null;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly transfersService: TransfersService,
    private readonly playerService: PlayersService,
    private readonly propertyService: PropertyService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
  }

  ngOnInit(): void {
    const state =
      this.router.getCurrentNavigation()?.extras.state ?? history.state;

    this.purchase = state?.['purchase'] ?? null;
    this.buildHouse = state?.['buildHouse'] ?? null;
    this.buildHotel = state?.['buildHotel'] ?? null;

    if (this.purchase) {
      this.transfer = {
        receiverId: null,
        description: TransactionDescription.BUY,
        descriptionLabel: `Compra de propriedade: ${this.purchase.title}`,
        amount: this.purchase.buyValue,
        receiverName: 'Banco',
      };
    } else if (this.buildHouse) {
      this.transfer = {
        receiverId: null,
        description: TransactionDescription.BUILDHOUSE,
        descriptionLabel: `Construção de casa: ${this.buildHouse.title}`,
        amount: this.buildHouse.amount,
        receiverName: 'Banco',
      };
    } else if (this.buildHotel) {
      this.transfer = {
        receiverId: null,
        description: TransactionDescription.BUILDHOTEL,
        descriptionLabel: `Construção de hotel: ${this.buildHotel.title}`,
        amount: this.buildHotel.amount,
        receiverName: 'Banco',
      };
    } else if (this.buildHotel) {
      this.createBuildHotel();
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
      } else if (this.buildHouse) {
        this.createBuildHouse();
      } else if (this.buildHotel) {
        this.createBuildHotel();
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

    if (this.buildHouse) {
      this.confirmBuildHouse();
      return;
    }

    if (this.buildHotel) {
      this.confirmBuildHotel();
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

  private confirmBuildHouse(): void {
    if (!this.buildHouse) return;

    if (this.player && this.player.disabledPassword) {
      this.createBuildHouse();
      return;
    }

    this.router.navigate(['/game', this.roomId, 'confirmation-password'], {
      state: {
        purpose: 'BUILD_HOUSE',
        buildHouse: this.buildHouse,
      },
    });
  }

  private createBuildHouse(): void {
    if (!this.buildHouse) return;

    this.propertyService
      .buildHouse({
        propertyId: this.buildHouse.propertyId,
      })
      .subscribe({
        next: () => {
          this.showSuccessModal = true;
        },
        error: (error) => {
          console.error('Erro ao construir casa:', error);
        },
      });
  }

  private confirmBuildHotel(): void {
    if (!this.buildHotel) return;

    if (this.player && this.player.disabledPassword) {
      this.createBuildHotel();
      return;
    }

    this.router.navigate(['/game', this.roomId, 'confirmation-password'], {
      state: {
        purpose: 'BUILD_HOTEL',
        buildHotel: this.buildHotel,
      },
    });
  }

  private createBuildHotel(): void {
    if (!this.buildHotel) return;

    this.propertyService
      .buildHotel({
        propertyId: this.buildHotel.propertyId,
      })
      .subscribe({
        next: () => {
          this.showSuccessModal = true;
        },
        error: (error) => {
          console.error('Erro ao construir hotel:', error);
        },
      });
  }
}
