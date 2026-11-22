export interface UserProfileResponse {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: string | null;
  is_two_factor_enabled?: boolean;
}

export interface UpdateProfileDTO {
  name?: string;
  phone?: string;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword?: string;
}
