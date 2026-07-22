import { Injectable, signal } from '@angular/core';

export interface Notification {
  message: string;
  type: 'error' | 'info';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _notification = signal<Notification | null>(null);
  readonly notification = this._notification.asReadonly();

  showError(message: string): void {
    this._notification.set({ message, type: 'error' });
  }

  clear(): void {
    this._notification.set(null);
  }
}
