import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'sb-success-modal-check-modal',
  standalone: true,
  templateUrl: './success-modal-check-modal.component.html',
  styleUrl: './success-modal-check-modal.component.css',
})
export class SuccessModalComponent {
  @Input() visible = false;
  @Input() title = 'Transferência realizada!';
  @Input() message = 'Sua transferência foi concluída com sucesso.';

  @Output() close = new EventEmitter<void>();
}
