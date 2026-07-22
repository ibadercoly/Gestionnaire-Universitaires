import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { SKIP_AUTH_REDIRECT } from '../interceptors/skip-auth-redirect.token';
import { User } from './user.model';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface WsTicketResponse {
  ticket: string;
}

/**
 * Le JWT est déposé par le backend dans un cookie HttpOnly : ce service ne le
 * lit ni ne l'écrit jamais lui-même (pas de localStorage/sessionStorage). Le
 * cookie est transmis automatiquement par le navigateur grâce au
 * credentialsInterceptor (withCredentials: true).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/api/auth`;

  private readonly _currentUser = signal<User | null>(null);
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  login(credentials: LoginCredentials): Observable<User> {
    return this.http
      .post<User>(`${this.apiUrl}/login`, credentials)
      .pipe(tap((user) => this._currentUser.set(user)));
  }

  logout(): Observable<void> {
    return this.http
      .post<void>(`${this.apiUrl}/logout`, {})
      .pipe(tap(() => this._currentUser.set(null)));
  }

  /**
   * Restaure l'utilisateur courant à partir du cookie de session (ex. après un rechargement de
   * page). Appelée par provideAppInitializer avant que l'app ait fini de démarrer : un 401 ici
   * signifie simplement "pas encore connecté", pas une session expirée à signaler — d'où
   * SKIP_AUTH_REDIRECT, qui évite à errorInterceptor de toucher au Router pour cette requête.
   */
  loadCurrentUser(): Observable<User | null> {
    return this.http.get<User>(`${this.apiUrl}/me`, { context: new HttpContext().set(SKIP_AUTH_REDIRECT, true) }).pipe(
      tap((user) => this._currentUser.set(user)),
      catchError(() => {
        this._currentUser.set(null);
        return of(null);
      })
    );
  }

  hasRole(role: string): boolean {
    return this._currentUser()?.roles.includes(role) ?? false;
  }

  /**
   * Le JWT de session est HttpOnly (illisible en JS) : impossible de l'attacher directement à
   * l'URL d'un WebSocket. On échange donc, via cet appel authentifié par le cookie comme
   * n'importe quelle requête HTTP classique, un ticket à usage unique et de courte durée de vie —
   * c'est LUI qui authentifie explicitement la connexion WebSocket (voir RealtimeNotificationsService).
   */
  getWebSocketTicket(): Observable<WsTicketResponse> {
    return this.http.get<WsTicketResponse>(`${this.apiUrl}/ws-ticket`);
  }

  /** Réinitialise l'état local (sans appel au backend) après une session invalidée côté serveur, ex. un 401. */
  clearSession(): void {
    this._currentUser.set(null);
  }
}