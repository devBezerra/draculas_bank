import { Component, Input } from '@angular/core';

import { RouterLink } from '@angular/router';

@Component({
  selector: 'sb-back-arrow',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './back-arrow.component.html',
})
export class BackArrowComponent {
  @Input({ required: true }) path!: string;
}
