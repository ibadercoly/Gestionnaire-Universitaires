import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthService } from './core/auth/auth.service';
import { RealtimeNotificationsService } from './core/realtime/realtime-notifications.service';
import { NotificationBannerComponent } from './shared/components/notification-banner/notification-banner.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NotificationBannerComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly authService = inject(AuthService);
  private readonly realtimeNotifications = inject(RealtimeNotificationsService);

  constructor() {
    effect(() => {
      if (this.authService.isAuthenticated()) {
        this.realtimeNotifications.connect();
      } else {
        this.realtimeNotifications.disconnect();
      }
    });
  }
}
