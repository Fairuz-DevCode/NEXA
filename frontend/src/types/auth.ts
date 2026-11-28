import type React from 'react';
import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import type { User } from './user';

export interface AuthContextType {
  currentUser: User | null;
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  isUser: boolean;
  isGuest: boolean;
  loginUser: (email: string, password: string) => Promise<any>;
  verify2FALogin: (tempToken: string, token: string) => Promise<User>;
  request2FAEmail: (tempToken: string) => Promise<void>;
  verify2FAEmail: (tempToken: string, code: string) => Promise<User>;
  loginWithGoogle: (idToken: string) => Promise<User>;
  registerUser: (name: string, email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (updatedData: Partial<User>) => Promise<User>;
  syncUser: (user: User | null) => void;
}

export interface AuthHeroBannerProps {
  headline: React.ReactNode;
  description: string;
  kicker?: string;
}

export interface MfaVerificationViewProps {
  email: string;
  otpCode: string;
  otpMode: 'totp' | 'email';
  verifyingMfa: boolean;
  errorMessage: string;
  onOtpCodeChange: (code: string) => void;
  onOtpModeChange: (mode: 'totp' | 'email') => void;
  onSubmit: (e: React.FormEvent) => void;
  onSendEmailOtp: () => void;
  onBackToLogin: () => void;
}

export interface LoginFormViewProps {
  register: UseFormRegister<any>;
  handleSubmit: (e: React.FormEvent) => void;
  errors: FieldErrors<any>;
  isSubmitting: boolean;
  showPassword: boolean;
  rememberMe: boolean;
  errorMessage: string;
  onToggleShowPassword: () => void;
  onRememberMeChange: (checked: boolean) => void;
  onForgotPassword: () => void;
  onGoogleLogin: () => void;
}

export interface RegisterFormViewProps {
  register: UseFormRegister<any>;
  handleSubmit: (e: React.FormEvent) => void;
  errors: FieldErrors<any>;
  isSubmitting: boolean;
  showPassword: boolean;
  errorMessage: string;
  onToggleShowPassword: () => void;
}
