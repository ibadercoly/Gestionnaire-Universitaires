import { HttpInterceptorFn } from '@angular/common/http';

/** Force l'envoi du cookie HttpOnly contenant le JWT sur chaque requête API. */
export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req.clone({ withCredentials: true }));
};