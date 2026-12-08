import API from '@/lib/api';
import type { User } from '@/types';
import type {
  EmailOtpRequest,
  EmailOtpVerifyRequest,
  GoogleLoginRequest,
  LoginRequest,
  RefreshTokenResponse,
  RegisterRequest,
  TwoFactorLoginRequest,
} from '@shared/contracts/auth.contract';

export interface LoginResponseSuccess {
  mfaRequired: false;
  accessToken: string;
  user: User;
}

export interface LoginResponseMfa {
  mfaRequired: true;
  tempToken: string;
  user?: User;
}

export type LoginResult = LoginResponseSuccess | LoginResponseMfa;

export const loginApi = async (email: string, password: string): Promise<LoginResult> => {
  const payload: LoginRequest = { email, password };
  const response = await API.post('/auth/login', payload);
  const data = response.data;
  if (data.mfaRequired) {
    return {
      mfaRequired: true,
      tempToken: data.tempToken,
      user: data.user,
    };
  }
  return {
    mfaRequired: false,
    accessToken: data.accessToken,
    user: data.user,
  };
};

export const verify2FALoginApi = async (
  tempToken: string,
  token: string
): Promise<{ accessToken: string; user: User }> => {
  const payload: TwoFactorLoginRequest = { tempToken, token };
  const response = await API.post('/auth/2fa/login', payload);
  return {
    accessToken: response.data.accessToken,
    user: response.data.user,
  };
};

export const request2FAEmailApi = async (tempToken: string): Promise<void> => {
  const payload: EmailOtpRequest = { tempToken };
  await API.post('/auth/2fa/email/request', payload);
};

export const verify2FAEmailApi = async (
  tempToken: string,
  code: string
): Promise<{ accessToken: string; user: User }> => {
  const payload: EmailOtpVerifyRequest = { tempToken, code };
  const response = await API.post('/auth/2fa/email/verify', payload);
  return {
    accessToken: response.data.accessToken,
    user: response.data.user,
  };
};

export const loginWithGoogleApi = async (
  idToken: string
): Promise<{ accessToken: string; user: User }> => {
  const payload: GoogleLoginRequest = { idToken };
  const response = await API.post('/auth/google', payload);
  return {
    accessToken: response.data.accessToken,
    user: response.data.user,
  };
};

export const registerApi = async (
  name: string,
  email: string,
  password: string
): Promise<{ accessToken: string; user: User }> => {
  const payload: RegisterRequest = { name, email, password };
  const response = await API.post('/auth/register', payload);
  return {
    accessToken: response.data.accessToken,
    user: response.data.user,
  };
};

export const logoutApi = async (): Promise<void> => {
  await API.post('/auth/logout');
};

export const refreshTokenApi = async (): Promise<RefreshTokenResponse> => {
  const response = await API.post<RefreshTokenResponse>('/auth/refresh');
  return {
    accessToken: response.data.accessToken,
  };
};

export const getCurrentUserApi = async (): Promise<User> => {
  const response = await API.get('/users/profile');
  return response.data;
};

export const updateProfileApi = async (updatedData: Partial<User>): Promise<User> => {
  const response = await API.patch('/users/profile', updatedData);
  return response.data;
};
