import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';

import { exportStudentsToExcel } from '../students-excel.util';
import { Student } from '../student.model';
import { StudentsService } from '../students.service';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;
/** Récupère effectivement "tous" les étudiants pour l'export, indépendamment de la pagination affichée. */
const EXPORT_PAGE_SIZE = 10000;

@Component({
  selector: 'app-students-list',
  standalone: true,
  imports: [
    RouterLink,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './students-list.component.html',
  styleUrl: './students-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentsListComponent {
  private readonly studentsService = inject(StudentsService);

  protected readonly pageSize = PAGE_SIZE;

  readonly searchTerm = signal('');
  readonly page = signal(1);

  readonly students = signal<Student[]>([]);
  readonly total = signal(0);
  readonly loading = signal(true);
  readonly loadError = signal(false);

  readonly displayedColumns = ['name', 'email', 'program', 'status', 'actions'];

  readonly confirmingDeactivateId = signal<string | null>(null);
  readonly deactivatingId = signal<string | null>(null);
  readonly actionError = signal<string | null>(null);

  readonly exporting = signal(false);
  readonly exportError = signal<string | null>(null);

  private searchDebounceHandle?: ReturnType<typeof setTimeout>;

  constructor() {
    this.fetchStudents();
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;

    clearTimeout(this.searchDebounceHandle);
    this.searchDebounceHandle = setTimeout(() => {
      this.searchTerm.set(value);
      this.page.set(1);
      this.fetchStudents();
    }, SEARCH_DEBOUNCE_MS);
  }

  onPage(event: PageEvent): void {
    this.page.set(event.pageIndex + 1);
    this.fetchStudents();
  }

  askDeactivate(studentId: string): void {
    this.confirmingDeactivateId.set(studentId);
  }

  cancelDeactivate(): void {
    this.confirmingDeactivateId.set(null);
  }

  confirmDeactivate(student: Student): void {
    this.actionError.set(null);
    this.deactivatingId.set(student.id);

    this.studentsService.deactivateStudent(student.id).subscribe({
      next: (updated) => {
        this.students.update((students) => students.map((s) => (s.id === updated.id ? updated : s)));
        this.confirmingDeactivateId.set(null);
        this.deactivatingId.set(null);
      },
      error: () => {
        this.actionError.set($localize`:@@studentsDeactivateError:La désactivation a échoué. Veuillez réessayer.`);
        this.deactivatingId.set(null);
      }
    });
  }

  exportToExcel(): void {
    this.exportError.set(null);
    this.exporting.set(true);

    // Requête dédiée : on exporte l'ensemble des étudiants correspondant à la recherche en
    // cours, pas seulement la page actuellement affichée.
    this.studentsService.getStudents({ search: this.searchTerm(), page: 1, pageSize: EXPORT_PAGE_SIZE }).subscribe({
      next: (result) => {
        exportStudentsToExcel(result.items)
          .catch(() => this.exportError.set($localize`:@@studentsExportError:L'export a échoué. Veuillez réessayer.`))
          .finally(() => this.exporting.set(false));
      },
      error: () => {
        this.exportError.set($localize`:@@studentsExportError:L'export a échoué. Veuillez réessayer.`);
        this.exporting.set(false);
      }
    });
  }

  private fetchStudents(): void {
    this.loading.set(true);
    this.loadError.set(false);

    this.studentsService.getStudents({ search: this.searchTerm(), page: this.page(), pageSize: PAGE_SIZE }).subscribe({
      next: (result) => {
        this.students.set(result.items);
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
