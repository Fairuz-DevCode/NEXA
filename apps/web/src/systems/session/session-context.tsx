import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { setAccessToken, getAccessToken } from '@/lib/api';
import type { User, AuthContextType } from '@/types';
import {
  loginApi,
  verify2FALoginApi,
  request2FAEmailApi,
  verify2FAEmailApi,
  loginWithGoogleApi,
  registerApi,
  logoutApi,
  refreshTokenApi,
  getCurrentUserApi,
  updateProfileApi,
} from './session-api';

export type { AuthContextType };

export const SessionContext = createContext<AuthContextType | undefined>(undefined);
export const AuthContext = SessionContext;

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('nexa_auth_user');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return null;
        }
      }
    }
    return null;
  });

  const [loading, setLoading] = useState(true);

  const saveUser = useCallback((user: User | null) => {
    setCurrentUser(user);
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem('nexa_auth_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('nexa_auth_user');
      }
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const handleSessionExpired = () => {
      if (isMounted) {
        setAccessToken(null);
        saveUser(null);
      }
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);

    const initializeAuth = async () => {
      try {
        const { accessToken } = await refreshTokenApi();
        if (accessToken) {
          setAccessToken(accessToken);
        }

        const user = await getCurrentUserApi();
        if (isMounted && user) {
          saveUser(user);
        }
      } catch {
        if (getAccessToken()) {
          try {
            const user = await getCurrentUserApi();
            if (isMounted && user) {
              saveUser(user);
              return;
            }
          } catch {
            // Token invalid / kedaluwarsa
          }
        }
        if (isMounted) {
          setAccessToken(null);
          saveUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void initializeAuth();

    return () => {
      isMounted = false;
      window.removeEventListener('auth:session-expired', handleSessionExpired);
    };
  }, [saveUser]);

  const isAdmin = currentUser?.role === 'admin';
  const isUser = currentUser?.role === 'user';
  const isGuest = currentUser === null;

  const loginUser = useCallback(
    async (email: string, password: string) => {
      try {
        const result = await loginApi(email, password);
        if (result.mfaRequired) {
          return result;
        }
        setAccessToken(result.accessToken);
        saveUser(result.user);
        return result.user;
      } catch (error: any) {
        const message = error.response?.data?.message || 'login gagal coba lagi';
        throw new Error(message);
      }
    },
    [saveUser]
  );

  const verify2FALogin = useCallback(
    async (tempToken: string, token: string) => {
      try {
        const result = await verify2FALoginApi(tempToken, token);
        setAccessToken(result.accessToken);
        saveUser(result.user);
        return result.user;
      } catch (error: any) {
        const message = error.response?.data?.message || 'Kode 2FA tidak valid';
        throw new Error(message);
      }
    },
    [saveUser]
  );

  const request2FAEmail = useCallback(async (tempToken: string) => {
    try {
      await request2FAEmailApi(tempToken);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Gagal mengirim kode email';
      throw new Error(message);
    }
  }, []);

  const verify2FAEmail = useCallback(
    async (tempToken: string, code: string) => {
      try {
        const result = await verify2FAEmailApi(tempToken, code);
        setAccessToken(result.accessToken);
        saveUser(result.user);
        return result.user;
      } catch (error: any) {
        const message = error.response?.data?.message || 'Kode verifikasi email tidak valid';
        throw new Error(message);
      }
    },
    [saveUser]
  );

  const loginWithGoogle = useCallback(
    async (idToken: string) => {
      try {
        const result = await loginWithGoogleApi(idToken);
        setAccessToken(result.accessToken);
        saveUser(result.user);
        return result.user;
      } catch (error: any) {
        const message = error.response?.data?.message || 'Google login gagal coba lagi';
        throw new Error(message);
      }
    },
    [saveUser]
  );

  const registerUser = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const result = await registerApi(name, email, password);
        setAccessToken(result.accessToken);
        saveUser(result.user);
        return result.user;
      } catch (error: any) {
        const message = error.response?.data?.message || 'Registrasi gagal.';
        throw new Error(message);
      }
    },
    [saveUser]
  );

  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch (error) {
      console.error('error :', error);
    }
    setAccessToken(null);
    saveUser(null);
  }, [saveUser]);

  const updateProfile = useCallback(
    async (updatedData: Partial<User>) => {
      try {
        const user = await updateProfileApi(updatedData);
        saveUser(user);
        return user;
      } catch (error) {
        console.error('Gagal memperbarui profil:', error);
        throw error;
      }
    },
    [saveUser]
  );

  return (
    <SessionContext.Provider
      value={{
        currentUser,
        user: currentUser,
        loading,
        isAdmin,
        isUser,
        isGuest,
        loginUser,
        verify2FALogin,
        request2FAEmail,
        verify2FAEmail,
        loginWithGoogle,
        registerUser,
        logout,
        updateProfile,
        syncUser: saveUser,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
};

export const AuthProvider = SessionProvider;

export const useSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession/useAuth must be used within a SessionProvider');
  }
  return context;
};

export const useAuth = useSession;
