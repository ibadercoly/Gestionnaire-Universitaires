import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { StudentsService } from '../students.service';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './student-form.component.html',
  styleUrl: './student-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentFormComponent {
  private readonly studentsService = inject(StudentsService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  /** Bindé depuis le segment de route `:id` (voir app.routes.ts) ; absent en mode création. */
  readonly id = input<string>();

  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly saving = signal(false);
  readonly submitError = signal<string | null>(null);

  readonly form = this.formBuilder.nonNullable.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    program: ['', [Validators.required]]
  });

  constructor() {
    effect(() => {
      const studentId = this.id();
      if (!studentId) {
        this.loading.set(false);
        return;
      }

      this.loading.set(true);
      this.loadError.set(false);

      this.studentsService.getStudentById(studentId).subscribe({
        next: (student) => {
          this.form.patchValue(student);
          this.loading.set(false);
        },
        error: () => {
          this.loadError.set(true);
          this.loading.set(false);
        }
      });
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.submitError.set(null);

    const payload = this.form.getRawValue();
    const studentId = this.id();
    const request$ = studentId
      ? this.studentsService.updateStudent(studentId, payload)
      : this.studentsService.createStudent(payload);

    request$.subscribe({
      next: () => this.router.navigateByUrl('/students'),
      error: () => {
        this.submitError.set("L'enregistrement a échoué. Veuillez réessayer.");
        this.saving.set(false);
      }
    });
  }
}
