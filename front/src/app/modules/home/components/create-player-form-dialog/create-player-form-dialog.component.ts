import {
  Component,
  ElementRef,
  EventEmitter,
  Output,
  ViewChild,
} from '@angular/core';

import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ValidateRequired } from '../../../../shared/validators/required.validator';
import { CreatePlayerInterface } from '../../interfaces/create-player.interface';
import { PawnEnum, PawnsOptions } from '../../../../shared/enums/pawn.enum';

@Component({
  selector: 'sb-create-player-form-dialog',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './create-player-form-dialog.component.html',
})
export class CreatePlayerFormDialogComponent {
  @ViewChild('modal')
  modal!: ElementRef<HTMLDialogElement>;

  @Output()
  createPlayer = new EventEmitter<CreatePlayerInterface>();

  passwordInput: boolean = true;

  form!: FormGroup;

  pawnsOptions = PawnsOptions;

  constructor() {
    this.initForm();
  }

  private initForm(): void {
    this.form = new FormGroup({
      name: new FormControl(null, [ValidateRequired]),
      password: new FormControl(null, [
        ValidateRequired,
        Validators.pattern(/^[0-9]+$/),
      ]),
      roomId: new FormControl(null, [
        ValidateRequired,
        Validators.pattern(/^[0-9]+$/),
      ]),
      pawn: new FormControl(null, [ValidateRequired]),
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.createPlayer.emit(this.form.value);
    this.close();
  }

  open(): void {
    this.modal.nativeElement.showModal();
  }

  close(): void {
    this.modal.nativeElement.close();
  }
}
