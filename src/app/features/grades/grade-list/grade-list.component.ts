import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { generateBulletinPdf } from '../bulletin-pdf.util';
import { Grade } from '../grade.model';
import { GradesService } from '../grades.service';

@Component({
  selector: 'app-grade-list',
  standalone: true,
  imports: [RouterLink, MatTableModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './grade-list.component.html',
  styleUrl: './grade-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GradeListComponent {
  private readonly authService = inject(AuthService);
  private readonly gradesService = inject(GradesService);

  /** Bindé depuis le segment de route `:studentId` (voir app.routes.ts) ; absent quand un étudiant consulte les siennes. */
  readonly studentId = input<string>();

  readonly grades = signal<Grade[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  readonly exporting = signal(false);
  readonly exportError = signal<string | null>(null);

  /** Seuls teacher et admin peuvent modifier une note ; le bouton n'apparaît donc que pour eux. */
  readonly canEdit = computed(() => this.authService.hasRole('teacher') || this.authService.hasRole('admin'));

  readonly displayedColumns = computed(() =>
    this.canEdit()
      ? ['courseName', 'value', 'date', 'comment', 'actions']
      : ['courseName', 'value', 'date', 'comment']
  );

  private readonly effectiveStudentId = computed(() => this.studentId() ?? this.authService.currentUser()?.id ?? '');

  /**
   * Un étudiant ne peut exporter que son propre bulletin ; teacher/admin peuvent exporter celui
   * qu'ils consultent (leur accès à cette page pour un autre étudiant est déjà cadré par
   * l'API — voir la note dans GradesService). Défense en profondeur côté UI en plus du backend.
   */
  readonly canExportBulletin = computed(() => {
    const user = this.authService.currentUser();
    if (!user) {
      return false;
    }

    const isOwnBulletin = this.effectiveStudentId() === user.id;
    return isOwnBulletin || this.authService.hasRole('teacher') || this.authService.hasRole('admin');
  });

  constructor() {
    effect(() => {
      const studentId = this.effectiveStudentId();
      if (!studentId) {
        this.loading.set(false);
        return;
      }

      this.loading.set(true);
      this.error.set(false);

      this.gradesService.getGradesForStudent(studentId).subscribe({
        next: (grades) => {
          this.grades.set(grades);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        }
      });
    });
  }

  async exportBulletin(): Promise<void> {
    // Revérifié ici, pas seulement dans le template : jamais générer le PDF d'un autre étudiant
    // même si canExportBulletin() n'était pas correctement respecté par l'appelant.
    if (!this.canExportBulletin()) {
      return;
    }

    this.exportError.set(null);
    this.exporting.set(true);

    const user = this.authService.currentUser();
    const studentId = this.effectiveStudentId();
    const studentLabel = studentId === user?.id ? (user?.email ?? studentId) : studentId;

    try {
      const doc = await generateBulletinPdf(studentLabel, this.grades());
      doc.save(`bulletin-${studentId}.pdf`);
    } catch {
      this.exportError.set($localize`:@@gradesExportError:L'export du bulletin a échoué. Veuillez réessayer.`);
    } finally {
      this.exporting.set(false);
    }
  }
}
