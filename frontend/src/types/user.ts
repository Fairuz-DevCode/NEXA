export interface NotificationPreferences {
  orderEmail: boolean;
  orderWhatsapp: boolean;
  promoEmail: boolean;
  promoWhatsapp: boolean;
}

export interface User {
  id: number | string;
  name?: string;
  username?: string;
  email: string;
  role: 'user' | 'admin' | string;
  avatar?: string;
  avatar_url?: string | null;
  phone?: string | null;
  gender?: 'male' | 'female' | string | null;
  birth_date?: string | null;
  preferred_shoe_size?: string | null;
  preferred_clothing_size?: string | null;
  preferred_style?: string | null;
  notification_prefs?: NotificationPreferences | null;
  loyalty_points?: number;
  has_password?: boolean;
  is_two_factor_enabled?: boolean;
}
