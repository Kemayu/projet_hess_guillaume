import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Action, Selector, State, StateContext } from '@ngxs/store';
import { finalize, Observable, shareReplay, tap, throwError } from 'rxjs';
import { AuthResponse } from '../../models/auth.model';
import { User } from '../../models/user.model';
import { AuthApiService } from '../../services/auth-api.service';
import { Login, Logout, RefreshTokens } from './auth.actions';
import { AuthStateModel } from './auth.model';

const EMPTY_SESSION: AuthStateModel = { user: null, accessToken: null, refreshToken: null };

const toSession = ({ user, accessToken, refreshToken }: AuthResponse): AuthStateModel => ({
  user,
  accessToken,
  refreshToken
});

// Session de l'utilisateur : seule source de vérité de l'authentification.
// Persistée dans le localStorage par le storage plugin (clé "auth").
@State<AuthStateModel>({
  name: 'auth',
  defaults: EMPTY_SESSION
})
@Injectable()
export class AuthState {
  private readonly api = inject(AuthApiService);
  private readonly router = inject(Router);
  // Un seul refresh à la fois : les requêtes qui reçoivent un 401 en même temps partagent le même appel
  private refreshInFlight$: Observable<AuthResponse> | null = null;

  @Selector()
  static user(state: AuthStateModel): User | null {
    return state.user;
  }

  @Selector()
  static isAuthenticated(state: AuthStateModel): boolean {
    return !!state.user && !!state.refreshToken;
  }

  @Selector()
  static accessToken(state: AuthStateModel): string | null {
    return state.accessToken;
  }

  @Selector()
  static refreshToken(state: AuthStateModel): string | null {
    return state.refreshToken;
  }

  @Action(Login)
  login(ctx: StateContext<AuthStateModel>, { payload }: Login) {
    return this.api.login(payload).pipe(tap((session) => ctx.setState(toSession(session))));
  }

  @Action(RefreshTokens)
  refresh(ctx: StateContext<AuthStateModel>) {
    const { refreshToken } = ctx.getState();
    if (!refreshToken) {
      return throwError(() => new Error('Aucune session à renouveler.'));
    }

    this.refreshInFlight$ ??= this.api.refresh(refreshToken).pipe(
      tap((session) => ctx.setState(toSession(session))),
      finalize(() => (this.refreshInFlight$ = null)),
      shareReplay(1)
    );
    return this.refreshInFlight$;
  }

  @Action(Logout)
  logout(ctx: StateContext<AuthStateModel>) {
    const { refreshToken } = ctx.getState();
    ctx.setState(EMPTY_SESSION);

    // Révocation côté API ; la déconnexion locale ne dépend pas de sa réponse
    if (refreshToken) {
      this.api.logout(refreshToken).subscribe({ error: () => {} });
    }
    return this.router.navigate(['/auth/login']);
  }
}
