import {
  Component,
  ElementRef,
  EventEmitter,
  Output,
  ViewChild,
} from '@angular/core';

import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ValidateRequired } from '../../../../shared/validators/required.validator';

@Component({
  selector: 'sb-create-room-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './create-room-form-dialog.component.html',
})
export class CreateRoomFormDialogComponent {
  @ViewChild('modal')
  modal!: ElementRef<HTMLDialogElement>;

  @Output()
  createRoom = new EventEmitter<{ name: string }>();

  form!: FormGroup;

  constructor() {
    this.initForm();
  }

  private initForm(): void {
    this.form = new FormGroup({
      name: new FormControl(null, [ValidateRequired]),
      password: new FormControl(null, [ValidateRequired]),
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.createRoom.emit(this.form.value);
    this.close();
  }

  open(): void {
    this.modal.nativeElement.showModal();
  }

  close(): void {
    this.modal.nativeElement.close();
  }
}
