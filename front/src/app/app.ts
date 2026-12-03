import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Store } from '@ngxs/store';
import { AuthState } from './core/states/auth/auth.state';
import { FavoritesState } from './core/states/favorites/favorites.state';
import { Logout } from './core/states/auth/auth.actions';
import { ToastsComponent } from './shared/components/toasts/toasts.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ToastsComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  private readonly store = inject(Store);
  readonly isLoggedIn = this.store.selectSignal(AuthState.isAuthenticated);
  readonly user = this.store.selectSignal(AuthState.user);
  readonly favoritesCount = this.store.selectSignal(FavoritesState.countFavorites);

  logout(): void {
    this.store.dispatch(new Logout());
  }
}
