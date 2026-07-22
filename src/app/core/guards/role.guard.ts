import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../auth/auth.service';

/**
 * À combiner avec authGuard (ex. `canActivate: [authGuard, roleGuard(['teacher', 'admin'])]`) :
 * ce guard ne vérifie que le(s) rôle(s), pas la connexion. Un tableau de rôles est traité en OU
 * (au moins un des rôles requis doit être présent).
 */
export function roleGuard(requiredRole: string | string[]): CanActivateFn {
  const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];

  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    return requiredRoles.some((role) => authService.hasRole(role)) ? true : router.createUrlTree(['/login']);
  };
}
