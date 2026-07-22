import { Injectable, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { WebSocketSubject, webSocket } from 'rxjs/webSocket';

import { environment } from '../../../environments/environment';
import { Message } from './message.model';

/**
 * Canal temps réel dédié à la messagerie (distinct du NotificationService, qui n'est qu'un
 * store de toasts UI sans connexion WebSocket). Le backend doit lui-même ne pousser à chaque
 * connexion que les messages des conversations auxquelles l'utilisateur authentifié participe.
 */
@Injectable({ providedIn: 'root' })
export class MessagingSocketService {
  readonly connected = signal(false);
  readonly incomingMessage = signal<Message | null>(null);

  private socket$: WebSocketSubject<Message> | null = null;
  private subscription: Subscription | null = null;

  connect(): void {
    if (this.socket$) {
      return;
    }

    this.socket$ = webSocket<Message>({
      url: this.buildSocketUrl(),
      openObserver: { next: () => this.connected.set(true) },
      closeObserver: { next: () => this.connected.set(false) }
    });

    this.subscription = this.socket$.subscribe({
      next: (message) => this.incomingMessage.set(message),
      error: () => this.connected.set(false)
    });
  }

  disconnect(): void {
    this.subscription?.unsubscribe();
    this.socket$?.complete();
    this.socket$ = null;
    this.subscription = null;
    this.connected.set(false);
  }

  /**
   * Même origine (host dérivé de window.location, jamais de environment.apiUrl) : le cookie de
   * session HttpOnly est transmis automatiquement au handshake, comme pour les requêtes HTTP.
   * environment.apiUrl ne sert ici que de préfixe de chemin, pas de changement d'origine.
   */
  private buildSocketUrl(): string {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    return `${protocol}://${window.location.host}${environment.apiUrl}/api/messaging/ws`;
  }
}
