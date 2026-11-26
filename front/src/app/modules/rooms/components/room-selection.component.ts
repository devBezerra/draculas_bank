import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { RoomInterface } from '../interfaces/room.interface';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  imports: [CommonModule],
  selector: 'sb-room-selection',
  standalone: true,
  templateUrl: './room-selection.component.html',
})
export class RoomSelectionComponent {
  @Input() rooms: RoomInterface[] = [];
  
  @Output() enterRoom = new EventEmitter<RoomInterface>();
  
  private readonly router = inject(Router);

  selectedRoom: RoomInterface | null = null;

  selectRoom(room: RoomInterface): void {
    this.selectedRoom = room;
  }

  isSelected(room: RoomInterface): boolean {
    return this.selectedRoom?.id === room.id;
  }

  backToHome(): void {
    this.router.navigate(['/']);
  }

  enter(): void {
    if (!this.selectedRoom) return;

    this.enterRoom.emit(this.selectedRoom);
  }
}
