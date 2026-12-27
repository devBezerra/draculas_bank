import { Component, DestroyRef, inject, OnInit } from '@angular/core';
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
import { PropertyService } from '../../../property/property.service';
import {
  ConstructionAction,
  ConstructionActionType,
} from '../../../property/interfaces/construction-action.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
  imports: [BackArrowComponent, SuccessModalComponent, FormsModule],
  templateUrl: './transfer-confirmation.component.html',
})
export class TransferConfirmationComponent implements OnInit {
  protected roomId!: number;
  protected transfer: TransferConfirmationData | null = null;
  protected showSuccessModal = false;
  protected player = this.playerService.player();
  protected purchase: PropertyPurchaseData | null = null;
  protected constructionAction: ConstructionAction | null = null;
  private destroyRef = inject(DestroyRef);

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
    this.constructionAction = state?.['constructionAction'] ?? null;

    if (this.purchase) {
      this.transfer = {
        receiverId: null,
        description: TransactionDescription.BUY,
        descriptionLabel: `Compra de propriedade: ${this.purchase.title}`,
        amount: this.purchase.buyValue,
        receiverName: 'Banco',
      };
    } else if (this.constructionAction) {
      const labels: Record<ConstructionActionType, string> = {
        BUILD_HOUSE: 'Construção de casa',
        BUILD_HOTEL: 'Construção de hotel',
        SELL_HOUSE: 'Venda de casa',
        SELL_HOTEL: 'Venda de hotel',
      };

      const descriptions: Record<
        ConstructionActionType,
        TransactionDescription
      > = {
        BUILD_HOUSE: TransactionDescription.BUILDHOUSE,
        BUILD_HOTEL: TransactionDescription.BUILDHOTEL,
        SELL_HOUSE: TransactionDescription.SELLHOUSE,
        SELL_HOTEL: TransactionDescription.SELLHOTEL,
      };

      this.transfer = {
        receiverId: null,
        description: descriptions[this.constructionAction.type],
        descriptionLabel: `${labels[this.constructionAction.type]}: ${this.constructionAction.title}`,
        amount: this.constructionAction.amount,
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
      } else if (this.constructionAction) {
        this.createConstructionAction();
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

    if (this.constructionAction) {
      this.confirmConstructionAction();
      return;
    }
    const dto: CreateTransferDto = {
      receiverId: this.transfer.receiverId,
      description: this.transfer.description,
      amount: this.transfer.amount,
    };

    if (this.player.disabledPassword) {
      this.transfersService
        .create(dto)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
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
    this.transfersService
      .create(this.transfer!)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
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

    this.propertyService
      .buyProperty(dto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.showSuccessModal = true;
        },
        error: (error) => {
          console.error('Erro ao comprar propriedade:', error);
        },
      });
  }

  private confirmConstructionAction(): void {
    if (!this.constructionAction) return;

    if (this.player?.disabledPassword) {
      this.createConstructionAction();
      return;
    }

    this.router.navigate(['/game', this.roomId, 'confirmation-password'], {
      state: {
        purpose: 'CONSTRUCTION_ACTION',
        constructionAction: this.constructionAction,
      },
    });
  }

  private createConstructionAction(): void {
    if (!this.constructionAction) return;

    const { type, propertyId } = this.constructionAction;

    const actions = {
      BUILD_HOUSE: () => this.propertyService.buildHouse({ propertyId }),
      BUILD_HOTEL: () => this.propertyService.buildHotel({ propertyId }),
      SELL_HOUSE: () => this.propertyService.sellHouse({ propertyId }),
      SELL_HOTEL: () => this.propertyService.sellHotel({ propertyId }),
    };

    actions[type]()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.showSuccessModal = true;
        },
        error: (error) => {
          console.error('Erro na operação de construção:', error);
        },
      });
  }

  protected get confirmationTitle(): string {
    if (this.constructionAction) {
      return this.constructionAction.type.startsWith('SELL_')
        ? 'Confirmar venda'
        : 'Confirmar construção';
    }

    if (this.purchase) {
      return 'Confirmar compra';
    }

    return 'Confirmar transferência';
  }

  protected get confirmationSubtitle(): string {
    if (this.constructionAction?.type.startsWith('SELL_')) {
      return 'Confira os valores que serão recebidos pela venda';
    }

    if (this.constructionAction) {
      return 'Confira os valores antes de realizar a construção';
    }

    if (this.purchase) {
      return 'Confira os dados antes de comprar a propriedade';
    }

    return 'Confira os dados antes de continuar';
  }

  protected get amountLabel(): string {
    return this.constructionAction?.type.startsWith('SELL_')
      ? 'Valor que você vai receber'
      : 'Valor da operação';
  }

  protected get confirmButtonLabel(): string {
    if (this.constructionAction?.type.startsWith('SELL_')) {
      return 'Confirmar venda';
    }

    if (this.constructionAction) {
      return 'Confirmar construção';
    }

    if (this.purchase) {
      return 'Confirmar compra';
    }

    return 'Confirmar transferência';
  }
}
