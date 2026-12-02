import { Routes } from '@angular/router';
import { FavoritesComponent } from './pages/favorites/favorites.component';

// Feature Favoris : chargée en lazy loading depuis app.routes.ts
export const FAVORITE_ROUTES: Routes = [
  { path: '', component: FavoritesComponent }
];
