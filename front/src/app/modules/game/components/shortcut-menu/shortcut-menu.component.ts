import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ShortcutInterface } from '../../../../shared/interfaces/shortcut-button.interface';
import { ShortcutButtonComponent } from '../shortcut-button/shortcut-button.component';

@Component({
  selector: 'sb-shortcut-menu',
  standalone: true,
  imports: [CommonModule, ShortcutButtonComponent],
  templateUrl: './shortcut-menu.component.html',
})
export class ShortcutMenuComponent {
  protected roomId!: number;

  protected shortcuts: ShortcutInterface[] = [];

  constructor(private readonly route: ActivatedRoute) {
    this.roomId = Number(this.route.snapshot.paramMap.get('roomId'));

    this.shortcuts = [
      {
        description: 'Transferências',
        icon: 'transfer',
        path: `/game/${this.roomId}/transfers`,
      },
      {
        description: 'Cobranças',
        icon: 'receipt',
        path: `/game/${this.roomId}/chargers`,
      },
      {
        description: 'Sala',
        icon: 'users',
        path: `/game/${this.roomId}/players`,
      },
      {
        description: 'Propriedades',
        icon: 'house',
        path: `/game/${this.roomId}/properties`,
      },
    ];
  }
}
