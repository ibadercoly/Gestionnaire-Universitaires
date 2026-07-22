import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { timeRangeValidator } from '../../../shared/validators/time-range.validator';
import { findScheduleConflict } from '../schedule-conflict.util';
import { DAY_LABELS, ScheduleSlot } from '../schedule-slot.model';
import { ScheduleService } from '../schedule.service';

@Component({
  selector: 'app-schedule-edit',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './schedule-edit.component.html',
  styleUrl: './schedule-edit.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScheduleEditComponent {
  private readonly scheduleService = inject(ScheduleService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  /** Bindé depuis le segment de route `:id` (voir app.routes.ts) ; absent en mode création. */
  readonly id = input<string>();

  readonly dayOptions = Object.entries(DAY_LABELS).map(([value, label]) => ({ value: Number(value), label }));

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal(false);
  readonly conflictMessage = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);

  private existingSlots: ScheduleSlot[] = [];

  readonly form = this.formBuilder.nonNullable.group(
    {
      courseName: ['', [Validators.required]],
      teacherId: ['', [Validators.required]],
      room: ['', [Validators.required]],
      dayOfWeek: [1, [Validators.required]],
      startTime: ['', [Validators.required]],
      endTime: ['', [Validators.required]]
    },
    { validators: timeRangeValidator('startTime', 'endTime') }
  );

  constructor() {
    effect(() => {
      const slotId = this.id();
      this.loading.set(true);
      this.loadError.set(false);

      // Nécessaire pour la détection de conflit : la liste complète des créneaux existants.
      this.scheduleService.getFullSchedule().subscribe({
        next: (slots) => {
          this.existingSlots = slots;

          if (!slotId) {
            this.loading.set(false);
            return;
          }

          const slot = slots.find((existing) => existing.id === slotId);
          if (!slot) {
            this.loadError.set(true);
            this.loading.set(false);
            return;
          }

          this.form.patchValue(slot);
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

    this.conflictMessage.set(null);
    this.submitError.set(null);
    const payload = this.form.getRawValue();

    // Vérification côté client pour un retour immédiat : le backend reste seul garant en cas
    // de course entre deux admins (voir le traitement du 409 ci-dessous).
    const conflict = findScheduleConflict(this.existingSlots, payload, this.id());
    if (conflict) {
      this.conflictMessage.set(
        `Conflit détecté avec « ${conflict.courseName} » (${conflict.room}, ${conflict.startTime}–${conflict.endTime}).`
      );
      return;
    }

    this.saving.set(true);
    const slotId = this.id();
    const request$ = slotId
      ? this.scheduleService.updateSlot(slotId, payload)
      : this.scheduleService.createSlot(payload);

    request$.subscribe({
      next: () => this.router.navigateByUrl('/schedule'),
      error: (error: unknown) => {
        this.saving.set(false);
        // Le backend doit revalider le conflit et répondre 409 si un autre admin a créé un
        // créneau concurrent entre le chargement de la page et la soumission.
        this.submitError.set(
          error instanceof HttpErrorResponse && error.status === 409
            ? "Ce créneau entre en conflit avec un autre, créé entre-temps. Rechargez la page et réessayez."
            : "L'enregistrement a échoué. Veuillez réessayer."
        );
      }
    });
  }
}
