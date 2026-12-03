import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Store } from '@ngxs/store';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Logout, RefreshTokens } from '../states/auth/auth.actions';
import { AuthState } from '../states/auth/auth.state';

// Routes d'authentification qui ne doivent ni recevoir le token ni déclencher un refresh
const AUTH_ENDPOINTS = ['/api/auth/login', '/api/auth/refresh', '/api/auth/logout'];

const withToken = (req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> =>
  token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(Store);
  const isApiRequest = req.url.startsWith(environment.apiUrl);
  const isAuthEndpoint = AUTH_ENDPOINTS.some((path) => req.url.endsWith(path));

  if (!isApiRequest || isAuthEndpoint) {
    return next(req);
  }

  return next(withToken(req, store.selectSnapshot(AuthState.accessToken))).pipe(
    catchError((error: unknown) => {
      const canRefresh = !!store.selectSnapshot(AuthState.refreshToken);

      // Access token expiré : on renouvelle la session puis on rejoue la requête une seule fois
      if (error instanceof HttpErrorResponse && error.status === 401 && canRefresh) {
        return store.dispatch(new RefreshTokens()).pipe(
          catchError(() => {
            store.dispatch(new Logout());
            return throwError(() => error);
          }),
          switchMap(() => next(withToken(req, store.selectSnapshot(AuthState.accessToken))))
        );
      }
      return throwError(() => error);
    })
  );
};
