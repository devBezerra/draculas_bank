import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { BackArrowComponent } from '../../../../shared/components/back-arrow/back-arrow.component';
import { SuccessModalComponent } from '../../../../shared/components/success-modal-check-modal/success-modal-check-modal.component';
import { ChargersService, CreateChargerDto } from '../../chargers.service';
import { TransactionDescription } from '@draculas-bank/shared';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

interface ChargerConfirmationData {
  senderId: number | null;
  description: TransactionDescription;
  descriptionLabel: string;
  amount: number;
  receiverName: string;
}

@Component({
  selector: 'charger-confirmation',
  standalone: true,
  imports: [BackArrowComponent, SuccessModalComponent],
  templateUrl: './charger-confirmation.component.html',
})
export class ChargerConfirmationComponent implements OnInit {
  protected roomId!: number;
  protected charger: ChargerConfirmationData | null = null;
  protected showSuccessModal = false;
  private destroyRef = inject(DestroyRef);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly chargersService: ChargersService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
  }

  ngOnInit(): void {
    const navigationState = this.router.getCurrentNavigation()?.extras.state;

    this.charger =
      navigationState?.['charger'] ?? history.state?.charger ?? null;

    if (!this.charger) {
      this.cancel();
    }
  }

  confirm(): void {
    if (!this.charger) return;
    const dto: CreateChargerDto = {
      senderId: this.charger.senderId ?? null,
      description: this.charger.description,
      amount: this.charger.amount,
    };

    this.chargersService
      .createCharge(dto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.showSuccessModal = true;
        },
        error: (error) => {
          console.error('Erro criar a cobrança:', error);
        },
      });
  }

  closeSuccessModal(): void {
    this.showSuccessModal = false;

    this.router.navigate(['/game', this.roomId]);
  }

  cancel(): void {
    this.router.navigate(['/game', this.roomId, 'charger']);
  }
}
