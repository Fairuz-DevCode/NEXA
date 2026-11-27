export interface NotificationPreferences {
  orderEmail: boolean;
  orderWhatsapp: boolean;
  promoEmail: boolean;
  promoWhatsapp: boolean;
}

export interface UserProfileResponse {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  avatar_url?: string | null;
  gender?: string | null;
  birth_date?: string | null;
  preferred_shoe_size?: string | null;
  preferred_clothing_size?: string | null;
  preferred_style?: string | null;
  notification_prefs?: NotificationPreferences | any;
  loyalty_points?: number;
  role: string | null;
  is_two_factor_enabled?: boolean;
  has_password?: boolean;
  created_at?: Date | null;
}

export interface UpdateProfileDTO {
  name?: string;
  phone?: string;
  gender?: string;
  birth_date?: string;
  preferred_shoe_size?: string | null;
  preferred_clothing_size?: string | null;
  preferred_style?: string | null;
  notification_prefs?: NotificationPreferences;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword?: string;
}
