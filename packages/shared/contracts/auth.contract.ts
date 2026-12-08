export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface GoogleLoginRequest {
  idToken?: string;
  accessToken?: string;
}

export interface RefreshTokenRequest {
  refreshToken?: string;
}

export interface TwoFactorTokenRequest {
  token: string;
}

export interface TwoFactorLoginRequest {
  tempToken: string;
  token: string;
}

export interface EmailOtpRequest {
  tempToken: string;
}

export interface EmailOtpVerifyRequest {
  tempToken: string;
  code: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
}
