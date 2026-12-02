import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideStore } from '@ngxs/store';
import { withNgxsStoragePlugin } from '@ngxs/storage-plugin';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { AuthState } from './core/states/auth/auth.state';
import { FavoritesState } from './core/states/favorites/favorites.state';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideStore(
      [AuthState, FavoritesState],
      // Session et favoris restaurés automatiquement depuis le localStorage au rechargement
      withNgxsStoragePlugin({ keys: ['auth', 'favorites'] })
    )
  ]
};
