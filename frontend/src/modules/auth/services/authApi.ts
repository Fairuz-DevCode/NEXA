import API from '../../../shared/services/api';
import { User } from '../../../types';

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
  const response = await API.post('/auth/login', { email, password });
  if (response.data.status === '2fa_required') {
    return {
      mfaRequired: true,
      tempToken: response.data.payload.tempToken,
      user: response.data.payload.user,
    };
  }
  return {
    mfaRequired: false,
    accessToken: response.data.payload.accessToken,
    user: response.data.payload.user,
  };
};

export const verify2FALoginApi = async (
  tempToken: string,
  token: string
): Promise<{ accessToken: string; user: User }> => {
  const response = await API.post('/auth/2fa/login', { tempToken, token });
  return {
    accessToken: response.data.payload.accessToken,
    user: response.data.payload.user,
  };
};

export const request2FAEmailApi = async (tempToken: string): Promise<void> => {
  await API.post('/auth/2fa/email/request', { tempToken });
};

export const verify2FAEmailApi = async (
  tempToken: string,
  code: string
): Promise<{ accessToken: string; user: User }> => {
  const response = await API.post('/auth/2fa/email/verify', { tempToken, code });
  return {
    accessToken: response.data.payload.accessToken,
    user: response.data.payload.user,
  };
};

export const loginWithGoogleApi = async (idToken: string): Promise<{ accessToken: string; user: User }> => {
  const response = await API.post('/auth/google', { idToken });
  return {
    accessToken: response.data.payload.accessToken,
    user: response.data.payload.user,
  };
};

export const registerApi = async (
  name: string,
  email: string,
  password: string
): Promise<{ accessToken: string; user: User }> => {
  const response = await API.post('/auth/register', { name, email, password });
  return {
    accessToken: response.data.payload.accessToken,
    user: response.data.payload.user,
  };
};

export const logoutApi = async (): Promise<void> => {
  await API.post('/auth/logout');
};

export const refreshTokenApi = async (): Promise<{ accessToken: string }> => {
  const response = await API.post('/auth/refresh');
  return {
    accessToken: response.data.payload.accessToken,
  };
};

export const getCurrentUserApi = async (): Promise<User> => {
  const response = await API.get('/users/me');
  return response.data.payload.user || response.data.payload;
};

export const updateProfileApi = async (updatedData: Partial<User>): Promise<User> => {
  const response = await API.put('/users/me', updatedData);
  return response.data.payload.user || response.data.payload;
};
