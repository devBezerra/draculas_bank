import { Component, DestroyRef, inject } from '@angular/core';
import { PlayersService } from '../player/player.service';
import { ShortcutMenuComponent } from './components/shortcut-menu/shortcut-menu.component';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PlayerInterface } from '../player/interfaces/player.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'sb-game',
  standalone: true,
  templateUrl: './game.component.html',
  imports: [ShortcutMenuComponent, RouterLink],
})
export class GameComponent {
  private readonly playerService = inject(PlayersService);
  protected roomId!: number;
  protected historyPath!: string;
  protected myPropertiesPath!: string;
  player!: PlayerInterface;
  private destroyRef = inject(DestroyRef);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
  ) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));
    this.historyPath = `/game/${this.roomId}/history`;
    this.myPropertiesPath = `/game/${this.roomId}/my-properties`;
    this.getMe();
  }

  private getMe() {
    this.playerService
      .getMe()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.player = response;
        },
        error: (error) => {
          console.error('Erro ao procurar o jogador:', error);
        },
      });
  }

  protected onDisabledPasswordChange(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.checked) {
      this.router.navigate(['/game', this.roomId, 'confirmation-password'], {
        state: {
          purpose: 'DISABLE_PASSWORD',
          returnUrl: this.router.url,
        },
      });

      return;
    }

    this.updateDisabledPassword(false);
  }

  protected updateDisabledPassword(disabledPassword: boolean): void {
    this.playerService
      .updateDisabledPassword(disabledPassword)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.playerService.updatePlayer({
            disabledPassword,
          });
        },
        error: (error) => {
          console.error('Erro ao atualizar configuração de senha:', error);
        },
      });
  }
}
