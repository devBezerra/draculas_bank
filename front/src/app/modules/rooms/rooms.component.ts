import { Component, DestroyRef, inject } from '@angular/core';
import { Router } from '@angular/router';

import { RoomsService } from './rooms.service';
import { RoomInterface } from './interfaces/room.interface';
import { RoomSelectionComponent } from './components/room-selection.component';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'rooms',
  standalone: true,
  imports: [RoomSelectionComponent, CommonModule],
  templateUrl: './rooms.component.html',
})
export class RoomsComponent {
  private readonly roomsService = inject(RoomsService);
  private readonly router = inject(Router);
  private destroyRef = inject(DestroyRef);

  rooms: RoomInterface[] = [];

  constructor() {
    this.getRooms();
  }

  private getRooms(): void {
    this.roomsService
      .findAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.rooms = response.data;
        },
        error: (error) => {
          console.error('Erro ao procurar as salas:', error);
        },
      });
  }

  protected onEnterRoom(room: RoomInterface): void {
    this.router.navigate(['/host', room.id]);
  }
}
