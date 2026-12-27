import { Component, DestroyRef, ViewChild, inject } from '@angular/core';

import { Router } from '@angular/router';
import { CreateRoomFormDialogComponent } from './components/create-room-form-dialog/create-room-form-dialog.component';
import { CreatePlayerFormDialogComponent } from './components/create-player-form-dialog/create-player-form-dialog.component';
import { RoomsService } from '../rooms/rooms.service';
import { PlayersService } from '../player/player.service';
import { AuthService } from '../../auth/auth.service';
import { CreatePlayerInterface } from './interfaces/create-player.interface';
import { CreateRoomInterface } from './interfaces/create-room.interface';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  imports: [CreateRoomFormDialogComponent, CreatePlayerFormDialogComponent],
  selector: 'home-page',
  standalone: true,
  templateUrl: './home-page.component.html',
})
export class HomePageComponent {
  private readonly roomsService = inject(RoomsService);
  private readonly playersService = inject(PlayersService);
  private readonly authService = inject(AuthService);

  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  @ViewChild('createPlayerDialog')
  createPlayerDialog!: CreatePlayerFormDialogComponent;

  @ViewChild('createRoomDialog')
  createRoomDialog!: CreateRoomFormDialogComponent;

  showCreatePlayerDialog(): void {
    this.createPlayerDialog.open();
  }

  showCreateRoomDialog(): void {
    this.createRoomDialog.open();
  }

  protected onCreatePlayer(dto: CreatePlayerInterface): void {
    this.playersService
      .create(dto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const roomId = response.data.player.roomId;
          this.createPlayerDialog.close();

          this.playersService.setPlayer(response.data.player);
          this.authService.setToken(response.data.access_token);

          this.router.navigate([`/game/${roomId}`]);
        },
        error: (error) => {
          console.error('Erro ao criar jogador:', error);
        },
      });
  }

  protected onCreateRoom(dto: CreateRoomInterface): void {
    this.roomsService
      .create(dto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          const room = response.data.room;

          this.createRoomDialog.close();
          this.authService.setToken(response.data.access_token);

          this.router.navigate([`/host/${room.id}`]);
        },
        error: (error) => {
          console.error('Erro ao criar sala:', error);
        },
      });
  }
}
