import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { DAY_LABELS, ScheduleSlot } from '../schedule-slot.model';
import { ScheduleService } from '../schedule.service';

interface DayColumn {
  dayOfWeek: number;
  label: string;
  slots: ScheduleSlot[];
}

@Component({
  selector: 'app-schedule-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './schedule-list.component.html',
  styleUrl: './schedule-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ScheduleListComponent {
  private readonly authService = inject(AuthService);
  private readonly scheduleService = inject(ScheduleService);

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly slots = signal<ScheduleSlot[]>([]);

  /** Seul admin peut créer/modifier des créneaux ; les liens de gestion ne s'affichent que pour lui. */
  readonly canManage = computed(() => this.authService.hasRole('admin'));

  readonly days = computed<DayColumn[]>(() => {
    const slots = this.slots();
    return Object.entries(DAY_LABELS).map(([dayOfWeek, label]) => ({
      dayOfWeek: Number(dayOfWeek),
      label,
      slots: slots
        .filter((slot) => slot.dayOfWeek === Number(dayOfWeek))
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
    }));
  });

  constructor() {
    effect(() => {
      const user = this.authService.currentUser();
      if (!user) {
        this.loading.set(false);
        return;
      }

      this.loading.set(true);
      this.error.set(false);

      // Chaque rôle ne demande que son périmètre autorisé : l'API renvoie déjà les créneaux
      // filtrés (étudiant/enseignant), jamais "tout" pour un filtrage côté client.
      const schedule$ = this.authService.hasRole('admin')
        ? this.scheduleService.getFullSchedule()
        : this.authService.hasRole('teacher')
          ? this.scheduleService.getScheduleForTeacher(user.id)
          : this.scheduleService.getScheduleForStudent(user.id);

      schedule$.subscribe({
        next: (slots) => {
          this.slots.set(slots);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        }
      });
    });
  }
}
