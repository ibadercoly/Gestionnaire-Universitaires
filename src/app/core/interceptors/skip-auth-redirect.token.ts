import { HttpContextToken } from '@angular/common/http';

/**
 * Marque une requête dont un 401 est un état normal (pas une session expirée à signaler) :
 * errorInterceptor n'injecte alors même pas Router pour elle, et ne redirige donc pas vers
 * /login. Utilisé par AuthService.loadCurrentUser(), appelée depuis provideAppInitializer avant
 * que le Router ait fini sa propre initialisation — l'injecter à ce moment précis (via un 401
 * sur cette requête) déclenche NG0200 (dépendance circulaire).
 */
export const SKIP_AUTH_REDIRECT = new HttpContextToken<boolean>(() => false);
