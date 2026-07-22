import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { PendingGradeEntry } from '../../dashboard.model';
import { DashboardService } from '../../dashboard.service';

@Component({
  selector: 'app-pending-grades-widget',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './pending-grades-widget.component.html',
  styleUrl: './pending-grades-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PendingGradesWidgetComponent {
  private readonly dashboardService = inject(DashboardService);

  readonly entries = signal<PendingGradeEntry[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  constructor() {
    this.dashboardService.getPendingGrades().subscribe({
      next: (entries) => {
        this.entries.set(entries);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }
}
