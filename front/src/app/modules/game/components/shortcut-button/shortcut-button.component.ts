import { Component, Input } from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ShortcutInterface } from '../../../../shared/interfaces/shortcut-button.interface';

@Component({
  selector: 'sb-shortcut-button',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './shortcut-button.component.html',
})
export class ShortcutButtonComponent {
  @Input() shortcut!: ShortcutInterface;
}
