import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthState } from '../states/auth/auth.state';

// Réserve les pages de connexion / inscription aux visiteurs non connectés
export const guestGuard: CanActivateFn = () => {
  const isAuthenticated = inject(Store).selectSnapshot(AuthState.isAuthenticated);
  return isAuthenticated ? inject(Router).createUrlTree(['/pollutions']) : true;
};
