import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-notification-banner',
  standalone: true,
  templateUrl: './notification-banner.component.html',
  styleUrl: './notification-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotificationBannerComponent {
  protected readonly notificationService = inject(NotificationService);
}
