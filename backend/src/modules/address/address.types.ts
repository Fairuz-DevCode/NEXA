export interface AddressDTO {
  label: string;
  phone: string;
  street_address: string;
  city: string;
  postal_code: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface AddressResponse {
  id: number;
  user_id: number;
  label: string;
  phone: string;
  street_address: string;
  city: string;
  postal_code: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  deleted_at?: Date | null;
}

export interface UpdateAddressDTO {
  label?: string;
  phone?: string;
  street_address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}
