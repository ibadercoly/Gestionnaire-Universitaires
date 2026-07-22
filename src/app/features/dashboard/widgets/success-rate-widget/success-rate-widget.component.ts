import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { ProgramSuccessRate } from '../../dashboard.model';
import { DashboardService } from '../../dashboard.service';

@Component({
  selector: 'app-success-rate-widget',
  standalone: true,
  templateUrl: './success-rate-widget.component.html',
  styleUrl: './success-rate-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SuccessRateWidgetComponent {
  private readonly dashboardService = inject(DashboardService);

  readonly rates = signal<ProgramSuccessRate[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  constructor() {
    this.dashboardService.getSuccessRateByProgram().subscribe({
      next: (rates) => {
        this.rates.set(rates);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }
}
