import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TEACHER_STATUS_LABELS, Teacher, TeacherStatus } from '../teacher.model';
import { TeachersService } from '../teachers.service';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-teachers-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './teachers-list.component.html',
  styleUrl: './teachers-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TeachersListComponent {
  private readonly teachersService = inject(TeachersService);

  readonly page = signal(1);

  readonly teachers = signal<Teacher[]>([]);
  readonly total = signal(0);
  readonly loading = signal(true);
  readonly loadError = signal(false);

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / PAGE_SIZE)));

  readonly confirmingDeactivateId = signal<string | null>(null);
  readonly deactivatingId = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);

  constructor() {
    this.fetchTeachers();
  }

  statusLabel(status: TeacherStatus): string {
    return TEACHER_STATUS_LABELS[status];
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) {
      return;
    }

    this.page.set(page);
    this.fetchTeachers();
  }

  askDeactivate(teacherId: string): void {
    this.confirmingDeactivateId.set(teacherId);
  }

  cancelDeactivate(): void {
    this.confirmingDeactivateId.set(null);
  }

  confirmDeactivate(teacher: Teacher): void {
    this.actionError.set(null);
    this.deactivatingId.set(teacher.id);

    this.teachersService.deactivateTeacher(teacher.id).subscribe({
      next: (updated) => {
        this.teachers.update((teachers) => teachers.map((t) => (t.id === updated.id ? updated : t)));
        this.confirmingDeactivateId.set(null);
        this.deactivatingId.set(null);
      },
      error: () => {
        this.actionError.set('La désactivation a échoué. Veuillez réessayer.');
        this.deactivatingId.set(null);
      }
    });
  }

  private fetchTeachers(): void {
    this.loading.set(true);
    this.loadError.set(false);

    this.teachersService.getTeachers({ page: this.page(), pageSize: PAGE_SIZE }).subscribe({
      next: (result) => {
        this.teachers.set(result.items);
        this.total.set(result.total);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      }
    });
  }
}
