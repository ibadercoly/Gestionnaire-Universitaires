import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { GradesService } from '../grades.service';

@Component({
  selector: 'app-grade-edit',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './grade-edit.component.html',
  styleUrl: './grade-edit.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GradeEditComponent {
  private readonly gradesService = inject(GradesService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  /** Bindé depuis le segment de route `:id` (voir app.routes.ts). */
  readonly id = input.required<string>();

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal(false);

  readonly form = this.formBuilder.group({
    value: [0, [Validators.required, Validators.min(0)]],
    comment: ['']
  });

  constructor() {
    effect(() => {
      const gradeId = this.id();
      this.loading.set(true);
      this.loadError.set(false);

      this.gradesService.getGradeById(gradeId).subscribe({
        next: (grade) => {
          this.form.patchValue({ value: grade.value, comment: grade.comment ?? '' });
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
    const { value, comment } = this.form.getRawValue();

    this.gradesService.updateGrade(this.id(), { value: value ?? 0, comment: comment ?? undefined }).subscribe({
      next: () => this.router.navigateByUrl('/grades'),
      error: () => this.saving.set(false)
    });
  }
}
