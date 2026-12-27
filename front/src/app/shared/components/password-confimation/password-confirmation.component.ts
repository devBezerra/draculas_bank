import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BackArrowComponent } from '../back-arrow/back-arrow.component';
import { CreateTransferDto } from '../../../modules/transfers/transfers.service';
import { PlayersService } from '../../../modules/player/player.service';
import { ChargersService } from '../../../modules/chargers/chargers.service';
import { PropertyPurchaseData } from '../../../modules/property/interfaces/property-purchase-data.interface';
import { ConstructionAction } from '../../../modules/property/interfaces/construction-action.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'sb-password-confirmation',
  standalone: true,
  imports: [BackArrowComponent],
  templateUrl: './password-confirmation.component.html',
})
export class PasswordConfirmationComponent implements OnInit {
  protected roomId!: number;
  protected dto!: CreateTransferDto;
  protected password: string[] = [];
  protected constructionAction: ConstructionAction | null = null;
  protected purpose: string | null = null;
  protected returnUrl: string | null = null;
  protected chargerId: number | null = null;
  protected chargerAction: 'APPROVE' | 'REJECT' | null = null;
  protected purchase: PropertyPurchaseData | null = null;
  private destroyRef = inject(DestroyRef);

  protected readonly passwordLength = 4;

  protected readonly numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0];

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly playerService: PlayersService,
    private readonly chargersService: ChargersService,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
    this.dto = history.state.dto;
  }

  ngOnInit(): void {
    const state =
      this.router.getCurrentNavigation()?.extras.state ?? history.state;

    this.purpose = state?.['purpose'] ?? null;
    this.returnUrl = state?.['returnUrl'] ?? null;
    this.chargerId = state?.['chargerId'] ?? null;
    this.chargerAction = state?.['action'] ?? null;
    this.dto = state?.['dto'] ?? null;
    this.purchase = state?.['purchase'] ?? null;
    this.constructionAction = state?.['constructionAction'] ?? null;
  }

  protected addNumber(number: number): void {
    if (this.password.length >= this.passwordLength) return;

    this.password.push(number.toString());
  }

  protected removeNumber(): void {
    if (!this.password.length) return;

    this.password.pop();
  }

  protected submit(): void {
    const password = this.password.join('');

    if (!this.isPasswordComplete) return;

    if (this.purpose === 'DISABLE_PASSWORD') {
      this.playerService
        .updateDisabledPassword(true, password)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.playerService.updatePlayer({
              disabledPassword: true,
            });

            this.router.navigateByUrl(this.returnUrl ?? `/game/${this.roomId}`);
          },
          error: (error) => {
            console.error('Erro ao desabilitar senha:', error);
          },
        });

      return;
    }

    if (this.purpose === 'CHARGER_ACTION') {
      if (!this.chargerId || !this.chargerAction) return;

      const request =
        this.chargerAction === 'APPROVE'
          ? this.chargersService.approveCharger(this.chargerId)
          : this.chargersService.rejectCharger(this.chargerId);

      request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: () => {
          this.router.navigateByUrl(
            this.returnUrl ?? `/game/${this.roomId}/chargers`,
          );
        },
        error: (error) => {
          console.error('Erro ao processar cobrança:', error);
        },
      });

      return;
    }

    if (this.purpose === 'CONSTRUCTION_ACTION') {
      this.playerService
        .validatePassword(password)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.router.navigate(
              ['/game', this.roomId, 'transfers', 'confirm'],
              {
                state: {
                  constructionAction: this.constructionAction,
                  passwordConfirmed: true,
                },
              },
            );
          },
          error: (error) => {
            console.error('Senha inválida:', error);
          },
        });

      return;
    }

    if (this.purchase) {
      this.playerService
        .validatePassword(password)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.router.navigate(
              ['/game', this.roomId, 'transfers', 'confirm'],
              {
                state: {
                  purchase: this.purchase,
                  passwordConfirmed: true,
                },
              },
            );
          },
          error: (error) => {
            console.error('Erro ao confirmar senha:', error);
          },
        });

      return;
    }

    if (!this.dto) return;

    this.playerService
      .validatePassword(password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.router.navigate(['/game', this.roomId, 'transfers', 'confirm'], {
            state: {
              transfer: this.dto,
              passwordConfirmed: true,
            },
          });
        },
        error: (error) => {
          console.error('Erro ao confirmar senha:', error);
        },
      });
  }
  protected get isPasswordComplete(): boolean {
    return this.password.length === this.passwordLength;
  }
}
