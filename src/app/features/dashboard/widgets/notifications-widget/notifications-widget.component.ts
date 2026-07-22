import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { DashboardNotification } from '../../dashboard.model';
import { DashboardService } from '../../dashboard.service';

@Component({
  selector: 'app-notifications-widget',
  standalone: true,
  templateUrl: './notifications-widget.component.html',
  styleUrl: './notifications-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotificationsWidgetComponent {
  private readonly dashboardService = inject(DashboardService);

  readonly notifications = signal<DashboardNotification[]>([]);
  readonly loading = signal(true);
  readonly error = signal(false);

  constructor() {
    this.dashboardService.getNotifications().subscribe({
      next: (notifications) => {
        this.notifications.set(notifications);
        this.loading.set(false);
      },
      error: () => {
        this.error.set(true);
        this.loading.set(false);
      }
    });
  }
}
