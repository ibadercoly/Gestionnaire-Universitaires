import { Injectable, inject, signal } from '@angular/core';
import { Subscription, firstValueFrom } from 'rxjs';
import { WebSocketSubject, webSocket } from 'rxjs/webSocket';

import { environment } from '../../../environments/environment';
import { AuthService } from '../auth/auth.service';
import { RealtimeNotification } from './realtime-notification.model';

/**
 * Canal WebSocket pour les notifications temps réel (nouvelle note, nouveau message).
 * Distinct du NotificationService (src/app/shared/services/notification.service.ts), qui n'est
 * qu'un store de toasts UI sans aucune connexion réseau — les deux noms se ressemblent mais ne
 * couvrent pas du tout la même chose.
 */
@Injectable({ providedIn: 'root' })
export class RealtimeNotificationsService {
  private readonly authService = inject(AuthService);

  readonly connected = signal(false);
  readonly notifications = signal<RealtimeNotification[]>([]);
  readonly latestNotification = signal<RealtimeNotification | null>(null);

  private socket$: WebSocketSubject<RealtimeNotification> | null = null;
  private subscription: Subscription | null = null;
  private connecting = false;

  async connect(): Promise<void> {
    if (this.socket$ || this.connecting) {
      return;
    }

    this.connecting = true;

    try {
      // Voir AuthService.getWebSocketTicket() : le ticket, pas le JWT lui-même, authentifie ce
      // handshake. Le WebSocket natif du navigateur ne permet pas d'envoyer un header
      // Authorization, donc un paramètre de requête sur l'URL est le seul moyen de le transmettre.
      const { ticket } = await firstValueFrom(this.authService.getWebSocketTicket());

      this.socket$ = webSocket<RealtimeNotification>({
        url: `${this.buildSocketBaseUrl()}?ticket=${encodeURIComponent(ticket)}`,
        openObserver: { next: () => this.connected.set(true) },
        closeObserver: { next: () => this.connected.set(false) }
      });

      this.subscription = this.socket$.subscribe({
        next: (notification) => {
          this.latestNotification.set(notification);
          this.notifications.update((notifications) => [notification, ...notifications]);
        },
        error: () => this.connected.set(false)
      });
    } catch {
      this.connected.set(false);
    } finally {
      this.connecting = false;
    }
  }

  disconnect(): void {
    this.subscription?.unsubscribe();
    this.socket$?.complete();
    this.socket$ = null;
    this.subscription = null;
    this.connected.set(false);
  }

  clear(): void {
    this.notifications.set([]);
    this.latestNotification.set(null);
  }

  /** Origine dérivée de window.location (jamais de environment.apiUrl) pour préserver le same-origin du cookie de session ; environment.apiUrl ne sert que de préfixe de chemin. */
  private buildSocketBaseUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    return `${protocol}://${window.location.host}${environment.apiUrl}/api/notifications/ws`;
  }
}
