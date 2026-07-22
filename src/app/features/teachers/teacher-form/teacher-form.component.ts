import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { TEACHER_STATUS_LABELS, TeacherCreatePayload, TeacherStatus } from '../teacher.model';
import { TeachersService } from '../teachers.service';

@Component({
  selector: 'app-teacher-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './teacher-form.component.html',
  styleUrl: './teacher-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TeacherFormComponent {
  private readonly teachersService = inject(TeachersService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  /** Bindé depuis le segment de route `:id` (voir app.routes.ts) ; absent en mode création. */
  readonly id = input<string>();

  readonly statusOptions = Object.entries(TEACHER_STATUS_LABELS).map(([value, label]) => ({
    value: value as TeacherStatus,
    label
  }));

  readonly loading = signal(true);
  readonly loadError = signal(false);
  readonly saving = signal(false);
  readonly submitError = signal<string | null>(null);

  readonly form = this.formBuilder.nonNullable.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    /** Saisie libre séparée par des virgules, convertie en tableau à la soumission. */
    subjectsInput: ['', [Validators.required]],
    status: ['titulaire' as TeacherStatus, [Validators.required]]
  });

  constructor() {
    effect(() => {
      const teacherId = this.id();
      if (!teacherId) {
        this.loading.set(false);
        return;
      }

      this.loading.set(true);
      this.loadError.set(false);

      this.teachersService.getTeacherById(teacherId).subscribe({
        next: (teacher) => {
          this.form.patchValue({
            firstName: teacher.firstName,
            lastName: teacher.lastName,
            email: teacher.email,
            subjectsInput: teacher.subjects.join(', '),
            status: teacher.status
          });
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

    const raw = this.form.getRawValue();
    const payload: TeacherCreatePayload = {
      firstName: raw.firstName,
      lastName: raw.lastName,
      email: raw.email,
      subjects: raw.subjectsInput
        .split(',')
        .map((subject) => subject.trim())
        .filter((subject) => subject.length > 0),
      status: raw.status
    };

    const teacherId = this.id();
    const request$ = teacherId
      ? this.teachersService.updateTeacher(teacherId, payload)
      : this.teachersService.createTeacher(payload);

    request$.subscribe({
      next: () => this.router.navigateByUrl('/teachers'),
      error: () => {
        this.submitError.set("L'enregistrement a échoué. Veuillez réessayer.");
        this.saving.set(false);
      }
    });
  }
}
