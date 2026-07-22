import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { UpcomingEvaluation } from '../../dashboard.model';
import { DashboardService } from '../../dashboard.service';

@Component({
  selector: 'app-upcoming-evaluations-widget',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './upcoming-evaluations-widget.component.html',
  styleUrl: './upcoming-evaluations-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UpcomingEvaluationsWidgetComponent {
  private readonly dashboardService = inject(DashboardService);

  readonly evaluations = signal<UpcomingEvaluation[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  constructor() {
    this.dashboardService.getUpcomingEvaluations().subscribe({
      next: (evaluations) => {
        this.evaluations.set(evaluations);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }
}
