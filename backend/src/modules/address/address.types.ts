export interface AddressDTO {
  label: string;
  recipient_name?: string | null;
  phone: string;
  street_address: string;
  district?: string | null;
  city: string;
  province?: string | null;
  postal_code: string;
  country: string;
  courier_notes?: string | null;
  is_default?: boolean;
  latitude?: number | null;
  longitude?: number | null;
}

export interface AddressResponse {
  id: number;
  user_id: number;
  label: string;
  recipient_name?: string | null;
  phone: string;
  street_address: string;
  district?: string | null;
  city: string;
  province?: string | null;
  postal_code: string;
  country: string;
  courier_notes?: string | null;
  is_default: boolean;
  latitude?: number | null;
  longitude?: number | null;
  deleted_at?: Date | null;
}

export interface UpdateAddressDTO {
  label?: string;
  recipient_name?: string | null;
  phone?: string;
  street_address?: string;
  district?: string | null;
  city?: string;
  province?: string | null;
  postal_code?: string;
  country?: string;
  courier_notes?: string | null;
  is_default?: boolean;
  latitude?: number | null;
  longitude?: number | null;
}
