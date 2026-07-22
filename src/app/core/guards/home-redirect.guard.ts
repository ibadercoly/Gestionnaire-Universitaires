import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../auth/auth.service';

/**
 * Route "/" : ne rend jamais de composant, redirige toujours vers /dashboard (connecté)
 * ou /login (non connecté).
 */
export const homeRedirectGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return router.createUrlTree([authService.isAuthenticated() ? '/dashboard' : '/login']);
};
