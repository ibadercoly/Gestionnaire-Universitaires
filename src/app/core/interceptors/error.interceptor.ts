import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, isDevMode } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { NotificationService } from '../../shared/services/notification.service';
import { SKIP_AUTH_REDIRECT } from './skip-auth-redirect.token';

/**
 * Centralise la réaction aux erreurs HTTP courantes (redirection, message utilisateur).
 * L'erreur est toujours relancée ensuite pour laisser l'appelant réagir s'il le souhaite
 * (ex. réinitialiser un formulaire en échec).
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const notificationService = inject(NotificationService);
  // N'injecte Router que si la requête peut réellement en avoir besoin : voir
  // SKIP_AUTH_REDIRECT pour pourquoi l'injecter inconditionnellement casse le bootstrap.
  const router = req.context.get(SKIP_AUTH_REDIRECT) ? null : inject(Router);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        switch (error.status) {
          case 401:
            logInDev('401 Unauthorized', error);
            authService.clearSession();
            router?.navigateByUrl('/login');
            break;
          case 403:
            logInDev('403 Forbidden', error);
            notificationService.showError("Accès refusé : vous n'avez pas les droits nécessaires.");
            break;
          case 500:
            logInDev('500 Internal Server Error', error);
            notificationService.showError('Une erreur est survenue. Veuillez réessayer plus tard.');
            break;
        }
      }

      return throwError(() => error);
    })
  );
};

/** Ne jamais exposer la stack technique en production : uniquement en dev, dans la console. */
function logInDev(context: string, error: HttpErrorResponse): void {
  if (isDevMode()) {
    console.error(`[HTTP ${context}]`, error);
  }
}
