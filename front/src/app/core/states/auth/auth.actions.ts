import { LoginPayload } from '../../models/auth.model';

export class Login {
  static readonly type = '[Auth] Login';
  constructor(public readonly payload: LoginPayload) {}
}

export class RefreshTokens {
  static readonly type = '[Auth] Refresh Tokens';
}

export class Logout {
  static readonly type = '[Auth] Logout';
}
