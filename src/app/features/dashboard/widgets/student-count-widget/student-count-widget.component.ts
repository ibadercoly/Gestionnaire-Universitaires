import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { StudentCountSummary } from '../../dashboard.model';
import { DashboardService } from '../../dashboard.service';

@Component({
  selector: 'app-student-count-widget',
  standalone: true,
  templateUrl: './student-count-widget.component.html',
  styleUrl: './student-count-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StudentCountWidgetComponent {
  private readonly dashboardService = inject(DashboardService);

  readonly summary = signal<StudentCountSummary | null>(null);
  readonly loading = signal(true);
  readonly error = signal(false);

  constructor() {
    this.dashboardService.getStudentCount().subscribe({
      next: (summary) => {
        this.summary.set(summary);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }
}
