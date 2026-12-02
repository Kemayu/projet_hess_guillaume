import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideStore, Store } from '@ngxs/store';
import { of, Subject } from 'rxjs';
import { AuthResponse } from '../../models/auth.model';
import { AuthApiService } from '../../services/auth-api.service';
import { Login, Logout, RefreshTokens } from './auth.actions';
import { AuthState } from './auth.state';

const session = (suffix: string): AuthResponse => ({
  accessToken: `access-${suffix}`,
  refreshToken: `refresh-${suffix}`,
  user: { id: 1, email: 'test@exemple.fr', firstName: 'Jean', lastName: 'Test', address: '1 rue X' }
});

describe('AuthState', () => {
  let store: Store;
  let api: { login: ReturnType<typeof vi.fn>; refresh: ReturnType<typeof vi.fn>; logout: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    api = {
      login: vi.fn(() => of(session('1'))),
      refresh: vi.fn(),
      logout: vi.fn(() => of(undefined))
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideStore([AuthState]), { provide: AuthApiService, useValue: api }]
    });
    store = TestBed.inject(Store);
  });

  it('enregistre la session après la connexion', () => {
    store.dispatch(new Login({ email: 'test@exemple.fr', password: 'motdepasse' }));

    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(true);
    expect(store.selectSnapshot(AuthState.accessToken)).toBe('access-1');
    expect(store.selectSnapshot(AuthState.user)?.firstName).toBe('Jean');
  });

  it('vide la session et révoque le refresh token à la déconnexion', () => {
    store.dispatch(new Login({ email: 'test@exemple.fr', password: 'motdepasse' }));
    store.dispatch(new Logout());

    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
    expect(store.selectSnapshot(AuthState.accessToken)).toBeNull();
    expect(api.logout).toHaveBeenCalledWith('refresh-1');
  });

  it('remplace les tokens lors du refresh', () => {
    api.refresh.mockReturnValue(of(session('2')));
    store.dispatch(new Login({ email: 'test@exemple.fr', password: 'motdepasse' }));
    store.dispatch(new RefreshTokens());

    expect(api.refresh).toHaveBeenCalledWith('refresh-1');
    expect(store.selectSnapshot(AuthState.accessToken)).toBe('access-2');
  });

  it("n'appelle l'API qu'une fois pour des refresh simultanés", () => {
    const response$ = new Subject<AuthResponse>();
    api.refresh.mockReturnValue(response$);
    store.dispatch(new Login({ email: 'test@exemple.fr', password: 'motdepasse' }));

    store.dispatch(new RefreshTokens());
    store.dispatch(new RefreshTokens());
    response$.next(session('2'));
    response$.complete();

    expect(api.refresh).toHaveBeenCalledTimes(1);
    expect(store.selectSnapshot(AuthState.accessToken)).toBe('access-2');
  });

  it("n'est pas authentifié avec une ancienne session sans refresh token", () => {
    store.reset({ auth: { user: session('1').user, accessToken: null, refreshToken: null } });

    expect(store.selectSnapshot(AuthState.isAuthenticated)).toBe(false);
  });
});
