export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface DeleteAccountRequest {
  currentPassword?: string;
  confirmText?: string;
}

export interface SubmitFeedbackRequest {
  category?: string;
  rating?: number;
  message: string;
}

export interface UpdateProfileRequest {
  name?: string;
  phone?: string | null;
  gender?: string | null;
  birth_date?: string | null;
  preferred_shoe_size?: string | null;
  preferred_clothing_size?: string | null;
  preferred_style?: string | null;
  notification_prefs?: Record<string, any> | null;
}
